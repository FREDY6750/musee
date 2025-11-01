// ========================================
// services/mediaService.js - GESTION MEDIAS (IndexedDB + Supabase Storage)
// ========================================
import dbManager from '../utils/indexedDBManager';
import { isSupabaseEnabled, getSupabaseClient, getSupabaseBucket } from '../supabaseClient';

class MediaService {
  constructor() {
    this.objectURLs = new Map(); // mediaId -> URL (blob ou publique)
  }

  // Sanitize filename to be safe for Supabase Storage keys
  _sanitizeFileName(name) {
    if (!name) return String(Date.now());
    // Remove accents
    let out = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    // Replace spaces with underscores
    out = out.replace(/\s+/g, '_');
    // Remove characters invalid for storage keys (quotes, backslashes, etc.)
    out = out.replace(/[^a-zA-Z0-9._-]/g, '_');
    // Collapse multiple underscores
    out = out.replace(/_+/g, '_');
    // Prevent leading/trailing underscores
    out = out.replace(/^_+|_+$/g, '');
    // Ensure there is at least a name
    return out || String(Date.now());
  }

  // UPLOAD - Uploader un fichier media
  async uploadMedia(file, type, artifactId = null) {
    try {
      if (!file || !(file instanceof File) || !file.name) {
        throw new Error('Fichier invalide ou manquant');
      }

      this._validateFile(file, type);

      // Mode en ligne: Supabase Storage
      if (isSupabaseEnabled()) {
        const supabase = getSupabaseClient();
        const bucket = getSupabaseBucket();

        const safeType = type || 'file';
        const folder = artifactId ? `artifacts/${artifactId}` : 'misc';
        const filename = `${Date.now()}-${this._sanitizeFileName(file.name)}`;
        const path = `${folder}/${safeType}/${filename}`;

        const { error: uploadError } = await supabase
          .storage
          .from(bucket)
          .upload(path, file, { contentType: file.type, upsert: true });
        if (uploadError) throw uploadError;

        const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
        const publicUrl = pub?.publicUrl || null;

        return {
          id: path,            // identifiant = chemin du fichier dans le bucket
          type,
          name: file.name,
          size: file.size,
          mimeType: file.type,
          url: publicUrl,
        };
      }

      // Mode local: IndexedDB
      const arrayBuffer = await file.arrayBuffer();
      const mediaData = {
        data: arrayBuffer,
        type,
        artifactId,
        name: file.name,
        size: file.size,
        mimeType: file.type,
        uploadedAt: new Date().toISOString(),
      };
      const mediaId = await dbManager.addMedia(mediaData);
      return { id: mediaId, type, name: file.name, size: file.size, mimeType: file.type };
    } catch (error) {
      console.error('Erreur upload:', error);
      throw new Error(`Echec upload: ${error.message}`);
    }
  }

  // OBTENIR URL PERSISTANTE (remote: publique; local: blob)
  async getPersistentURL(mediaId, artifactId = null) {
    try {
      if (this.objectURLs.has(mediaId)) {
        return this.objectURLs.get(mediaId);
      }

      const isNumericId = typeof mediaId === 'number' || (/^\d+$/.test(String(mediaId)));

      // Si ID numérique, il s'agit d'un média local (IndexedDB)
      if (!isNumericId && isSupabaseEnabled()) {
        const supabase = getSupabaseClient();
        const bucket = getSupabaseBucket();
        const { data: pub } = supabase.storage.from(bucket).getPublicUrl(String(mediaId));
        const publicUrl = pub?.publicUrl || null;
        if (publicUrl) this.objectURLs.set(mediaId, publicUrl);
        return publicUrl;
      }

      // Local: générer une blob URL depuis IndexedDB
      const media = await dbManager.getMedia(mediaId);
      if (!media || !media.data) {
        console.warn(`Media ${mediaId} introuvable dans IndexedDB`);
        return null;
      }
      const blob = new Blob([media.data], { type: media.mimeType });
      const url = URL.createObjectURL(blob);
      this.objectURLs.set(mediaId, url);
      return url;
    } catch (error) {
      console.error(`Erreur création URL pour media ${mediaId}:`, error);
      return null;
    }
  }

  // GET BY ARTIFACT - Retourne tous les médias d'un artefact
  async getMediaByArtifact(artifactId) {
    try {
      if (isSupabaseEnabled()) {
        const supabase = getSupabaseClient();
        const bucket = getSupabaseBucket();
        const prefix = `artifacts/${artifactId}`;
        const types = ['image', 'audio', 'model'];
        const results = [];
        for (const t of types) {
          const { data: files = [] } = await supabase
            .storage
            .from(bucket)
            .list(`${prefix}/${t}`, { limit: 100 });
          files.forEach(f => {
            const path = `${prefix}/${t}/${f.name}`;
            const { data: pub } = supabase.storage.from(bucket).getPublicUrl(path);
            results.push({ id: path, type: t, url: pub?.publicUrl || null, name: f.name });
          });
        }
        return results;
      }

      const mediaList = await dbManager.getMediaByArtifactId(artifactId);
      const mediaWithURLs = await Promise.all(mediaList.map(async (media) => ({
        ...media,
        url: await this.getPersistentURL(media.id, artifactId),
      })));
      return mediaWithURLs;
    } catch (error) {
      console.error(`Erreur médias artefact ${artifactId}:`, error);
      return [];
    }
  }

  // DELETE
  async deleteMedia(mediaId) {
    try {
      const isNumericId = typeof mediaId === 'number' || (/^\d+$/.test(String(mediaId)));

      if (!isNumericId && isSupabaseEnabled()) {
        const supabase = getSupabaseClient();
        const bucket = getSupabaseBucket();
        await supabase.storage.from(bucket).remove([String(mediaId)]);
      } else {
        await dbManager.deleteMedia(mediaId);
      }

      if (this.objectURLs.has(mediaId)) {
        try { URL.revokeObjectURL(this.objectURLs.get(mediaId)); } catch {}
        this.objectURLs.delete(mediaId);
      }
      return true;
    } catch (error) {
      console.error(`Erreur suppression media ${mediaId}:`, error);
      throw new Error('Echec suppression media');
    }
  }

  // Révoquer une URL spécifique
  revokeURL(mediaId) {
    if (this.objectURLs.has(mediaId)) {
      try { URL.revokeObjectURL(this.objectURLs.get(mediaId)); } catch {}
      this.objectURLs.delete(mediaId);
    }
  }

  // CLEANUP - Nettoyer les URLs en cache
  cleanup() {
    this.objectURLs.forEach((url) => {
      try { URL.revokeObjectURL(url); } catch {}
    });
    this.objectURLs.clear();
  }

  // Méthodes privées
  _validateFile(file, type) {
    const maxSize = 50 * 1024 * 1024; // 50MB
    if (file.size > maxSize) {
      throw new Error('Fichier trop volumineux (max 50MB)');
    }

    const validTypes = {
      audio: ['audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg'],
      image: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif'],
      model: ['model/gltf-binary', 'model/gltf+json', 'application/octet-stream']
    };

    if (type === 'model') {
      const ext = file.name.toLowerCase().split('.').pop();
      if (!['glb', 'gltf'].includes(ext)) {
        throw new Error('Modèle 3D: seuls .glb et .gltf sont acceptés');
      }
      return;
    }

    if (validTypes[type] && !validTypes[type].includes(file.type)) {
      throw new Error(`Type de fichier ${type} non supporté: ${file.type}`);
    }
  }
}

// Export singleton
export default new MediaService();
