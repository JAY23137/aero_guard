import apiClient from './config';
import type { ApiResponse, AirQualityData, User } from '../types';

export class ApiService {
  // Air Quality API methods
  static async getAirQualityData(location?: string): Promise<AirQualityData[]> {
    try {
      const params = location ? { location } : {};
      const response = await apiClient.get<ApiResponse<AirQualityData[]>>('/air-quality', { params });
      return response.data.data;
    } catch (error) {
      console.error('Error fetching air quality data:', error);
      throw new Error('Failed to fetch air quality data');
    }
  }

  static async getAirQualityForecast(coordinates: { lat: number; lng: number }): Promise<AirQualityData> {
    try {
      const response = await apiClient.post<ApiResponse<AirQualityData>>('/air-quality/forecast', coordinates);
      return response.data.data;
    } catch (error) {
      console.error('Error fetching air quality forecast:', error);
      throw new Error('Failed to fetch air quality forecast');
    }
  }

  // User API methods
  static async getCurrentUser(): Promise<User> {
    try {
      const response = await apiClient.get<ApiResponse<User>>('/user/profile');
      return response.data.data;
    } catch (error) {
      console.error('Error fetching user profile:', error);
      throw new Error('Failed to fetch user profile');
    }
  }

  static async updateUserProfile(userData: Partial<User>): Promise<User> {
    try {
      const response = await apiClient.put<ApiResponse<User>>('/user/profile', userData);
      return response.data.data;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw new Error('Failed to update user profile');
    }
  }

  // Authentication methods
  static async login(email: string, password: string): Promise<{ user: User; token: string }> {
    try {
      const response = await apiClient.post<ApiResponse<{ user: User; token: string }>>('/auth/login', {
        email,
        password,
      });
      const { user, token } = response.data.data;
      localStorage.setItem('authToken', token);
      return { user, token };
    } catch (error) {
      console.error('Error during login:', error);
      throw new Error('Login failed');
    }
  }

  static async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
      localStorage.removeItem('authToken');
    } catch (error) {
      console.error('Error during logout:', error);
      // Still remove token even if logout API fails
      localStorage.removeItem('authToken');
    }
  }

  // Generic form submission for Framer components
  static async submitForm(endpoint: string, formData: Record<string, any>): Promise<any> {
    try {
      const response = await apiClient.post<ApiResponse<any>>(endpoint, formData);
      return response.data.data;
    } catch (error) {
      console.error(`Error submitting form to ${endpoint}:`, error);
      throw new Error('Form submission failed');
    }
  }
}

export default ApiService;