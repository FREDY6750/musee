// ========================================
// src/modules/InstrumentsModuleReal.jsx
// VERSION CORRIGÉE - RÉGÉNÉRATION URLS BLOB
// ========================================
import React, { useState, useRef, useMemo } from 'react';
import PropTypes from 'prop-types';
import { 
  Music, 
  Box, 
  Info, 
  X, 
  ChevronLeft, 
  ChevronRight, 
  Play, 
  Pause, 
  Volume2 
} from 'lucide-react';

import ThreeDViewer from '../components/ThreeDViewer';
import mediaService from '../services/mediaService';
import SearchBar from '../components/SearchBar';

const InstrumentsModuleReal = ({ artifacts = [] }) => {
  const [selectedArtifact, setSelectedArtifact] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loadedArtifacts, setLoadedArtifacts] = useState([]);
  const audioRef = useRef(null);

  // === RÉGÉNÉRATION DES URLs AU CHARGEMENT ===
  React.useEffect(() => {
    const loadArtifactURLs = async () => {
      console.log('🔄 Chargement des URLs pour les artefacts...');
      
      const updatedArtifacts = await Promise.all(
        artifacts.map(async (artifact) => {
          console.log(`📋 Artefact "${artifact.name}":`, {
            imageId: artifact.imageId,
            audioId: artifact.audioId,
            modelId: artifact.modelId,
            modelFile: artifact.modelFile
          });
          
          const updated = { ...artifact };
          
          // Régénérer les URLs depuis les IDs
          if (artifact.imageId) {
            updated.imageFile = await mediaService.getPersistentURL(artifact.imageId);
            console.log(`  ✅ Image régénérée pour ${artifact.name}`);
          }
          if (artifact.audioId) {
            updated.audioFile = await mediaService.getPersistentURL(artifact.audioId);
            console.log(`  ✅ Audio régénéré pour ${artifact.name}`);
          }
          if (artifact.modelId) {
            updated.modelFile = await mediaService.getPersistentURL(artifact.modelId);
            console.log(`  ✅ URL 3D régénérée pour ${artifact.name}:`, updated.modelFile);
          } else {
            console.warn(`  ⚠️ Pas de modelId pour ${artifact.name} - modelFile existant:`, artifact.modelFile);
          }
          
          return updated;
        })
      );
      
      setLoadedArtifacts(updatedArtifacts);
      console.log('✅ Toutes les URLs régénérées');
    };
    
    if (artifacts.length > 0) {
      loadArtifactURLs();
    }
  }, [artifacts]);

  // === HARMONISATION (utilise loadedArtifacts au lieu de artifacts) ===
  const harmonizedArtifacts = loadedArtifacts.map(artifact => ({
    ...artifact,
    // Image : URL uploadée (imageFile) ou emoji (image court)
    imageFile: artifact.imageFile || 
               (typeof artifact.image === 'string' && artifact.image.startsWith('http') 
                 ? artifact.image 
                 : null),
    // Audio : ancien ou nouveau format
    audioFile: artifact.audioFile || artifact.audio || null,
    // 3D : ancien ou nouveau format
    modelFile: artifact.modelFile || artifact.modelUrl || null,
    // Description
    description: artifact.description || ''
  }));

  const instruments = harmonizedArtifacts.filter(a => a.category === 'instruments');

  // Recherche (même barre que Événements)
  const [searchQuery, setSearchQuery] = useState('');
  const filteredInstruments = useMemo(() => {
    if (!searchQuery.trim()) return instruments;
    const q = searchQuery.toLowerCase();
    return instruments.filter(a =>
      a.name?.toLowerCase().includes(q) ||
      a.description?.toLowerCase().includes(q) ||
      a.era?.toLowerCase().includes(q)
    );
  }, [instruments, searchQuery]);

  // === Détecter si c'est un emoji (pas une URL) ===
  const isEmoji = (str) => {
    if (!str) return false;
    // Si c'est une URL ou un chemin long → pas un emoji
    if (str.startsWith('http') || str.startsWith('/') || str.includes('.') || str.length > 3) {
      return false;
    }
    return true;
  };

  // === ✅ CORRECTION : Régénération complète des URLs ===
  const handleSelect = async (artifact) => {
    console.log('🔍 Sélection artefact:', artifact.name);
    let updatedArtifact = { ...artifact };
  
    // 🔄 Recharger TOUTES les URLs depuis IndexedDB
    if (artifact.imageId) {
      console.log('📷 Chargement image ID:', artifact.imageId);
      updatedArtifact.imageFile = await mediaService.getPersistentURL(artifact.imageId);
    }
    if (artifact.audioId) {
      console.log('🎵 Chargement audio ID:', artifact.audioId);
      updatedArtifact.audioFile = await mediaService.getPersistentURL(artifact.audioId);
    }
    if (artifact.modelId) {
      console.log('📦 Chargement modèle 3D ID:', artifact.modelId);
      updatedArtifact.modelFile = await mediaService.getPersistentURL(artifact.modelId);
      console.log('✅ URL modèle 3D générée:', updatedArtifact.modelFile);
    }
  
    setSelectedArtifact(updatedArtifact);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const closeDetail = () => {
    setSelectedArtifact(null);
    setIsPlaying(false);
    if (audioRef.current) audioRef.current.pause();
  };

  const goToPrevious = () => {
    const index = instruments.findIndex(a => a.id === selectedArtifact.id);
    if (index > 0) handleSelect(instruments[index - 1]);
  };

  const goToNext = () => {
    const index = instruments.findIndex(a => a.id === selectedArtifact.id);
    if (index < instruments.length - 1) handleSelect(instruments[index + 1]);
  };

  if (instruments.length === 0) {
    // Si artifacts existe mais loadedArtifacts pas encore chargé
    if (artifacts.length > 0 && loadedArtifacts.length === 0) {
      return (
        <div className="p-8 text-center">
          <div className="bg-blue-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center animate-pulse">
            <Music size={40} className="text-blue-600" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Chargement...</h3>
          <p className="text-gray-500">Préparation des médias</p>
        </div>
      );
    }
    
    return (
      <div className="p-8 text-center">
        <div className="bg-gray-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
          <Music size={40} className="text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun instrument</h3>
        <p className="text-gray-500">Ajoutez-en depuis le panneau admin.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredArtifacts={filteredInstruments}
        onFilterChange={() => {}}
        showFilters={false}
      />
      {/* GRILLE D'INSTRUMENTS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {filteredInstruments.map(artifact => (
          <div
            key={artifact.id}
            onClick={() => handleSelect(artifact)}
            className="group cursor-pointer bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-300"
          >
            {/* IMAGE OU EMOJI */}
            {artifact.imageFile ? (
              <img
                src={artifact.imageFile}
                alt={artifact.name}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
              />
            ) : isEmoji(artifact.image) ? (
              <div className="h-48 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-6xl">
                {artifact.image}
              </div>
            ) : (
              <div className="h-48 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                <Music size={48} className="text-blue-600 opacity-50" />
              </div>
            )}

            {/* INFOS */}
            <div className="p-4">
              <h3 className="font-bold text-gray-900 truncate">{artifact.name}</h3>
              <p className="text-sm text-gray-600">{artifact.era || 'Époque inconnue'}</p>
              <div className="flex gap-3 mt-2 text-xs">
                {(artifact.audioFile || artifact.audioId) && (
                  <span className="flex items-center gap-1 text-green-600">
                    <Music size={14} /> Audio
                  </span>
                )}
                {(artifact.modelFile || artifact.modelId) && (
                  <span className="flex items-center gap-1 text-purple-600">
                    <Box size={14} /> 3D
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* MODAL DÉTAIL */}
      {selectedArtifact && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold">{selectedArtifact.name}</h2>
              <button onClick={closeDetail} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-8">
              {/* IMAGE OU EMOJI EN GRAND */}
              {selectedArtifact.imageFile ? (
                <img
                  src={selectedArtifact.imageFile}
                  alt={selectedArtifact.name}
                  className="w-full h-64 object-cover rounded-xl shadow-md"
                />
              ) : isEmoji(selectedArtifact.image) ? (
                <div className="h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center text-9xl rounded-xl">
                  {selectedArtifact.image}
                </div>
              ) : null}

              {/* INFOS */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Info size={20} /> Informations
                  </h3>
                  <p className="text-sm mt-2">
                    <strong>Description :</strong> {selectedArtifact.description || 'Aucune'}
                  </p>
                  <p className="text-sm">
                    <strong>Époque :</strong> {selectedArtifact.era || 'Inconnue'}
                  </p>
                </div>

                {/* AUDIO */}
                {selectedArtifact.audioFile && (
                  <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Volume2 size={20} /> Son
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg mt-2">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={togglePlay}
                          className="p-3 bg-blue-600 text-white rounded-full hover:bg-blue-700"
                        >
                          {isPlaying ? <Pause size={20} /> : <Play size={20} />}
                        </button>
                        <span className="text-sm font-medium">
                          {isPlaying ? 'En lecture...' : 'Lecture'}
                        </span>
                      </div>
                      <audio
                        ref={audioRef}
                        src={selectedArtifact.audioFile}
                        controls
                        className="w-full"
                        onEnded={() => setIsPlaying(false)}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* MODÈLE 3D */}
              {selectedArtifact.modelFile && (
                <div>
                  <h3 className="text-lg font-semibold flex items-center gap-2">
                    <Box size={20} /> Modèle 3D
                  </h3>
                  <div className="bg-gray-50 rounded-xl border mt-3" style={{ height: '400px' }}>
                    <ThreeDViewer modelUrl={selectedArtifact.modelFile} />
                  </div>
                </div>
              )}

              {/* NAVIGATION */}
              <div className="flex justify-between items-center pt-4 border-t">
                <button
                  onClick={goToPrevious}
                  disabled={instruments.findIndex(a => a.id === selectedArtifact.id) === 0}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={18} /> Précédent
                </button>

                <span className="text-sm text-gray-500">
                  {instruments.findIndex(a => a.id === selectedArtifact.id) + 1} / {instruments.length}
                </span>

                <button
                  onClick={goToNext}
                  disabled={instruments.findIndex(a => a.id === selectedArtifact.id) === instruments.length - 1}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suivant <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

InstrumentsModuleReal.propTypes = {
  artifacts: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      name: PropTypes.string.isRequired,
      category: PropTypes.string.isRequired,
      era: PropTypes.string,
      description: PropTypes.string,
      image: PropTypes.string,        // emoji ou URL
      imageFile: PropTypes.string,    // URL uploadée
      imageId: PropTypes.string,      // ID média image
      audio: PropTypes.string,        // URL audio ancien
      audioFile: PropTypes.string,    // URL audio nouveau
      audioId: PropTypes.string,      // ID média audio
      modelUrl: PropTypes.string,     // URL 3D ancien
      modelFile: PropTypes.string,    // URL 3D nouveau
      modelId: PropTypes.string       // ID média 3D
    })
  ).isRequired
};

export default InstrumentsModuleReal;
