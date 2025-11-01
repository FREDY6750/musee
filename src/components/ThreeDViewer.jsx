// ========================================
// components/ThreeDViewer.jsx - VISIONNEUSE 3D avec npm imports
// ========================================
import React, { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { RotateCw, ZoomIn, ZoomOut, Maximize2, Download } from 'lucide-react';

// ✅ UTILISER LES IMPORTS NPM - Pas de CDN dynamique !
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';

const ThreeDViewer = ({ modelUrl, onARClick }) => {
  const containerRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const modelRef = useRef(null);
  const controlsRef = useRef(null);
  const animationFrameRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !modelUrl) return;

    let mounted = true;

    const initScene = () => {
      try {
        // Créer la scène
        const scene = new THREE.Scene();
        scene.background = new THREE.Color(0xf0f4f8);
        sceneRef.current = scene;

        // Créer la caméra
        const camera = new THREE.PerspectiveCamera(
          45,
          containerRef.current.clientWidth / containerRef.current.clientHeight,
          0.1,
          1000
        );
        camera.position.set(3, 2, 5);
        cameraRef.current = camera;

        // Créer le renderer
        const renderer = new THREE.WebGLRenderer({ 
          antialias: true,
          alpha: true 
        });
        renderer.setSize(
          containerRef.current.clientWidth,
          containerRef.current.clientHeight
        );
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = THREE.PCFSoftShadowMap;
        containerRef.current.appendChild(renderer.domElement);
        rendererRef.current = renderer;

        // Lumières
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 7.5);
        directionalLight.castShadow = true;
        directionalLight.shadow.mapSize.width = 2048;
        directionalLight.shadow.mapSize.height = 2048;
        scene.add(directionalLight);

        const spotLight = new THREE.SpotLight(0xffffff, 0.5);
        spotLight.position.set(-5, 5, 5);
        scene.add(spotLight);

        // Grid helper (optionnel)
        const gridHelper = new THREE.GridHelper(10, 10, 0xcccccc, 0xeeeeee);
        gridHelper.position.y = -1;
        scene.add(gridHelper);

        // Contrôles OrbitControls
        const controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.autoRotate = true;
        controls.autoRotateSpeed = 2;
        controls.minDistance = 2;
        controls.maxDistance = 10;
        controlsRef.current = controls;

        // Charger le modèle 3D
        const loader = new GLTFLoader();
        
        console.log('🔄 Chargement du modèle 3D:', modelUrl);
        
        loader.load(
          modelUrl,
          (gltf) => {
            if (!mounted) return;
            
            console.log('✅ Modèle 3D chargé:', gltf);
            
            const model = gltf.scene;
            modelRef.current = model;

            // Centrer le modèle
            const box = new THREE.Box3().setFromObject(model);
            const center = box.getCenter(new THREE.Vector3());
            const size = box.getSize(new THREE.Vector3());

            // Calculer l'échelle pour adapter au viewport
            const maxDim = Math.max(size.x, size.y, size.z);
            const scale = 2 / maxDim;
            model.scale.setScalar(scale);

            // Centrer
            model.position.sub(center.multiplyScalar(scale));

            // Activer les ombres
            model.traverse((child) => {
              if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
              }
            });

            scene.add(model);
            setLoading(false);
            console.log('✅ Modèle ajouté à la scène');
          },
          (progress) => {
            const percent = (progress.loaded / progress.total) * 100;
            console.log(`📦 Chargement: ${percent.toFixed(0)}%`);
          },
          (error) => {
            console.error('❌ Erreur chargement modèle 3D:', error);
            if (mounted) {
              setError('Impossible de charger le modèle 3D');
              setLoading(false);
            }
          }
        );

        // Boucle d'animation
        const animate = () => {
          if (!mounted) return;
          
          animationFrameRef.current = requestAnimationFrame(animate);
          
          if (controlsRef.current) {
            controlsRef.current.update();
          }
          
          if (rendererRef.current && sceneRef.current && cameraRef.current) {
            rendererRef.current.render(sceneRef.current, cameraRef.current);
          }
        };
        animate();

        // Gérer le redimensionnement
        const handleResize = () => {
          if (!containerRef.current || !cameraRef.current || !rendererRef.current) return;
          
          const width = containerRef.current.clientWidth;
          const height = containerRef.current.clientHeight;
          
          cameraRef.current.aspect = width / height;
          cameraRef.current.updateProjectionMatrix();
          rendererRef.current.setSize(width, height);
        };
        
        window.addEventListener('resize', handleResize);

        return () => {
          window.removeEventListener('resize', handleResize);
        };

      } catch (err) {
        console.error('❌ Erreur initialisation Three.js:', err);
        if (mounted) {
          setError('Erreur initialisation 3D');
          setLoading(false);
        }
      }
    };

    initScene();

    // Nettoyage
    return () => {
      mounted = false;
      
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      
      if (controlsRef.current) {
        controlsRef.current.dispose();
      }
      
      if (rendererRef.current) {
        if (containerRef.current && rendererRef.current.domElement.parentNode === containerRef.current) {
          containerRef.current.removeChild(rendererRef.current.domElement);
        }
        rendererRef.current.dispose();
      }
      
      if (sceneRef.current) {
        sceneRef.current.traverse((object) => {
          if (object.geometry) object.geometry.dispose();
          if (object.material) {
            if (Array.isArray(object.material)) {
              object.material.forEach(material => material.dispose());
            } else {
              object.material.dispose();
            }
          }
        });
      }
    };
  }, [modelUrl]);

  // Contrôles manuels
  const handleZoomIn = () => {
    if (cameraRef.current) {
      cameraRef.current.position.multiplyScalar(0.8);
    }
  };

  const handleZoomOut = () => {
    if (cameraRef.current) {
      cameraRef.current.position.multiplyScalar(1.2);
    }
  };

  const handleResetView = () => {
    if (cameraRef.current) {
      cameraRef.current.position.set(3, 2, 5);
      cameraRef.current.lookAt(0, 0, 0);
    }
    if (controlsRef.current) {
      controlsRef.current.reset();
    }
  };

  const handleDownload = () => {
    if (modelUrl) {
      const link = document.createElement('a');
      link.href = modelUrl;
      link.download = 'model.glb';
      link.click();
    }
  };

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Conteneur 3D */}
      <div ref={containerRef} className="w-full h-full" />

      {/* Loading */}
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-blue-500 mx-auto mb-4"></div>
            <p className="text-gray-700 font-semibold">Chargement du modèle 3D...</p>
            <p className="text-gray-500 text-sm mt-2">Veuillez patienter</p>
          </div>
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-red-50 bg-opacity-90">
          <div className="text-center p-8 bg-white rounded-xl shadow-lg">
            <p className="text-red-600 font-semibold mb-2">❌ {error}</p>
            <p className="text-gray-600 text-sm">Vérifiez que le fichier .glb est valide</p>
          </div>
        </div>
      )}

      {/* Contrôles UI */}
      {!loading && !error && (
        <>
          {/* Boutons de contrôle en bas */}
          <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 bg-white bg-opacity-90 backdrop-blur-sm p-2 rounded-full shadow-lg">
            <button
              onClick={handleZoomIn}
              className="p-3 hover:bg-gray-100 rounded-full transition-colors"
              title="Zoom avant"
            >
              <ZoomIn size={20} />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-3 hover:bg-gray-100 rounded-full transition-colors"
              title="Zoom arrière"
            >
              <ZoomOut size={20} />
            </button>
            <button
              onClick={handleResetView}
              className="p-3 hover:bg-gray-100 rounded-full transition-colors"
              title="Réinitialiser la vue"
            >
              <RotateCw size={20} />
            </button>
            <button
              onClick={handleDownload}
              className="p-3 hover:bg-gray-100 rounded-full transition-colors"
              title="Télécharger le modèle"
            >
              <Download size={20} />
            </button>
          </div>

          {/* Bouton AR en haut à droite */}
          {onARClick && (
            <button
              onClick={onARClick}
              className="absolute top-4 right-4 bg-blue-500 hover:bg-blue-600 text-white p-3 rounded-full shadow-lg transition-all transform hover:scale-110"
              title="Voir en réalité augmentée"
            >
              <Maximize2 size={20} />
            </button>
          )}

          {/* Instructions */}
          <div className="absolute top-4 left-4 bg-white bg-opacity-90 backdrop-blur-sm p-3 rounded-lg shadow-lg text-xs text-gray-600">
            <p>🖱️ Glisser pour tourner</p>
            <p>🔍 Molette pour zoomer</p>
            <p>🔄 Rotation automatique active</p>
          </div>
        </>
      )}
    </div>
  );
};

ThreeDViewer.propTypes = {
  modelUrl: PropTypes.string.isRequired,
  onARClick: PropTypes.func
};

export default ThreeDViewer;