// ========================================
// modules/AdminModuleReal.jsx - AVEC PRÃ‰VISUALISATION AUDIO, IMAGE & 3D (PROPRE VIEWER)
// ========================================
import React, { useState, useEffect, useRef } from 'react';
import PropTypes from 'prop-types';
import { 
  Settings, 
  LogOut, 
  User, 
  Shield,
  BarChart3,
  Download,
  Upload,
  Plus,
  Edit3,
  Trash2,
  Calendar,
  Database,
  Lock,
  Save,
  X,
  Users,
  Music,
  Box,
  Play,
  Pause,
  BookOpen
} from 'lucide-react';

// Composants pour prÃ©visualisation
import ThreeDViewer from '../components/ThreeDViewer';

const AdminModuleReal = ({
  artifacts,
  events,
  stats,
  addArtifact,
  updateArtifact,
  deleteArtifact,
  addEvent,
  updateEvent,
  deleteEvent,
  exportData,
  importData,
  adminUser,
  onLogout,
  changePassword,
  activeTab: propActiveTab,
  onChangeTab,
  addUser,
  updateUser,
  deleteUser,
  getAllUsers,
  addMedia,
  refreshArtifact,
  loadAllData  // AjoutÃ© pour recharge
}) => {
  const [activeTab, setActiveTab] = useState(propActiveTab || 'dashboard');
  const [showImport, setShowImport] = useState(false);
  const [showArtifactForm, setShowArtifactForm] = useState(false);
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [artifactType, setArtifactType] = useState('instruments');

  // Ã‰tats pour prÃ©visualisation
  const [audioPreview, setAudioPreview] = useState(null);
  const [modelPreview, setModelPreview] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  // Etats pour l'onglet Traditions (contes)
  const [tradImagePreview, setTradImagePreview] = useState(null);
  const [tradAudioPreview, setTradAudioPreview] = useState(null);
  const [tradIsPlaying, setTradIsPlaying] = useState(false);
  const tradAudioRef = useRef(null);

  // Etat pour image d'Ã©vÃ©nement (aperÃ§u)
  const [eventImagePreview, setEventImagePreview] = useState(null);

  useEffect(() => {
    if (propActiveTab) {
      setActiveTab(propActiveTab);
    }
  }, [propActiveTab]);

  // Nettoyage des URLs objet
  useEffect(() => {
    return () => {
      [audioPreview, modelPreview, imagePreview].forEach(url => {
        if (url) URL.revokeObjectURL(url);
      });
      [tradAudioPreview, tradImagePreview].forEach(url => {
        if (url) URL.revokeObjectURL(url);
      });
      if (eventImagePreview) URL.revokeObjectURL(eventImagePreview);
    };
  }, [audioPreview, modelPreview, imagePreview, tradAudioPreview, tradImagePreview, eventImagePreview]);

  const handleNavClick = (tabId) => {
    if (onChangeTab) {
      onChangeTab(tabId);
    } else {
      setActiveTab(tabId);
    }
  };

  // === EXPORT / IMPORT ===
  const handleExport = async () => {
    try {
      await exportData();
      alert('DonnÃ©es exportÃ©es avec succÃ¨s!');
    } catch (error) {
      alert(`Erreur export: ${error.message}`);
    }
  };

  const handleImport = async (file) => {
    try {
      await importData(file);
      alert('DonnÃ©es importÃ©es avec succÃ¨s!');
      setShowImport(false);
    } catch (error) {
      alert(`Erreur import: ${error.message}`);
    }
  };

  const toggleAudioPlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  // === PRÃ‰VISUALISATION IMAGE ===
  const getEmoji = (name, category) => {
    const lowerName = name.toLowerCase();
    if (lowerName.includes('kora')) return 'ðŸŽ¸';
    if (lowerName.includes('drum') || lowerName.includes('tambour')) return 'ðŸ¥';
    if (lowerName.includes('flute')) return 'ðŸªˆ';
    // Ajoute plus : ex if (lowerName.includes('guitar')) return 'ðŸŽ¸';
    // Default par category
    if (category === 'instruments') return 'ðŸŽµ';
    if (category === 'masks') return 'ðŸ˜·';
    if (category === 'tradition') return 'ðŸ—¿';
    return 'ðŸ–¼ï¸';
  };

  // === HANDLERS PRÃ‰VISUALISATION ===
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioPreview(URL.createObjectURL(file));
      setIsPlaying(false);
    }
  };

  const handleModelChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setModelPreview(URL.createObjectURL(file));
    }
  };

  // Handlers Traditions (aperÃ§us)
  const handleTradImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setTradImagePreview(URL.createObjectURL(file));
  };
  const handleTradAudioChange = (e) => {
    const file = e.target.files[0];
    if (file) { setTradAudioPreview(URL.createObjectURL(file)); setTradIsPlaying(false); }
  };
  const toggleTradAudioPlay = () => {
    if (!tradAudioRef.current) return;
    if (tradIsPlaying) tradAudioRef.current.pause(); else tradAudioRef.current.play();
    setTradIsPlaying(!tradIsPlaying);
  };

  // Handler image Ã©vÃ©nement (aperÃ§u)
  const handleEventImageChange = (e) => {
    const file = e.target.files[0];
    if (file) setEventImagePreview(URL.createObjectURL(file));
  };

