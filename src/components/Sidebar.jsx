import React from 'react';
import PropTypes from 'prop-types';
import {
  Home,
  Music,
  BookOpen,
  Calendar,
  Settings,
  X,
  User,
  Landmark,
  Zap,
  LogOut
} from 'lucide-react';

const Sidebar = ({
  currentModule,
  setCurrentModule,
  sidebarOpen,
  setSidebarOpen,
  adminMode,
  setAdminMode,
  userRole,
  setUserRole,
  arSession,
  onToggleAdminMode // ✅ UTILISER LA PROP
}) => {
  const navItems = [
    { id: 'home', icon: Home, label: 'Accueil', color: 'from-amber-500 to-orange-600' },
    { id: 'instruments', icon: Music, label: 'Instruments AR', color: 'from-blue-500 to-blue-600' },
    { id: 'masks', icon: Landmark, label: 'Masques', color: 'from-purple-500 to-purple-600' },
    { id: 'tradition', icon: BookOpen, label: 'Traditions', color: 'from-green-500 to-green-600' },
    { id: 'events', icon: Calendar, label: 'Événements', color: 'from-orange-500 to-red-600' },
    ...(adminMode ? [{ id: 'admin', icon: Settings, label: 'Administration', color: 'from-red-500 to-red-600' }] : [])
  ];

  const handleRoleChange = (newRole) => {
    setUserRole(newRole);
    if (newRole === 'admin' && !adminMode && onToggleAdminMode) {
      onToggleAdminMode(); // Déclencher l'auth
    } else if (newRole !== 'admin' && adminMode) {
      setAdminMode(false);
      setCurrentModule('home');
    }
  };

  return (
    <>
      {/* Overlay mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed left-0 top-0 h-screen w-80 bg-white shadow-2xl z-50 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:translate-x-0 flex flex-col overflow-hidden`}
      >
        {/* Header Sidebar */}
        <div className="p-6 border-b bg-gradient-to-r from-amber-50 to-orange-50">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-gray-800 flex items-center gap-2">
              🏛️ Musée Virtuel
            </h2>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden text-gray-500 hover:text-gray-700 transition"
            >
              <X size={24} />
            </button>
          </div>

          {/* Statut utilisateur et AR */}
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 bg-gradient-to-r from-blue-50 to-indigo-50 p-3 rounded-lg">
              <User size={18} className="text-blue-600" />
              <span className="text-sm font-semibold text-gray-700 capitalize">
                {userRole}
              </span>
            </div>
            {arSession && (
              <div className="flex items-center gap-2 bg-gradient-to-r from-green-50 to-emerald-50 p-2 rounded-lg">
                <Zap size={16} className="text-green-600" />
                <span className="text-xs font-semibold text-green-700">AR Active</span>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 space-y-1 flex-1 overflow-y-auto">
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => {
                setCurrentModule(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 p-4 rounded-xl transition-all duration-200 group ${
                currentModule === item.id
                  ? `bg-gradient-to-r ${item.color} text-white shadow-lg transform scale-105`
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900 hover:shadow-md'
              }`}
            >
              <item.icon size={20} className={currentModule === item.id ? 'opacity-100' : 'opacity-70'} />
              <span className="font-semibold">{item.label}</span>
              {currentModule === item.id && (
                <div className="ml-auto w-2 h-2 bg-white rounded-full"></div>
              )}
            </button>
          ))}
        </nav>

        {/* Fonctionnalités AR */}
        {currentModule === 'instruments' && (
          <div className="p-4 border-t bg-gradient-to-r from-blue-50 to-blue-100 border-b">
            <h3 className="font-bold text-sm text-blue-800 mb-3">Réalité Augmentée</h3>
            <div className="space-y-2 text-xs">
              <p className="text-blue-700">✓ Sons interactifs</p>
              <p className="text-blue-700">✓ Compatible mobile</p>
              <p className="text-blue-700">✓ Rotation 360°</p>
            </div>
          </div>
        )}

        {/* Footer - Rôles utilisateur et Admin */}
        <div className="p-4 border-t bg-gray-50 space-y-3">
          {/* Sélecteur de rôle */}
          <div>
            <label className="text-xs font-bold text-gray-700 block mb-2">Rôle Utilisateur</label>
            <div className="space-y-2">
              {['visiteur', 'chercheur', 'admin'].map(role => (
                <button
                  key={role}
                  onClick={() => handleRoleChange(role)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition ${
                    userRole === role
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  {role.charAt(0).toUpperCase() + role.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Bouton Admin */}
          <button
            onClick={onToggleAdminMode} // ✅ UTILISER LA PROP
            className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg transition-all font-semibold ${
              adminMode
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gradient-to-r from-amber-500 to-orange-600 text-white hover:shadow-lg'
            }`}
          >
            {adminMode ? (
              <>
                <LogOut size={18} />
                Quitter Mode Admin
              </>
            ) : (
              <>
                <Settings size={18} />
                Activer Mode Admin
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
};

Sidebar.propTypes = {
  currentModule: PropTypes.string.isRequired,
  setCurrentModule: PropTypes.func.isRequired,
  sidebarOpen: PropTypes.bool.isRequired,
  setSidebarOpen: PropTypes.func.isRequired,
  adminMode: PropTypes.bool.isRequired,
  setAdminMode: PropTypes.func.isRequired,
  userRole: PropTypes.string.isRequired,
  setUserRole: PropTypes.func.isRequired,
  arSession: PropTypes.bool.isRequired,
  onToggleAdminMode: PropTypes.func // ✅ PROP REQUISE
};

export default Sidebar;