import React from 'react';
import PropTypes from 'prop-types';
import { Search, X, Calendar, Tag, Volume2 } from 'lucide-react';

const SearchBar = ({ 
  searchQuery = "",
  setSearchQuery = () => {}, 
  filteredArtifacts = [],
  onFilterChange = () => {},
  showFilters = true 
}) => {
  const [activeFilters, setActiveFilters] = React.useState({
    category: 'all',
    era: 'all',
    hasAudio: false
  });

  const filters = {
    categories: [
      { value: 'all', label: 'Toutes catégories' },
      { value: 'instruments', label: 'Instruments' },
      { value: 'masks', label: 'Masques & Sculptures' },
      { value: 'pottery', label: 'Poteries' },
      { value: 'textiles', label: 'Textiles' }
    ],
    eras: [
      { value: 'all', label: 'Toutes époques' },
      { value: 'Traditionnel', label: 'Traditionnel' },
      { value: 'Précolonial', label: 'Précolonial' },
      { value: 'colonial', label: 'Coloniale' },
      { value: 'moderne', label: 'Moderne' }
    ]
  };

  const handleFilterChange = (filterType, value) => {
    const newFilters = { ...activeFilters, [filterType]: value };
    setActiveFilters(newFilters);
    onFilterChange(newFilters);
  };

  const clearSearch = () => {
    setSearchQuery('');
    const resetFilters = { category: 'all', era: 'all', hasAudio: false };
    setActiveFilters(resetFilters);
    onFilterChange(resetFilters);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onFilterChange(activeFilters);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
      {/* Barre de recherche principale */}
      <form onSubmit={handleSubmit}>
        <div className="relative mb-6">
          <Search className="absolute left-4 top-4 text-gray-400" size={20} />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Rechercher par nom, description, époque..."
            className="w-full pl-12 pr-12 py-4 border-2 border-gray-200 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none text-base bg-gray-50 transition-all duration-200"
          />
          {searchQuery && (
            <button
              onClick={clearSearch}
              className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 transition"
              type="button"
            >
              <X size={20} />
            </button>
          )}
        </div>
      </form>

      {/* Filtres avancés */}
      {showFilters && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          {/* Filtre par catégorie */}
          <div>
            <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700">
              <Tag size={16} className="text-amber-500" />
              Catégorie
            </label>
            <select
              value={activeFilters.category}
              onChange={(e) => handleFilterChange('category', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none bg-white font-medium"
            >
              {filters.categories.map(filter => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtre par époque */}
          <div>
            <label className="flex items-center gap-2 mb-2 text-sm font-semibold text-gray-700">
              <Calendar size={16} className="text-blue-500" />
              Époque
            </label>
            <select
              value={activeFilters.era}
              onChange={(e) => handleFilterChange('era', e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:border-transparent outline-none bg-white font-medium"
            >
              {filters.eras.map(filter => (
                <option key={filter.value} value={filter.value}>
                  {filter.label}
                </option>
              ))}
            </select>
          </div>

          {/* Filtre audio et résultats */}
          <div className="flex flex-col justify-between">
            <label className="flex items-center gap-2 cursor-pointer mb-2">
              <input
                type="checkbox"
                checked={activeFilters.hasAudio}
                onChange={(e) => handleFilterChange('hasAudio', e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 cursor-pointer"
              />
              <Volume2 size={16} className="text-green-500" />
              <span className="text-sm font-semibold text-gray-700">Avec audio</span>
            </label>
            <div className="text-right">
              <span className="text-sm font-semibold text-gray-600">
                {filteredArtifacts?.length || 0} résultats
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Résultats de recherche - Message */}
      {searchQuery && (
        <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-lg flex items-center justify-between">
          <span className="text-sm font-semibold text-amber-800">
            Trouvé {filteredArtifacts?.length || 0} résultat(s) pour &ldquo;{searchQuery}&rdquo;
          </span>
          <button
            onClick={clearSearch}
            type="button"
            className="text-sm text-amber-600 hover:text-amber-800 font-semibold flex items-center gap-1"
          >
            <X size={16} />
            Effacer
          </button>
        </div>
      )}
    </div>
  );
};

SearchBar.propTypes = {
  searchQuery: PropTypes.string,
  setSearchQuery: PropTypes.func,
  filteredArtifacts: PropTypes.array,
  onFilterChange: PropTypes.func,
  showFilters: PropTypes.bool
};

export default SearchBar;