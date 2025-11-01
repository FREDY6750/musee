// ========================================
// hooks/useMuseumDataReal.js - VERSION MODULAIRE REFACTORISÉE
// ========================================
import { useState, useEffect, useRef } from 'react';

// ✅ IMPORT DES SERVICES MODULAIRES
import artifactService from '../services/artifactService';
import eventService from '../services/eventService';
import authService from '../services/authService';
import statsService from '../services/statsService';
import mediaService from '../services/mediaService';
import dbManager from '../utils/indexedDBManager';

export const useMuseumDataReal = () => {
  // ✅ STATES EXACTEMENT COMME AVANT
  const [artifacts, setArtifacts] = useState([]);
  const [events, setEvents] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalVisits: 0,
    monthlyVisits: 0,
    weeklyVisits: 0,
    arSessions: 0,
    userTypes: { visitors: 0, researchers: 0, teachers: 0 },
    avgSessionDuration: '0 min'
  });

  const [audioPlaying, setAudioPlaying] = useState(null);
  const [arSession, setArSession] = useState(false);
  const [expandedArtifact, setExpandedArtifact] = useState(null);

  // ✅ REF POUR URLs - MÊME SYSTÈME
  const objectURLsRef = useRef(new Set());

  // ✅ NETTOYAGE - MÊME LOGIQUE
  useEffect(() => {
    return () => {
      objectURLsRef.current.forEach(url => {
        URL.revokeObjectURL(url);
      });
      objectURLsRef.current.clear();
      artifactService.cleanup();
      mediaService.cleanup();
    };
  }, []);

  // ✅ INITIALISATION DB - MÊME PROCESSUS
  useEffect(() => {
    const initDB = async () => {
      try {
        console.log('🔄 Initialisation base de données...');
        await dbManager.init();
        await dbManager.seedDatabase();
        await loadAllData();
        await loadInitialStats();
      } catch (error) {
        console.error('❌ Erreur initialisation DB:', error);
      } finally {
        setLoading(false);
      }
    };

    initDB();
  }, []);

  // ✅ CHARGEMENT DONNÉES - MÊME APPROCHE
  const loadAllData = async () => {
    try {
      console.log('🔄 Chargement des données...');
      
      // Charger artefacts via service
      const loadedArtifacts = await artifactService.getAllArtifacts();
      setArtifacts(loadedArtifacts);
      
      // Charger événements via service  
      const loadedEvents = await eventService.getAllEvents();
      setEvents(loadedEvents);
      
      console.log(`✅ Données chargées: ${loadedArtifacts.length} artefacts, ${loadedEvents.length} événements`);
    } catch (error) {
      console.error('❌ Erreur chargement données:', error);
      // Fallback comme avant
      setArtifacts([]);
      setEvents([]);
    }
  };

  // ✅ STATISTIQUES - MÊME SYSTÈME
  const loadInitialStats = async () => {
    try {
      const loadedStats = await statsService.getStats();
      setStats(loadedStats);
      
      // Incrémenter visites comme avant
      await statsService.incrementVisits();
      
      console.log('✅ Statistiques initialisées');
    } catch (error) {
      console.error('❌ Erreur stats initiales:', error);
    }
  };

  // ✅ CRUD ARTEFACTS - MÊMES FONCTIONS MAIS AVEC SERVICES
// ========================================
// useMuseumDataReal.js - Fonction addArtifact corrigée
// ========================================

const addArtifact = async (artifactData) => {
  try {
    console.log('➕ Ajout artefact:', artifactData.name);
    
    // Ajouter dans IndexedDB
    const artifactId = await artifactService.addArtifact(artifactData);
    console.log('✅ Artefact ajouté dans DB, ID:', artifactId);
    
    // Créer l'objet artefact complet avec l'ID
    const newArtifact = {
      ...artifactData,
      id: artifactId,
      createdAt: new Date().toISOString()
    };
    
    // Mettre à jour l'état React
    setArtifacts(prevArtifacts => [...prevArtifacts, newArtifact]);
    
    console.log('✅ Artefact ajouté à l\'état');
    
    // ⚠️ IMPORTANT : Retourner l'artefact avec son ID
    return newArtifact;
    
  } catch (error) {
    console.error('❌ Erreur ajout artefact:', error);
    throw error;
  }
};

  const updateArtifact = async (id, updates) => {
    try {
      console.log(`🔄 Mise à jour artefact ID: ${id}`, updates);
      
      const updatedArtifact = await artifactService.updateArtifact(id, updates);
      setArtifacts(prev => 
        prev.map(a => a.id === id ? { ...a, ...updatedArtifact } : a)
      );
      
      console.log(`✅ Artefact ${id} mis à jour`);
      return updatedArtifact;
    } catch (error) {
      console.error(`❌ Erreur mise à jour artefact ${id}:`, error);
      throw error;
    }
  };

  // Fonction pour rafraîchir un artefact spécifique après upload
