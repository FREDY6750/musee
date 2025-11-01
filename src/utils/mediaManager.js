// ========================================
// utils/mediaManager.js - GESTIONNAIRE OPTIMISÉ
// ========================================

/**
 * Gestionnaire de médias optimisé qui utilise Object URLs
 * au lieu de stocker tout en Base64 dans IndexedDB.
 * 
 * Avantages:
 * - Plus rapide (pas de conversion Base64)
 * - Moins d'espace utilisé
 * - Meilleure performance
 * 
 * Note: Les Object URLs sont temporaires et disparaissent
 * au rechargement de page. Pour persistence, utilise IndexedDB.
 */

class MediaManager {
    constructor() {
      this.objectURLs = new Map(); // Cache des URLs créées
      this.mediaCache = new Map(); // Cache des fichiers
    }
  
    /**
     * Créer une URL temporaire pour un fichier
     * @param {File} file - Le fichier média
     * @param {string} type - Type de média (audio, image, model)
     * @returns {string} - L'Object URL
     */
    createObjectURL(file, type) {
      console.log(`🔗 Création Object URL pour ${type}:`, file.name);
      
      // Vérifier si on a déjà une URL pour ce fichier
      const cacheKey = `${file.name}_${file.size}`;
      if (this.objectURLs.has(cacheKey)) {
        console.log('✅ URL trouvée dans le cache');
        return this.objectURLs.get(cacheKey);
      }
  
      // Créer une nouvelle Object URL
      const url = URL.createObjectURL(file);
      this.objectURLs.set(cacheKey, url);
      this.mediaCache.set(cacheKey, { file, type, url });
      
      console.log('✅ Object URL créée:', url);
      return url;
    }
  
    /**
     * Libérer la mémoire d'une Object URL
     * @param {string} url - L'URL à libérer
     */
    revokeObjectURL(url) {
      URL.revokeObjectURL(url);
      
      // Supprimer du cache
      for (const [key, value] of this.mediaCache.entries()) {
        if (value.url === url) {
          this.mediaCache.delete(key);
          this.objectURLs.delete(key);
          break;
        }
      }
      
      console.log('🗑️ Object URL libérée:', url);
    }
  
    /**
     * Nettoyer toutes les Object URLs
     */
    cleanup() {
      console.log('🧹 Nettoyage de toutes les Object URLs');
      for (const url of this.objectURLs.values()) {
        URL.revokeObjectURL(url);
      }
      this.objectURLs.clear();
      this.mediaCache.clear();
    }
  
