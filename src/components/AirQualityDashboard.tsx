import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../contexts/ThemeContext';

export const AirQualityDashboard: React.FC = () => {
  const [selectedLocation, setSelectedLocation] = useState('Los Angeles');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [searchLocation, setSearchLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState('');
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [alertThreshold, setAlertThreshold] = useState(100);
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [compareMode, setCompareMode] = useState(false);
  const [compareLocations, setCompareLocations] = useState<string[]>([]);
  const { darkMode, toggleTheme } = useTheme();

  // Popular cities for autocomplete suggestions
  const popularCities = [
    'New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia',
    'London', 'Paris', 'Tokyo', 'Sydney', 'Toronto', 'Mumbai', 'Beijing',
    'São Paulo', 'Mexico City', 'Berlin', 'Madrid', 'Rome', 'Amsterdam',
    'Singapore', 'Dubai', 'Bangkok', 'Seoul', 'Jakarta', 'Delhi'
  ];

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Load recent searches from localStorage on component mount
  useEffect(() => {
    const saved = localStorage.getItem('recentAirQualitySearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
    
    // Load user preferences
    const savedAlerts = localStorage.getItem('airQualityAlerts');
    if (savedAlerts) {
      const alertData = JSON.parse(savedAlerts);
      setAlertsEnabled(alertData.enabled);
      setAlertThreshold(alertData.threshold);
    }
  }, []);

  // Alert system - check AQI against threshold
  useEffect(() => {
    if (alertsEnabled && selectedLocation) {
      const currentAQI = (airQualityData as any)[selectedLocation]?.aqi;
      if (currentAQI && currentAQI > alertThreshold) {
        setShowAlert(true);
        // Show browser notification if supported
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Air Quality Alert', {
            body: `AQI in ${selectedLocation} is ${currentAQI} - above your threshold of ${alertThreshold}`,
            icon: '/vite.svg'
          });
        }
      }
    }
  }, [selectedLocation, alertsEnabled, alertThreshold]);

  // Save recent searches to localStorage
  const saveRecentSearch = (location: string) => {
    const updated = [location, ...recentSearches.filter(s => s !== location)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem('recentAirQualitySearches', JSON.stringify(updated));
  };

  // Enable notifications
  const enableNotifications = () => {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  };

  // Export data functions
  const exportToCSV = () => {
    const data = (airQualityData as any)[selectedLocation];
    if (!data) return;
    
    const csvContent = [
      ['Location', 'AQI', 'Status', 'NO₂', 'O₃', 'PM2.5', 'SO₂', 'CO'],
      [selectedLocation, data.aqi, data.status, ...Object.values(data.pollutants).map((p: any) => p.value)]
    ].map(row => row.join(',')).join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `air-quality-${selectedLocation}-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Share function
  const shareData = async () => {
    const data = (airQualityData as any)[selectedLocation];
    if (!data) return;
    
    const shareText = `Air Quality in ${selectedLocation}: AQI ${data.aqi} (${data.status}). Check your local air quality with NASA's TEMPO satellite data!`;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Air Quality Report',
          text: shareText,
          url: window.location.href
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      // Fallback - copy to clipboard
      navigator.clipboard.writeText(shareText);
      alert('Air quality data copied to clipboard!');
    }
  };

  // Function to handle location search
  const handleLocationSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchLocation.trim()) return;

    setIsSearching(true);
    setSearchError('');

    try {
      // Simulate API call - in real implementation, this would call NASA TEMPO API
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Check if location exists in our mock data
      const locationExists = Object.keys(airQualityData).some(
        location => location.toLowerCase().includes(searchLocation.toLowerCase())
      );

      if (locationExists) {
        const matchedLocation = Object.keys(airQualityData).find(
          location => location.toLowerCase().includes(searchLocation.toLowerCase())
        );
        if (matchedLocation) {
          setSelectedLocation(matchedLocation);
          saveRecentSearch(matchedLocation);
          setSearchLocation('');
          setShowSuggestions(false);
        }
      } else {
        // Add new mock data for searched location
        const newLocationData = {
          aqi: Math.floor(Math.random() * 150) + 1,
          status: Math.random() > 0.5 ? 'Good' : Math.random() > 0.3 ? 'Moderate' : 'Unhealthy for Sensitive Groups',
          color: 'green',
          pollutants: {
            'NO₂': { value: Math.floor(Math.random() * 50) + 10, unit: 'ppb', status: 'Good' },
            'O₃': { value: Math.floor(Math.random() * 80) + 20, unit: 'ppb', status: 'Moderate' },
            'PM2.5': { value: Math.floor(Math.random() * 30) + 10, unit: 'μg/m³', status: 'Good' },
            'SO₂': { value: Math.floor(Math.random() * 20) + 5, unit: 'ppb', status: 'Good' },
            'CO': { value: Math.random() * 2 + 0.5, unit: 'ppm', status: 'Good' }
          },
          forecast: Array.from({ length: 7 }, (_, i) => ({
            day: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : ['Wed', 'Thu', 'Fri', 'Sat', 'Sun'][i - 2] || 'Day',
            aqi: Math.floor(Math.random() * 100) + 20,
            temp: `${Math.floor(Math.random() * 20) + 65}°F`
          }))
        };
        
        // Add to existing data (in real app, this would come from API)
        (airQualityData as any)[searchLocation] = newLocationData;
        setSelectedLocation(searchLocation);
        saveRecentSearch(searchLocation);
        setSearchLocation('');
        setShowSuggestions(false);
      }
    } catch (error) {
      setSearchError('Unable to fetch air quality data for this location. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  // Function to get user's current location
  const getCurrentLocation = () => {
    if ('geolocation' in navigator) {
      setIsSearching(true);
      navigator.geolocation.getCurrentPosition(
        (position) => {
          // In real implementation, you'd use coordinates to get location name and air quality data
          const mockNearbyLocation = Object.keys(airQualityData)[Math.floor(Math.random() * Object.keys(airQualityData).length)];
          setSelectedLocation(mockNearbyLocation);
          setIsSearching(false);
        },
        (error) => {
          setSearchError('Unable to access your location. Please search manually.');
          setIsSearching(false);
        }
      );
    } else {
      setSearchError('Geolocation is not supported by your browser.');
    }
  };

  // Mock air quality data - in real implementation, this would come from NASA TEMPO API
  const airQualityData = {
    'Los Angeles': {
      aqi: 89,
      status: 'Moderate',
      color: 'yellow',
      pollutants: {
        'NO₂': { value: 45, unit: 'ppb', status: 'Good' },
        'O₃': { value: 78, unit: 'ppb', status: 'Moderate' },
        'PM2.5': { value: 25, unit: 'μg/m³', status: 'Good' },
        'SO₂': { value: 12, unit: 'ppb', status: 'Good' },
        'CO': { value: 1.2, unit: 'ppm', status: 'Good' }
      },
      forecast: [
        { day: 'Today', aqi: 89, temp: '75°F' },
        { day: 'Tomorrow', aqi: 65, temp: '73°F' },
        { day: 'Wed', aqi: 72, temp: '76°F' },
        { day: 'Thu', aqi: 95, temp: '78°F' },
        { day: 'Fri', aqi: 88, temp: '75°F' },
        { day: 'Sat', aqi: 58, temp: '72°F' },
        { day: 'Sun', aqi: 62, temp: '74°F' }
      ]
    },
    'New York': {
      aqi: 52,
      status: 'Good',
      color: 'green',
      pollutants: {
        'NO₂': { value: 28, unit: 'ppb', status: 'Good' },
        'O₃': { value: 42, unit: 'ppb', status: 'Good' },
        'PM2.5': { value: 18, unit: 'μg/m³', status: 'Good' },
        'SO₂': { value: 8, unit: 'ppb', status: 'Good' },
        'CO': { value: 0.8, unit: 'ppm', status: 'Good' }
      },
      forecast: [
        { day: 'Today', aqi: 52, temp: '68°F' },
        { day: 'Tomorrow', aqi: 48, temp: '65°F' },
        { day: 'Wed', aqi: 55, temp: '70°F' },
        { day: 'Thu', aqi: 61, temp: '72°F' },
        { day: 'Fri', aqi: 58, temp: '69°F' },
        { day: 'Sat', aqi: 45, temp: '66°F' },
        { day: 'Sun', aqi: 42, temp: '68°F' }
      ]
    },
    'Houston': {
      aqi: 102,
      status: 'Unhealthy for Sensitive Groups',
      color: 'orange',
      pollutants: {
        'NO₂': { value: 62, unit: 'ppb', status: 'Moderate' },
        'O₃': { value: 95, unit: 'ppb', status: 'Unhealthy for Sensitive Groups' },
        'PM2.5': { value: 35, unit: 'μg/m³', status: 'Good' },
        'SO₂': { value: 18, unit: 'ppb', status: 'Good' },
        'CO': { value: 1.8, unit: 'ppm', status: 'Good' }
      },
      forecast: [
        { day: 'Today', aqi: 102, temp: '82°F' },
        { day: 'Tomorrow', aqi: 88, temp: '80°F' },
        { day: 'Wed', aqi: 92, temp: '83°F' },
        { day: 'Thu', aqi: 78, temp: '81°F' },
        { day: 'Fri', aqi: 85, temp: '79°F' },
        { day: 'Sat', aqi: 71, temp: '77°F' },
        { day: 'Sun', aqi: 68, temp: '78°F' }
      ]
    }
  };

  const currentData = airQualityData[selectedLocation as keyof typeof airQualityData];

  const getAQIColor = (aqi: number) => {
    if (aqi <= 50) return 'text-emerald-700 bg-gradient-to-r from-emerald-100 to-teal-100 border border-emerald-200';
    if (aqi <= 100) return 'text-amber-700 bg-gradient-to-r from-amber-100 to-orange-100 border border-amber-200';
    if (aqi <= 150) return 'text-orange-700 bg-gradient-to-r from-orange-100 to-red-100 border border-orange-200';
    return 'text-rose-700 bg-gradient-to-r from-rose-100 to-pink-100 border border-rose-200';
  };

  const getPollutantColor = (status: string) => {
    if (status === 'Good') return 'text-emerald-700 bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200';
    if (status === 'Moderate') return 'text-amber-700 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200';
    return 'text-rose-700 bg-gradient-to-r from-rose-50 to-pink-50 border border-rose-200';
  };

  return (
    <section id="live-data" className="py-20 bg-gradient-to-br from-slate-900 via-gray-900 to-black">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          className="text-center mb-16"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent mb-6">
            Live Air Quality Dashboard
          </h2>
          <p className="text-xl text-gray-300 max-w-3xl mx-auto mb-8">
            Real-time air quality data powered by NASA's TEMPO satellite mission
          </p>

          {/* Smart Alert Banner */}
          {showAlert && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-4xl mx-auto mb-6 p-4 bg-gradient-to-r from-red-900/80 to-pink-900/80 border border-red-500/30 rounded-xl shadow-lg backdrop-blur-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="text-red-400">
                    <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h3 className="font-semibold text-red-300">Air Quality Alert</h3>
                    <p className="text-sm text-red-400">
                      AQI in {selectedLocation} is {(airQualityData as any)[selectedLocation]?.aqi} - above your threshold of {alertThreshold}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowAlert(false)}
                  className="text-red-400 hover:text-red-300 transition-colors duration-200"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </motion.div>
          )}

          {/* Control Panel */}
          <div className="max-w-6xl mx-auto mb-8 p-6 bg-gradient-to-r from-gray-800/80 via-gray-700/80 to-gray-900/80 backdrop-blur-md rounded-2xl shadow-xl border border-gray-600/50">
            <div className="flex flex-wrap items-center justify-between gap-4">
              {/* Theme Toggle */}
              <button
                onClick={toggleTheme}
                className="flex items-center space-x-2 px-4 py-2 text-gray-300 hover:text-cyan-400 hover:bg-gray-700/50 rounded-xl transition-all duration-200 border border-gray-600 hover:border-cyan-400/50"
              >
                {darkMode ? (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                  </svg>
                )}
                <span className="text-sm font-medium">{darkMode ? 'Light' : 'Dark'} Mode</span>
              </button>

              {/* Alert Settings */}
              <div className="flex items-center space-x-4 px-4 py-2 bg-gradient-to-r from-gray-700/50 to-gray-800/50 rounded-xl border border-gray-600/50">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={alertsEnabled}
                    onChange={(e) => {
                      setAlertsEnabled(e.target.checked);
                      if (e.target.checked) enableNotifications();
                      localStorage.setItem('airQualityAlerts', JSON.stringify({
                        enabled: e.target.checked,
                        threshold: alertThreshold
                      }));
                    }}
                    className="form-checkbox h-4 w-4 text-cyan-400 rounded focus:ring-cyan-400 bg-gray-700 border-gray-600"
                  />
                  <span className="text-sm font-medium text-gray-300">Smart Alerts</span>
                </label>
                {alertsEnabled && (
                  <div className="flex items-center space-x-2">
                    <span className="text-xs text-gray-300 font-medium">Threshold:</span>
                    <input
                      type="range"
                      min="50"
                      max="200"
                      value={alertThreshold}
                      onChange={(e) => {
                        setAlertThreshold(Number(e.target.value));
                        localStorage.setItem('airQualityAlerts', JSON.stringify({
                          enabled: alertsEnabled,
                          threshold: Number(e.target.value)
                        }));
                      }}
                      className="w-20 h-2 bg-gradient-to-r from-gray-600 to-gray-700 rounded-lg slider"
                    />
                    <span className="text-xs text-gray-300 min-w-[30px] font-medium">{alertThreshold}</span>
                  </div>
                )}
              </div>

              {/* Export & Share */}
              <div className="flex items-center space-x-2">
                <button
                  onClick={exportToCSV}
                  className="flex items-center space-x-1 px-4 py-2 text-cyan-400 hover:text-cyan-300 hover:bg-gray-700/50 rounded-xl transition-all duration-200 border border-gray-600 hover:border-cyan-400/50"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm font-medium">Export CSV</span>
                </button>
                <button
                  onClick={shareData}
                  className="flex items-center space-x-1 px-4 py-2 text-emerald-400 hover:text-emerald-300 hover:bg-gray-700/50 rounded-xl transition-all duration-200 border border-gray-600 hover:border-emerald-400/50"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M15 8a3 3 0 10-2.977-2.63l-4.94 2.47a3 3 0 100 4.319l4.94 2.47a3 3 0 10.895-1.789l-4.94-2.47a3.027 3.027 0 000-.74l4.94-2.47C13.456 7.68 14.19 8 15 8z" />
                  </svg>
                  <span className="text-sm font-medium">Share</span>
                </button>
              </div>
            </div>
          </div>

          {/* City Comparison Tool */}
          <div className="max-w-6xl mx-auto mb-8">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Compare Cities</h3>
              <button
                onClick={() => setCompareMode(!compareMode)}
                className={`px-6 py-2 rounded-xl font-semibold transition-all duration-200 ${
                  compareMode
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-lg'
                    : 'bg-gradient-to-r from-gray-700 to-gray-800 text-gray-300 hover:from-gray-600 hover:to-gray-700'
                }`}
              >
                {compareMode ? 'Exit Compare' : 'Compare Mode'}
              </button>
            </div>

            {compareMode && (
              <div className="bg-gradient-to-br from-gray-800/90 via-gray-700/90 to-gray-900/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-gray-600/50">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {Object.keys(airQualityData).slice(0, 3).map((location, index) => {
                    const data = (airQualityData as any)[location];
                    const gradients = [
                      'from-blue-900/60 to-indigo-900/60',
                      'from-purple-900/60 to-pink-900/60', 
                      'from-emerald-900/60 to-teal-900/60'
                    ];
                    return (
                      <div key={location} className={`text-center p-6 bg-gradient-to-br ${gradients[index]} rounded-xl border border-gray-600/30 shadow-md`}>
                        <h4 className="font-bold text-gray-100 mb-3 text-lg">{location}</h4>
                        <div className="mb-4">
                          <div className={`text-4xl font-bold mb-2 bg-gradient-to-r ${
                            data.aqi <= 50 ? 'from-emerald-400 to-teal-400' :
                            data.aqi <= 100 ? 'from-amber-400 to-orange-400' :
                            'from-rose-400 to-pink-400'
                          } bg-clip-text text-transparent`}>
                            {data.aqi}
                          </div>
                          <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
                            data.aqi <= 50 ? 'bg-emerald-900/50 text-emerald-300' :
                            data.aqi <= 100 ? 'bg-amber-900/50 text-amber-300' :
                            'bg-rose-900/50 text-rose-300'
                          }`}>
                            {data.status}
                          </span>
                        </div>
                        <div className="space-y-2 text-sm">
                          {Object.entries(data.pollutants).map(([pollutant, pollutantData]: [string, any]) => (
                            <div key={pollutant} className="flex justify-between items-center p-2 bg-gray-800/40 rounded-lg">
                              <span className="text-gray-300 font-medium">{pollutant}:</span>
                              <span className="font-semibold text-gray-100">{pollutantData.value} {pollutantData.unit}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 text-center p-4 bg-gradient-to-r from-gray-800/50 to-gray-700/50 rounded-xl">
                  <p className="text-sm text-gray-300 font-medium">
                    Comparing air quality across major cities. Lower AQI values indicate better air quality.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Location Search Section */}
          <div className="max-w-2xl mx-auto mb-8">
            <form onSubmit={handleLocationSearch} className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 relative">
                <input
                  type="text"
                  value={searchLocation}
                  onChange={(e) => {
                    setSearchLocation(e.target.value);
                    setShowSuggestions(e.target.value.length > 0);
                  }}
                  onFocus={() => setShowSuggestions(searchLocation.length > 0)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
                  placeholder="Enter your city or location (e.g., New York, London, Tokyo)"
                  className="w-full px-4 py-3 border border-gray-600 rounded-xl focus:ring-2 focus:ring-cyan-400 focus:border-transparent outline-none text-gray-100 placeholder-gray-400 bg-gradient-to-r from-gray-800/90 to-gray-700/90 backdrop-blur-sm shadow-sm"
                  disabled={isSearching}
                />
                {isSearching && (
                  <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-cyan-400"></div>
                  </div>
                )}
                
                {/* Autocomplete Suggestions */}
                {showSuggestions && (
                  <div className="absolute z-10 w-full mt-1 bg-gradient-to-br from-gray-800/95 via-gray-700/95 to-gray-900/95 backdrop-blur-md border border-gray-600 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
                    {popularCities
                      .filter(city => city.toLowerCase().includes(searchLocation.toLowerCase()))
                      .slice(0, 8)
                      .map((city, index) => (
                        <button
                          key={index}
                          type="button"
                          onClick={() => {
                            setSearchLocation(city);
                            setShowSuggestions(false);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-gradient-to-r hover:from-gray-700 hover:to-gray-600 transition-all duration-150 flex items-center space-x-2 first:rounded-t-xl last:rounded-b-xl"
                        >
                          <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                          </svg>
                          <span className="text-gray-300">{city}</span>
                        </button>
                      ))}
                  </div>
                )}
              </div>
              <button
                type="submit"
                disabled={isSearching || !searchLocation.trim()}
                className="px-6 py-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 hover:from-cyan-600 hover:via-blue-600 hover:to-purple-600 disabled:from-gray-600 disabled:to-gray-700 text-white font-semibold rounded-xl transition-all duration-200 transform hover:scale-105 disabled:hover:scale-100 shadow-lg"
              >
                {isSearching ? 'Searching...' : 'Check Air Quality'}
              </button>
            </form>
            
            {/* Current Location Button */}
            <div className="flex justify-center mt-4">
              <button
                onClick={getCurrentLocation}
                disabled={isSearching}
                className="flex items-center space-x-2 px-4 py-2 text-cyan-400 hover:text-cyan-300 hover:bg-gray-700/50 rounded-xl transition-all duration-200 disabled:opacity-50 border border-gray-600 hover:border-cyan-400/50"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                </svg>
                <span className="font-medium">Use My Current Location</span>
              </button>
            </div>

            {/* Error Message */}
            {searchError && (
              <div className="mt-4 p-3 bg-gradient-to-r from-red-900/50 to-pink-900/50 border border-red-500/30 rounded-xl text-red-300 text-sm shadow-sm">
                {searchError}
              </div>
            )}

            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <div className="mt-4 p-4 bg-gradient-to-r from-gray-800/50 to-gray-700/50 rounded-xl">
                <p className="text-sm text-gray-300 mb-3 font-medium">Recent Searches:</p>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((location, index) => (
                    <button
                      key={index}
                      onClick={() => {
                        setSearchLocation(location);
                        handleLocationSearch({ preventDefault: () => {} } as React.FormEvent);
                      }}
                      className="px-3 py-1 bg-gradient-to-r from-gray-700/50 to-gray-800/50 hover:bg-gradient-to-r hover:from-gray-600/50 hover:to-gray-700/50 text-gray-300 text-sm rounded-full transition-all duration-150 flex items-center space-x-1 border border-gray-600 hover:border-gray-500 shadow-sm"
                    >
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                      </svg>
                      <span>{location}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Quick Location Selector */}
          <div className="flex justify-center items-center space-x-4 mb-8 flex-wrap gap-2">
            <span className="text-gray-300 font-medium self-center">Quick Select:</span>
            {Object.keys(airQualityData).map((location) => (
              <button
                key={location}
                onClick={() => setSelectedLocation(location)}
                className={`px-4 py-2 rounded-xl font-semibold transition-all duration-200 ${
                  selectedLocation === location
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white shadow-lg transform scale-105'
                    : 'bg-gradient-to-r from-gray-700/90 to-gray-800/90 text-gray-300 hover:bg-gradient-to-r hover:from-gray-600 hover:to-gray-700 shadow-md border border-gray-600 hover:border-gray-500'
                }`}
              >
                {location}
              </button>
            ))}
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main AQI Display */}
          <motion.div
            className="lg:col-span-2 bg-gradient-to-br from-gray-800/90 via-gray-700/90 to-gray-900/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-gray-600/50"
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">{selectedLocation}</h3>
              <div className="text-sm text-gray-400 font-medium">
                Last updated: {currentTime.toLocaleTimeString()}
              </div>
            </div>

            {/* AQI Circle */}
            <div className="flex items-center justify-center mb-8">
              <div className="relative">
                <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 200 200">
                  <circle
                    cx="100"
                    cy="100"
                    r="90"
                    stroke="url(#gradient-bg)"
                    strokeWidth="20"
                    fill="none"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="90"
                    stroke="url(#gradient-main)"
                    strokeWidth="20"
                    fill="none"
                    strokeDasharray={`${(currentData.aqi / 150) * 565} 565`}
                    strokeLinecap="round"
                    className="transition-all duration-1000"
                  />
                  <defs>
                    <linearGradient id="gradient-bg" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#374151" />
                      <stop offset="100%" stopColor="#4b5563" />
                    </linearGradient>
                    <linearGradient id="gradient-main" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor={currentData.aqi <= 50 ? '#10b981' : currentData.aqi <= 100 ? '#f59e0b' : '#ef4444'} />
                      <stop offset="100%" stopColor={currentData.aqi <= 50 ? '#06d6a0' : currentData.aqi <= 100 ? '#ff6b35' : '#ff006e'} />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">{currentData.aqi}</div>
                    <div className="text-sm text-gray-400 font-medium">AQI</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="text-center mb-8">
              <span className={`inline-block px-6 py-3 rounded-full font-semibold ${getAQIColor(currentData.aqi)} shadow-lg`}>
                {currentData.status}
              </span>
            </div>

            {/* Pollutants Grid */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {Object.entries(currentData.pollutants).map(([pollutant, data]) => (
                <div key={pollutant} className="text-center p-4 bg-gradient-to-br from-gray-800/80 via-gray-700/80 to-gray-900/80 backdrop-blur-sm rounded-xl border border-gray-600/50 shadow-md">
                  <div className="text-lg font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent">{data.value}</div>
                  <div className="text-xs text-gray-400 mb-2 font-medium">{data.unit}</div>
                  <div className="text-sm font-semibold text-cyan-400">{pollutant}</div>
                  <span className={`text-xs px-2 py-1 rounded-full ${getPollutantColor(data.status)} shadow-sm`}>
                    {data.status}
                  </span>
                </div>
              ))}
            </div>

            {/* AQI Trends Chart */}
            <div className="mt-8">
              <h4 className="text-lg font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-4">7-Day AQI Trend</h4>
              <div className="relative h-32 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl p-4 border border-gray-600/50 shadow-inner">
                <svg className="w-full h-full" viewBox="0 0 400 100">
                  {/* Grid lines */}
                  {[20, 40, 60, 80].map((y) => (
                    <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#4b5563" strokeWidth="1" strokeDasharray="2,2" />
                  ))}
                  
                  {/* Trend line */}
                  <polyline
                    points={currentData.forecast.map((day, index) => 
                      `${(index * 60) + 30},${100 - (day.aqi * 0.6)}`
                    ).join(' ')}
                    fill="none"
                    stroke="url(#trend-gradient)"
                    strokeWidth="3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  
                  {/* Data points */}
                  {currentData.forecast.map((day, index) => (
                    <g key={index}>
                      <circle
                        cx={(index * 60) + 30}
                        cy={100 - (day.aqi * 0.6)}
                        r="4"
                        fill="url(#point-gradient)"
                        stroke="white"
                        strokeWidth="2"
                      />
                      <text
                        x={(index * 60) + 30}
                        y="95"
                        textAnchor="middle"
                        className="text-xs fill-gray-400"
                      >
                        {day.day === 'Today' ? 'Now' : day.day === 'Tomorrow' ? 'Tom' : day.day}
                      </text>
                    </g>
                  ))}
                  
                  <defs>
                    <linearGradient id="trend-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#06b6d4" />
                      <stop offset="50%" stopColor="#3b82f6" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                    <radialGradient id="point-gradient">
                      <stop offset="0%" stopColor="#ffffff" />
                      <stop offset="100%" stopColor="#06b6d4" />
                    </radialGradient>
                  </defs>
                </svg>
                
                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 -ml-8 font-medium">
                  <span>150</span>
                  <span>100</span>
                  <span>50</span>
                  <span>0</span>
                </div>
              </div>
            </div>

            {/* Enhanced Graph Analysis Section */}
            <div className="mt-12 space-y-8">
              <h4 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-6">Detailed Analysis & Insights</h4>
              
              {/* Pollutant Breakdown Chart */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-600/50 shadow-inner">
                <h5 className="text-lg font-semibold text-gray-100 mb-4">Pollutant Concentration Breakdown</h5>
                <div className="relative h-48">
                  <svg className="w-full h-full" viewBox="0 0 400 180">
                    {/* Background grid */}
                    {[30, 60, 90, 120, 150].map((y) => (
                      <line key={y} x1="40" y1={y} x2="380" y2={y} stroke="#374151" strokeWidth="1" strokeDasharray="2,2" />
                    ))}
                    {Object.entries(currentData.pollutants).map(([pollutant, data], index) => {
                      const barHeight = (data.value / 100) * 120;
                      const x = 60 + (index * 60);
                      const color = data.status === 'Good' ? '#10b981' : data.status === 'Moderate' ? '#f59e0b' : '#ef4444';
                      return (
                        <g key={pollutant}>
                          <rect
                            x={x - 15}
                            y={150 - barHeight}
                            width="30"
                            height={barHeight}
                            fill={`url(#pollutant-gradient-${index})`}
                            rx="4"
                          />
                          <text x={x} y="170" textAnchor="middle" className="text-xs fill-gray-300">{pollutant}</text>
                          <text x={x} y={150 - barHeight - 5} textAnchor="middle" className="text-xs fill-gray-200 font-medium">{data.value}</text>
                        </g>
                      );
                    })}
                    
                    {/* Y-axis labels */}
                    {[0, 25, 50, 75, 100].map((value, index) => (
                      <text key={value} x="35" y={150 - (index * 30)} textAnchor="end" className="text-xs fill-gray-400">{value}</text>
                    ))}
                    
                    <defs>
                      {Object.entries(currentData.pollutants).map(([_, data], index) => {
                        const color = data.status === 'Good' ? '#10b981' : data.status === 'Moderate' ? '#f59e0b' : '#ef4444';
                        return (
                          <linearGradient key={index} id={`pollutant-gradient-${index}`} x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor={color} stopOpacity="0.8" />
                            <stop offset="100%" stopColor={color} stopOpacity="0.4" />
                          </linearGradient>
                        );
                      })}
                    </defs>
                  </svg>
                </div>
              </div>

              {/* Hourly AQI Trend */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-600/50 shadow-inner">
                <h5 className="text-lg font-semibold text-gray-100 mb-4">24-Hour AQI Trend</h5>
                <div className="relative h-40">
                  <svg className="w-full h-full" viewBox="0 0 400 120">
                    {/* Grid lines */}
                    {[20, 40, 60, 80, 100].map((y) => (
                      <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#374151" strokeWidth="1" strokeDasharray="2,2" />
                    ))}
                    
                    {/* Hourly trend line */}
                    <polyline
                      points={Array.from({length: 24}, (_, i) => {
                        const baseAQI = currentData.aqi;
                        const variation = Math.sin(i * 0.3) * 15 + Math.random() * 10 - 5;
                        const aqi = Math.max(10, Math.min(150, baseAQI + variation));
                        return `${(i * 16) + 10},${100 - (aqi * 0.6)}`;
                      }).join(' ')}
                      fill="none"
                      stroke="url(#hourly-gradient)"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    
                    {/* Current hour indicator */}
                    <circle cx={new Date().getHours() * 16 + 10} cy={100 - (currentData.aqi * 0.6)} r="4" fill="#06b6d4" stroke="white" strokeWidth="2" />
                    
                    {/* Time labels */}
                    {[0, 6, 12, 18, 24].map((hour) => (
                      <text key={hour} x={hour * 16 + 10} y="115" textAnchor="middle" className="text-xs fill-gray-400">
                        {hour === 24 ? '00' : hour.toString().padStart(2, '0')}:00
                      </text>
                    ))}
                    
                    <defs>
                      <linearGradient id="hourly-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#06b6d4" />
                        <stop offset="50%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              </div>

              {/* AQI Distribution Pie Chart */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-600/50 shadow-inner">
                  <h5 className="text-lg font-semibold text-gray-100 mb-4">AQI Category Distribution</h5>
                  <div className="relative h-48 flex items-center justify-center">
                    <svg className="w-40 h-40" viewBox="0 0 120 120">
                      {/* Pie chart segments */}
                      <circle cx="60" cy="60" r="45" fill="none" stroke="#10b981" strokeWidth="20" strokeDasharray="56.5 226" strokeDashoffset="0" />
                      <circle cx="60" cy="60" r="45" fill="none" stroke="#f59e0b" strokeWidth="20" strokeDasharray="84.8 226" strokeDashoffset="-56.5" />
                      <circle cx="60" cy="60" r="45" fill="none" stroke="#ef4444" strokeWidth="20" strokeDasharray="84.7 226" strokeDashoffset="-141.3" />
                      
                      {/* Center text */}
                      <text x="60" y="55" textAnchor="middle" className="text-lg font-bold fill-gray-100">{currentData.aqi}</text>
                      <text x="60" y="70" textAnchor="middle" className="text-xs fill-gray-400">AQI</text>
                    </svg>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                        <span className="text-gray-300">Good (0-50)</span>
                      </div>
                      <span className="text-gray-200 font-medium">25%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                        <span className="text-gray-300">Moderate (51-100)</span>
                      </div>
                      <span className="text-gray-200 font-medium">45%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                        <span className="text-gray-300">Unhealthy (101+)</span>
                      </div>
                      <span className="text-gray-200 font-medium">30%</span>
                    </div>
                  </div>
                </div>

                {/* Wind Pattern Analysis */}
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-600/50 shadow-inner">
                  <h5 className="text-lg font-semibold text-gray-100 mb-4">Wind Pattern Impact</h5>
                  <div className="relative h-48">
                    <svg className="w-full h-full" viewBox="0 0 200 180">
                      {/* Wind direction compass */}
                      <circle cx="100" cy="90" r="60" fill="none" stroke="#374151" strokeWidth="2" />
                      <circle cx="100" cy="90" r="40" fill="none" stroke="#4b5563" strokeWidth="1" strokeDasharray="2,2" />
                      <circle cx="100" cy="90" r="20" fill="none" stroke="#4b5563" strokeWidth="1" strokeDasharray="2,2" />
                      
                      {/* Wind direction arrow */}
                      <g transform="rotate(45 100 90)">
                        <line x1="100" y1="50" x2="100" y2="90" stroke="#06b6d4" strokeWidth="3" strokeLinecap="round" />
                        <polygon points="95,55 100,45 105,55" fill="#06b6d4" />
                      </g>
                      
                      {/* Cardinal directions */}
                      <text x="100" y="25" textAnchor="middle" className="text-sm fill-gray-300 font-medium">N</text>
                      <text x="175" y="95" textAnchor="middle" className="text-sm fill-gray-300 font-medium">E</text>
                      <text x="100" y="165" textAnchor="middle" className="text-sm fill-gray-300 font-medium">S</text>
                      <text x="25" y="95" textAnchor="middle" className="text-sm fill-gray-300 font-medium">W</text>
                      
                      {/* Wind speed indicator */}
                      <text x="100" y="105" textAnchor="middle" className="text-xs fill-gray-200 font-medium">8 mph</text>
                      <text x="100" y="115" textAnchor="middle" className="text-xs fill-gray-400">NE Wind</text>
                    </svg>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    <div className="flex justify-between">
                      <span>Dispersion Rate:</span>
                      <span className="text-green-400 font-medium">Good</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pollution Buildup:</span>
                      <span className="text-yellow-400 font-medium">Low</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Comparative Analysis */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-600/50 shadow-inner">
                <h5 className="text-lg font-semibold text-gray-100 mb-4">Historical Comparison</h5>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Yesterday vs Today */}
                  <div className="text-center p-4 bg-gray-700/50 rounded-xl">
                    <h6 className="text-sm font-medium text-gray-300 mb-2">vs Yesterday</h6>
                    <div className="flex items-center justify-center space-x-2">
                      <span className="text-2xl font-bold text-gray-100">{currentData.aqi}</span>
                      <div className="flex flex-col items-center">
                        <svg className="w-4 h-4 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3.293 9.707a1 1 0 010-1.414l6-6a1 1 0 011.414 0l6 6a1 1 0 01-1.414 1.414L11 5.414V17a1 1 0 11-2 0V5.414L4.707 9.707a1 1 0 01-1.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-xs text-green-400 font-medium">-8</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Improved</p>
                  </div>

                  {/* Last Week Average */}
                  <div className="text-center p-4 bg-gray-700/50 rounded-xl">
                    <h6 className="text-sm font-medium text-gray-300 mb-2">vs Last Week</h6>
                    <div className="flex items-center justify-center space-x-2">
                      <span className="text-2xl font-bold text-gray-100">{currentData.aqi}</span>
                      <div className="flex flex-col items-center">
                        <svg className="w-4 h-4 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 10.293a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 0l-6-6a1 1 0 111.414-1.414L9 14.586V3a1 1 0 012 0v11.586l4.293-4.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                        <span className="text-xs text-red-400 font-medium">+12</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Worsened</p>
                  </div>

                  {/* Monthly Average */}
                  <div className="text-center p-4 bg-gray-700/50 rounded-xl">
                    <h6 className="text-sm font-medium text-gray-300 mb-2">vs Monthly Avg</h6>
                    <div className="flex items-center justify-center space-x-2">
                      <span className="text-2xl font-bold text-gray-100">{currentData.aqi}</span>
                      <div className="flex flex-col items-center">
                        <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                        </svg>
                        <span className="text-xs text-yellow-400 font-medium">±2</span>
                      </div>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">Similar</p>
                  </div>
                </div>
              </div>

              {/* Health Impact Visualization */}
              <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-6 border border-gray-600/50 shadow-inner">
                <h5 className="text-lg font-semibold text-gray-100 mb-4">Health Impact Analysis</h5>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h6 className="text-sm font-medium text-gray-300 mb-3">Risk Level by Group</h6>
                    <div className="space-y-3">
                      {[
                        { group: 'General Population', risk: 'Low', percentage: 85, color: 'bg-green-500' },
                        { group: 'Sensitive Groups', risk: 'Moderate', percentage: 60, color: 'bg-yellow-500' },
                        { group: 'Elderly & Children', risk: 'Moderate', percentage: 55, color: 'bg-orange-500' },
                        { group: 'Heart/Lung Conditions', risk: 'High', percentage: 35, color: 'bg-red-500' }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center space-x-3">
                          <div className="flex-1">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-gray-300">{item.group}</span>
                              <span className={`text-xs font-medium ${
                                item.risk === 'Low' ? 'text-green-400' : 
                                item.risk === 'Moderate' ? 'text-yellow-400' : 'text-red-400'
                              }`}>{item.risk}</span>
                            </div>
                            <div className="mt-1 bg-gray-700 rounded-full h-2">
                              <div 
                                className={`${item.color} h-2 rounded-full transition-all duration-500`}
                                style={{ width: `${item.percentage}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h6 className="text-sm font-medium text-gray-300 mb-3">Recommended Actions</h6>
                    <div className="space-y-2 text-sm">
                      {(currentData.aqi <= 50 ? [
                        "✅ Perfect for outdoor activities",
                        "✅ All exercises recommended", 
                        "✅ Windows open for ventilation",
                        "✅ No health precautions needed"
                      ] : currentData.aqi <= 100 ? [
                        "⚠️ Limit intense outdoor exercise",
                        "⚠️ Sensitive groups be cautious",
                        "✅ Moderate outdoor activities OK",
                        "✅ Monitor symptoms closely"
                      ] : [
                        "🚫 Avoid outdoor activities",
                        "🚫 Stay indoors when possible",
                        "😷 Wear N95 masks outside",
                        "🏠 Use air purifiers indoors"
                      ]).map((action, index) => (
                        <div key={index} className="flex items-center space-x-2 p-2 bg-gray-700/30 rounded-lg">
                          <span className="text-gray-200">{action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Forecast Panel */}
          <motion.div
            className="bg-gradient-to-br from-gray-800/90 via-gray-700/90 to-gray-900/90 backdrop-blur-md rounded-2xl p-8 shadow-2xl border border-gray-600/50"
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <h3 className="text-xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent mb-6">7-Day Forecast</h3>
            
            <div className="space-y-4">
              {currentData.forecast.map((day, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gradient-to-r from-gray-700/80 via-gray-800/80 to-gray-900/80 rounded-xl border border-gray-600/50 shadow-sm">
                  <div className="flex-1">
                    <div className="font-semibold text-gray-100">{day.day}</div>
                    <div className="text-sm text-gray-400">{day.temp}</div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getAQIColor(day.aqi)} shadow-sm`}>
                      {day.aqi}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Enhanced Health Recommendations */}
            <div className="mt-8 space-y-4">
              <h4 className="text-lg font-bold bg-gradient-to-r from-gray-100 to-gray-300 bg-clip-text text-transparent mb-4">Personalized Health Advice</h4>
              
              {/* General Recommendations */}
              <div className={`p-4 rounded-xl backdrop-blur-sm ${currentData.aqi <= 50 ? 'bg-gradient-to-r from-emerald-900/30 to-teal-900/30 border border-emerald-500/30' : 
                currentData.aqi <= 100 ? 'bg-gradient-to-r from-amber-900/30 to-orange-900/30 border border-amber-500/30' : 'bg-gradient-to-r from-rose-900/30 to-pink-900/30 border border-rose-500/30'}`}>
                <div className="flex items-center mb-2">
                  <div className={`w-3 h-3 rounded-full mr-2 ${currentData.aqi <= 50 ? 'bg-green-500' : 
                    currentData.aqi <= 100 ? 'bg-yellow-500' : 'bg-red-500'}`}></div>
                  <h5 className={`font-semibold ${currentData.aqi <= 50 ? 'text-green-300' : 
                    currentData.aqi <= 100 ? 'text-yellow-300' : 'text-red-300'}`}>
                    {currentData.aqi <= 50 ? 'Excellent Air Quality' : 
                     currentData.aqi <= 100 ? 'Moderate Air Quality' : 'Unhealthy Air Quality'}
                  </h5>
                </div>
                <ul className={`text-sm space-y-1 ${currentData.aqi <= 50 ? 'text-green-200' : 
                  currentData.aqi <= 100 ? 'text-yellow-200' : 'text-red-200'}`}>
                  {currentData.aqi <= 50 ? (
                    <>
                      <li>• Perfect conditions for all outdoor activities</li>
                      <li>• Great time for exercise, jogging, or cycling</li>
                      <li>• Windows can be kept open for natural ventilation</li>
                    </>
                  ) : currentData.aqi <= 100 ? (
                    <>
                      <li>• Outdoor activities are generally safe for most people</li>
                      <li>• Sensitive individuals should consider shorter outdoor sessions</li>
                      <li>• Monitor air quality if you have respiratory conditions</li>
                    </>
                  ) : (
                    <>
                      <li>• Limit prolonged outdoor activities</li>
                      <li>• Sensitive groups should avoid outdoor exercise</li>
                      <li>• Consider wearing N95 masks when outdoors</li>
                      <li>• Keep windows closed and use air purifiers indoors</li>
                    </>
                  )}
                </ul>
              </div>

              {/* Pollutant-specific advice */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {Object.entries(currentData.pollutants).map(([pollutant, data]) => {
                  if (data.value > 30 || pollutant === 'PM2.5') { // Show advice for concerning pollutants
                    return (
                      <div key={pollutant} className="p-3 bg-gradient-to-r from-gray-800/80 to-gray-700/80 rounded-xl border border-gray-600/50">
                        <h6 className="font-semibold text-gray-100 mb-1">{pollutant} Advisory</h6>
                        <p className="text-xs text-gray-300">
                          {pollutant === 'NO₂' && 'Traffic-related pollutant. Avoid busy roads during peak hours.'}
                          {pollutant === 'O₃' && 'Ground-level ozone peaks during sunny afternoons. Plan outdoor activities for morning.'}
                          {pollutant === 'PM2.5' && 'Fine particles can penetrate deep into lungs. Use air purifiers indoors.'}
                          {pollutant === 'SO₂' && 'Industrial pollutant. Asthmatics should be especially cautious.'}
                          {pollutant === 'CO' && 'Carbon monoxide from vehicles. Ensure good ventilation in enclosed spaces.'}
                        </p>
                      </div>
                    );
                  }
                  return null;
                })}
              </div>

              {/* Weather integration */}
              <div className="p-4 bg-gradient-to-r from-blue-900/30 via-indigo-900/30 to-purple-900/30 rounded-xl border border-blue-500/30">
                <h5 className="font-semibold text-blue-300 mb-2">Current Conditions</h5>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="text-center">
                    <div className="text-2xl mb-1">🌤️</div>
                    <div className="text-blue-200 font-medium">Partly Cloudy</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-100">72°F</div>
                    <div className="text-blue-300">Temperature</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-100">45%</div>
                    <div className="text-blue-300">Humidity</div>
                  </div>
                  <div className="text-center">
                    <div className="text-lg font-bold text-blue-100">8 mph</div>
                    <div className="text-blue-300">Wind Speed</div>
                  </div>
                </div>
                <p className="text-xs text-blue-300 mt-2">
                  Light winds help disperse pollutants. Moderate humidity levels are comfortable.
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* TEMPO Mission Info */}
        <motion.div
          className="mt-12 bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 rounded-2xl p-8 text-white shadow-2xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div>
              <h3 className="text-2xl font-bold mb-4 bg-gradient-to-r from-white to-cyan-100 bg-clip-text text-transparent">Powered by NASA TEMPO</h3>
              <p className="text-cyan-100">
                The first geostationary satellite mission dedicated to monitoring air quality over North America
              </p>
            </div>
            <div className="text-center p-4 bg-white/20 backdrop-blur-sm rounded-xl border border-cyan-200/30">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-yellow-300 to-orange-300 bg-clip-text text-transparent">24/7</div>
              <p className="text-cyan-100 font-medium">Continuous Monitoring</p>
            </div>
            <div className="text-center p-4 bg-white/20 backdrop-blur-sm rounded-xl border border-blue-200/30">
              <div className="text-4xl font-bold mb-2 bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">Hourly</div>
              <p className="text-blue-100 font-medium">Satellite Updates</p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
};