// ========================================
// App.jsx - VERSION HARMONISÉE SANS DOUBLON
// ========================================
import React, { useState } from 'react';
import { Menu } from 'lucide-react';

// Composants de base
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Modules standards
import HomeModule from './modules/HomeModule';
import MasksModule from './modules/MasksModule';
import TraditionModule from './modules/TraditionModule';
import EventsModule from './modules/EventsModule';

// Modules avec features réelles
import InstrumentsModuleReal from './modules/InstrumentsModuleReal';
import AdminModuleReal from './modules/AdminModuleReal';

// Nouveaux composants Admin
import AdminAuth from './components/admin/AdminAuth';

// Hook avec vraie persistance
import { useMuseumDataReal } from './hooks/useMuseumDataReal';

function App() {
  // State management - MÊME STRUCTURE QU'AVANT
  const [currentModule, setCurrentModule] = useState('home');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminMode, setAdminMode] = useState(false);
  const [userRole, setUserRole] = useState('visiteur');

  // ✅ NOUVEAUX STATES POUR AUTHENTIFICATION
  const [showAdminAuth, setShowAdminAuth] = useState(false);
  const [adminUser, setAdminUser] = useState(null);
  const [activeAdminTab, setActiveAdminTab] = useState('dashboard'); // 'dashboard', 'users', 'settings'

  // Hook avec toutes les features réelles - MÊME UTILISATION
  const {
    artifacts,
    events,
    stats,
    loading,
    audioPlaying,
    setAudioPlaying,
    arSession,
    setArSession,
    expandedArtifact,
    setExpandedArtifact,
    addArtifact,
    updateArtifact,
    deleteArtifact,
    addEvent,
    updateEvent,
    deleteEvent,
    addMedia,
    exportData,
    importData,
    // ✅ NOUVELLES FONCTIONS AUTH
    login,
    logout,
    isAuthenticated,
    getCurrentUser,
    addUser,
    getAllUsers,
    updateUser,
    deleteUser,
    changePassword,
    refreshArtifact,
    loadData: loadAllData
  } = useMuseumDataReal();

  // ✅ GESTION AUTHENTIFICATION ADMIN
  const handleAdminLogin = async (username, password) => {
    try {
      console.log('🔐 Tentative connexion admin...');
      const session = await login(username, password);
      setAdminUser(session.user);
      setAdminMode(true);
      setUserRole('admin');
      setCurrentModule('admin');
      setShowAdminAuth(false);
      console.log('✅ Admin connecté:', session.user.username);
      return session;
    } catch (error) {
      console.error('❌ Erreur connexion admin:', error);
      throw error;
    }
  };

  const handleAdminLogout = () => {
    console.log('🔒 Déconnexion admin...');
    logout();
    setAdminUser(null);
    setAdminMode(false);
    setUserRole('visiteur');
    setCurrentModule('home');
    setActiveAdminTab('dashboard');
    console.log('✅ Admin déconnecté');
  };

  // ✅ TOGGLE ADMIN MODE - MÊME LOGIQUE AMÉLIORÉE
  const handleToggleAdminMode = () => {
    if (adminMode) {
      handleAdminLogout();
    } else {
      // Si déjà authentifié, activer directement
      if (isAuthenticated()) {
        const user = getCurrentUser();
        setAdminUser(user);
        setAdminMode(true);
        setUserRole('admin');
        setCurrentModule('admin');
        console.log('✅ Mode admin activé (session existante)');
      } else {
        // Sinon afficher l'authentification
        setShowAdminAuth(true);
        console.log('🔄 Affichage formulaire auth admin');
      }
    }
  };

  // ✅ SETUP ROLE - MÊME FONCTION AMÉLIORÉE
  const setupRole = (role) => {
    setUserRole(role);
    if (role === 'admin') {
      if (isAuthenticated()) {
        const user = getCurrentUser();
        setAdminUser(user);
        setAdminMode(true);
        setCurrentModule('admin');
        console.log('✅ Rôle admin activé (session existante)');
      } else {
        setShowAdminAuth(true);
        console.log('🔄 Auth requis pour rôle admin');
      }
    } else {
      setAdminMode(false);
      if (currentModule === 'admin') {
        setCurrentModule('home');
      }
    }
  };

  // Loading initial - MÊME AFFICHAGE
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Initialisation du musée...</p>
          <p className="text-sm text-gray-500 mt-2">Chargement de la base de données</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ✅ MODAL AUTHENTIFICATION ADMIN */}
      {showAdminAuth && (
        <AdminAuth
          onLogin={handleAdminLogin}
          onClose={() => setShowAdminAuth(false)}
        />
      )}

      {/* Hamburger mobile - MÊME CODE */}
      {!sidebarOpen && (
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden fixed top-6 left-6 z-50 bg-gradient-to-r from-amber-600 to-orange-600 text-white p-2 rounded-lg shadow-lg"
        >
          <Menu size={24} />
        </button>
      )}

      {/* Sidebar - MÊME COMPOSANT AVEC NOUVELLES PROPS */}
      <Sidebar
        currentModule={currentModule}
        setCurrentModule={setCurrentModule}
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
        adminMode={adminMode}
        setAdminMode={setAdminMode}
        userRole={userRole}
        setUserRole={setUserRole}
        setupRole={setupRole}
        arSession={arSession}
        onToggleAdminMode={handleToggleAdminMode} // ✅ NOUVELLE PROP
      />

      {/* Header - MÊME COMPOSANT AVEC INFOS ADMIN */}
      <Header
        currentModule={currentModule}
        userRole={userRole}
        adminMode={adminMode}
        arSession={arSession}
        stats={stats}
        setAdminMode={setAdminMode}
        setUserRole={setUserRole}
        adminUser={adminUser} // ✅ NOUVELLE PROP
        onAdminLogout={handleAdminLogout} // ✅ NOUVELLE PROP
      />

      {/* Main Content - MÊME STRUCTURE */}
      <main className="pt-40 ml-0 md:ml-80 p-6 pb-12 min-h-screen bg-gray-50">
        
        {/* ✅ Home Module - Gère sa propre recherche en interne */}
        {currentModule === 'home' && (
          <HomeModule
            artifacts={artifacts}
            events={events}
          />
        )}

        {/* ✅ Instruments Module - Gère sa propre recherche en interne */}
        {currentModule === 'instruments' && (
          <InstrumentsModuleReal
            artifacts={artifacts}
            expandedArtifact={expandedArtifact}
            setExpandedArtifact={setExpandedArtifact}
            audioPlaying={audioPlaying}
            setAudioPlaying={setAudioPlaying}
            setArSession={setArSession}
          />
        )}

        {/* Masks Module */}
        {currentModule === 'masks' && (
          <MasksModule
            artifacts={artifacts}
            expandedArtifact={expandedArtifact}
            setExpandedArtifact={setExpandedArtifact}
          />
        )}

        {/* Tradition Module */}
        {currentModule === 'tradition' && (
          <TraditionModule
            artifacts={artifacts}
            setExpandedArtifact={setExpandedArtifact}
          />
        )}

        {/* Events Module */}
        {currentModule === 'events' && (
          <EventsModule 
            events={events}
            onRegister={(event) => {
              console.log('Inscription à:', event.title);
              alert(`✅ Inscription confirmée pour: ${event.title}`);
            }}
          />
        )}

        {/* ✅ Admin Module - VERSION CORRIGÉE ET OPTIMISÉE */}
        {adminMode && currentModule === 'admin' && (
          <AdminModuleReal
            artifacts={artifacts}
            events={events}
            stats={stats}
            addArtifact={addArtifact}
            updateArtifact={updateArtifact}
            deleteArtifact={deleteArtifact}
            addEvent={addEvent}
            updateEvent={updateEvent}
            deleteEvent={deleteEvent}
            exportData={exportData}
            importData={importData}
            adminUser={adminUser}
            onLogout={handleAdminLogout}
            changePassword={changePassword}
            activeTab={activeAdminTab}
            onChangeTab={setActiveAdminTab}
            addUser={addUser}
            updateUser={updateUser}
            deleteUser={deleteUser}
            getAllUsers={getAllUsers}
            addMedia={addMedia}  // Ajoute ça
            refreshArtifact={refreshArtifact} // Ajoute ça
            loadAllData={loadAllData} 
          />
        )}
      </main>

      {/* Notification de session AR - MÊME CODE */}
      {arSession && (
        <div className="fixed bottom-6 right-6 bg-green-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 z-50 animate-pulse">
          <span className="text-xl">📱</span>
          <span className="font-semibold">Session AR Active</span>
        </div>
      )}

      {/* Notification de chargement audio - MÊME CODE */}
      {audioPlaying && (
        <div className="fixed bottom-6 left-6 md:left-auto md:right-6 bg-blue-600 text-white px-6 py-3 rounded-lg shadow-lg flex items-center gap-2 z-40">
          <span className="text-xl">🎵</span>
          <span className="font-semibold">Lecture en cours...</span>
        </div>
      )}

      {/* ✅ NOTIFICATION ADMIN (NOUVEAU) */}
      {adminMode && (
        <div className="fixed top-20 right-6 bg-red-600 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 z-50">
          <span className="text-xl">⚙️</span>
          <span className="font-semibold">Mode Admin Actif</span>
          <span className="text-xs bg-red-800 px-2 py-1 rounded">
            {adminUser?.username}
          </span>
        </div>
      )}
    </div>
  );
}

export default App;