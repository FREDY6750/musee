// ========================================
// modules/HomeModule.jsx - Version adaptée avec recherche
// ========================================
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import SearchBar from '../components/SearchBar';
import {
  Home,
  Music,
  Landmark,
  BookOpen,
  Calendar,
  Search as SearchIcon,
  Users,
  Zap,
  MapPin,
  Award,
  PlayCircle,
  Package
} from 'lucide-react';

const HomeModule = ({
  artifacts,
  events
}) => {
  // ✅ États pour la recherche
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredArtifacts, setFilteredArtifacts] = useState(artifacts);
  const [activeFilters, setActiveFilters] = useState({
    category: 'all',
    era: 'all',
    hasAudio: false
  });

  // ✅ Filtrer automatiquement quand la recherche change
  useEffect(() => {
    filterArtifacts();
  }, [searchQuery, activeFilters, artifacts]);

  const filterArtifacts = () => {
    let results = [...artifacts];

    // Filtre par recherche textuelle
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(artifact => 
        artifact.name?.toLowerCase().includes(query) ||
        artifact.description?.toLowerCase().includes(query) ||
        artifact.era?.toLowerCase().includes(query) ||
        artifact.category?.toLowerCase().includes(query)
      );
    }

    // Filtre par catégorie
    if (activeFilters.category && activeFilters.category !== 'all') {
      results = results.filter(a => a.category === activeFilters.category);
    }

    // Filtre par époque
    if (activeFilters.era && activeFilters.era !== 'all') {
      results = results.filter(a => a.era === activeFilters.era);
    }

    // Filtre par audio
    if (activeFilters.hasAudio) {
      results = results.filter(a => a.hasAudio || a.audio || a.audioFile);
    }

    setFilteredArtifacts(results);
  };

  const handleFilterChange = (newFilters) => {
    setActiveFilters(newFilters);
  };

  const stats = {
    artifacts: artifacts.length,
    events: events.length,
    arSessions: 1240,
    visitors: 15240,
    awards: 5
  };

  const featuredModules = [
    {
      id: 'instruments',
      icon: Music,
      title: 'Instruments AR',
      description: 'Expérience immersive en réalité augmentée',
      count: artifacts.filter(a => a.category === 'instruments').length,
      color: 'from-blue-500 to-blue-600',
      ar: true
    },
    {
      id: 'masks',
      icon: Landmark,
      title: 'Masques Rituels',
      description: 'Art et symbolisme ancestral',
      count: artifacts.filter(a => a.category === 'masks').length,
      color: 'from-purple-500 to-purple-600'
    },
    {
      id: 'tradition',
      icon: BookOpen,
      title: 'Contes & Légendes',
      description: 'Héritage oral interactif',
      count: 12,
      color: 'from-green-500 to-green-600'
    },
    {
      id: 'events',
      icon: Calendar,
      title: 'Événements',
      description: 'SIAO, SITHO, SNC 2025',
      count: events.length,
      color: 'from-orange-500 to-red-600'
    }
  ];

  return (
    <div className="space-y-8 pb-8">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 text-white p-12 rounded-xl shadow-2xl relative overflow-hidden">
        <div className="absolute inset-0 bg-black bg-opacity-20"></div>
        <div className="relative z-10 max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-black mb-6 drop-shadow-2xl">
            🏛️ Musée Virtuel du Patrimoine Culturel
          </h1>
          <p className="text-xl md:text-2xl mb-8 font-semibold drop-shadow-lg">
            Découvrez notre héritage en réalité augmentée
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-8">
            <div className="bg-white bg-opacity-20 px-6 py-3 rounded-full backdrop-blur-sm">
              <span className="text-lg font-bold">AR Immersive</span>
            </div>
            <div className="bg-white bg-opacity-20 px-6 py-3 rounded-full backdrop-blur-sm flex items-center gap-2">
              <MapPin size={20} />
              <span>Ouagadougou</span>
            </div>
            <div className="bg-white bg-opacity-20 px-6 py-3 rounded-full backdrop-blur-sm flex items-center gap-2">
              <Award size={20} />
              <span>5★ Élu meilleur</span>
            </div>
          </div>
          <div className="flex gap-4 justify-center">
            <button className="bg-white text-amber-600 px-8 py-4 rounded-full font-bold shadow-lg hover:shadow-xl transition transform hover:scale-105 flex items-center gap-2">
              <PlayCircle size={20} />
              Explorer AR
            </button>
            <button className="border-2 border-white text-white px-8 py-4 rounded-full font-bold hover:bg-white hover:text-amber-600 transition">
              En savoir plus
            </button>
          </div>
        </div>
      </div>

      {/* ✅ Recherche avec filtres */}
      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredArtifacts={filteredArtifacts}
        onFilterChange={handleFilterChange}
        showFilters={true}
      />

      {/* Statistiques principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-blue-700 text-white p-6 rounded-xl text-center shadow-lg">
          <Zap size={40} className="mx-auto mb-4 opacity-80" />
          <div className="text-4xl font-black mb-2">{stats.arSessions}</div>
          <p className="font-semibold">Sessions AR</p>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-700 text-white p-6 rounded-xl text-center shadow-lg">
          <Users size={40} className="mx-auto mb-4 opacity-80" />
          <div className="text-4xl font-black mb-2">{stats.visitors}</div>
          <p className="font-semibold">Visiteurs</p>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-700 text-white p-6 rounded-xl text-center shadow-lg">
          <Package size={40} className="mx-auto mb-4 opacity-80" />
          <div className="text-4xl font-black mb-2">{stats.artifacts}</div>
          <p className="font-semibold">Artefacts</p>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-red-700 text-white p-6 rounded-xl text-center shadow-lg">
          <Calendar size={40} className="mx-auto mb-4 opacity-80" />
          <div className="text-4xl font-black mb-2">{stats.events}</div>
          <p className="font-semibold">Événements</p>
        </div>
      </div>

      {/* Modules en vedette */}
      <div>
        <h2 className="text-3xl font-black mb-8 text-gray-800 flex items-center gap-3">
          <Home size={32} className="text-amber-600" />
          Explorez nos Collections
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredModules.map((module) => (
            <div
              key={module.id}
              className={`bg-white p-6 rounded-xl border-2 border-transparent cursor-pointer hover:shadow-2xl transition-all duration-300 transform hover:scale-105 group ${
                module.ar ? 'border-blue-200 hover:border-blue-400' : 'hover:border-gray-200'
              }`}
            >
              <div className={`mb-4 p-3 rounded-lg bg-gradient-to-r ${module.color} w-fit`}>
                <module.icon size={32} className="text-white" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">{module.title}</h3>
              <p className="text-gray-600 mb-4">{module.description}</p>
              <div className="flex items-center justify-between">
                <span className="text-2xl font-black text-gray-800">{module.count}</span>
                {module.ar && (
                  <div className="flex items-center gap-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold group-hover:bg-blue-200 transition">
                    <Zap size={14} />
                    AR
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ✅ Résultats de recherche améliorés */}
      {searchQuery && (
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-amber-500 to-orange-500 text-white p-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <SearchIcon size={24} />
              Résultats de recherche ({filteredArtifacts.length})
            </h3>
          </div>
          <div className="p-6">
            {filteredArtifacts.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredArtifacts.slice(0, 6).map(artifact => (
                  <div key={artifact.id} className="group cursor-pointer">
                    <div className="bg-gradient-to-br from-gray-100 to-gray-200 p-4 rounded-lg text-center mb-4 group-hover:scale-105 transition">
                      <div className="text-6xl mb-2">{artifact.image}</div>
                      <h4 className="font-bold text-lg">{artifact.name}</h4>
                    </div>
                    <p className="text-sm text-gray-600">{artifact.description}</p>
                    {artifact.era && (
                      <span className="inline-block mt-2 text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded-full">
                        {artifact.era}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <SearchIcon size={64} className="mx-auto mb-4 text-gray-400" />
                <p className="text-gray-500 text-lg">Aucun résultat pour &ldquo;{searchQuery}&rdquo;</p>
                <p className="text-gray-400 mt-2">Essayez d&rsquo;autres mots-clés</p>
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilters({ category: 'all', era: 'all', hasAudio: false });
                  }}
                  className="mt-4 bg-amber-500 hover:bg-amber-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                >
                  Réinitialiser
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Section À propos */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white p-10 rounded-xl mt-12">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-black mb-6">Notre Mission</h2>
          <p className="text-xl mb-8 opacity-90 leading-relaxed">
            Préserver et valoriser le patrimoine culturel immatériel et matériel
            de l&rsquo;Afrique de l&rsquo;Ouest à travers des technologies innovantes comme
            la réalité augmentée, pour les générations futures.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div>
              <div className="text-4xl mb-4">🌍</div>
              <h3 className="font-bold text-lg mb-2">Patrimoine Universel</h3>
              <p className="opacity-80">Valorisation du riche héritage mandingue</p>
            </div>
            <div>
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="font-bold text-lg mb-2">Technologie AR</h3>
              <p className="opacity-80">Expériences immersives interactives</p>
            </div>
            <div>
              <div className="text-4xl mb-4">👥</div>
              <h3 className="font-bold text-lg mb-2">Éducation</h3>
              <p className="opacity-80">Ressources pédagogiques accessibles</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

HomeModule.propTypes = {
  artifacts: PropTypes.array.isRequired,
  events: PropTypes.array.isRequired
};

export default HomeModule;