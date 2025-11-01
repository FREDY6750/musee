// ========================================
// utils/indexedDBManager.js - AVEC getMedia()
// ========================================
import { openDB } from 'idb';

class IndexedDBManager {
  constructor() {
    this.dbName = 'MuseumDB';
    this.version = 2;
    this.db = null;
  }

  async init() {
    try {
      this.db = await openDB(this.dbName, this.version, {
        upgrade(db) {
          // Store pour les artefacts
          if (!db.objectStoreNames.contains('artifacts')) {
            const artifactStore = db.createObjectStore('artifacts', {
              keyPath: 'id',
              autoIncrement: true
            });
            artifactStore.createIndex('category', 'category', { unique: false });
            artifactStore.createIndex('era', 'era', { unique: false });
          }

          // Store pour les événements
          if (!db.objectStoreNames.contains('events')) {
            db.createObjectStore('events', {
              keyPath: 'id',
              autoIncrement: true
            });
          }

          // Store pour les médias (audio, vidéo, modèles 3D)
          if (!db.objectStoreNames.contains('media')) {
            const mediaStore = db.createObjectStore('media', {
              keyPath: 'id',
              autoIncrement: true
            });
            mediaStore.createIndex('artifactId', 'artifactId', { unique: false });
            mediaStore.createIndex('type', 'type', { unique: false });
          }
        }
      });
      console.log('✅ IndexedDB initialisée');
      return true;
    } catch (error) {
      console.error('❌ Erreur initialisation IndexedDB:', error);
      throw error;
    }
  }

  // =====================
  // ARTEFACTS
  // =====================
  async addArtifact(artifact) {
    try {
      const tx = this.db.transaction('artifacts', 'readwrite');
      const id = await tx.store.add(artifact);
      await tx.done;
      
      console.log('✅ Artefact ajouté dans IndexedDB, ID:', id);
      
      // ⚠️ IMPORTANT : Retourner l'ID
      return id;
      
    } catch (error) {
      console.error('❌ Erreur ajout artefact IndexedDB:', error);
      throw error;
    }
  }
  async updateArtifact(id, updates) {
    const tx = this.db.transaction('artifacts', 'readwrite');
    const artifact = await tx.store.get(id);
    if (artifact) {
      Object.assign(artifact, updates);
      await tx.store.put(artifact);
      await tx.done;
      console.log('✅ Artefact mis à jour, ID:', id);
    }
  }

  async deleteArtifact(id) {
    const tx = this.db.transaction('artifacts', 'readwrite');
    await tx.store.delete(id);
    await tx.done;
    console.log('✅ Artefact supprimé, ID:', id);
  }

  async getArtifact(id) {
    return await this.db.get('artifacts', id);
  }

  async getAllArtifacts() {
    return await this.db.getAll('artifacts');
  }

