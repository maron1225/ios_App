import * as Location from 'expo-location';
import { createContext, useCallback, useContext, useEffect, useState, type PropsWithChildren } from 'react';
import { Platform } from 'react-native';

export type WeatherForecast = {
  current: {
    apparent_temperature: number;
    is_day: number;
    temperature_2m: number;
    time: string;
    weather_code: number;
  };
  hourly: {
    temperature_2m: number[];
    time: string[];
  };
  daily: {
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    time: string[];
    weather_code: number[];
  };
};

export type WeatherCondition = {
  description: string;
  icon: string;
  kind: 'sunny' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';
};

export function getWeatherCondition(code: number): WeatherCondition {
  if (code === 0) return { description: '快晴', icon: '☀️', kind: 'sunny' };
  if (code === 1) return { description: '晴れ', icon: '🌤️', kind: 'sunny' };
  if (code === 2) return { description: '晴れ時々くもり', icon: '⛅', kind: 'cloudy' };
  if (code === 3) return { description: 'くもり', icon: '☁️', kind: 'cloudy' };
  if (code === 45 || code === 48) return { description: '霧', icon: '🌫️', kind: 'fog' };
  if ([51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
    return { description: '雨', icon: '🌧️', kind: 'rain' };
  }
  if ([71, 73, 75, 77, 85, 86].includes(code)) {
    return { description: '雪', icon: '❄️', kind: 'snow' };
  }
  if ([95, 96, 99].includes(code)) return { description: '雷雨', icon: '⛈️', kind: 'storm' };
  return { description: 'くもり', icon: '☁️', kind: 'cloudy' };
}

type WeatherContextValue = {
  coordinates: string | null;
  error: string | null;
  forecast: WeatherForecast | null;
  isLoading: boolean;
  locationName: string;
  refreshWeather: () => void;
};

const WeatherContext = createContext<WeatherContextValue | null>(null);

export function WeatherProvider({ children }: PropsWithChildren) {
  const [forecast, setForecast] = useState<WeatherForecast | null>(null);
  const [locationName, setLocationName] = useState('現在地');
  const [coordinates, setCoordinates] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshWeather = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const permission = await Location.requestForegroundPermissionsAsync();
      if (permission.status !== 'granted') {
        throw new Error('位置情報の利用を許可すると、現在地の天気を表示できます。');
      }

      setLocationName('現在地');
      const position = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = position.coords;
      setCoordinates(`${latitude.toFixed(2)}°, ${longitude.toFixed(2)}°`);

      if (Platform.OS !== 'web') {
        try {
          const [address] = await Location.reverseGeocodeAsync({ latitude, longitude });
          const name = address?.city ?? address?.district ?? address?.subregion ?? address?.region;
          if (name) setLocationName(name);
        } catch (geocodingError) {
          console.warn('現在地の地名を取得できませんでした。', geocodingError);
        }
      }

      const params = new URLSearchParams({
        latitude: String(latitude),
        longitude: String(longitude),
        current: 'temperature_2m,apparent_temperature,is_day,weather_code',
        hourly: 'temperature_2m',
        daily: 'weather_code,temperature_2m_max,temperature_2m_min',
        timezone: 'auto',
        forecast_days: '7',
      });
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?${params}`);
      if (!response.ok) {
        throw new Error('天気情報を取得できませんでした。通信環境を確認してください。');
      }

      const data = (await response.json()) as WeatherForecast;
      if (
        !data.current ||
        data.daily.time.length !== 7 ||
        data.daily.weather_code.length !== 7 ||
        data.daily.temperature_2m_max.length !== 7 ||
        data.daily.temperature_2m_min.length !== 7 ||
        data.hourly.time.length === 0 ||
        data.hourly.temperature_2m.length !== data.hourly.time.length
      ) {
        throw new Error('天気情報の形式が正しくありません。時間をおいて再度お試しください。');
      }

      setForecast(data);
    } catch (loadError) {
      console.warn('天気情報の読み込みに失敗しました。', loadError);
      const message = loadError instanceof Error ? loadError.message : '';
      const knownMessages = [
        '位置情報の利用を許可すると、現在地の天気を表示できます。',
        '天気情報を取得できませんでした。通信環境を確認してください。',
        '天気情報の形式が正しくありません。時間をおいて再度お試しください。',
      ];
      setError(
        knownMessages.includes(message)
          ? message
          : '現在地または天気情報を取得できませんでした。位置情報の設定と通信環境を確認してください。',
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(refreshWeather);
  }, [refreshWeather]);

  return (
    <WeatherContext.Provider
      value={{ coordinates, error, forecast, isLoading, locationName, refreshWeather }}>
      {children}
    </WeatherContext.Provider>
  );
}

export function useWeather() {
  const context = useContext(WeatherContext);
  if (!context) {
    throw new Error('useWeather must be used within a WeatherProvider.');
  }

  return context;
}
