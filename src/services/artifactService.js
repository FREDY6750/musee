// ========================================
// services/artifactService.js - SERVICE MODULAIRE ARTEFACTS
// ========================================
import dbManager from '../utils/indexedDBManager';

class ArtifactService {
  constructor() {
    this.objectURLs = new Set();
  }

  // ✅ GET - Récupérer tous les artefacts
  async getAllArtifacts() {
    try {
      console.log('🔄 Récupération de tous les artefacts...');
      const artifacts = await dbManager.getAllArtifacts();
      
      // Traiter les médias pour chaque artefact
      for (const artifact of artifacts) {
        await this._loadArtifactMedia(artifact);
      }
      
      console.log(`✅ ${artifacts.length} artefacts chargés`);
      return artifacts;
    } catch (error) {
      console.error('❌ Erreur récupération artefacts:', error);
      throw new Error('Impossible de charger les artefacts');
    }
  }

  // ✅ GET BY ID - Récupérer un artefact spécifique
  async getArtifactById(id) {
    try {
      console.log(`🔄 Récupération artefact ID: ${id}`);
      const artifact = await dbManager.getArtifact(id);
      
      if (artifact) {
        await this._loadArtifactMedia(artifact);
      }
      
      return artifact;
    } catch (error) {
      console.error(`❌ Erreur récupération artefact ${id}:`, error);
      throw new Error('Artefact non trouvé');
    }
  }

  // ✅ CREATE - Créer un nouvel artefact
  async createArtifact(artifactData) {
    try {
      console.log('🔄 Création nouvel artefact:', artifactData.name);
      
      // Validation des données requises
      if (!artifactData.name || !artifactData.category) {
        throw new Error('Nom et catégorie sont obligatoires');
      }

      const artifactId = await dbManager.addArtifact(artifactData);
      const newArtifact = { ...artifactData, id: artifactId };
      
      console.log(`✅ Artefact créé avec ID: ${artifactId}`);
      return newArtifact;
    } catch (error) {
      console.error('❌ Erreur création artefact:', error);
      throw new Error(`Échec création: ${error.message}`);
    }
  }

  async addArtifact(artifactData) {
    try {
      console.log('📤 Ajout artefact dans service:', artifactData.name);
      
      // Ajouter dans IndexedDB via dbManager
      const artifactId = await dbManager.addArtifact(artifactData);
      
      if (!artifactId) {
        throw new Error('ID artefact non retourné par la base de données');
      }
      
      console.log('✅ Artefact ajouté, ID:', artifactId);
      
      // ⚠️ IMPORTANT : Retourner l'ID
      return artifactId;
      
    } catch (error) {
      console.error('❌ Erreur ajout artefact:', error);
      throw new Error(`Échec ajout: ${error.message}`);
    }
  }

  // ✅ UPDATE - Mettre à jour un artefact
  async updateArtifact(id, updates) {
    try {
      console.log(`🔄 Mise à jour artefact ID: ${id}`, updates);
      
      if (!id) {
        throw new Error('ID artefact requis');
      }

      await dbManager.updateArtifact(id, updates);
      const updatedArtifact = await this.getArtifactById(id);
      
      console.log(`✅ Artefact ${id} mis à jour`);
      return updatedArtifact;
    } catch (error) {
      console.error(`❌ Erreur mise à jour artefact ${id}:`, error);
      throw new Error(`Échec mise à jour: ${error.message}`);
    }
  }

  // ✅ DELETE - Supprimer un artefact
  async deleteArtifact(id) {
    try {
      console.log(`🔄 Suppression artefact ID: ${id}`);
      
      if (!id) {
        throw new Error('ID artefact requis');
      }

      // Supprimer aussi les médias associés
      const mediaList = await dbManager.getMediaByArtifactId(id);
      for (const media of mediaList) {
        await dbManager.deleteMedia(media.id);
        // Révoquer les URLs d'objet associées
        this._revokeMediaURLs(media);
      }

      await dbManager.deleteArtifact(id);
      console.log(`✅ Artefact ${id} supprimé`);
      return true;
    } catch (error) {
      console.error(`❌ Erreur suppression artefact ${id}:`, error);
      throw new Error(`Échec suppression: ${error.message}`);
    }
  }