  async searchArtifacts(query, filters = {}) {
    const allArtifacts = await this.getAllArtifacts();
    
    return allArtifacts.filter(artifact => {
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

  // =====================
  // ÉVÉNEMENTS
  // =====================
  async addEvent(event) {
    const tx = this.db.transaction('events', 'readwrite');
    const id = await tx.store.add(event);
    await tx.done;
    console.log('✅ Événement ajouté, ID:', id);
    return id;
  }

  async getEvent(id) {
    try {
      const tx = this.db.transaction('events', 'readonly');
      const ev = await tx.store.get(id);
      await tx.done;
      return ev || null;
    } catch (error) {
      console.error('Erreur r�cup�ration �v�nement:', error);
      return null;
    }
  }
  
  async updateEvent(id, updates) {
    const tx = this.db.transaction('events', 'readwrite');
    const event = await tx.store.get(id);
    if (event) {
      Object.assign(event, updates);
      await tx.store.put(event);
      await tx.done;
      console.log('✅ Événement mis à jour, ID:', id);
    }
  }

  async deleteEvent(id) {
    const tx = this.db.transaction('events', 'readwrite');
    await tx.store.delete(id);
    await tx.done;
    console.log('✅ Événement supprimé, ID:', id);
  }

  async getAllEvents() {
    return await this.db.getAll('events');
  }

  // =====================
  // MÉDIAS
  // =====================
// ========================================
// EXTRAIT indexedDBManager.js - Méthode addMedia corrigée pour idb
// ========================================

async addMedia(mediaData) {
  try {
    console.log('📤 Ajout média dans DB:', mediaData.name);
    
    // ✅ Gérer les deux formats : {data: ArrayBuffer} OU {file: File}
    let arrayBufferData;
    
    if (mediaData.data && mediaData.data instanceof ArrayBuffer) {
      // Nouveau format : data est déjà un ArrayBuffer
      arrayBufferData = mediaData.data;
      console.log('  ✅ Données déjà en ArrayBuffer');
    } else if (mediaData.file && mediaData.file instanceof File) {
      // Ancien format : file est un objet File
      arrayBufferData = await mediaData.file.arrayBuffer();
      console.log('  ✅ Conversion File → ArrayBuffer');
    } else if (mediaData.file && mediaData.file instanceof ArrayBuffer) {
      // Format hybride : file contient un ArrayBuffer
      arrayBufferData = mediaData.file;
      console.log('  ✅ file contient déjà un ArrayBuffer');
    } else {
      console.error('❌ Données reçues:', mediaData);
      throw new Error('Format de données invalide : ni data ni file valide');
    }
    
    // Préparer l'objet à stocker
    const mediaToStore = {
      data: arrayBufferData,  // Stocker en ArrayBuffer
      type: mediaData.type,
      artifactId: mediaData.artifactId,
      name: mediaData.name,
      size: mediaData.size,
      mimeType: mediaData.mimeType,
      uploadedAt: mediaData.uploadedAt || mediaData.uploadDate || new Date().toISOString()
    };
    
    // ✅ Utiliser idb (comme vos autres méthodes)
    const tx = this.db.transaction('media', 'readwrite');
    const id = await tx.store.add(mediaToStore);
    await tx.done;
    
    console.log(`✅ Média enregistré avec ID: ${id}`);
    return id;
    
  } catch (error) {
    console.error('❌ Erreur ajout média:', error);
    throw error;
  }
}

  // ✅ NOUVELLE FONCTION : Récupérer un média par ID
  async getMedia(id) {
    try {
      const media = await this.db.get('media', id);
      return media;
    } catch (error) {
      console.error('❌ Erreur récupération média:', error);
      return null;
    }
  }

  async getMediaByArtifactId(artifactId) {
    const tx = this.db.transaction('media', 'readonly');
    const index = tx.store.index('artifactId');
    const media = await index.getAll(artifactId);
    await tx.done;
    return media;
  }

  async getArtifact(id) {
    try {
      const tx = this.db.transaction('artifacts', 'readonly');
      const artifact = await tx.store.get(id);
      await tx.done;
      return artifact;
    } catch (error) {
      console.error('❌ Erreur récupération artefact:', error);
      throw error;
    }
  }

  async deleteMedia(id) {
    const tx = this.db.transaction('media', 'readwrite');
    await tx.store.delete(id);
    await tx.done;
  }

  getMimeType(filename) {
    const ext = filename.split('.').pop().toLowerCase();
    const mimeTypes = {
      'mp3': 'audio/mpeg',
      'wav': 'audio/wav',
      'ogg': 'audio/ogg',
      'glb': 'model/gltf-binary',
      'gltf': 'model/gltf+json',
      'jpg': 'image/jpeg',
      'jpeg': 'image/jpeg',
      'png': 'image/png',
      'webp': 'image/webp'
    };
    return mimeTypes[ext] || 'application/octet-stream';
  }

  // =====================
  // IMPORT / EXPORT
  // =====================
  async exportData() {
    const artifacts = await this.getAllArtifacts();
    const events = await this.getAllEvents();
    
    return {
      artifacts,
      events,
      exportDate: new Date().toISOString(),
      version: this.version
    };
  }

  async importData(data) {
    // Importer les artefacts
    if (data.artifacts) {
      const tx = this.db.transaction('artifacts', 'readwrite');
      for (const artifact of data.artifacts) {
        await tx.store.put(artifact);
      }
      await tx.done;
    }

    // Importer les événements
    if (data.events) {
      const tx = this.db.transaction('events', 'readwrite');
      for (const event of data.events) {
        await tx.store.put(event);
      }
      await tx.done;
    }

    console.log('✅ Données importées avec succès');
  }

  // =====================
  // DONNÉES PAR DÉFAUT
  // =====================
  async seedDatabase() {
    const artifacts = await this.getAllArtifacts();
    const events = await this.getAllEvents();
    
    // ✅ Ajouter des artefacts par défaut
    if (artifacts.length === 0) {
      console.log('📦 Ajout des artefacts par défaut...');
      
      const defaultArtifacts = [
        {
          name: 'Djembé',
          category: 'instruments',
          era: 'Traditionnel',
          description: 'Tambour ouest-africain en bois sculpté',
          image: '🥁',
          details: {
            origin: 'Mali',
            materials: 'Bois, peau de chèvre',
            dimensions: '60cm x 30cm'
          }
        },
        {
          name: 'Kora',
          category: 'instruments',
          era: 'Traditionnel',
          description: 'Harpe-luth à 21 cordes',
          image: '🎻',
          details: {
            origin: 'Sénégal',
            materials: 'Calebasse, bois, cordes',
            dimensions: '120cm x 40cm'
          }
        },
        {
          name: 'Balafon',
          category: 'instruments',
          era: 'Précolonial',
          description: 'Xylophone traditionnel en bois',
          image: '🎹',
          details: {
            origin: 'Guinée',
            materials: 'Bois d\'ébène, calebasses',
            dimensions: '100cm x 50cm'
          }
        }
      ];

      for (const artifact of defaultArtifacts) {
        await this.addArtifact(artifact);
      }
      
      console.log('✅ Artefacts par défaut ajoutés');
    }

    // ✅ Ajouter des événements par défaut
    if (events.length === 0) {
      console.log('📅 Ajout des événements par défaut...');
      
      const defaultEvents = [
        {
          name: 'SIAO 2025',
          date: '2025-10-24',
          description: 'Le Salon International de l\'Artisanat de Ouagadougou est le plus grand rendez-vous de l\'artisanat africain. Il réunit des artisans de toute l\'Afrique pour présenter leurs créations uniques et promouvoir le savoir-faire traditionnel.',
          status: 'Confirmé',
          attendees: 15000,
          location: 'Parc des Expositions, Ouagadougou',
          category: 'SIAO'
        },
        {
          name: 'SITHO 2025',
          date: '2025-11-15',
          description: 'Le Salon International du Tourisme et de l\'Hôtellerie de Ouagadougou valorise le patrimoine touristique du Burkina Faso et de l\'Afrique de l\'Ouest. Un événement majeur pour découvrir les richesses culturelles et naturelles de la région.',
          status: 'Confirmé',
          attendees: 8000,
          location: 'Hôtel Splendid, Ouagadougou',
          category: 'SITHO'
        },
        {
          name: 'SNC 2025',
          date: '2025-03-20',
          description: 'La Semaine Nationale de la Culture célèbre la diversité culturelle du Burkina Faso à travers des spectacles de danse, de musique, des expositions d\'art et des conférences. Un moment fort de partage et de fierté nationale.',
          status: 'En préparation',
          attendees: 25000,
          location: 'Divers sites, Ouagadougou',
          category: 'SNC'
        },
        {
          name: 'SIAO 2024',
          date: '2024-10-26',
          description: 'Édition précédente du SIAO qui a connu un succès retentissant avec la participation de plus de 3000 artisans venus de 50 pays africains. Une célébration exceptionnelle de l\'artisanat africain.',
          status: 'Terminé',
          attendees: 18000,
          location: 'Parc des Expositions, Ouagadougou',
          category: 'SIAO'
        },
        {
          name: 'Festival des Masques',
          date: '2025-12-10',
          description: 'Un festival dédié aux masques traditionnels burkinabè. Les différentes ethnies présentent leurs masques sacrés dans des danses rituelles spectaculaires, accompagnées de tam-tams et de chants ancestraux.',
          status: 'Confirmé',
          attendees: 5000,
          location: 'Village de Tiébélé',
          category: 'Festival'
        }
      ];

      for (const event of defaultEvents) {
        await this.addEvent(event);
      }
      
      console.log('✅ Événements par défaut ajoutés');
    }
  }

  // =====================
  // NETTOYAGE
  // =====================
  async clearAll() {
    const tx1 = this.db.transaction('artifacts', 'readwrite');
    await tx1.store.clear();
    await tx1.done;

    const tx2 = this.db.transaction('events', 'readwrite');
    await tx2.store.clear();
    await tx2.done;

    const tx3 = this.db.transaction('media', 'readwrite');
    await tx3.store.clear();
    await tx3.done;

    console.log('✅ Base de données nettoyée');
  }
}

// Singleton
const dbManager = new IndexedDBManager();
export default dbManager;
