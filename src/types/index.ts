export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}

export interface ApiError {
  message: string;
  code?: string;
  details?: any;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
}

export interface AirQualityData {
  id: string;
  location: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  aqi: number;
  pm25: number;
  pm10: number;
  no2: number;
  so2: number;
  co: number;
  o3: number;
  timestamp: string;
  forecast?: AirQualityForecast[];
}

export interface AirQualityForecast {
  date: string;
  aqi: number;
  description: string;
  confidence: number;
}

// Framer component props types
export interface FramerComponentProps {
  onSubmit?: (data: any) => void;
  onClick?: () => void;
  isLoading?: boolean;
  data?: any;
  className?: string;
}