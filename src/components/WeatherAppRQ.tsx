import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import WeatherDashboard from './WeatherDashboard';
import './WeatherAppRQ.css';

interface WeatherAppRQProps {
  onBack: () => void;
}

// Crear el cliente de React Query
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const WeatherAppRQ: React.FC<WeatherAppRQProps> = ({ onBack }) => {
  return (
    <QueryClientProvider client={queryClient}>
      <div className="weather-app-rq">
        <div className="container">
          <div className="version-switcher">
            <h1>Weather App - React Query + TypeScript</h1>
            <button className="back-button" onClick={onBack}>
              ← Volver a Vanilla React
            </button>
          </div>
          
          <WeatherDashboard />
        </div>
      </div>
      
      {/* DevTools de React Query para debugging */}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};

export default WeatherAppRQ;