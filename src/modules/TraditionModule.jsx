import React, { useEffect, useMemo, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { BookOpen, Play, X, Clock, MapPin, Users, Award, Volume2 } from 'lucide-react';
import mediaService from '../services/mediaService';
import SearchBar from '../components/SearchBar';

// Traditions: traite chaque artefact de catégorie "tradition" comme un conte
const TraditionModule = ({ artifacts = [] }) => {
  const [loadedArtifacts, setLoadedArtifacts] = useState([]);
  const [selectedStory, setSelectedStory] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      const updated = await Promise.all(
        artifacts.map(async (a) => {
          const out = { ...a };
          if (a.imageId) out.imageFile = await mediaService.getPersistentURL(a.imageId);
          if (a.audioId) out.audioFile = await mediaService.getPersistentURL(a.audioId);
          if (a.modelId) out.modelFile = await mediaService.getPersistentURL(a.modelId);
          return out;
        })
      );
      setLoadedArtifacts(updated);
    };
    if (artifacts.length) load();
  }, [artifacts]);

  const stories = useMemo(() => {
    const harmonized = loadedArtifacts.map((a) => ({
      ...a,
      title: a.title || a.name || 'Conte sans titre',
      fullText: a.fullText || a.storyText || a.description || '',
      imageFile:
        a.imageFile ||
        (typeof a.image === 'string' && a.image.startsWith('http') ? a.image : null),
      audioFile: a.audioFile || a.audio || null,
      region: a.region || a.origin || '',
      era: a.era || ''
    }));
    return harmonized.filter((x) => x.category === 'tradition');
  }, [loadedArtifacts]);

  const openStory = (story) => {
    setSelectedStory(story);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const closeStory = () => {
    setSelectedStory(null);
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setIsPlaying(!isPlaying);
  };

  // Recherche
  const [searchQuery, setSearchQuery] = useState('');
  const filteredStories = useMemo(() => {
    if (!searchQuery.trim()) return stories;
    const q = searchQuery.toLowerCase();
    return stories.filter((s) =>
      s.title?.toLowerCase().includes(q) ||
      s.fullText?.toLowerCase().includes(q) ||
      s.era?.toLowerCase().includes(q) ||
      s.region?.toLowerCase().includes(q)
    );
  }, [stories, searchQuery]);

  if (stories.length === 0) {
    return (
      <div className="p-8 text-center">
        <div className="bg-gray-100 rounded-full w-24 h-24 mx-auto mb-4 flex items-center justify-center">
          <BookOpen size={40} className="text-gray-400" />
        </div>
        <h3 className="text-xl font-semibold text-gray-700 mb-2">Aucun conte</h3>
        <p className="text-gray-500">Ajoutez des contes (catégorie “tradition”) avec image et titre.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-8">
      {/* En-tête */}
      <div className="bg-gradient-to-r from-green-900 via-emerald-800 to-green-700 text-white p-10 rounded-xl shadow-2xl">
        <h1 className="text-4xl font-black mb-2 flex items-center gap-3">
          <BookOpen size={40} /> Traditions et Contes
        </h1>
        <p className="text-green-100 text-lg">Chaque carte contient une image, un titre et un bouton pour lire le conte.</p>
      </div>

      <SearchBar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        filteredArtifacts={filteredStories}
        onFilterChange={() => {}}
        showFilters={false}
      />

      {/* Grille des contes: image + titre + bouton Lire */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {filteredStories.map((story) => (
          <div key={story.id} className="bg-white border-2 border-green-200 rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all">
            <div className="h-48 bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center relative overflow-hidden">
              {story.imageFile ? (
                <img src={story.imageFile} alt={story.title} className="w-full h-full object-cover" />
              ) : (
                <div className="text-7xl">📖</div>
              )}
              <div className="absolute inset-0 bg-black/10" />
            </div>
            <div className="p-6">
              <h3 className="text-2xl font-bold text-emerald-900 mb-4">{story.title}</h3>
              <button
                onClick={() => openStory(story)}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white py-3 px-4 rounded-lg transition-all font-semibold flex items-center justify-center gap-2 shadow-lg"
              >
                <Play size={18} /> Lire le conte
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Modal de lecture du conte */}
      {selectedStory && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold">{selectedStory.title}</h2>
              <button onClick={closeStory} className="p-2 hover:bg-gray-100 rounded-full">
                <X size={24} />
              </button>
            </div>

            <div className="p-6 space-y-6">
              {selectedStory.imageFile && (
                <img src={selectedStory.imageFile} alt={selectedStory.title} className="w-full h-64 object-cover rounded-xl shadow" />
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <MapPin size={16} className="text-green-600" />
                  <span className="font-semibold">Origine:</span>
                  <span>{selectedStory.region || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={16} className="text-green-600" />
                  <span className="font-semibold">Période:</span>
                  <span>{selectedStory.era || '—'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users size={16} className="text-green-600" />
                  <span className="font-semibold">Leçons:</span>
                  <span>{selectedStory.lessons || 0}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Award size={16} className="text-green-600" />
                  <span className="font-semibold">Thèmes:</span>
                  <span>{(selectedStory.links || []).join(', ') || '—'}</span>
                </div>
              </div>

              <div className="bg-gray-50 p-4 rounded-xl border">
                <h3 className="text-lg font-semibold mb-2">Histoire</h3>
                <p className="whitespace-pre-line leading-relaxed text-gray-800">{selectedStory.fullText || '—'}</p>
              </div>

              {selectedStory.audioFile && (
                <div className="bg-gray-50 p-4 rounded-xl border">
                  <h3 className="text-lg font-semibold mb-3">Audio du conte</h3>
                  <div className="flex items-center gap-3 mb-2">
                    <button onClick={togglePlay} className="p-3 bg-green-600 text-white rounded-full hover:bg-green-700">
                      {isPlaying ? <Clock size={20} className="animate-spin" /> : <Volume2 size={20} />}
                    </button>
                    <span className="text-sm text-gray-700">{isPlaying ? 'Lecture en cours...' : 'Écouter le conte'}</span>
                  </div>
                  <audio ref={audioRef} src={selectedStory.audioFile} className="w-full" onEnded={() => setIsPlaying(false)} controls />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

TraditionModule.propTypes = {
  artifacts: PropTypes.array
};

export default TraditionModule;
