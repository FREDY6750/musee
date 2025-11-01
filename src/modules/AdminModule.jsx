// ========================================
// modules/AdminModule.jsx (CORRIGÉ)
// ========================================
import React, { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Settings,
  Database,
  Users,
  BarChart3,
  Edit2,
  Trash2,
  Save,
  Upload,
  Download,
  AlertTriangle,
  Volume2
} from 'lucide-react';

const AdminModule = ({
  artifacts,
  events,
  feedback,
  stats,
  addArtifact,
  updateArtifact,
  deleteArtifact,
  setAdminMode
}) => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newArtifact, setNewArtifact] = useState({
    name: '',
    category: 'instruments',
    era: 'Traditionnel',
    description: '',
    image: '',
    audio: '',
    model: ''
  });
  const [editingArtifact, setEditingArtifact] = useState(null);

  const tabs = [
    { id: 'dashboard', icon: BarChart3, label: 'Tableau de Bord' },
    { id: 'artifacts', icon: Database, label: 'Artefacts' },
    { id: 'users', icon: Users, label: 'Utilisateurs' },
    { id: 'upload', icon: Upload, label: 'Upload Médias' },
    { id: 'export', icon: Download, label: 'Export' }
  ];

  const handleAddArtifact = (e) => {
    e.preventDefault();
    addArtifact(newArtifact);
    setNewArtifact({
      name: '',
      category: 'instruments',
      era: 'Traditionnel',
      description: '',
      image: '',
      audio: '',
      model: ''
    });
  };

  const handleEditArtifact = (artifact) => {
    setEditingArtifact(artifact);
    setNewArtifact(artifact);
  };

  const handleDeleteArtifact = (id) => {
    if (window.confirm('Supprimer cet artefact ?')) {
      deleteArtifact(id);
    }
  };

  const handleSaveChanges = () => {
    if (editingArtifact) {
      updateArtifact(editingArtifact.id, newArtifact);
    }
    setEditingArtifact(null);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Header Admin */}
      <div className="bg-gradient-to-r from-red-900 via-red-800 to-red-700 text-white p-10 rounded-xl shadow-2xl">
        <div className="flex items-center justify-between">
          <h1 className="text-4xl font-black flex items-center gap-3">
            <Settings size={40} />
            Panneau d&rsquo;Administration
          </h1>
          <button
            onClick={() => setAdminMode(false)}
            className="bg-white text-red-700 px-6 py-3 rounded-lg font-bold hover:bg-gray-100 transition"
          >
            Retour Visiteur
          </button>
        </div>
        <p className="text-red-100 mt-2">Gestion complète du musée virtuel et des expériences AR</p>
      </div>

      {/* Navigation des onglets */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <nav className="flex bg-gray-50 border-b overflow-x-auto">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-red-500 to-red-600 text-white shadow-lg'
                  : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <tab.icon size={20} />
              {tab.label}
            </button>
          ))}
        </nav>

        {/* Contenu des onglets */}
        <div className="p-6">
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-xl text-center shadow-lg">
                <div className="text-4xl font-black mb-2">{artifacts.length}</div>
                <p className="text-blue-100 font-semibold">Artefacts</p>
                <p className="text-sm text-blue-200 mt-2">+{Math.floor(Math.random() * 5)} aujourd&rsquo;hui</p>
              </div>
              <div className="bg-gradient-to-br from-green-500 to-green-700 text-white p-6 rounded-xl text-center shadow-lg">
                <div className="text-4xl font-black mb-2">{events.length}</div>
                <p className="text-green-100 font-semibold">Événements</p>
              </div>
              <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white p-6 rounded-xl text-center shadow-lg">
                <div className="text-4xl font-black mb-2">{feedback.length}</div>
                <p className="text-purple-100 font-semibold">Feedbacks</p>
              </div>
              <div className="bg-gradient-to-br from-orange-500 to-red-700 text-white p-6 rounded-xl text-center shadow-lg">
                <div className="text-4xl font-black mb-2">{stats.totalVisits}</div>
                <p className="text-orange-100 font-semibold">Visites Totales</p>
              </div>

              {/* Graphiques simulés */}
              <div className="md:col-span-4 bg-gray-50 p-6 rounded-xl">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <BarChart3 size={20} className="text-gray-700" />
                  Statistiques AR
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-3xl font-black text-blue-600">1,240</p>
                    <p className="text-sm text-gray-600">Sessions AR</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-3xl font-black text-green-600">89%</p>
                    <p className="text-sm text-gray-600">Taux satisfaction</p>
                  </div>
                  <div className="bg-white p-4 rounded-lg shadow">
                    <p className="text-3xl font-black text-purple-600">2.3min</p>
                    <p className="text-sm text-gray-600">Temps moyen AR</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'artifacts' && (
            <div className="space-y-6">
              {/* Formulaire ajout/modification */}
              <div className="bg-gray-50 p-6 rounded-xl">
                <h3 className="text-xl font-bold mb-4">
                  {editingArtifact ? '✏️ Modifier' : '➕ Ajouter'} Artefact
                </h3>
                <form onSubmit={editingArtifact ? handleSaveChanges : handleAddArtifact} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Nom de l&rsquo;artefact"
                    value={newArtifact.name}
                    onChange={(e) => setNewArtifact({ ...newArtifact, name: e.target.value })}
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                    required
                  />
                  <select
                    value={newArtifact.category}
                    onChange={(e) => setNewArtifact({ ...newArtifact, category: e.target.value })}
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  >
                    <option value="instruments">Instruments</option>
                    <option value="masks">Masques & Sculptures</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Époque"
                    value={newArtifact.era}
                    onChange={(e) => setNewArtifact({ ...newArtifact, era: e.target.value })}
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none"
                  />
                  <textarea
                    placeholder="Description"
                    value={newArtifact.description}
                    onChange={(e) => setNewArtifact({ ...newArtifact, description: e.target.value })}
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none md:col-span-2"
                    rows="3"
                  />
                  <input
                    type="url"
                    placeholder="URL Modèle 3D (GLB)"
                    value={newArtifact.model}
                    onChange={(e) => setNewArtifact({ ...newArtifact, model: e.target.value })}
                    className="p-3 border rounded-lg focus:ring-2 focus:ring-red-500 outline-none md:col-span-2"
                  />
                  <button
                    type="submit"
                    className="md:col-span-2 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-6 rounded-lg font-bold hover:shadow-lg transition flex items-center justify-center gap-2"
                  >
                    <Save size={18} />
                    {editingArtifact ? 'Sauvegarder' : 'Ajouter'}
                  </button>
                </form>
                {editingArtifact && (
                  <button
                    onClick={() => {
                      setEditingArtifact(null);
                      setNewArtifact({
                        name: '',
                        category: 'instruments',
                        era: 'Traditionnel',
                        description: '',
                        image: '',
                        audio: '',
                        model: ''
                      });
                    }}
                    className="mt-3 text-gray-500 hover:text-gray-700"
                  >
                    Annuler
                  </button>
                )}
              </div>

              {/* Liste des artefacts */}
              <div className="bg-white rounded-xl shadow overflow-hidden">
                <div className="bg-gray-50 px-6 py-4 border-b">
                  <h4 className="font-bold text-gray-800">Gestion des Artefacts ({artifacts.length})</h4>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-100">
                      <tr>
                        <th className="p-4 text-left">Nom</th>
                        <th className="p-4 text-left">Catégorie</th>
                        <th className="p-4 text-left">Époque</th>
                        <th className="p-4 text-left">Modèle 3D</th>
                        <th className="p-4 text-center">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {artifacts.map(artifact => (
                        <tr key={artifact.id} className="border-b hover:bg-gray-50">
                          <td className="p-4 font-semibold">{artifact.name}</td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs ${
                              artifact.category === 'instruments'
                                ? 'bg-blue-100 text-blue-800'
                                : 'bg-purple-100 text-purple-800'
                            }`}>
                              {artifact.category}
                            </span>
                          </td>
                          <td className="p-4">{artifact.era}</td>
                          <td className="p-4">
                            {artifact.model ? (
                              <span className="text-green-600 text-sm">✅ GLB</span>
                            ) : (
                              <span className="text-red-600 text-sm">❌ Aucun</span>
                            )}
                          </td>
                          <td className="p-4 text-center">
                            <div className="flex gap-2 justify-center">
                              <button
                                onClick={() => handleEditArtifact(artifact)}
                                className="text-blue-600 hover:text-blue-800"
                              >
                                <Edit2 size={16} />
                              </button>
                              <button
                                onClick={() => handleDeleteArtifact(artifact.id)}
                                className="text-red-600 hover:text-red-800"
                              >
                                <Trash2 size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'upload' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-6 rounded-xl">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Upload size={24} />
                  Upload de Modèles 3D et Médias
                </h3>
                <p className="mt-2 opacity-90">Formats supportés: GLB, GLTF, MP3, MP4, JPG, PNG</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-bold mb-4">Modèles 3D</h4>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 transition">
                      <Upload size={48} className="mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600">Glisser-déposer vos fichiers GLB</p>
                      <p className="text-sm text-gray-500">Max 50MB par modèle</p>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-bold mb-4">Fichiers Audio</h4>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-400 transition">
                      <Volume2 size={48} className="mx-auto mb-4 text-gray-400" />
                      <p className="text-gray-600">MP3 pour instruments</p>
                      <p className="text-sm text-gray-500">Qualité CD recommandée</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 mt-4">
                  <AlertTriangle size={20} className="text-yellow-500" />
                  <span className="text-sm text-yellow-700">
                    HTTPS requis pour les modèles AR
                  </span>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'users' && (
            <div className="bg-white rounded-xl shadow p-6">
              <h3 className="text-xl font-bold mb-4">Gestion des Utilisateurs</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="p-4 text-left">Rôle</th>
                      <th className="p-4 text-left">Nombre</th>
                      <th className="p-4 text-left">Pourcentage</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(stats.userTypes || {}).map(([role, count]) => (
                      <tr key={role} className="border-b">
                        <td className="p-4 font-semibold capitalize">{role}</td>
                        <td className="p-4">{count}</td>
                        <td className="p-4">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${(count / 1750) * 100}%` }}
                            ></div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6 rounded-xl">
                <h3 className="text-xl font-bold flex items-center gap-2">
                  <Download size={24} />
                  Exporter les Données
                </h3>
                <p className="mt-2 opacity-90">Téléchargez les données du musée en différents formats</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-xl shadow border-2 border-gray-200 hover:shadow-lg transition cursor-pointer">
                  <Download size={40} className="text-blue-600 mb-4" />
                  <h4 className="font-bold mb-2">Export Artefacts (JSON)</h4>
                  <p className="text-sm text-gray-600 mb-4">Tous les artefacts au format JSON</p>
                  <button className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition">
                    Télécharger
                  </button>
                </div>
                <div className="bg-white p-6 rounded-xl shadow border-2 border-gray-200 hover:shadow-lg transition cursor-pointer">
                  <Download size={40} className="text-green-600 mb-4" />
                  <h4 className="font-bold mb-2">Événements (CSV)</h4>
                  <p className="text-sm text-gray-600 mb-4">Tous les événements au format CSV</p>
                  <button className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 transition">
                    Télécharger
                  </button>
                </div>
                <div className="bg-white p-6 rounded-xl shadow border-2 border-gray-200 hover:shadow-lg transition cursor-pointer">
                  <Download size={40} className="text-purple-600 mb-4" />
                  <h4 className="font-bold mb-2">Rapport Complet (PDF)</h4>
                  <p className="text-sm text-gray-600 mb-4">Rapport administratif complet</p>
                  <button className="w-full bg-purple-600 text-white py-2 rounded-lg hover:bg-purple-700 transition">
                    Générer
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

AdminModule.propTypes = {
  artifacts: PropTypes.array.isRequired,
  events: PropTypes.array.isRequired,
  feedback: PropTypes.array.isRequired,
  stats: PropTypes.shape({
    totalVisits: PropTypes.number,
    userTypes: PropTypes.object
  }).isRequired,
  addArtifact: PropTypes.func.isRequired,
  updateArtifact: PropTypes.func.isRequired,
  deleteArtifact: PropTypes.func.isRequired,
  setAdminMode: PropTypes.func.isRequired
};

export default AdminModule;