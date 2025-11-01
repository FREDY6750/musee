import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { Smartphone, AlertCircle, CheckCircle } from 'lucide-react';

/**
 * Composant pour afficher un modèle 3D en réalité augmentée (AR) avec WebXR.
 * @param {Object} props - Propriétés du composant
 * @param {string} props.modelUrl - URL du modèle 3D à charger
 * @param {Function} props.onClose - Fonction pour fermer le mode AR
 */
const ARViewer = ({ modelUrl, onClose }) => {
  const [arSupported, setArSupported] = useState(null);
  const [arActive, setArActive] = useState(false);
  const [error, setError] = useState(null);
  const rendererRef = useRef(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const sessionRef = useRef(null);

  // Vérifie la prise en charge de WebXR
  useEffect(() => {
    const checkARSupport = async () => {
      if (!navigator.xr) {
        setArSupported(false);
        setError('WebXR non supporté par ce navigateur');
        return;
      }

      try {
        const supported = await navigator.xr.isSessionSupported('immersive-ar');
        setArSupported(supported);
        if (!supported) {
          setError('AR non supporté sur cet appareil');
        }
      } catch (err) {
        setArSupported(false);
        setError('Erreur de vérification AR');
      }
    };

    checkARSupport();
  }, []);

  // Nettoyage à la fermeture du composant
  useEffect(() => {
    return () => {
      if (rendererRef.current) {
        rendererRef.current.setAnimationLoop(null);
        rendererRef.current.dispose();
      }
      if (sessionRef.current) {
        sessionRef.current.end();
      }
    };
  }, []);

  const startAR = async () => {
    if (!arSupported) {
      alert('AR non disponible sur cet appareil');
      return;
    }

    try {
      // Demander une session AR
      const session = await navigator.xr.requestSession('immersive-ar', {
        requiredFeatures: ['hit-test'],
        optionalFeatures: ['dom-overlay'],
        domOverlay: { root: document.body }
      });
      sessionRef.current = session;

      setArActive(true);

      // Configuration de la scène AR
      const scene = new THREE.Scene();
      sceneRef.current = scene;
      const camera = new THREE.PerspectiveCamera(70, window.innerWidth / window.innerHeight, 0.01, 20);
      cameraRef.current = camera;

      const renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true
      });
      renderer.xr.enabled = true;
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(window.devicePixelRatio);
      document.body.appendChild(renderer.domElement);
      rendererRef.current = renderer;

      // Associer la session WebXR au renderer
      renderer.setSession(session);

      // Charger le modèle
      const loader = new GLTFLoader();
      loader.load(
        modelUrl,
        (gltf) => {
          const model = gltf.scene;
          model.scale.set(0.5, 0.5, 0.5);
          scene.add(model);
          console.log('✅ Modèle AR chargé:', gltf);
        },
        (progress) => {
          console.log(`📦 Chargement AR: ${Math.round((progress.loaded / progress.total) * 100)}%`);
        },
        (error) => {
          console.error('❌ Erreur de chargement AR:', error);
          setError('Erreur lors du chargement du modèle: ' + error.message);
        }
      );

      // Ajouter une lumière
      const light = new THREE.HemisphereLight(0xffffff, 0xbbbbff, 1);
      scene.add(light);

      // Boucle d'animation
      renderer.setAnimationLoop(() => {
        renderer.render(scene, camera);
      });

      // Nettoyage à la fin de la session
      session.addEventListener('end', () => {
        setArActive(false);
        renderer.setAnimationLoop(null);
        renderer.domElement.remove();
        renderer.dispose();
      });

    } catch (err) {
      console.error('Erreur AR:', err);
      setError('Impossible de démarrer l\'AR: ' + err.message);
      setArActive(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Mode Réalité Augmentée</h2>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700"
            aria-label="Fermer le mode AR"
          >
            ✕
          </button>
        </div>

        {arSupported === null && (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Vérification de la compatibilité AR...</p>
          </div>
        )}

        {arSupported === false && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <AlertCircle size={48} className="text-red-600 mx-auto mb-4" />
            <p className="text-red-900 font-semibold mb-2">AR non disponible</p>
            <p className="text-red-700 text-sm">{error}</p>
            <p className="text-gray-600 text-sm mt-4">
              Utilisez Chrome sur Android ou Safari sur iOS pour l&apos;AR
            </p>
          </div>
        )}

        {arSupported === true && !arActive && (
          <div className="space-y-6">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <CheckCircle size={24} className="text-green-600" />
              <span className="text-green-900 font-semibold">
                Votre appareil supporte l&apos;AR !
              </span>
            </div>

            <div className="bg-blue-50 rounded-lg p-6">
              <h3 className="font-bold text-blue-900 mb-3">Instructions:</h3>
              <ol className="space-y-2 text-sm text-blue-800">
                <li className="flex items-start gap-2">
                  <span className="font-bold">1.</span>
                  <span>Pointez votre appareil vers une surface plane</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">2.</span>
                  <span>Attendez la détection de la surface</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">3.</span>
                  <span>Touchez l&apos;écran pour placer le modèle</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold">4.</span>
                  <span>Déplacez-vous autour pour voir sous tous les angles</span>
                </li>
              </ol>
            </div>

            <button
              onClick={startAR}
              className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white py-4 rounded-lg font-bold text-lg flex items-center justify-center gap-2 hover:shadow-lg transition"
              aria-label="Lancer la session AR"
            >
              <Smartphone size={24} />
              Lancer l&apos;AR
            </button>
          </div>
        )}

        {arActive && (
          <div className="text-center py-8">
            <div className="text-6xl mb-4">📱</div>
            <p className="text-gray-900 font-semibold mb-2">Session AR active</p>
            <p className="text-gray-600 text-sm">Suivez les instructions sur votre appareil</p>
          </div>
        )}
      </div>
    </div>
  );
};

ARViewer.propTypes = {
  modelUrl: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired
};

export default ARViewer;