const refreshArtifact = async (artifactId) => {
  try {
    console.log(`🔄 Rafraîchissement de l'artefact ${artifactId}...`);
    
    // Récupérer l'artefact depuis IndexedDB
    const updatedArtifact = await artifactService.getArtifact(artifactId);
    
    if (updatedArtifact) {
      // Mettre à jour l'état React
      setArtifacts(prevArtifacts => 
        prevArtifacts.map(artifact => 
          artifact.id === artifactId ? updatedArtifact : artifact
        )
      );
      
      console.log(`✅ Artefact ${artifactId} rafraîchi`);
    } else {
      console.warn(`⚠️ Artefact ${artifactId} introuvable`);
    }
    
  } catch (error) {
    console.error(`❌ Erreur rafraîchissement artefact ${artifactId}:`, error);
    throw error;
  }
};

  const deleteArtifact = async (id) => {
    try {
      console.log(`🔄 Suppression artefact ID: ${id}`);
      
      await artifactService.deleteArtifact(id);
      setArtifacts(prev => prev.filter(a => a.id !== id));
      
      console.log(`✅ Artefact ${id} supprimé`);
      return true;
    } catch (error) {
      console.error(`❌ Erreur suppression artefact ${id}:`, error);
      throw error;
    }
  };

  // ✅ CRUD ÉVÉNEMENTS - MÊME PATRON
  const addEvent = async (newEvent) => {
    try {
      console.log('🔄 Ajout nouvel événement:', newEvent.name);
      
      const createdEvent = await eventService.createEvent(newEvent);
      setEvents(prev => [...prev, createdEvent]);
      
      console.log(`✅ Événement créé: ${createdEvent.name}`);
      return createdEvent.id;
    } catch (error) {
      console.error('❌ Erreur ajout événement:', error);
      throw error;
    }
  };

  const updateEvent = async (id, updates) => {
    try {
      console.log(`🔄 Mise à jour événement ID: ${id}`, updates);
      
      const updatedEvent = await eventService.updateEvent(id, updates);
      setEvents(prev => 
        prev.map(e => e.id === id ? { ...e, ...updatedEvent } : e)
      );
      
      console.log(`✅ Événement ${id} mis à jour`);
      return updatedEvent;
    } catch (error) {
      console.error(`❌ Erreur mise à jour événement ${id}:`, error);
      throw error;
    }
  };

  const deleteEvent = async (id) => {
    try {
      console.log(`🔄 Suppression événement ID: ${id}`);
      
      await eventService.deleteEvent(id);
      setEvents(prev => prev.filter(e => e.id !== id));
      
      console.log(`✅ Événement ${id} supprimé`);
      return true;
    } catch (error) {
      console.error(`❌ Erreur suppression événement ${id}:`, error);
      throw error;
    }
  };

  // ✅ RECHERCHE - MÊME FONCTIONNALITÉ
  const filteredArtifacts = async (query, filters = {}) => {
    try {
      console.log(`🔍 Recherche: "${query}"`, filters);
      
      const results = await artifactService.searchArtifacts(query, filters);
      console.log(`✅ ${results.length} résultats trouvés`);
      return results;
    } catch (error) {
      console.error('❌ Erreur recherche:', error);
      
      // Fallback exactement comme avant
      return artifacts.filter(a => {
        const matchQuery = !query || 
          a.name?.toLowerCase().includes(query.toLowerCase()) ||
          a.description?.toLowerCase().includes(query.toLowerCase());
        
        const matchCategory = !filters.category || filters.category === 'all' || 
          a.category === filters.category;
        
        const matchEra = !filters.era || filters.era === 'all' || 
          a.era === filters.era;
        
        const matchAudio = !filters.hasAudio || a.audio || a.hasAudio;
        
        return matchQuery && matchCategory && matchEra && matchAudio;
      });
    }
  };

  // ========================================
// EXTRAIT useMuseumDataReal.js - Fonction addMedia CORRIGÉE
// ========================================

