import React, { useState, useRef, useEffect } from 'react';
import { useCitySearch, useGeolocation } from '../hooks/useWeather';
import { Unit, CityData } from '../types/weather';
import './AutocompleteSearch.css';

interface AutocompleteSearchRQProps {
  onCitySelect: (city: string) => void;
  onUnitChange: (unit: Unit) => void;
  currentUnit: Unit;
  currentCity: string;
}

const AutocompleteSearchRQ: React.FC<AutocompleteSearchRQProps> = ({
  onCitySelect,
  onUnitChange,
  currentUnit,
  currentCity
}) => {
  const [query, setQuery] = useState<string>('');
  const [showSuggestions, setShowSuggestions] = useState<boolean>(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // React Query hooks
  const { data: suggestions = [], isLoading: searchLoading } = useCitySearch(query);
  const { 
    refetch: getLocation, 
    isLoading: geoLoading, 
    data: locationData,
    error: geoError 
  } = useGeolocation();

  // Efecto para manejar la geolocalización exitosa
  useEffect(() => {
    if (locationData?.city) {
      setQuery(`${locationData.city}`);
      onCitySelect(locationData.city);
    }
  }, [locationData, onCitySelect]);

  // Efecto para manejar errores de geolocalización
  useEffect(() => {
    if (geoError) {
      alert(geoError.message);
    }
  }, [geoError]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);
    setShowSuggestions(true);
  };

  const handleSuggestionClick = (suggestion: CityData) => {
    setQuery(suggestion.displayName);
    setShowSuggestions(false);
    onCitySelect(suggestion.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onCitySelect(query.trim());
      setShowSuggestions(false);
    }
  };

  const handleGeolocation = () => {
    getLocation();
  };

  const handleClickOutside = (e: MouseEvent) => {
    if (
      inputRef.current && !inputRef.current.contains(e.target as Node) &&
      suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node)
    ) {
      setShowSuggestions(false);
    }
  };

  useEffect(() => {
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="search-container">
      <form className="search-bar" onSubmit={handleSubmit}>
        <div className="search-input-container">
          <input
            ref={inputRef}
            type="text"
            placeholder="Buscar ciudad..."
            value={query}
            onChange={handleInputChange}
            onFocus={() => setShowSuggestions(true)}
            className="search-input"
          />
          <button type="submit" className="search-button">
            🔍
          </button>
          <button
            type="button"
            className="geo-button"
            onClick={handleGeolocation}
            disabled={geoLoading}
            title="Usar mi ubicación"
          >
            {geoLoading ? '⏳' : '📍'}
          </button>
        </div>

        <select
          className="unit-selector"
          value={currentUnit}
          onChange={(e) => onUnitChange(e.target.value as Unit)}
        >
          <option value="metric">°C</option>
          <option value="imperial">°F</option>
        </select>
      </form>

      {showSuggestions && (
        <div ref={suggestionsRef} className="suggestions-container">
          {searchLoading && <div className="suggestion-item loading">Buscando...</div>}
          {!searchLoading && suggestions.length === 0 && query.length >= 2 && (
            <div className="suggestion-item no-results">No se encontraron ciudades</div>
          )}
          {!searchLoading && suggestions.map((suggestion: CityData, index: number) => (
            <div
              key={index}
              className="suggestion-item"
              onClick={() => handleSuggestionClick(suggestion)}
            >
              <div className="suggestion-name">{suggestion.name}</div>
              <div className="suggestion-details">
                {suggestion.state && `${suggestion.state}, `}{suggestion.country}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AutocompleteSearchRQ;