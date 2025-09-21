import React from 'react';
import { ForecastData, Unit } from '../types/weather';
import './ForecastCard.css';

interface ForecastCardRQProps {
  forecastData: ForecastData;
  unit: Unit;
}

const ForecastCardRQ: React.FC<ForecastCardRQProps> = ({ forecastData, unit }) => {
  const tempUnit = unit === 'metric' ? '°C' : '°F';

  const formatDate = (timestamp: number): string => {
    const date = new Date(timestamp * 1000);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
      return 'Hoy';
    } else if (date.toDateString() === tomorrow.toDateString()) {
      return 'Mañana';
    } else {
      return date.toLocaleDateString('es-ES', { 
        weekday: 'long',
        day: 'numeric',
        month: 'short'
      });
    }
  };

  const getWeatherIcon = (iconCode: string): string => {
    return `https://openweathermap.org/img/wn/${iconCode}.png`;
  };

  // Agrupar por días y tomar el pronóstico del mediodía (12:00)
  const getDailyForecasts = () => {
    const dailyData: Record<string, any> = {};
    
    forecastData.list.forEach(item => {
      const date = new Date(item.dt * 1000);
      const dateKey = date.toDateString();
      
      // Tomar el pronóstico de las 12:00 PM o el más cercano
      if (!dailyData[dateKey] || 
          Math.abs(date.getHours() - 12) < Math.abs(new Date(dailyData[dateKey].dt * 1000).getHours() - 12)) {
        dailyData[dateKey] = item;
      }
    });

    // Convertir a array y tomar solo los próximos 3 días (excluyendo hoy)
    const today = new Date().toDateString();
    return Object.values(dailyData)
      .filter(item => new Date(item.dt * 1000).toDateString() !== today)
      .slice(0, 3);
  };

  const dailyForecasts = getDailyForecasts();

  return (
    <div className="forecast-card">
      <h3>Pronóstico de 3 días</h3>
      <div className="forecast-days">
        {dailyForecasts.map((day: any, index: number) => (
          <div key={index} className="forecast-day">
            <div className="forecast-date">
              {formatDate(day.dt)}
            </div>
            <img 
              src={getWeatherIcon(day.weather[0].icon)} 
              alt={day.weather[0].description}
              className="forecast-icon"
            />
            <div className="forecast-temps">
              <div className="forecast-temp">
                {Math.round(day.main.temp)}{tempUnit}
              </div>
              <div className="forecast-feels-like">
                Sensación: {Math.round(day.main.feels_like)}{tempUnit}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ForecastCardRQ;