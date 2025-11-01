// ========================================
// modules/EventsModule.jsx - VERSION FINALE CORRIGÉE
// ========================================
import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { Calendar, Video, Image, FileText, MapPin, Users, Award, Play, Clock, Info } from 'lucide-react';
import SearchBar from '../components/SearchBar';

const EventsModule = ({ events = [] }) => {
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [activeTab, setActiveTab] = useState('timeline');
  const [isPlaying, setIsPlaying] = useState(false);
  
  // ✅ États pour la recherche
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredEvents, setFilteredEvents] = useState(events);
  const [activeFilters, setActiveFilters] = useState({
    category: 'all',
    era: 'all',
    hasAudio: false
  });

  // ✅ Filtrer les événements automatiquement
  useEffect(() => {
    filterEvents();
  }, [searchQuery, activeFilters, events]);

  const filterEvents = () => {
    let results = [...events];

    // Filtre par recherche textuelle
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      results = results.filter(event => 
        event.name?.toLowerCase().includes(query) ||
        event.description?.toLowerCase().includes(query) ||
        event.status?.toLowerCase().includes(query)
      );
    }

    setFilteredEvents(results);
  };

  const handleFilterChange = (newFilters) => {
    setActiveFilters(newFilters);
  };

  const eventTypes = {
    SIAO: { color: 'from-amber-500 to-orange-600', icon: '🎨', title: 'Salon International de l\'Artisanat de Ouagadougou' },
    SITHO: { color: 'from-blue-500 to-blue-600', icon: '🎭', title: 'Salon International du Tourisme et de l\'Hôtellerie' },
    SNC: { color: 'from-green-500 to-green-600', icon: '🎉', title: 'Semaine Nationale de la Culture' }
  };

  const getEventTypeInfo = (eventName) => {
    const typeKey = eventName.split(' ')[0];
    return eventTypes[typeKey] || { color: 'from-gray-500 to-gray-600', icon: '🎯', title: 'Événement' };
  };

  const handlePlayVideo = () => {
    setIsPlaying(true);
    setTimeout(() => setIsPlaying(false), 2000);
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-900 via-red-800 to-orange-700 text-white p-10 rounded-xl shadow-2xl">
        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
          <Calendar size={40} />
          Événements Culturels
        </h1>
        <p className="text-orange-100 text-lg">Revivez les grands moments de notre patrimoine à travers SIAO, SITHO et SNC</p>
      </div>

      {/* ✅ Barre de recherche */}
      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredArtifacts={filteredEvents}
        onFilterChange={handleFilterChange}
        showFilters={false}
      />

      {/* Introduction */}
      <div className="bg-orange-50 border-l-4 border-orange-500 p-6 rounded-lg">
        <p className="text-gray-800 text-lg leading-relaxed">
          Les grands <strong>événements culturels</strong> sont des moments de célébration, 
          d&rsquo;échange et de préservation de notre identité culturelle. Ils rassemblent 
          artisans, artistes et communautés autour de traditions vivantes et d&rsquo;innovations contemporaines.
        </p>
      </div>

      {/* Navigation des onglets */}
      <div className="flex gap-4 mb-8">
        <button 
          onClick={() => setActiveTab('timeline')}
          className={`px-8 py-3 rounded-xl font-semibold transition-all shadow-lg ${
            activeTab === 'timeline'
              ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
              : 'bg-white text-gray-700 hover:shadow-xl'
          }`}
        >
          <Calendar size={20} className="inline mr-2" />
          Timeline
        </button>
        <button 
          onClick={() => setActiveTab('archives')}
          className={`px-8 py-3 rounded-xl font-semibold transition-all shadow-lg ${
            activeTab === 'archives'
              ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
              : 'bg-white text-gray-700 hover:shadow-xl'
          }`}
        >
          <FileText size={20} className="inline mr-2" />
          Archives
        </button>
        <button 
          onClick={() => setActiveTab('live')}
          className={`px-8 py-3 rounded-xl font-semibold transition-all shadow-lg ${
            activeTab === 'live'
              ? 'bg-gradient-to-r from-orange-500 to-red-600 text-white'
              : 'bg-white text-gray-700 hover:shadow-xl'
          }`}
        >
          <Play size={20} className="inline mr-2" />
          En Direct
        </button>
      </div>

      {/* Timeline interactive */}
      {activeTab === 'timeline' && (
        <div className="relative bg-white rounded-xl shadow-xl overflow-hidden">
          {filteredEvents.length > 0 && (
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-orange-400 via-red-500 to-orange-600"></div>
          )}
          <div className="space-y-8 p-8 ml-16 max-w-4xl mx-auto">
            {filteredEvents.length > 0 ? (
              filteredEvents.map((event, index) => {
                const eventType = getEventTypeInfo(event.name);
                return (
                  <div 
                    key={event.id || index}
                    onClick={() => setSelectedEvent(event)}
                    className="group cursor-pointer p-6 bg-white rounded-xl border-2 border-orange-100 hover:border-orange-300 transition-all duration-300 hover:shadow-2xl transform hover:-translate-y-2 relative z-10"
                  >
                    <div className="flex items-start gap-6">
                      <div className={`w-16 h-16 bg-gradient-to-r ${eventType.color} rounded-full flex items-center justify-center flex-shrink-0 shadow-lg`}>
                        <span className="text-3xl">{eventType.icon}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-2xl font-black text-gray-900 mb-2 truncate">{event.name}</h3>
                        <p className="text-orange-600 font-bold mb-3 flex items-center gap-2">
                          <Calendar size={16} />
                          {new Date(event.date).toLocaleDateString('fr-FR', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                        <p className="text-gray-700 mb-4 leading-relaxed line-clamp-3">{event.description}</p>
                        <div className="flex items-center justify-between">
                          <span className={`px-4 py-2 rounded-full text-sm font-bold ${
                            event.status === 'Confirmé' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {event.status || 'À confirmer'}
                          </span>
                          <div className="flex items-center gap-4 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                              <Users size={14} />
                              {event.attendees || 0} participants
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin size={14} />
                              Ouagadougou
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-12">
                <Calendar size={64} className="mx-auto mb-4 text-gray-400" />
                <p className="text-xl text-gray-600 font-semibold">
                  {searchQuery 
                    ? `Aucun événement trouvé pour "${searchQuery}"` 
                    : 'Aucun événement disponible'}
                </p>
                <p className="text-gray-500 mt-2">
                  {searchQuery 
                    ? 'Essayez une autre recherche' 
                    : 'Revenez plus tard pour découvrir nos événements'}
                </p>
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-4 bg-orange-500 hover:bg-orange-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors"
                  >
                    Réinitialiser
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Archives */}
      {activeTab === 'archives' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[
            { type: 'Vidéos', icon: Video, count: 23, color: 'from-purple-500 to-purple-700', desc: 'Cérémonies et performances' },
            { type: 'Affiches', icon: Image, count: 45, color: 'from-blue-500 to-blue-700', desc: 'Art graphique historique' },
            { type: 'Témoignages', icon: FileText, count: 12, color: 'from-green-500 to-green-700', desc: 'Récits d\'artisans' }
          ].map((archive, index) => (
            <div key={index} className="bg-white p-6 rounded-xl border-2 border-orange-200 hover:shadow-xl transition-all cursor-pointer group">
              <div className={`p-4 rounded-lg mb-6 bg-gradient-to-r ${archive.color} text-white text-center group-hover:scale-105 transition-transform`}>
                <archive.icon size={40} className="mx-auto mb-2 opacity-90" />
              </div>
              <h3 className="font-bold text-xl mb-3 text-orange-900">{archive.type}</h3>
              <p className="text-4xl font-black text-gray-800 mb-2">{archive.count}</p>
              <p className="text-gray-600 mb-4 text-sm">{archive.desc}</p>
              <button className="w-full bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 rounded-lg font-semibold hover:shadow-lg transition-all group-hover:scale-105">
                Explorer l&rsquo;archive
              </button>
            </div>
          ))}
        </div>
      )}

      {/* En Direct */}
      {activeTab === 'live' && (
        <div className="bg-gradient-to-br from-orange-50 to-red-50 p-8 rounded-xl border border-orange-200">
          <h3 className="text-2xl font-black text-orange-900 mb-6 flex items-center gap-3">
            <Play size={28} className="text-red-600" />
            Événements en Direct
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <div className="bg-gradient-to-r from-red-500 to-orange-600 text-white p-4 rounded-lg mb-4 text-center flex flex-col items-center">
                <Clock size={24} />
                <p className="font-bold mt-2">Prochain événement</p>
              </div>
              <h4 className="font-bold mb-2">SNC 2025</h4>
              <p className="text-sm text-gray-600 mb-4">Dans 3 mois</p>
              <button 
                onClick={handlePlayVideo}
                className="w-full bg-red-600 text-white py-3 rounded-lg font-semibold hover:bg-red-700 transition flex items-center justify-center gap-2"
              >
                <Play size={18} />
                {isPlaying ? 'Lecture...' : 'Regarder le teaser'}
              </button>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-lg">
              <h4 className="font-bold mb-4 text-orange-900">Statistiques Live</h4>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span>Spectateurs connectés</span>
                  <span className="font-bold text-green-600">1,247</span>
                </div>
                <div className="flex justify-between">
                  <span>Interactions</span>
                  <span className="font-bold text-blue-600">89K</span>
                </div>
                <div className="flex justify-between">
                  <span>Partages</span>
                  <span className="font-bold text-purple-600">2.3K</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Détail événement sélectionné */}
      {selectedEvent && (
        <div className="bg-white border-2 border-orange-200 rounded-xl shadow-2xl p-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h3 className="text-3xl font-black text-orange-900 mb-2">{selectedEvent.name}</h3>
              <p className="text-2xl text-orange-600">
                {new Date(selectedEvent.date).toLocaleDateString('fr-FR', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <button 
              onClick={() => setSelectedEvent(null)}
              className="bg-gradient-to-r from-gray-500 to-gray-600 text-white px-6 py-3 rounded-lg font-semibold hover:shadow-lg transition"
            >
              ← Retour
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            <div>
              <div className="bg-gradient-to-br from-orange-400 to-red-600 h-64 flex items-center justify-center rounded-xl mb-6 text-white relative overflow-hidden">
                <div className="text-8xl z-10">{getEventTypeInfo(selectedEvent.name).icon}</div>
                <div className="absolute inset-0 bg-black/20"></div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg">
                  <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center">
                    <MapPin size={16} className="text-white" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-gray-700">Lieu</h5>
                    <p className="text-orange-700">Ouagadougou, Burkina Faso</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-4 bg-orange-50 rounded-lg">
                  <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center">
                    <Award size={16} className="text-white" />
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-gray-700">Impact</h5>
                    <p className="text-green-700">+{selectedEvent.attendees || 0} visiteurs</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h4 className="font-bold text-xl mb-4 text-orange-900 flex items-center gap-2">
                  <Info size={20} className="text-orange-600" />
                  Description
                </h4>
                <p className="text-gray-700 leading-relaxed">{selectedEvent.description}</p>
              </div>

              <div className="bg-orange-50 p-4 rounded-lg">
                <h5 className="font-bold mb-3 flex items-center gap-2 text-orange-900">
                  <Clock size={18} className="text-orange-600" />
                  Détails Organisationnels
                </h5>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-semibold text-gray-600">Statut:</span>
                    <div className={`mt-1 px-3 py-1 rounded-full text-xs font-bold inline-block ${
                      selectedEvent.status === 'Confirmé' 
                        ? 'bg-green-500 text-white' 
                        : 'bg-yellow-500 text-white'
                    }`}>
                      {selectedEvent.status || 'À confirmer'}
                    </div>
                  </div>
                  <div>
                    <span className="font-semibold text-gray-600">Catégorie:</span>
                    <span className="block mt-1 text-orange-700 font-semibold">{selectedEvent.name.split(' ')[0]}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-6 border-t border-orange-200">
            <button className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 text-white py-3 px-6 rounded-lg font-semibold hover:shadow-xl transition flex items-center justify-center gap-2">
              <Video size={18} />
              Voir la vidéo
            </button>
            <button className="flex-1 bg-white border-2 border-orange-500 text-orange-600 py-3 px-6 rounded-lg font-semibold hover:bg-orange-50 transition">
              Partager l&rsquo;événement
            </button>
          </div>
        </div>
      )}

      {/* Statistiques globales */}
      <div className="bg-gradient-to-r from-orange-900 to-red-700 text-white p-10 rounded-xl grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="text-center">
          <div className="text-5xl font-black mb-2">{events.length}</div>
          <p className="text-orange-100 font-semibold">Événements catalogués</p>
        </div>
        <div className="text-center">
          <div className="text-5xl font-black mb-2">+150K</div>
          <p className="text-orange-100 font-semibold">Visiteurs cumulés</p>
        </div>
        <div className="text-center">
          <div className="text-5xl font-black mb-2">98%</div>
          <p className="text-orange-100 font-semibold">Satisfaction</p>
        </div>
      </div>
    </div>
  );
};

EventsModule.propTypes = {
  events: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      name: PropTypes.string.isRequired,
      date: PropTypes.string.isRequired,
      description: PropTypes.string.isRequired,
      status: PropTypes.string,
      attendees: PropTypes.number
    })
  )
};

export default EventsModule;