// ========================================
// AdminModuleReal.jsx - handleArtifactSubmit COMPLET
// ========================================

const handleArtifactSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  
  // RÃ©cupÃ©rer les donnÃ©es du formulaire
  const artifactData = {
    name: formData.get('name'),
    category: artifactType,
    era: formData.get('era'),
    description: formData.get('description') || ''
  };

  try {
    let artifactId;
    
    // ========== Ã‰TAPE 1 : CRÃ‰ER OU MODIFIER L'ARTEFACT ==========
    if (editingItem) {
      // MODIFICATION d'un artefact existant
      console.log('ðŸ“ Modification artefact ID:', editingItem.id);
      await updateArtifact(editingItem.id, artifactData);
      artifactId = editingItem.id;
      console.log('âœ… Artefact modifiÃ©');
    } else {
      // CRÃ‰ATION d'un nouvel artefact
      console.log('âž• CrÃ©ation nouvel artefact:', artifactData.name);
      artifactData.image = getEmoji(artifactData.name, artifactData.category);
      const newArtifact = await addArtifact(artifactData);
      artifactId = newArtifact.id;
      console.log('âœ… Nouvel artefact crÃ©Ã©, ID:', artifactId);
    }

    // ========== Ã‰TAPE 2 : UPLOADER LES MÃ‰DIAS ==========
    const imageFile = formData.get('imageFile');
    const audioFile = formData.get('audioFile');
    const modelFile = formData.get('modelFile');
    
    console.log('ðŸ“‹ Fichiers Ã  uploader:', {
      image: imageFile?.name || 'aucun',
      audio: audioFile?.name || 'aucun',
      model: modelFile?.name || 'aucun'
    });
    
    const updates = {};
    let hasMediaUploads = false;
    
    // Upload image
    if (imageFile && imageFile instanceof File && imageFile.size > 0 && imageFile.name) {
      console.log('ðŸ“· Upload image:', imageFile.name, imageFile.size, 'octets');
      try {
        const mediaResult = await addMedia(imageFile, 'image', artifactId);
        updates.imageId = mediaResult.id;
        hasMediaUploads = true;
        console.log('  âœ… Image ID:', mediaResult.id);
      } catch (err) {
        console.error('  âŒ Erreur upload image:', err);
      }
    }
    
    // Upload audio
    if (audioFile && audioFile instanceof File && audioFile.size > 0 && audioFile.name) {
      console.log('ðŸŽµ Upload audio:', audioFile.name, audioFile.size, 'octets');
      try {
        const mediaResult = await addMedia(audioFile, 'audio', artifactId);
        updates.audioId = mediaResult.id;
        hasMediaUploads = true;
        console.log('  âœ… Audio ID:', mediaResult.id);
      } catch (err) {
        console.error('  âŒ Erreur upload audio:', err);
      }
    }
    
    // Upload modÃ¨le 3D
    if (modelFile && modelFile instanceof File && modelFile.size > 0 && modelFile.name) {
      console.log('ðŸ“¦ Upload modÃ¨le 3D:', modelFile.name, modelFile.size, 'octets');
      try {
        const mediaResult = await addMedia(modelFile, 'model', artifactId);
        updates.modelId = mediaResult.id;
        hasMediaUploads = true;
        console.log('  âœ… ModÃ¨le 3D ID:', mediaResult.id);
      } catch (err) {
        console.error('  âŒ Erreur upload modÃ¨le:', err);
      }
    }

    // ========== Ã‰TAPE 3 : METTRE Ã€ JOUR L'ARTEFACT AVEC LES IDs ==========
    if (hasMediaUploads) {
      console.log('ðŸ’¾ Mise Ã  jour artefact avec les IDs de mÃ©dias:', updates);
      await updateArtifact(artifactId, updates);
      console.log('âœ… Artefact mis Ã  jour avec les mÃ©dias');
    } else {
      console.log('â„¹ï¸ Aucun mÃ©dia uploadÃ©');
    }

    // ========== Ã‰TAPE 4 : RAFRAÃŽCHIR L'AFFICHAGE ==========
    console.log('ðŸ”„ Rechargement des donnÃ©es...');
    await loadAllData(); // Recharge tout pour Ãªtre sÃ»r

    // ========== Ã‰TAPE 5 : NETTOYER ET FERMER ==========
    // Reset previews
    setImagePreview(null);
    setAudioPreview(null);
    setModelPreview(null);
    setIsPlaying(false);

    // Fermer le formulaire
    setShowArtifactForm(false);
    setEditingItem(null);
    e.target.reset();
    
    // Message de succÃ¨s
    alert(editingItem ? 'Artefact modifiÃ© avec succÃ¨s !' : 'Artefact crÃ©Ã© avec succÃ¨s !');
    
  } catch (error) {
    console.error('âŒ ERREUR SUBMIT:', error);
    alert(`Erreur: ${error.message}`);
  }
};
  const handleDeleteArtifact = async (id, name) => {
    if (window.confirm(`Supprimer "${name}" ? Cette action est irrÃ©versible.`)) {
      try {
        await deleteArtifact(id);
        alert('Artefact supprimÃ©');
      } catch (error) {
        alert(`Erreur: ${error.message}`);
      }
    }
  };

  // === GESTION Ã‰VÃ‰NEMENTS ===
  const handleEventSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const eventData = {
    name: formData.get('name'),
    date: formData.get('date'),
    status: formData.get('status'),
    description: formData.get('description') || '',
    type: formData.get('type') || '',
    location: formData.get('location') || ''
  };

  try {
    let eventId;
    if (editingItem) {
      await updateEvent(editingItem.id, eventData);
      eventId = editingItem.id;
      alert('Evenement modifie');
    } else {
      const createdId = await addEvent(eventData);
      eventId = createdId;
      alert('Evenement ajoute');
    }
    const imageFile = formData.get("eventImageFile");
    if (imageFile && imageFile instanceof File && imageFile.size > 0) {
      try {
        const mediaResult = await addMedia(imageFile, 'image', null);
        await updateEvent(eventId, { imageId: mediaResult.id });
      } catch (err) {
        console.error('Erreur upload image evenement:', err);
      }
    }
    setShowEventForm(false);
    setEditingItem(null);
    e.target.reset();
    if (eventImagePreview) { URL.revokeObjectURL(eventImagePreview); setEventImagePreview(null); }
  } catch (error) {
    alert('Erreur: ' + error.message);
  }
};
  const handlePasswordChange = async (e) => {
    e.preventDefault();
    const formData = new FormData(e.target);
    const oldPassword = formData.get("oldPassword");
    const newPassword = formData.get("newPassword");
    const confirmPassword = formData.get("confirmPassword");

    if (newPassword !== confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }

    if (newPassword.length < 6) {
      alert('Le mot de passe doit contenir au moins 6 caracteres');
      return;
    }

    try {
      await changePassword(oldPassword, newPassword);
      alert('Mot de passe change');
      e.target.reset();
    } catch (error) {
      alert('Erreur: ' + error.message);
    }
  };

  // === NAVIGATION ===
  const navItems = [
    { id: 'dashboard', label: 'Tableau de Bord', icon: BarChart3 },
    { id: 'artifacts', label: 'Artefacts', icon: Database },
    { id: 'traditions', label: 'Traditions/Contes', icon: BookOpen },
    { id: 'events', label: 'Evenements', icon: Calendar },
    { id: 'data', label: 'Import/Export', icon: Download },
    { id: 'settings', label: 'Parametres', icon: Settings }
  ];
  if (adminUser?.role === 'superadmin') {
    navItems.splice(4, 0, { id: 'users', label: 'Utilisateurs', icon: Users });
  }

  return (
    <div className="p-4">
            <Shield size={32} className="text-white" />
      {/* EN-Tï¿½TE */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-gradient-to-r from-red-500 to-red-600 rounded-xl shadow-md">
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Administration</h1>
            <p className="text-gray-600">
              Panel de gestion du musée virtuel
              {adminUser && (
                <span className="ml-2 text-red-600 font-semibold">
                  et {adminUser.username} ({adminUser.role})
                </span>
              )}
            </p>
          </div>
        </div>
        <button onClick={onLogout} className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition">
          <LogOut size={18} /> Déconnexion
        </button>
      </div>
    </div>
 {/* NAVIGATION */}
    <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200">
      {navItems.map(item => (
        <button
          key={item.id}
          onClick={() => handleNavClick(item.id)}
          className={`flex items-center gap-2 px-4 py-2 rounded-t-lg font-semibold transition ${
            activeTab === item.id
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          <item.icon size={18} /> {item.label}
        </button>
      ))}
    </div>
{/* === DASHBOARD === */}
    {activeTab === 'dashboard' && (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold">Artefacts</h3>
          <p className="text-3xl font-bold mt-2">{artifacts.length}</p>
        </div>
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold">Evenements</h3>
          <p className="text-3xl font-bold mt-2">{events.length}</p>
        </div>
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold">Visites</h3>
          <p className="text-3xl font-bold mt-2">{stats.totalVisits}</p>
        </div>
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-6 rounded-xl shadow-lg">
          <h3 className="text-lg font-semibold">Sessions AR</h3>
          <p className="text-3xl font-bold mt-2">{stats.arSessions}</p>
        </div>
      </div>
    )}

    {/* === ARTEFACTS === */}
    {activeTab === 'artifacts' && (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Artefacts</h2>
          <button
            onClick={() => {
              setShowArtifactForm(true); setEditingItem(null);
              setAudioPreview(null); setModelPreview(null); setImagePreview(null);
            }}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            <Plus size={18} /> {artifactType === 'masks' ? 'Ajouter un Masque' : 'Ajouter un Instrument'}
          </button>
        </div>

        <div className="flex gap-2">
          <button onClick={() => setArtifactType('instruments')} className={`px-4 py-2 rounded-lg border ${artifactType === 'instruments' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}>Instruments</button>
          <button onClick={() => setArtifactType('masks')} className={`px-4 py-2 rounded-lg border ${artifactType === 'masks' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-700 border-gray-300'}`}>Masques</button>
        </div>

        {showArtifactForm && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">
                {editingItem ? 'Modifier' : 'Nouvel'} artefact
              </h3>
              <button
                onClick={() => {
                  setShowArtifactForm(false); setEditingItem(null);
                  setAudioPreview(null); setModelPreview(null); setImagePreview(null);
                }}
                className="text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleArtifactSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Nom</label>
                  <input type="text" name="name" defaultValue={editingItem?.name} required className="w-full p-3 border-2 border-gray-300 rounded-lg" />
                </div>
                <div>
                  <input type="hidden" name="category" value={artifactType} />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Epoque</label>
                  <input type="text" name="era" defaultValue={editingItem?.era} placeholder="ex: XVIIIe siÃ¨cle" className="w-full p-3 border-2 border-gray-300 rounded-lg" />
                </div>
              </div>

              <div className="pt-6 border-t space-y-8">
                <h4 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                  <Upload size={20} /> MEdias
                </h4>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* IMAGE */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Box size={20} className="text-blue-600" />
                      <h5 className="font-semibold">Image</h5>
                    </div>
                    <input type="file" name="imageFile" accept="image/*" onChange={handleImageChange} className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                    {imagePreview && (
                      <div className="bg-gray-50 p-4 rounded-lg border">
                        <span className="text-sm font-medium text-gray-700 block mb-2">Apercu</span>
                        <img src={imagePreview} alt="AperÃ§u" className="w-full h-48 object-contain rounded-lg" />
                      </div>
                    )}
                  </div>

                  {/* AUDIO */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Music size={20} className="text-green-600" />
                      <h5 className="font-semibold">Audio</h5>
                    </div>
                    <input type="file" name="audioFile" accept="audio/*" onChange={handleAudioChange} className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                    {audioPreview && (
                      <div className="bg-gray-50 p-4 rounded-lg border">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">AperÃ§u</span>
                          <button type="button" onClick={toggleAudioPlay} className="p-2 bg-blue-600 text-white rounded-lg">
                            {isPlaying ? <Pause size={16} /> : <Play size={16} />}
                          </button>
                        </div>
                        <audio ref={audioRef} src={audioPreview} onEnded={() => setIsPlaying(false)} controls className="w-full" />
                      </div>
                    )}
                  </div>

                  {/* 3D */}
                  <div className="space-y-3">
                    <div className="flex items-center gap-2">
                      <Box size={20} className="text-purple-600" />
                      <h5 className="font-semibold">Modele 3D</h5>
                    </div>
                    <input type="file" name="modelFile" accept=".glb,.gltf" onChange={handleModelChange} className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                    {modelPreview && (
                      <div className="bg-gray-50 p-4 rounded-lg border h-64">
                        <span className="text-sm font-medium text-gray-700 block mb-2">Apercu 3D</span>
                        <ThreeDViewer modelUrl={modelPreview} />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2">
                  <Save size={18} /> {editingItem ? 'Mettre A jour' : 'Créer'}
                </button>
                <button type="button" onClick={() => setShowArtifactForm(false)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Liste */}
        <div className="space-y-4">
          {artifacts.filter(a => a.category === artifactType).length === 0 ? (
            <p className="text-gray-500 text-center py-8">Aucun artefact.</p>
          ) : (
            artifacts.filter(a => a.category === artifactType).map(artifact => (
              <div key={artifact.id} className="bg-white rounded-xl shadow-sm border p-4 flex items-center justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold">{artifact.name}</h4>
                  <p className="text-sm text-gray-600">{artifact.category} â€¢ {artifact.era || 'Inconnue'}</p>
                  <div className="flex gap-4 mt-2 text-xs">
                    <span className="flex items-center gap-1">
                      <Music size={14} className={artifact.audioFile ? 'text-green-600' : 'text-gray-400'} /> Audio
                    </span>
                    <span className="flex items-center gap-1">
                      <Box size={14} className={artifact.modelFile ? 'text-purple-600' : 'text-gray-400'} /> 3D
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => { setArtifactType(artifact.category); setEditingItem(artifact); setShowArtifactForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Edit3 size={18} />
                  </button>
                  <button onClick={() => handleDeleteArtifact(artifact.id, artifact.name)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    )}

     {/* === ÉVÉNEMENTS === */}
    {activeTab === 'events' && (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Événements</h2>
          <button onClick={() => { setShowEventForm(true); setEditingItem(null); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
            <Plus size={18} /> Ajouter
          </button>
        </div>

        {showEventForm && (
          <div className="bg-white rounded-xl shadow-sm border p-6">
            <form onSubmit={handleEventSubmit} className="space-y-4">
              <input type="text" name="name" defaultValue={editingItem?.name} placeholder="Titre" required className="w-full p-3 border-2 rounded-lg" />
              <input type="date" name="date" defaultValue={editingItem?.date} required className="w-full p-3 border-2 rounded-lg" />
              <select name="status" defaultValue={editingItem?.status || 'upcoming'} className="w-full p-3 border-2 rounded-lg">
                <option value="upcoming">À venir</option>
                <option value="ongoing">En cours</option>
                <option value="past">Passé</option>
              </select>
              <div className="flex gap-3">
                <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-lg">{editingItem ? 'Mettre à jour' : 'Créer'}</button>
                <button type="button" onClick={() => setShowEventForm(false)} className="flex-1 bg-gray-200 py-3 rounded-lg">Annuler</button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-4">
          {events.map(event => (
            <div key={event.id} className="bg-white p-4 rounded-lg border flex justify-between items-center">
              <div>
                <h4 className="font-semibold">{event.name}</h4>
                <p className="text-sm text-gray-600">{new Date(event.date).toLocaleDateString()}</p>
              </div>
              <div className="flex gap-2">
                <button onClick={() => { setEditingItem(event); setShowEventForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
                  <Edit3 size={16} />
                </button>
                <button
  onClick={async () => {
    if (!window.confirm(`Supprimer "${event.name}" ?`)) return;

    try {
      await deleteEvent(event.id);
      await loadAllData(); // Rafraîchit la liste après suppression
    } catch (e) {
      alert(`Erreur : ${e.message}`);
    }
  }}
  className="p-2 text-red-600 hover:bg-red-50 rounded"
>
  <Trash2 size={16} />
</button>

              </div>
            </div>
          ))}
        </div>
      </div>
    )}

    {/* === TRADITIONS / CONTES === */}
    {activeTab === 'traditions' && (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-900">Ajouter un Conte</h2>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <form onSubmit={async (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const title = fd.get('title');
            const era = fd.get('era');
            const region = fd.get('region');
            const themes = fd.get('themes');
            const fullText = fd.get('fullText');
            const imageFile = fd.get('imageFile');
            const audioFile = fd.get('audioFile');

            if (!title) { alert('Titre requis'); return; }
            if (!(imageFile && imageFile instanceof File && imageFile.size > 0)) { alert('Image requise'); return; }

            try {
              const artifactData = {
                name: title,
                category: 'tradition',
                era: era || '',
                origin: region || '',
                links: themes ? themes.split(',').map(s => s.trim()).filter(Boolean) : [],
                fullText: fullText || '',
                description: (fullText && fullText.length > 160) ? fullText.slice(0,157) + '...' : (fullText || '')
              };
              const newArtifact = await addArtifact(artifactData);
              const artifactId = newArtifact.id;

              const updates = {};
              const imgRes = await addMedia(imageFile, 'image', artifactId);
              updates.imageId = imgRes.id;
              if (audioFile && audioFile.size > 0) {
                const audRes = await addMedia(audioFile, 'audio', artifactId);
                updates.audioId = audRes.id;
              }
              await updateArtifact(artifactId, updates);

              await loadAllData();

              e.target.reset();
              if (tradImagePreview) { URL.revokeObjectURL(tradImagePreview); setTradImagePreview(null); }
              if (tradAudioPreview) { URL.revokeObjectURL(tradAudioPreview); setTradAudioPreview(null); }
              setTradIsPlaying(false);

              alert('Conte ajoutÃ© avec succÃ¨s');
            } catch (err) {
              console.error(err);
              alert('Erreur: ' + err.message);
            }
          }} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Titre du conte</label>
                <input type="text" name="title" required className="w-full p-3 border-2 border-gray-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Epoque</label>
                <input type="text" name="era" placeholder="ex: Traditionnel" className="w-full p-3 border-2 border-gray-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Origine / Région</label>
                <input type="text" name="region" placeholder="ex: Akan, CÃ´te d'Ivoire" className="w-full p-3 border-2 border-gray-300 rounded-lg" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Thèmes (séparé par des virgules)</label>
                <input type="text" name="themes" placeholder="Sagesse, Nature, Ruse" className="w-full p-3 border-2 border-gray-300 rounded-lg" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Texte du conte</label>
              <textarea name="fullText" rows="6" className="w-full p-3 border-2 border-gray-300 rounded-lg" placeholder="RÃ©digez ici le conte..."></textarea>
            </div>

            <div className="pt-2 space-y-6">
              <h4 className="text-lg font-bold text-gray-900">Médias</h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Image (obligatoire)</label>
                  <input type="file" name="imageFile" accept="image/*" onChange={handleTradImageChange} required className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                  {tradImagePreview && (
                    <div className="bg-gray-50 p-4 rounded-lg border">
                      <span className="text-sm font-medium text-gray-700 block mb-2">Apercu</span>
                      <img src={tradImagePreview} alt="AperÃ§u conte" className="w-full h-48 object-contain rounded-lg" />
                    </div>
                  )}
                </div>
                <div className="space-y-3">
                  <label className="block text-sm font-semibold text-gray-700">Audio (optionnel)</label>
                  <input type="file" name="audioFile" accept="audio/*" onChange={handleTradAudioChange} className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                  {tradAudioPreview && (
                    <div className="bg-gray-50 p-4 rounded-lg border">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700">Apercu</span>
                        <button type="button" onClick={toggleTradAudioPlay} className="p-2 bg-green-600 text-white rounded-lg">
                          {tradIsPlaying ? 'Pause' : 'Lecture'}
                        </button>
                      </div>
                      <audio ref={tradAudioRef} src={tradAudioPreview} onEnded={() => setTradIsPlaying(false)} controls className="w-full" />
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2">
                <Save size={18} /> Ajouter le conte
              </button>
              <button type="reset" className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold" onClick={() => {
                if (tradImagePreview) { URL.revokeObjectURL(tradImagePreview); setTradImagePreview(null); }
                if (tradAudioPreview) { URL.revokeObjectURL(tradAudioPreview); setTradAudioPreview(null); }
                setTradIsPlaying(false);
              }}>
                Réinitialiser
              </button>
            </div>
          </form>
        </div>

        {editingItem?.category === 'tradition' && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Modifier le Conte</h3>
            <form onSubmit={async (e) => {
              e.preventDefault();
              const fd = new FormData(e.target);
              const title = fd.get('title');
              const era = fd.get('era');
              const region = fd.get('region');
              const themes = fd.get('themes');
              const fullText = fd.get('fullText');
              const imageFile = fd.get('imageFile');
              const audioFile = fd.get('audioFile');

              if (!title) { alert('Titre requis'); return; }
              const baseData = {
                name: title,
                category: 'tradition',
                era: era || '',
                origin: region || '',
                links: themes ? themes.split(',').map(s => s.trim()).filter(Boolean) : [],
                fullText: fullText || '',
                description: (fullText && fullText.length > 160) ? fullText.slice(0,157) + '...' : (fullText || '')
              };

              try {
                const artifactId = editingItem.id;
                await updateArtifact(artifactId, baseData);

                const updates = {};
                if (imageFile && imageFile instanceof File && imageFile.size > 0) {
                  const imgRes = await addMedia(imageFile, 'image', artifactId);
                  updates.imageId = imgRes.id;
                }
                if (audioFile && audioFile instanceof File && audioFile.size > 0) {
                  const audRes = await addMedia(audioFile, 'audio', artifactId);
                  updates.audioId = audRes.id;
                }
                if (Object.keys(updates).length > 0) {
                  await updateArtifact(artifactId, updates);
                }

                await loadAllData();
                setEditingItem(null);
                e.target.reset();
                if (tradImagePreview) { URL.revokeObjectURL(tradImagePreview); setTradImagePreview(null); }
                if (tradAudioPreview) { URL.revokeObjectURL(tradAudioPreview); setTradAudioPreview(null); }
                setTradIsPlaying(false);
                alert('Conte mis à jour avec succès');
              } catch (err) {
                console.error(err);
                alert('Erreur: ' + err.message);
              }
            }} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Titre du conte</label>
                  <input type="text" name="title" defaultValue={editingItem?.name || ''} required className="w-full p-3 border-2 border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Epoque</label>
                  <input type="text" name="era" defaultValue={editingItem?.era || ''} className="w-full p-3 border-2 border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Origine / Région</label>
                  <input type="text" name="region" defaultValue={editingItem?.origin || ''} className="w-full p-3 border-2 border-gray-300 rounded-lg" />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Thèmes (séparés par des virgules)</label>
                  <input type="text" name="themes" defaultValue={(editingItem?.links || []).join(', ')} className="w-full p-3 border-2 border-gray-300 rounded-lg" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Texte du conte</label>
                <textarea name="fullText" rows="6" className="w-full p-3 border-2 border-gray-300 rounded-lg" defaultValue={editingItem?.fullText || editingItem?.description || ''}></textarea>
              </div>
              <div className="pt-2 space-y-6">
                <h4 className="text-lg font-bold text-gray-900">Médias</h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">Image (optionnelle)</label>
                    <input type="file" name="imageFile" accept="image/*" onChange={handleTradImageChange} className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                  </div>
                  <div className="space-y-3">
                    <label className="block text-sm font-semibold text-gray-700">Audio (optionnel)</label>
                    <input type="file" name="audioFile" accept="audio/*" onChange={handleTradAudioChange} className="w-full p-3 border-2 border-gray-300 rounded-lg text-sm" />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold flex items-center justify-center gap-2">
                  <Save size={18} /> Mettre à jour le conte
                </button>
                <button type="button" onClick={() => setEditingItem(null)} className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-lg font-semibold">
                  Annuler
                </button>
              </div>
            </form>
          </div>
        )}

        <div className="space-y-3">
          <h3 className="text-lg font-semibold">Contes existants</h3>
          {artifacts.filter(a => a.category === 'tradition').length === 0 ? (
            <p className="text-gray-500">Aucun conte pour le moment.</p>
          ) : (
            artifacts.filter(a => a.category === 'tradition').map(a => (
              <div key={a.id} className="bg-white rounded-xl border p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">{a.name}</p>
                  <p className="text-sm text-gray-600">{a.era || 'Ã‰poque inconnue'} et {a.origin || 'Origine inconnue'}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => setEditingItem(a)} className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg">
                    <Edit3 size={18} />
                  </button>
                  <button onClick={() => handleDeleteArtifact(a.id, a.name)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    )}

    {/* === IMPORT/EXPORT === */}
    {activeTab === 'data' && (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Import / Export</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border">
            <h3 className="text-lg font-semibold mb-4">Exporter</h3>
            <button onClick={handleExport} className="w-full bg-green-600 text-white py-3 rounded-lg flex items-center justify-center gap-2">
              <Download size={18} /> Télécharger JSON
            </button>
          </div>
          <div className="bg-white p-6 rounded-xl border">
            <h3 className="text-lg font-semibold mb-4">Importer</h3>
            {showImport ? (
              <div>
                <input type="file" accept=".json" onChange={e => e.target.files[0] && handleImport(e.target.files[0])} className="w-full p-3 border-2 rounded-lg mb-4" />
                <button onClick={() => setShowImport(false)} className="w-full py-3 border-2 text-gray-700 rounded-lg">Annuler</button>
              </div>
            ) : (
              <button onClick={() => setShowImport(true)} className="w-full bg-blue-600 text-white py-3 rounded-lg flex items-center justify-center gap-2">
                <Upload size={18} /> Importer JSON
              </button>
            )}
          </div>
        </div>
      </div>
    )}

    {/* === PARAMÃˆTRES === */}
    {activeTab === 'settings' && (
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-gray-900">Paramètres</h2>
        <div className="bg-white p-6 rounded-lg border">
          <h3 className="font-semibold text-lg mb-4">Changer le mot de passe</h3>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <input type="password" name="oldPassword" placeholder="Ancien" required className="w-full p-3 border-2 rounded-lg" />
            <input type="password" name="newPassword" placeholder="Nouveau" required minLength={6} className="w-full p-3 border-2 rounded-lg" />
            <input type="password" name="confirmPassword" placeholder="Confirmer" required minLength={6} className="w-full p-3 border-2 rounded-lg" />
            <button type="submit" className="bg-blue-600 text-white px-6 py-3 rounded-lg flex items-center gap-2">
              <Save size={18} /> Changer
            </button>
          </form>
        </div>
      </div>
    )}

     {/* === UTILISATEURS (SUPERADMIN) === */}
    {activeTab === 'users' && adminUser?.role === 'superadmin' && (
      <UserManagement
        onAddUser={addUser}
        onUpdateUser={updateUser}
        onDeleteUser={deleteUser}
        getAllUsers={getAllUsers}
      />
    )}
  </div>
);
};

// === GESTION UTILISATEURS ===
const UserManagement = ({ onAddUser, onUpdateUser, onDeleteUser, getAllUsers }) => {
const [users, setUsers] = useState([]);
const [showForm, setShowForm] = useState(false);
const [editingUser, setEditingUser] = useState(null);

useEffect(() => { loadUsers(); }, []);

const loadUsers = async () => {
  try {
    const data = await getAllUsers();
    setUsers(data);
  } catch (e) { alert('Erreur chargement'); }
};

const handleSubmit = async (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const userData = {
    username: formData.get('username'),
    password: formData.get('password'),
    role: formData.get('role'),
    email: formData.get('email')
  };

  try {
    if (editingUser) {
      await onUpdateUser(editingUser.id, userData);
      alert('Utilisateur modifié');
    } else {
      await onAddUser(userData);
      alert('Utilisateur ajouté');
    }
    setShowForm(false); setEditingUser(null); loadUsers(); e.target.reset();
  } catch (e) { alert('Erreur: ' + e.message); }
};

return (
  <div className="space-y-6">
    <div className="flex justify-between items-center">
      <h2 className="text-2xl font-bold text-gray-900">Utilisateurs</h2>
      <button onClick={() => { setShowForm(true); setEditingUser(null); }} className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg">
        <Plus size={18} /> Ajouter
      </button>
    </div>

    {showForm && (
      <div className="bg-white p-6 rounded-xl border">
        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" name="username" defaultValue={editingUser?.username} placeholder="Nom" required className="w-full p-3 border-2 rounded-lg" />
          <input type="password" name="password" placeholder={editingUser ? "Nouveau mot de passe" : "Mot de passe"} {...(!editingUser && { required: true })} className="w-full p-3 border-2 rounded-lg" />
          <input type="email" name="email" defaultValue={editingUser?.email} placeholder="Email" className="w-full p-3 border-2 rounded-lg" />
          <select name="role" defaultValue={editingUser?.role || 'admin'} className="w-full p-3 border-2 rounded-lg">
            <option value="admin">Admin</option>
            <option value="superadmin">Super Admin</option>
          </select>
          <div className="flex gap-3">
            <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-lg">
              {editingUser ? 'Mettre A jour' : 'Créer'}
            </button>
            <button type="button" onClick={() => setShowForm(false)} className="flex-1 bg-gray-200 py-3 rounded-lg">
              Annuler
            </button>
          </div>
        </form>
      </div>
    )}

    <div className="space-y-3">
      {users.map(user => (
        <div key={user.id} className="bg-white p-4 rounded-lg border flex justify-between items-center">
          <div>
            <p className="font-semibold">{user.username}</p>
            <p className="text-sm text-gray-600">{user.role} et {user.email}</p>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setEditingUser(user); setShowForm(true); }} className="p-2 text-blue-600 hover:bg-blue-50 rounded">
              <Edit3 size={16} />
            </button>
            <button onClick={() => onDeleteUser(user.id)} className="p-2 text-red-600 hover:bg-red-50 rounded">
              <Trash2 size={16} />
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);
};

AdminModuleReal.propTypes = {
artifacts: PropTypes.array.isRequired,
events: PropTypes.array.isRequired,
stats: PropTypes.object.isRequired,
addArtifact: PropTypes.func.isRequired,
updateArtifact: PropTypes.func.isRequired,
deleteArtifact: PropTypes.func.isRequired,
addEvent: PropTypes.func.isRequired,
updateEvent: PropTypes.func.isRequired,
deleteEvent: PropTypes.func.isRequired,
exportData: PropTypes.func.isRequired,
importData: PropTypes.func.isRequired,
adminUser: PropTypes.object,
onLogout: PropTypes.func.isRequired,
changePassword: PropTypes.func.isRequired,
activeTab: PropTypes.string,
onChangeTab: PropTypes.func,
addUser: PropTypes.func,
updateUser: PropTypes.func,
deleteUser: PropTypes.func,
getAllUsers: PropTypes.func,
addMedia: PropTypes.func.isRequired,
refreshArtifact: PropTypes.func.isRequired,
loadAllData: PropTypes.func.isRequired  // Ajoute
};

export default AdminModuleReal;




