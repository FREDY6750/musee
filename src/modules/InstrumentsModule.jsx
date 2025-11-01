// ========================================
// modules/InstrumentsModuleReal.jsx - VERSION CORRIGÉE
// ========================================
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Music, Play, Pause, Upload } from 'lucide-react';
import ThreeDViewer from '../components/ThreeDViewer';
import ARViewer from '../components/ARViewer';
import AudioVisualizer from '../components/AudioVisualizer';
import FileUploadZone from '../components/FileUploadZone';
import audioManager from '../utils/audioManager';

const InstrumentsModuleReal = ({
  artifacts,
  setExpandedArtifact,
  expandedArtifact,
  audioPlaying,
  setAudioPlaying,
  setArSession,
  addMedia
  // updateArtifact n'est plus nécessaire car addMedia() gère tout
}) => {
  const [showARViewer, setShowARViewer] = useState(false);
  const [selectedModel, setSelectedModel] = useState(null);
  const [showUpload, setShowUpload] = useState(null);

  const instruments = artifacts.filter(a => a.category === 'instruments');

  const handleAudioToggle = async (instrument) => {
    if (audioPlaying === instrument.id) {
      audioManager.stop();
      setAudioPlaying(null);
    } else {
      if (instrument.audioFile) {
        const success = await audioManager.playSound(instrument.audioFile);
        if (success) {
          setAudioPlaying(instrument.id);
        }
      } else {
        alert('Aucun fichier audio disponible. Uploadez-en un !');
        setShowUpload(instrument.id);
      }
    }
  };

  const handleARClick = (instrument) => {
    if (instrument.modelUrl || instrument.modelFile) {
      setSelectedModel(instrument.modelUrl || instrument.modelFile);
      setShowARViewer(true);
      setArSession(true);
    } else {
      alert('Aucun modèle 3D disponible. Uploadez un fichier GLB !');
      setShowUpload(instrument.id);
    }
  };

  // ✅ VERSION CORRIGÉE - sans reload de page
  const handleAudioUpload = async (uploadData) => {
    try {
      console.log('🎵 Traitement upload audio:', uploadData);
      
      // addMedia() gère déjà la création de l'Object URL et la mise à jour de l'artefact
      const mediaId = await addMedia(uploadData);
      console.log('✅ Audio uploadé avec ID:', mediaId);
      
      alert('✅ Audio uploadé ! Cliquez sur "Écouter" pour le tester.');
      setShowUpload(null);
      
    } catch (error) {
      console.error('❌ Erreur upload audio:', error);
      alert('Erreur upload: ' + error.message);
    }
  };

  // ✅ VERSION CORRIGÉE - SANS window.location.reload()
  const handleModelUpload = async (uploadData) => {
    try {
      console.log('📦 Traitement upload modèle 3D:', uploadData);
      
      // addMedia() gère déjà tout : Object URL + mise à jour de l'artefact
      const mediaId = await addMedia(uploadData);
      console.log('✅ Modèle 3D uploadé avec ID:', mediaId);
      
      alert('✅ Modèle 3D uploadé ! Il devrait apparaître maintenant.');
      setShowUpload(null);
      
    } catch (error) {
      console.error('❌ Erreur upload modèle:', error);
      alert('Erreur upload: ' + error.message);
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-900 via-blue-800 to-blue-700 text-white p-10 rounded-xl shadow-2xl">
        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
          <Music size={40} />
          Instruments Traditionnels
        </h1>
        <p className="text-blue-100 text-lg">Sons ancestraux et réalité augmentée immersive</p>
      </div>

      {/* Visualiseur audio global */}
      {audioPlaying && (
        <div className="bg-gradient-to-r from-purple-900 to-blue-900 p-6 rounded-xl">
          <h3 className="text-white font-bold mb-4">🎵 Lecture en cours...</h3>
          <AudioVisualizer isPlaying={audioPlaying !== null} />
        </div>
      )}

      {/* Instruments Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {instruments.map(instrument => (
          <div
            key={instrument.id}
            className="bg-white border-2 border-blue-200 rounded-xl overflow-hidden hover:shadow-2xl transition-all duration-300"
          >
            {/* Image ou modèle 3D */}
            {instrument.modelUrl || instrument.modelFile ? (
              <div className="h-64">
                <ThreeDViewer
                  modelUrl={instrument.modelUrl || instrument.modelFile}
                  onARClick={() => handleARClick(instrument)}
                />
              </div>
            ) : (
              <div className="bg-gradient-to-r from-blue-400 to-blue-600 h-48 flex items-center justify-center text-7xl">
                {instrument.image || '🎵'}
              </div>
            )}

            <div className="p-6">
              <h3 className="text-2xl font-bold text-blue-900 mb-3">{instrument.name}</h3>
              <p className="text-gray-700 mb-4 leading-relaxed">{instrument.description}</p>

              {/* Détails étendus */}
              {instrument.details && expandedArtifact === instrument.id && (
                <div className="mb-4 p-4 bg-blue-50 rounded-lg border border-blue-200 space-y-2">
                  <p className="text-sm">
                    <span className="font-bold">Origine:</span> {instrument.details.origin}
                  </p>
                  <p className="text-sm">
                    <span className="font-bold">Matériaux:</span> {instrument.details.materials}
                  </p>
                  <p className="text-sm">
                    <span className="font-bold">Dimensions:</span> {instrument.details.dimensions}
                  </p>
                </div>
              )}

              {/* Boutons d'action */}
              <div className="space-y-2">
                <button
                  onClick={() => handleAudioToggle(instrument)}
                  className="w-full bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all font-semibold shadow-lg"
                >
                  {audioPlaying === instrument.id ? (
                    <>
                      <Pause size={20} /> En cours...
                    </>
                  ) : (
                    <>
                      <Play size={20} /> Écouter
                    </>
                  )}
                </button>

                {/* Upload section */}
                {showUpload === instrument.id && (
                  <div className="space-y-3 pt-4 border-t">
                    <button
                      onClick={() => setShowUpload(null)}
                      className="w-full text-sm text-gray-600 hover:text-gray-800"
                    >
                      Annuler l&apos;upload
                    </button>
                    
                    <div className="space-y-3">
                      <div>
                        <h4 className="font-bold text-sm mb-2">📢 Fichier Audio</h4>
                        <FileUploadZone
                          type="audio"
                          artifactId={instrument.id}
                          onUploadComplete={handleAudioUpload}
                        />
                      </div>
                      
                      <div>
                        <h4 className="font-bold text-sm mb-2">📦 Modèle 3D (.glb)</h4>
                        <FileUploadZone
                          type="model"
                          artifactId={instrument.id}
                          onUploadComplete={handleModelUpload}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {!showUpload && (
                  <button
                    onClick={() => setShowUpload(instrument.id)}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition-all text-sm font-semibold"
                  >
                    <Upload size={16} />
                    Ajouter des fichiers
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-8 rounded-xl border-2 border-blue-200">
        <h2 className="text-2xl font-bold text-blue-900 mb-4">💡 Fonctionnalités Réelles</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div className="space-y-2">
            <h3 className="font-bold text-blue-800">🎵 Audio</h3>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              <li>Lecture audio réelle avec visualisation</li>
              <li>Upload de fichiers MP3, WAV, OGG</li>
              <li>Contrôles lecture/pause</li>
              <li>Stockage dans IndexedDB</li>
            </ul>
          </div>
          
          <div className="space-y-2">
            <h3 className="font-bold text-purple-800">🥽 3D & AR</h3>
            <ul className="list-disc list-inside space-y-1 text-gray-700">
              <li>Visualisation 3D interactive (Three.js)</li>
              <li>Upload de modèles GLB/GLTF</li>
              <li>WebXR AR sur mobile (Chrome/Safari)</li>
              <li>Rotation, zoom, manipulation</li>
            </ul>
          </div>
        </div>
      </div>

      {/* AR Viewer Modal */}
      {showARViewer && selectedModel && (
        <ARViewer
          modelUrl={selectedModel}
          onClose={() => {
            setShowARViewer(false);
            setArSession(false);
          }}
        />
      )}
    </div>
  );
};

InstrumentsModuleReal.propTypes = {
  artifacts: PropTypes.array.isRequired,
  setExpandedArtifact: PropTypes.func.isRequired,
  expandedArtifact: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  audioPlaying: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  setAudioPlaying: PropTypes.func.isRequired,
  setArSession: PropTypes.func.isRequired,
  addMedia: PropTypes.func.isRequired
};

export default InstrumentsModuleReal;