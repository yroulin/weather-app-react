import React, { useState, useEffect } from 'react';
import './App.css';
import WeatherCard from './components/WeatherCard';
import ForecastCard from './components/ForecastCard';
import AutocompleteSearch from './components/AutocompleteSearch';
import WeatherAppRQ from './components/WeatherAppRQ';

const API_KEY = 'da2597cec252f195fdf0c19a0b5ec02a'; // Reemplaza con tu API key de OpenWeatherMap

function App() {
  const [currentView, setCurrentView] = useState('vanilla'); // 'vanilla' o 'react-query'
  const [weatherData, setWeatherData] = useState(null);
  const [forecastData, setForecastData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('metric'); // 'metric' para Celsius, 'imperial' para Fahrenheit

  const fetchWeather = async (city = 'Madrid', unitToUse = unit) => {
    setLoading(true);
    setError('');
    
    console.log(`🌡️ Fetching weather for ${city} with units: ${unitToUse}`);
    
    try {
      // Obtener clima actual
      const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${unitToUse}&lang=es`;
      console.log(`📡 Current Weather URL: ${weatherUrl}`);
      
      const weatherResponse = await fetch(weatherUrl);
      
      if (!weatherResponse.ok) {
        throw new Error('Ciudad no encontrada');
      }
      
      const weatherData = await weatherResponse.json();
      console.log(`📊 API Response temp: ${weatherData.main.temp}°, units: ${unitToUse}`);
      setWeatherData(weatherData);

      // Obtener pronóstico de 5 días
      const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${unitToUse}&lang=es`;
      console.log(`📡 Forecast URL: ${forecastUrl}`);
      
      const forecastResponse = await fetch(forecastUrl);
      
      if (forecastResponse.ok) {
        const forecastData = await forecastResponse.json();
        console.log(`📊 Forecast data received: ${forecastData.list.length} entries`);
        setForecastData(forecastData);
      } else {
        console.warn('No se pudo obtener el pronóstico');
        setForecastData(null);
      }
      
    } catch (err) {
      setError(err.message);
      setWeatherData(null);
      setForecastData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleUnitChange = (newUnit) => {
    setUnit(newUnit);
    // Si ya hay datos del clima, volver a buscar con la nueva unidad
    if (weatherData) {
      fetchWeather(weatherData.name, newUnit);
    }
  };

  useEffect(() => {
    fetchWeather('Madrid', 'metric');
  }, []);

  if (currentView === 'react-query') {
    return <WeatherAppRQ onBack={() => setCurrentView('vanilla')} />;
  }

  return (
    <div className="App">
      <div className="container">
        <div className="version-switcher">
          <h1>Weather App - Vanilla React</h1>
          <button 
            className="switch-button"
            onClick={() => setCurrentView('react-query')}
          >
            🚀 Ver versión con React Query + TypeScript
          </button>
        </div>
        
        <AutocompleteSearch 
          onSearch={fetchWeather} 
          onUnitChange={handleUnitChange}
          currentUnit={unit}
        />
        
        {loading && <div className="loading">Cargando...</div>}
        {error && <div className="error">{error}</div>}
        {weatherData && <WeatherCard data={weatherData} unit={unit} />}
        {forecastData && <ForecastCard forecastData={forecastData} unit={unit} />}
      </div>
    </div>
  );
}

export default App;