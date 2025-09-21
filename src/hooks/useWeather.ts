import { useQuery } from '@tanstack/react-query';
import { WeatherData, ForecastData, Unit } from '../types/weather';

const API_KEY = 'da2597cec252f195fdf0c19a0b5ec02a';

// Hook para obtener el clima actual
export const useWeather = (city: string, unit: Unit) => {
    return useQuery<WeatherData>({
        queryKey: ['weather', city, unit],
        queryFn: async () => {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=${unit}&lang=es`
            );

            if (!response.ok) {
                throw new Error('Ciudad no encontrada');
            }

            return response.json();
        },
        enabled: !!city, // Solo ejecutar si hay una ciudad
        staleTime: 5 * 60 * 1000, // 5 minutos
        cacheTime: 10 * 60 * 1000, // 10 minutos
    });
};

// Hook para obtener el pronóstico
export const useForecast = (city: string, unit: Unit) => {
    return useQuery<ForecastData>({
        queryKey: ['forecast', city, unit],
        queryFn: async () => {
            const response = await fetch(
                `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${API_KEY}&units=${unit}&lang=es`
            );

            if (!response.ok) {
                throw new Error('No se pudo obtener el pronóstico');
            }

            return response.json();
        },
        enabled: !!city, // Solo ejecutar si hay una ciudad
        staleTime: 5 * 60 * 1000, // 5 minutos
        cacheTime: 10 * 60 * 1000, // 10 minutos
    });
};

// Hook para buscar ciudades (autocomplete)
export const useCitySearch = (query: string) => {
    return useQuery({
        queryKey: ['cities', query],
        queryFn: async () => {
            const response = await fetch(
                `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
            );

            const data = await response.json();

            return data.map((city: any) => ({
                name: city.name,
                country: city.country,
                state: city.state,
                lat: city.lat,
                lon: city.lon,
                displayName: `${city.name}${city.state ? `, ${city.state}` : ''}, ${city.country}`
            }));
        },
        enabled: query.length >= 2, // Solo buscar si hay al menos 2 caracteres
        staleTime: 10 * 60 * 1000, // 10 minutos
        cacheTime: 30 * 60 * 1000, // 30 minutos
    });
};

// Hook para geolocalización
export const useGeolocation = () => {
    return useQuery({
        queryKey: ['geolocation'],
        queryFn: async (): Promise<{ city: string }> => {
            return new Promise((resolve, reject) => {
                if (!navigator.geolocation) {
                    reject(new Error('Geolocalización no soportada'));
                    return;
                }

                navigator.geolocation.getCurrentPosition(
                    async (position) => {
                        const { latitude, longitude } = position.coords;

                        try {
                            const response = await fetch(
                                `https://api.openweathermap.org/geo/1.0/reverse?lat=${latitude}&lon=${longitude}&limit=1&appid=${API_KEY}`
                            );
                            const data = await response.json();

                            if (data.length > 0) {
                                resolve({ city: data[0].name });
                            } else {
                                reject(new Error('No se pudo encontrar la ciudad'));
                            }
                        } catch (error) {
                            reject(new Error('Error al obtener la ubicación'));
                        }
                    },
                    (error) => {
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

                        reject(new Error(errorMessage));
                    },
                    {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 300000
                    }
                );
            });
        },
        enabled: false, // Solo ejecutar manualmente
        retry: false,
    });
};