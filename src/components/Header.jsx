import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Bell,
  Globe,
  ChevronDown,
  Smartphone,
  Zap,
  User,
  Search as SearchIcon,
  LogOut,
  Shield,
  Settings
} from 'lucide-react';

const Header = ({
  currentModule,
  userRole,
  adminMode,
  arSession,
  stats,
  setAdminMode,
  setUserRole,
  adminUser,
  onAdminLogout
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  const moduleTitles = {
    home: '🏛️ Accueil & Orientation',
    instruments: '🎵 Instruments Traditionnels',
    masks: '🎭 Masques & Sculptures',
    tradition: '📖 Traditions & Histoire',
    events: '📅 Événements Culturels',
    admin: '⚙️ Administration'
  };

  const getModuleColor = (module) => {
    const colors = {
      home: 'from-amber-500 to-orange-600',
      instruments: 'from-blue-500 to-blue-600',
      masks: 'from-purple-500 to-purple-600',
      tradition: 'from-green-500 to-green-600',
      events: 'from-orange-500 to-red-600',
      admin: 'from-red-500 to-red-600'
    };
    return colors[module] || 'from-gray-500 to-gray-600';
  };

  // ✅ GESTION DÉCONNEXION AMÉLIORÉE
  const handleLogout = () => {
    if (adminMode && onAdminLogout) {
      onAdminLogout(); // Déconnexion admin sécurisée
    } else {
      setUserRole('visiteur');
      setAdminMode(false);
    }
    setShowUserMenu(false);
  };

  // ✅ GESTION TOGGLE ADMIN
  const handleToggleAdmin = () => {
    if (adminMode && onAdminLogout) {
      onAdminLogout();
    } else {
      // Pour activer le mode admin, ça se fait via la sidebar
      setShowUserMenu(false);
    }
  };

  return (
    <header className="fixed top-0 right-0 md:left-80 w-full md:w-[calc(100%-20rem)] bg-white shadow-lg border-b-2 border-gray-200 z-40">
      <div className="max-w-full px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Titre du module actuel - MÊME CODE */}
          <div className="flex items-center gap-4">
            <div className={`px-3 py-2 rounded-lg bg-gradient-to-r ${getModuleColor(currentModule)} text-white font-bold whitespace-nowrap text-sm md:text-base`}>
              {moduleTitles[currentModule] || 'Module'}
            </div>

            {/* Stats rapides - MÊME CODE */}
            <div className="hidden lg:flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1 text-blue-600 bg-blue-50 px-3 py-2 rounded-lg">
                <Zap size={14} />
                <span>{stats.arSessions || 0} AR</span>
              </div>
              <div className="flex items-center gap-1 text-green-600 bg-green-50 px-3 py-2 rounded-lg">
                <User size={14} />
                <span>{stats.totalVisits || 0} visites</span>
              </div>
              {/* ✅ STATUT ADMIN (NOUVEAU) */}
              {adminMode && (
                <div className="flex items-center gap-1 text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                  <Shield size={14} />
                  <span className="font-semibold">ADMIN</span>
                </div>
              )}
            </div>
          </div>

          {/* Actions utilisateur - MÊME STRUCTURE AMÉLIORÉE */}
          <div className="flex items-center gap-2 md:gap-4">
            {/* Notifications - MÊME CODE */}
            <button className="relative p-2 text-gray-600 hover:text-gray-900 transition rounded-lg hover:bg-gray-100">
              <Bell size={20} />
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center font-bold">
                3
              </span>
            </button>

            {/* Mode AR - MÊME CODE */}
            {arSession && (
              <div className="hidden md:flex items-center gap-2 bg-green-100 px-3 py-2 rounded-lg">
                <Smartphone size={16} className="text-green-600" />
                <span className="text-xs font-semibold text-green-800">AR Active</span>
              </div>
            )}

            {/* Langue - MÊME CODE */}
            <div className="hidden sm:flex items-center gap-1 text-gray-600 bg-gray-100 px-3 py-2 rounded-lg">
              <Globe size={18} />
              <span className="text-sm font-semibold">FR</span>
              <ChevronDown size={14} />
            </div>

            {/* ✅ PROFIL UTILISATEUR AMÉLIORÉ */}
            <div className="relative">
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2 md:gap-3 hover:bg-gray-100 px-2 md:px-3 py-2 rounded-lg transition"
              >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  adminMode 
                    ? 'bg-gradient-to-r from-red-500 to-red-600' 
                    : 'bg-gradient-to-r from-blue-500 to-blue-600'
                }`}>
                  {adminMode ? (
                    <Shield size={20} className="text-white" />
                  ) : (
                    <User size={20} className="text-white" />
                  )}
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-sm font-semibold text-gray-900 capitalize">
                    {adminUser?.username || userRole}
                  </p>
                  {adminMode ? (
                    <p className="text-xs text-red-600 font-bold flex items-center gap-1">
                      <Shield size={12} />
                      Mode Admin
                      {adminUser?.role === 'superadmin' && ' • Super Admin'}
                    </p>
                  ) : (
                    <p className="text-xs text-gray-500">Utilisateur</p>
                  )}
                </div>
                <ChevronDown size={16} className="text-gray-400 hidden md:block" />
              </button>

              {/* ✅ MENU DÉROULANT AMÉLIORÉ */}
              {showUserMenu && (
                <>
                  <div 
                    className="fixed inset-0 z-40"
                    onClick={() => setShowUserMenu(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
                    
                    {/* Section Info Utilisateur */}
                    <div className="px-4 py-3 border-b">
                      <p className="text-sm font-semibold text-gray-700">Connecté en tant que:</p>
                      <p className="text-lg font-bold text-blue-600 capitalize">
                        {adminUser?.username || userRole}
                      </p>
                      {adminUser && (
                        <div className="mt-1 space-y-1">
                          <p className="text-xs text-gray-600">
                            <strong>Rôle:</strong> <span className="capitalize">{adminUser.role}</span>
                          </p>
                          <p className="text-xs text-gray-600">
                            <strong>Email:</strong> {adminUser.email || 'Non spécifié'}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Section Actions Admin */}
                    {adminMode && (
                      <>
                        <div className="px-4 py-2 border-b">
                          <p className="text-xs font-semibold text-gray-500 mb-2">ACTIONS ADMIN</p>
                          <button
                            onClick={() => {
                              setShowUserMenu(false);
                              // Navigation vers paramètres admin
                            }}
                            className="w-full text-left px-2 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded flex items-center gap-2"
                          >
                            <Settings size={14} />
                            Paramètres Admin
                          </button>
                        </div>
                        
                        <button
                          onClick={handleToggleAdmin}
                          className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 font-semibold flex items-center gap-2"
                        >
                          <LogOut size={16} />
                          Quitter Mode Admin
                        </button>
                      </>
                    )}
                    
                    {/* Séparateur */}
                    <div className="border-t"></div>

                    {/* Déconnexion générale */}
                    <button
                      onClick={handleLogout}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 flex items-center gap-2"
                    >
                      <LogOut size={16} />
                      {adminMode ? 'Déconnexion Admin' : 'Déconnexion'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Barre de recherche rapide dans header - MÊME CODE */}
        <div className="mt-4">
          <div className="relative max-w-md">
            <input
              type="text"
              placeholder={`Rechercher dans ${moduleTitles[currentModule]?.toLowerCase() || 'le musée'}...`}
              className="w-full pl-12 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none text-sm md:text-base transition-all"
            />
            <SearchIcon className="absolute left-4 top-3.5 text-gray-400" size={20} />
          </div>
        </div>
      </div>
    </header>
  );
};

Header.propTypes = {
  currentModule: PropTypes.string.isRequired,
  userRole: PropTypes.string.isRequired,
  adminMode: PropTypes.bool.isRequired,
  arSession: PropTypes.bool.isRequired,
  stats: PropTypes.shape({
    arSessions: PropTypes.number,
    totalVisits: PropTypes.number
  }).isRequired,
  setAdminMode: PropTypes.func.isRequired,
  setUserRole: PropTypes.func.isRequired,
  adminUser: PropTypes.object, // ✅ NOUVELLE PROP
  onAdminLogout: PropTypes.func // ✅ NOUVELLE PROP
};

export default Header;