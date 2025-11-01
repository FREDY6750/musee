// ========================================
// components/admin/AdminAuth.jsx - AUTHENTIFICATION ADMIN
// ========================================
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Lock, User, Eye, EyeOff, AlertCircle, CheckCircle } from 'lucide-react';

const AdminAuth = ({ onLogin, onClose }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      console.log('🔐 Tentative de connexion admin...');
      const session = await onLogin(username, password);
      console.log('✅ Connexion admin réussie');
    } catch (err) {
      console.error('❌ Erreur connexion admin:', err);
      setError(err.message || 'Erreur de connexion');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setUsername('');
    setPassword('');
    setError('');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full transform transition-all">
        {/* Header */}
        <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 rounded-t-xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white bg-opacity-20 rounded-lg">
                <Lock size={24} className="text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">Accès Administrateur</h2>
                <p className="text-red-100 text-sm">Accès sécurisé au panel admin</p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="text-white hover:text-red-200 transition p-1"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Username Field */}
          <div>
            <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700">
              <User size={16} className="text-blue-500" />
              Nom d'utilisateur
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="admin"
              className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all"
              required
              disabled={loading}
            />
          </div>

          {/* Password Field */}
          <div>
            <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700">
              <Lock size={16} className="text-green-500" />
              Mot de passe
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full p-3 border-2 border-gray-200 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent outline-none transition-all pr-12"
                required
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3 text-gray-400 hover:text-gray-600 transition"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-red-700">
              <AlertCircle size={18} />
              <span className="text-sm font-medium">{error}</span>
            </div>
          )}

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-700 mb-1">
              <CheckCircle size={16} />
              <span className="text-sm font-semibold">Comptes par défaut</span>
            </div>
            <div className="text-xs text-blue-600 space-y-1">
              <p><strong>Super Admin:</strong> admin / admin123</p>
              <p><strong>Curateur:</strong> curator / curator123</p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={handleReset}
              disabled={loading}
              className="flex-1 py-3 px-4 border-2 border-gray-300 text-gray-700 rounded-lg font-semibold hover:bg-gray-50 transition disabled:opacity-50"
            >
              Effacer
            </button>
            <button
              type="submit"
              disabled={loading || !username || !password}
              className="flex-1 py-3 px-4 bg-gradient-to-r from-red-500 to-red-600 text-white rounded-lg font-semibold hover:shadow-lg transition transform hover:scale-105 disabled:opacity-50 disabled:transform-none disabled:hover:shadow-none"
            >
              {loading ? (
                <div className="flex items-center justify-center gap-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Connexion...
                </div>
              ) : (
                'Se Connecter'
              )}
            </button>
          </div>
        </form>

        {/* Security Footer */}
        <div className="bg-gray-50 border-t border-gray-200 p-4 rounded-b-xl">
          <div className="flex items-center justify-between text-xs text-gray-500">
            <span>🔒 Session sécurisée</span>
            <span>🏛️ Musée Virtuel</span>
          </div>
        </div>
      </div>
    </div>
  );
};

AdminAuth.propTypes = {
  onLogin: PropTypes.func.isRequired,
  onClose: PropTypes.func
};

export default AdminAuth;