    /**
     * Convertir un fichier en Base64 (pour stockage IndexedDB)
     * @param {File} file - Le fichier à convertir
     * @returns {Promise<string>} - Le fichier en Base64
     */
    async fileToBase64(file) {
      console.log('🔄 Conversion Base64 de:', file.name);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          console.log('✅ Base64 créé');
          resolve(reader.result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
  
    /**
     * Convertir Base64 en Blob
     * @param {string} base64 - Données Base64
     * @returns {Blob} - Le Blob résultant
     */
    base64ToBlob(base64) {
      const parts = base64.split(',');
      const contentType = parts[0].split(':')[1].split(';')[0];
      const raw = atob(parts[1]);
      const rawLength = raw.length;
      const uInt8Array = new Uint8Array(rawLength);
  
      for (let i = 0; i < rawLength; ++i) {
        uInt8Array[i] = raw.charCodeAt(i);
      }
  
      return new Blob([uInt8Array], { type: contentType });
    }
  
    /**
     * Sauvegarder un fichier dans IndexedDB (compressé)
     * @param {File} file - Le fichier à sauvegarder
     * @param {number} artifactId - ID de l'artefact associé
     * @param {string} type - Type de média
     * @returns {Promise<object>} - Informations sur le fichier sauvegardé
     */
    async saveToIndexedDB(file, artifactId, type) {
      console.log('💾 Sauvegarde dans IndexedDB:', file.name);
      
      // Pour les petits fichiers (<5MB), on stocke en Base64
      // Pour les gros, on stocke seulement les métadonnées et on utilise Object URL
      const isSmallFile = file.size < 5 * 1024 * 1024;
      
      const metadata = {
        artifactId,
        type,
        filename: file.name,
        size: file.size,
        mimeType: file.type,
        uploadedAt: new Date().toISOString()
      };
  
      if (isSmallFile) {
        // Stocker le fichier complet
        const base64 = await this.fileToBase64(file);
        metadata.data = base64;
        metadata.storageType = 'base64';
        console.log('✅ Fichier stocké en Base64 (petit fichier)');
      } else {
        // Stocker seulement les métadonnées
        metadata.storageType = 'objectURL';
        metadata.objectURL = this.createObjectURL(file, type);
        console.log('✅ Métadonnées stockées, Object URL créée (gros fichier)');
      }
  
      return metadata;
    }
  
    /**
     * Récupérer un média depuis IndexedDB
     * @param {object} metadata - Métadonnées du média
     * @returns {string} - URL du média (Object URL ou Base64)
     */
    async getMediaURL(metadata) {
      if (metadata.storageType === 'base64') {
        return metadata.data;
      } else if (metadata.storageType === 'objectURL') {
        return metadata.objectURL;
      }
      return null;
    }
  
    /**
     * Obtenir la taille d'un fichier formatée
     * @param {number} bytes - Taille en bytes
     * @returns {string} - Taille formatée
     */
    formatSize(bytes) {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    }
  
    /**
     * Compresser une image
     * @param {File} imageFile - Le fichier image
     * @param {number} maxWidth - Largeur max
     * @param {number} quality - Qualité (0-1)
     * @returns {Promise<Blob>} - Image compressée
     */
    async compressImage(imageFile, maxWidth = 1920, quality = 0.8) {
      console.log('🗜️ Compression image:', imageFile.name);
      
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            let width = img.width;
            let height = img.height;
  
            if (width > maxWidth) {
              height = (height * maxWidth) / width;
              width = maxWidth;
            }
  
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
  
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
  
            canvas.toBlob(
              (blob) => {
                const reduction = ((1 - blob.size / imageFile.size) * 100).toFixed(1);
                console.log(`✅ Image compressée: ${this.formatSize(imageFile.size)} → ${this.formatSize(blob.size)} (${reduction}% de réduction)`);
                resolve(blob);
              },
              'image/jpeg',
              quality
            );
          };
          img.onerror = reject;
          img.src = e.target.result;
        };
        reader.onerror = reject;
        reader.readAsDataURL(imageFile);
      });
    }
  
    /**
     * Vérifier si un fichier existe dans le cache
     * @param {string} filename - Nom du fichier
     * @param {number} size - Taille du fichier
     * @returns {boolean}
     */
    hasInCache(filename, size) {
      const cacheKey = `${filename}_${size}`;
      return this.mediaCache.has(cacheKey);
    }
  
    /**
     * Obtenir les statistiques du cache
     * @returns {object} - Statistiques
     */
    getCacheStats() {
      let totalSize = 0;
      const types = { audio: 0, image: 0, model: 0 };
  
      for (const media of this.mediaCache.values()) {
        totalSize += media.file.size;
        types[media.type] = (types[media.type] || 0) + 1;
      }
  
      return {
        count: this.mediaCache.size,
        totalSize: this.formatSize(totalSize),
        types
      };
    }
  }
  
  // Instance globale
  const mediaManager = new MediaManager();
  
  // Nettoyer automatiquement au déchargement de la page
  window.addEventListener('beforeunload', () => {
    mediaManager.cleanup();
  });
  
  export default mediaManager;
  
  
  // ========================================
  // EXEMPLE D'UTILISATION
  // ========================================
  /*
  import mediaManager from './utils/mediaManager';
  
  // Upload d'un fichier audio
  const handleAudioUpload = async (file, artifactId) => {
    try {
      // Créer une Object URL pour lecture immédiate
      const audioURL = mediaManager.createObjectURL(file, 'audio');
      
      // Sauvegarder dans IndexedDB pour persistence
      const metadata = await mediaManager.saveToIndexedDB(file, artifactId, 'audio');
      
      // Utiliser l'URL pour jouer l'audio
      audioManager.playSound(audioURL);
      
      console.log('✅ Audio uploadé et jouable:', audioURL);
    } catch (error) {
      console.error('❌ Erreur upload:', error);
    }
  };
  
  // Upload d'un modèle 3D
  const handleModelUpload = async (file, artifactId) => {
    try {
      // Object URL pour affichage immédiat dans Three.js
      const modelURL = mediaManager.createObjectURL(file, 'model');
      
      // Métadonnées dans IndexedDB (pas le fichier complet, trop lourd)
      const metadata = await mediaManager.saveToIndexedDB(file, artifactId, 'model');
      
      console.log('✅ Modèle 3D prêt:', modelURL);
      return modelURL;
    } catch (error) {
      console.error('❌ Erreur upload:', error);
    }
  };
  
  // Nettoyer la mémoire
  const cleanup = () => {
    mediaManager.cleanup();
    console.log('🧹 Mémoire libérée');
  };
  
  // Stats du cache
  const stats = mediaManager.getCacheStats();
  console.log('📊 Cache stats:', stats);
  // {count: 5, totalSize: "12.5 MB", types: {audio: 2, model: 3}}
  */