  // ✅ SEARCH - Recherche et filtrage
  async searchArtifacts(query = '', filters = {}) {
    try {
      console.log(`🔍 Recherche: "${query}"`, filters);
      
      let results = await dbManager.searchArtifacts(query, filters);
      
      if (results.length === 0) {
        // Fallback: filtre côté client si la recherche DB échoue
        const allArtifacts = await this.getAllArtifacts();
        results = allArtifacts.filter(artifact => {
          const matchQuery = !query || 
            artifact.name?.toLowerCase().includes(query.toLowerCase()) ||
            artifact.description?.toLowerCase().includes(query.toLowerCase());
          
          const matchCategory = !filters.category || filters.category === 'all' || 
            artifact.category === filters.category;
          
          const matchEra = !filters.era || filters.era === 'all' || 
            artifact.era === filters.era;
          
          const matchAudio = !filters.hasAudio || artifact.audio || artifact.hasAudio;
          
          return matchQuery && matchCategory && matchEra && matchAudio;
        });
      }

      console.log(`✅ ${results.length} résultats trouvés`);
      return results;
    } catch (error) {
      console.error('❌ Erreur recherche:', error);
      throw new Error('Échec de la recherche');
    }
  }

  // ✅ MEDIA - Gestion des médias d'artefact
  async addMediaToArtifact(mediaFile) {
    try {
      console.log('📤 Ajout média à artefact:', mediaFile);
      
      const mediaId = await dbManager.addMedia(mediaFile);
      
      if (mediaFile.artifactId) {
        // Créer URL persistante et mettre à jour l'artefact
        const savedMedia = await dbManager.getMedia(mediaId);
        
        if (savedMedia && savedMedia.data) {
          const blob = new Blob([savedMedia.data], { type: savedMedia.mimeType });
          const objectURL = URL.createObjectURL(blob);
          this.objectURLs.add(objectURL);
          
          console.log('✅ Object URL créée:', objectURL);
          
          // Mettre à jour l'artefact avec le nouveau média
          const updates = {};
          if (mediaFile.type === 'audio') {
            updates.audioFile = objectURL;
            updates.hasAudio = true;
          } else if (mediaFile.type === 'model') {
            updates.modelUrl = objectURL;
            updates.hasModel = true;
          } else if (mediaFile.type === 'image') {
            updates.imageUrl = objectURL;
          }
          
          await this.updateArtifact(mediaFile.artifactId, updates);
        }
      }
      
      return mediaId;
    } catch (error) {
      console.error('❌ Erreur ajout média:', error);
      throw new Error('Échec ajout média');
    }
  }

  async getArtifactMedia(artifactId) {
    try {
      return await dbManager.getMediaByArtifactId(artifactId);
    } catch (error) {
      console.error(`❌ Erreur médias artefact ${artifactId}:`, error);
      return [];
    }
  }

  // 🔒 MÉTHODES PRIVÉES
  async _loadArtifactMedia(artifact) {
    if (!artifact.id) return;
    
    try {
      const media = await dbManager.getMediaByArtifactId(artifact.id);
      
      for (const m of media) {
        if (m.data) {
          const blob = new Blob([m.data], { type: m.mimeType });
          const objectURL = URL.createObjectURL(blob);
          this.objectURLs.add(objectURL);
          
          if (m.type === 'audio') {
            artifact.audioFile = objectURL;
            artifact.hasAudio = true;
          } else if (m.type === 'model') {
            artifact.modelUrl = objectURL;
            artifact.hasModel = true;
          } else if (m.type === 'image') {
            artifact.imageUrl = objectURL;
          }
        }
      }
    } catch (error) {
      console.error(`❌ Erreur chargement médias artefact ${artifact.id}:`, error);
    }
  }

  _revokeMediaURLs(media) {
    // Implémentation pour révoquer les URLs (à compléter selon besoin)
    this.objectURLs.forEach(url => URL.revokeObjectURL(url));
    this.objectURLs.clear();
  }

  // 🧹 Nettoyage
  cleanup() {
    this.objectURLs.forEach(url => URL.revokeObjectURL(url));
    this.objectURLs.clear();
    console.log('🧹 Service artefacts nettoyé');
  }
}

// Export singleton instance
export default new ArtifactService();