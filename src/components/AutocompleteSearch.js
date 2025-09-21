import React, { useState, useEffect, useRef } from 'react';
import './AutocompleteSearch.css';

const AutocompleteSearch = ({ onSearch, onUnitChange, currentUnit }) => {
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [showSuggestions, setShowSuggestions] = useState(false);
    const [loading, setLoading] = useState(false);
    const [geoLoading, setGeoLoading] = useState(false);
    const inputRef = useRef(null);
    const suggestionsRef = useRef(null);

    const API_KEY = 'da2597cec252f195fdf0c19a0b5ec02a'; // Usar la misma API key

    const searchCities = async (searchQuery) => {
        if (searchQuery.length < 2) {
            setSuggestions([]);
            return;
        }

        setLoading(true);
        try {
            const response = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${searchQuery}&limit=5&appid=${API_KEY}`
            );
            const data = await response.json();

            const formattedSuggestions = data.map(city => ({
                name: city.name,
                country: city.country,
                state: city.state,
                lat: city.lat,
                lon: city.lon,
                displayName: `${city.name}${city.state ? `, ${city.state}` : ''}, ${city.country}`
            }));

            setSuggestions(formattedSuggestions);
        } catch (error) {
            console.error('Error fetching cities:', error);
            setSuggestions([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const timeoutId = setTimeout(() => {
            if (query) {
                searchCities(query);
            }
        }, 300);

        return () => clearTimeout(timeoutId);
    }, [query]);

    const handleInputChange = (e) => {
        const value = e.target.value;
        setQuery(value);
        setShowSuggestions(true);
    };

    const handleSuggestionClick = (suggestion) => {
        setQuery(suggestion.displayName);
        setShowSuggestions(false);
        onSearch(suggestion.name);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (query.trim()) {
            onSearch(query.trim());
            setShowSuggestions(false);
        }
    };

    const handleClickOutside = (e) => {
        if (
            inputRef.current && !inputRef.current.contains(e.target) &&
            suggestionsRef.current && !suggestionsRef.current.contains(e.target)
        ) {
            setShowSuggestions(false);
        }
    };

    const handleGeolocation = () => {
        if (!navigator.geolocation) {
            alert('La geolocalización no está soportada en este navegador');
            return;
        }

        setGeoLoading(true);
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;

                try {
                    // Usar reverse geocoding para obtener el nombre de la ciudad
                    const response = await fetch(
                        `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
                    );
                    const data = await response.json();

                    if (data.length > 0) {
                        const city = data[0];
                        const cityName = city.name;
                        setQuery(`${cityName}, ${city.country}`);
                        onSearch(cityName);
                    } else {
                        alert('No se pudo encontrar la ciudad para tu ubicación');
                    }
                } catch (error) {
                    console.error('Error getting location:', error);
                    alert('Error al obtener la ubicación');
                } finally {
                    setGeoLoading(false);
                }
            },
            (error) => {
                setGeoLoading(false);
                let errorMessage = 'Error al obtener la ubicación';

                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage = 'Permiso de ubicación denegado';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage = 'Ubicación no disponible';
                        break;
                    case error.TIMEOUT:
                        errorMessage = 'Tiempo de espera agotado';
                        break;
                }

                alert(errorMessage);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 300000 // 5 minutos
            }
        );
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
                    onChange={(e) => onUnitChange(e.target.value)}
                >
                    <option value="metric">°C</option>
                    <option value="imperial">°F</option>
                </select>
            </form>

            {showSuggestions && (
                <div ref={suggestionsRef} className="suggestions-container">
                    {loading && <div className="suggestion-item loading">Buscando...</div>}
                    {!loading && suggestions.length === 0 && query.length >= 2 && (
                        <div className="suggestion-item no-results">No se encontraron ciudades</div>
                    )}
                    {!loading && suggestions.map((suggestion, index) => (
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

export default AutocompleteSearch;