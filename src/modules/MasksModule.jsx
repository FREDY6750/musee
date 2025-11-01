import React from 'react';
import PropTypes from 'prop-types';
import {
  Landmark,
  Box,
  Info,
  X,
  ChevronLeft,
  ChevronRight,
  Volume2
} from 'lucide-react';

import ThreeDViewer from '../components/ThreeDViewer';
import mediaService from '../services/mediaService';

const MasksModule = ({ artifacts = [], expandedArtifact, setExpandedArtifact }) => {
  const [selectedArtifact, setSelectedArtifact] = React.useState(null);
  const [loadedArtifacts, setLoadedArtifacts] = React.useState([]);
  const [isPlaying, setIsPlaying] = React.useState(false);
  const audioRef = React.useRef(null);

  React.useEffect(() => {
    const loadArtifactURLs = async () => {
      const updated = await Promise.all(
        artifacts.map(async (artifact) => {
          const a = { ...artifact };
          if (artifact.imageId) {
            a.imageFile = await mediaService.getPersistentURL(artifact.imageId);
          }
          if (artifact.audioId) {
            a.audioFile = await mediaService.getPersistentURL(artifact.audioId);
          }
          if (artifact.modelId) {
            a.modelFile = await mediaService.getPersistentURL(artifact.modelId);
          }
          return a;
        })
      );
      setLoadedArtifacts(updated);
    };
    if (artifacts.length > 0) loadArtifactURLs();
  }, [artifacts]);

  const harmonizedArtifacts = loadedArtifacts.map((artifact) => ({
    ...artifact,
    imageFile:
      artifact.imageFile ||
      (typeof artifact.image === 'string' && artifact.image.startsWith('http')
        ? artifact.image
        : null),
    audioFile: artifact.audioFile || artifact.audio || null,
    modelFile: artifact.modelFile || artifact.modelUrl || null,
    description: artifact.description || ''
  }));

  const masks = harmonizedArtifacts.filter((a) => a.category === 'masks');

  const isEmoji = (str) => {
    if (!str) return false;
    if (str.startsWith('http') || str.startsWith('/') || str.includes('.') || str.length > 3) return false;
    return true;
  };

  const handleSelect = async (artifact) => {
    let updated = { ...artifact };
    if (artifact.imageId) updated.imageFile = await mediaService.getPersistentURL(artifact.imageId);
    if (artifact.audioId) updated.audioFile = await mediaService.getPersistentURL(artifact.audioId);
    if (artifact.modelId) updated.modelFile = await mediaService.getPersistentURL(artifact.modelId);
    setSelectedArtifact(updated);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const closeDetail = () => {
    setSelectedArtifact(null);
    setIsPlaying(false);
    if (audioRef.current) audioRef.current.pause();
  };

  const goToPrevious = () => {
    const index = masks.findIndex((a) => a.id === selectedArtifact.id);
    if (index > 0) handleSelect(masks[index - 1]);
  };

  const goToNext = () => {
    const index = masks.findIndex((a) => a.id === selectedArtifact.id);
    if (index < masks.length - 1) handleSelect(masks[index + 1]);
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  if (masks.length === 0) {
    if (artifacts.length > 0 && loadedArtifacts.length === 0) {
      return (
        <div className="p-8 text-center">
          <div className="bg-purple-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center animate-pulse">
            <Landmark size={40} className="text-purple-700" />
          </div>
          <h3 className="text-xl font-semibold text-gray-700 mb-2">Chargement...</h3>
          <p className="text-gray-500">Préparation des médias</p>
        </div>
      );
    }

    return (
      <div className="p-8 text-center">
        <div className="bg-gray-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
          <Landmark size={40} className="text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun masque</h3>
        <p className="text-gray-500">Ajoutez-en depuis le panneau admin.</p>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {masks.map((artifact) => (
          <div
            key={artifact.id}
            onClick={() => handleSelect(artifact)}
            className="group cursor-pointer bg-white rounded-xl shadow-sm border overflow-hidden hover:shadow-lg transition-all duration-300"
          >
            {artifact.imageFile ? (
              <img
                src={artifact.imageFile}
                alt={artifact.name}
                className="w-full h-48 object-cover group-hover:scale-105 transition-transform"
              />
            ) : isEmoji(artifact.image) ? (
              <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center text-6xl">
                {artifact.image}
              </div>
            ) : (
              <div className="h-48 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center">
                <Landmark size={48} className="text-purple-700 opacity-50" />
              </div>
            )}

            <div className="p-4">
              <h3 className="font-bold text-gray-900 truncate">{artifact.name}</h3>
              <p className="text-sm text-gray-600">{artifact.era || 'Époque inconnue'}</p>
              <div className="flex gap-3 mt-2 text-xs">
                {(artifact.audioFile || artifact.audioId) && (
                  <span className="flex items-center gap-1 text-green-600">
                    <Volume2 size={14} /> Audio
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
              {selectedArtifact.imageFile ? (
                <img
                  src={selectedArtifact.imageFile}
                  alt={selectedArtifact.name}
                  className="w-full h-64 object-cover rounded-xl shadow-md"
                />
              ) : isEmoji(selectedArtifact.image) ? (
                <div className="h-64 bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center text-9xl rounded-xl">
                  {selectedArtifact.image}
                </div>
              ) : null}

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

                {selectedArtifact.audioFile && (
                  <div>
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                      <Volume2 size={20} /> Son
                    </h3>
                    <div className="bg-gray-50 p-4 rounded-lg mt-2">
                      <div className="flex items-center gap-3 mb-2">
                        <button
                          onClick={togglePlay}
                          className="p-3 bg-purple-600 text-white rounded-full hover:bg-purple-700"
                        >
                          {isPlaying ? 'Pause' : 'Lecture'}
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

              <div className="flex justify-between items-center pt-4 border-t">
                <button
                  onClick={goToPrevious}
                  disabled={masks.findIndex((a) => a.id === selectedArtifact.id) === 0}
                  className="flex items-center gap-2 px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft size={18} /> Précédent
                </button>

                <span className="text-sm text-gray-500">
                  {masks.findIndex((a) => a.id === selectedArtifact.id) + 1} / {masks.length}
                </span>

                <button
                  onClick={goToNext}
                  disabled={masks.findIndex((a) => a.id === selectedArtifact.id) === masks.length - 1}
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

MasksModule.propTypes = {
  artifacts: PropTypes.array.isRequired,
  expandedArtifact: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  setExpandedArtifact: PropTypes.func
};

export default MasksModule;