const addMedia = async (file, type, artifactId) => {
  try {
    // Validation fichier
    if (!file || !(file instanceof File)) {
      console.error('❌ addMedia: fichier invalide', file);
      throw new Error('Fichier invalide');
    }

    console.log('📤 Upload média en cours...', {
      name: file.name,
      type: type,
      artifactId: artifactId
    });
    
    // Upload dans IndexedDB
    const uploadData = await mediaService.uploadMedia(file, type, artifactId);
    
    console.log('✅ Fichier sauvegardé dans IndexedDB:', uploadData);
    
    // Mise à jour de l'artefact avec modelId/audioId/imageId
    if (uploadData && uploadData.id && artifactId) {
      console.log(`🔄 Mise à jour de l'artefact ${artifactId}...`);
      
      const targetArtifact = artifacts.find(a => a.id === artifactId);
      
      if (targetArtifact) {
        const updates = {};
        
        if (type === 'image') {
          updates.imageId = uploadData.id;
        } else if (type === 'audio') {
          updates.audioId = uploadData.id;
          updates.hasAudio = true;
        } else if (type === 'model') {
          updates.modelId = uploadData.id;
          updates.hasModel = true;
        }
        
        updates.lastUpdated = new Date().toISOString();
        
        console.log('📝 Updates à appliquer:', updates);
        
        // Mise à jour IndexedDB
        await artifactService.updateArtifact(targetArtifact.id, updates);
        
        // Mise à jour état React
        setArtifacts(prevArtifacts => 
          prevArtifacts.map(artifact => 
            artifact.id === targetArtifact.id 
              ? { ...artifact, ...updates }
              : artifact
          )
        );
        
        console.log(`✨ Artefact ${targetArtifact.id} mis à jour en temps réel !`);
      }
    }
    
    return uploadData;
    
  } catch (error) {
    console.error('❌ Erreur upload média:', error);
    throw error;
  }
};
  const getArtifactMedia = async (artifactId) => {
    try {
      return await mediaService.getMediaByArtifact(artifactId);
    } catch (error) {
      console.error('❌ Erreur récupération média:', error);
      return [];
    }
  };

  // ✅ STATS - MÊME GESTION
  const saveStats = async (newStats) => {
    try {
      const updatedStats = await statsService.updateStats(newStats);
      setStats(updatedStats);
      return updatedStats;
    } catch (error) {
      console.error('❌ Erreur sauvegarde stats:', error);
      throw error;
    }
  };

  const incrementARSessions = async () => {
    try {
      const updatedStats = await statsService.incrementARSessions();
      setStats(updatedStats);
      return updatedStats;
    } catch (error) {
      console.error('❌ Erreur incrément AR:', error);
    }
  };

  // ✅ EXPORT/IMPORT - MÊME FONCTIONNALITÉ
  const exportData = async () => {
    try {
      const data = await dbManager.exportData();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `musee-export-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      console.log('✅ Données exportées');
    } catch (error) {
      console.error('❌ Erreur export:', error);
      throw error;
    }
  };

  const importData = async (file) => {
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await dbManager.importData(data);
      await loadAllData(); // Recharger les données
      
      console.log('✅ Données importées avec succès');
    } catch (error) {
      console.error('❌ Erreur import:', error);
      throw error;
    }
  };

  // ✅ AUTHENTIFICATION - NOUVELLE FONCTIONNALITÉ
  const login = async (username, password) => {
    try {
      const session = await authService.login(username, password);
      console.log('✅ Connexion réussie');
      return session;
    } catch (error) {
      console.error('❌ Erreur connexion:', error);
      throw error;
    }
  };

  const logout = () => {
    authService.logout();
    console.log('✅ Déconnexion réussie');
  };

// DEVIENT :
const isAuthenticated = () => {
    return authService.isAuthenticated; // ✅ SANS PARENTHÈSES
  };

// Dans useMuseumDataReal.js - CORRECTION
const getCurrentUser = () => {
    // Remplacer authService.getCurrentUser() par :
    const userData = localStorage.getItem('adminUser');
    return userData ? JSON.parse(userData) : null;
  };

  // ✅ GESTION UTILISATEURS (ADMIN)
  const addUser = async (userData) => {
    try {
      const newUser = await authService.addUser(userData);
      console.log('✅ Utilisateur ajouté');
      return newUser;
    } catch (error) {
      console.error('❌ Erreur ajout utilisateur:', error);
      throw error;
    }
  };

  const getAllUsers = async () => {
    try {
      return await authService.getAllUsers();
    } catch (error) {
      console.error('❌ Erreur liste utilisateurs:', error);
      throw error;
    }
  };

  const changePassword = async (oldPassword, newPassword) => {
    try {
      await authService.changePassword(oldPassword, newPassword);
      console.log('✅ Mot de passe changé');
      return true;
    } catch (error) {
      console.error('❌ Erreur changement mot de passe:', error);
      throw error;
    }
  };

  // ✅ RETURN EXACTEMENT COMME AVANT + NOUVELLES FONCTIONS
  return {
    // States existants
    artifacts,
    setArtifacts,
    events,
    setEvents,
    feedback,
    setFeedback,
    stats,
    loading,
    audioPlaying,
    setAudioPlaying,
    arSession,
    setArSession,
    expandedArtifact,
    setExpandedArtifact,
    
    // CRUD artefacts (mêmes noms)
    addArtifact,
    updateArtifact,
    deleteArtifact,
    
    // CRUD événements (mêmes noms)  
    addEvent,
    updateEvent,
    deleteEvent,
    
    // Recherche et médias (mêmes noms)
    filteredArtifacts,
    addMedia,
    getArtifactMedia,
    
    // Export/Import (mêmes noms)
    exportData,
    importData,
    
    // Stats (mêmes noms)
    saveStats,
    incrementARSessions,
    
    // ✅ NOUVELLES FONCTIONNALITÉS AUTH
    login,
    logout,
    isAuthenticated,
    getCurrentUser,
    addUser,
    getAllUsers,
    changePassword,
    refreshArtifact,
    loadData: loadAllData // Alias pour compatibilité
  };
};