'use strict';
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    const now = new Date();
    
    // Insert demo users
    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        name: 'Admin User',
        email: 'admin@nasa-air-quality.com',
        password: await bcrypt.hash('admin123', 12),
        role: 'admin',
        is_active: true,
        is_email_verified: true,
        preferences: JSON.stringify({
          notifications: true,
          alert_threshold: 'moderate',
          preferred_units: 'metric'
        }),
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        name: 'Demo User',
        email: 'demo@nasa-air-quality.com',
        password: await bcrypt.hash('demo123', 12),
        role: 'user',
        is_active: true,
        is_email_verified: true,
        preferences: JSON.stringify({
          notifications: true,
          alert_threshold: 'unhealthy',
          preferred_units: 'metric',
          locations: [
            { name: 'Home', lat: 38.9072, lon: -77.0369 },
            { name: 'Work', lat: 40.7128, lon: -74.0060 }
          ]
        }),
        created_at: now,
        updated_at: now,
      }
    ]);

    // Insert demo air quality data
    const airQualityData = [];
    const stations = [
      { id: 'DC_001', name: 'Washington DC Downtown', lat: 38.9072, lon: -77.0369 },
      { id: 'NYC_001', name: 'New York City Central Park', lat: 40.7829, lon: -73.9654 },
      { id: 'LA_001', name: 'Los Angeles Downtown', lat: 34.0522, lon: -118.2437 },
      { id: 'CHI_001', name: 'Chicago Loop', lat: 41.8781, lon: -87.6298 },
      { id: 'SF_001', name: 'San Francisco Downtown', lat: 37.7749, lon: -122.4194 },
    ];

    // Generate data for the last 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      
      stations.forEach(station => {
        // Generate hourly data for each day
        for (let hour = 0; hour < 24; hour++) {
          const measurementTime = new Date(date);
          measurementTime.setHours(hour, 0, 0, 0);
          
          // Generate realistic but random air quality data
          const pm25 = Math.random() * 50 + 10; // 10-60 µg/m³
          const pm10 = pm25 * 1.5 + Math.random() * 20; // Usually higher than PM2.5
          const ozone = Math.random() * 0.15 + 0.02; // 0.02-0.17 ppm
          const no2 = Math.random() * 0.08 + 0.01; // 0.01-0.09 ppm
          const so2 = Math.random() * 0.02 + 0.001; // 0.001-0.021 ppm
          const co = Math.random() * 5 + 1; // 1-6 ppm
          
          // Calculate simple AQI based on PM2.5
          let aqi = Math.round(pm25 * 2);
          if (aqi > 500) aqi = 500;
          
          let category = 'good';
          if (aqi > 50) category = 'moderate';
          if (aqi > 100) category = 'unhealthy_sensitive';
          if (aqi > 150) category = 'unhealthy';
          if (aqi > 200) category = 'very_unhealthy';
          if (aqi > 300) category = 'hazardous';

          airQualityData.push({
            id: uuidv4(),
            station_id: station.id,
            station_name: station.name,
            latitude: station.lat,
            longitude: station.lon,
            measurement_time: measurementTime,
            data_source: Math.random() > 0.7 ? 'TEMPO' : 'EPA_AIRNOW',
            pm25: pm25.toFixed(3),
            pm10: pm10.toFixed(3),
            ozone: ozone.toFixed(3),
            no2: no2.toFixed(3),
            so2: so2.toFixed(3),
            co: co.toFixed(3),
            aqi: aqi,
            aqi_category: category,
            temperature: (Math.random() * 30 + 10).toFixed(2), // 10-40°C
            humidity: (Math.random() * 80 + 20).toFixed(2), // 20-100%
            wind_speed: (Math.random() * 20 + 2).toFixed(2), // 2-22 m/s
            wind_direction: (Math.random() * 360).toFixed(2), // 0-360°
            pressure: (Math.random() * 50 + 1000).toFixed(2), // 1000-1050 hPa
            data_quality: Math.random() > 0.1 ? 'good' : 'fair',
            validation_status: 'validated',
            metadata: JSON.stringify({
              sensor_type: 'automatic',
              calibration_date: date.toISOString().split('T')[0],
              maintenance_status: 'operational'
            }),
            created_at: now,
            updated_at: now,
          });
        }
      });
    }

    await queryInterface.bulkInsert('air_quality_data', airQualityData);

    // Insert demo notifications
    await queryInterface.bulkInsert('notifications', [
      {
        id: uuidv4(),
        email: 'demo@nasa-air-quality.com',
        type: 'air_quality_alert',
        title: 'Air Quality Alert - Moderate Levels',
        message: 'Air quality in your area has reached moderate levels. Sensitive individuals should consider limiting outdoor activities.',
        severity: 'medium',
        status: 'sent',
        delivery_method: 'email',
        sent_at: new Date(Date.now() - 86400000), // 1 day ago
        location: JSON.stringify({ name: 'Washington DC', lat: 38.9072, lon: -77.0369 }),
        air_quality_data: JSON.stringify({ aqi: 85, category: 'moderate', primary_pollutant: 'PM2.5' }),
        created_at: now,
        updated_at: now,
      },
      {
        id: uuidv4(),
        email: 'demo@nasa-air-quality.com',
        type: 'forecast_alert',
        title: 'Tomorrow\'s Air Quality Forecast',
        message: 'Tomorrow\'s air quality is forecasted to be good with AQI values between 30-50.',
        severity: 'low',
        status: 'sent',
        delivery_method: 'email',
        sent_at: new Date(Date.now() - 43200000), // 12 hours ago
        location: JSON.stringify({ name: 'Washington DC', lat: 38.9072, lon: -77.0369 }),
        air_quality_data: JSON.stringify({ forecasted_aqi: 42, category: 'good' }),
        created_at: now,
        updated_at: now,
      }
    ]);

    console.log('✅ Demo data seeded successfully');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('notifications', null, {});
    await queryInterface.bulkDelete('air_quality_data', null, {});
    await queryInterface.bulkDelete('users', null, {});
    
    console.log('✅ Demo data removed successfully');
  }
};
