import React, { useState } from 'react';
import { useWeather, useForecast } from '../hooks/useWeather';
import { Unit } from '../types/weather';
import AutocompleteSearchRQ from './AutocompleteSearchRQ';
import WeatherCardRQ from './WeatherCardRQ';
import ForecastCardRQ from './ForecastCardRQ';

const WeatherDashboard: React.FC = () => {
  const [city, setCity] = useState<string>('Madrid');
  const [unit, setUnit] = useState<Unit>('metric');

  // Usar los hooks de React Query
  const { 
    data: weatherData, 
    isLoading: weatherLoading, 
    error: weatherError,
    isSuccess: weatherSuccess
  } = useWeather(city, unit);

  const { 
    data: forecastData, 
    isLoading: forecastLoading, 
    error: forecastError 
  } = useForecast(city, unit);

  const handleCityChange = (newCity: string) => {
    setCity(newCity);
  };

  const handleUnitChange = (newUnit: Unit) => {
    setUnit(newUnit);
  };

  const isLoading = weatherLoading || forecastLoading;
  const hasError = weatherError || forecastError;
  const errorMessage = weatherError?.message || forecastError?.message || '';

  return (
    <>
      <AutocompleteSearchRQ 
        onCitySelect={handleCityChange}
        onUnitChange={handleUnitChange}
        currentUnit={unit}
        currentCity={city}
      />
      
      {isLoading && <div className="loading">Cargando...</div>}
      {hasError && <div className="error">{errorMessage}</div>}
      
      {weatherSuccess && weatherData && (
        <WeatherCardRQ data={weatherData} unit={unit} />
      )}
      
      {forecastData && (
        <ForecastCardRQ forecastData={forecastData} unit={unit} />
      )}
      
      {/* Información sobre React Query */}
      <div className="rq-info">
        <h3>🚀 Ventajas de React Query:</h3>
        <ul>
          <li>✅ <strong>Cache automático</strong>: Los datos se cachean por 10 minutos</li>
          <li>✅ <strong>Refetch inteligente</strong>: Solo actualiza cuando es necesario</li>
          <li>✅ <strong>Estados simplificados</strong>: isLoading, error, data automáticos</li>
          <li>✅ <strong>Optimistic updates</strong>: UI más rápida y fluida</li>
          <li>✅ <strong>DevTools</strong>: Debugging avanzado (abre F12 y busca React Query)</li>
          <li>✅ <strong>TypeScript</strong>: Tipado fuerte y autocompletado</li>
        </ul>
      </div>
    </>
  );
};

export default WeatherDashboard;