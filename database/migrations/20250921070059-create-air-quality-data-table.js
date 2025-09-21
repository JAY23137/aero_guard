'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('air_quality_data', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      station_id: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      station_name: {
        type: Sequelize.STRING(255),
        allowNull: true,
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false,
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false,
      },
      measurement_time: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      data_source: {
        type: Sequelize.ENUM('TEMPO', 'EPA_AIRNOW', 'MANUAL', 'OTHER'),
        allowNull: false,
      },
      // Air Quality Parameters
      pm25: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      pm10: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      ozone: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      no2: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      so2: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      co: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      hcho: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      // Air Quality Index
      aqi: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      aqi_category: {
        type: Sequelize.ENUM(
          'good',
          'moderate', 
          'unhealthy_sensitive',
          'unhealthy',
          'very_unhealthy',
          'hazardous'
        ),
        allowNull: true,
      },
      // Weather data
      temperature: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      humidity: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      wind_speed: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      wind_direction: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
      },
      pressure: {
        type: Sequelize.DECIMAL(8, 2),
        allowNull: true,
      },
      // Data quality indicators
      data_quality: {
        type: Sequelize.ENUM('excellent', 'good', 'fair', 'poor'),
        defaultValue: 'good',
        allowNull: false,
      },
      validation_status: {
        type: Sequelize.ENUM('pending', 'validated', 'rejected'),
        defaultValue: 'pending',
        allowNull: false,
      },
      // Metadata
      raw_data: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      metadata: {
        type: Sequelize.JSONB,
        defaultValue: {},
        allowNull: true,
      },
      created_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
      updated_at: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
      },
    });

    // Add indexes for performance
    await queryInterface.addIndex('air_quality_data', ['station_id']);
    await queryInterface.addIndex('air_quality_data', ['measurement_time']);
    await queryInterface.addIndex('air_quality_data', ['data_source']);
    await queryInterface.addIndex('air_quality_data', ['latitude', 'longitude']);
    await queryInterface.addIndex('air_quality_data', ['aqi']);
    await queryInterface.addIndex('air_quality_data', ['aqi_category']);
    await queryInterface.addIndex('air_quality_data', ['validation_status']);
    await queryInterface.addIndex('air_quality_data', ['created_at']);
    
    // Unique constraint for preventing duplicate measurements
    await queryInterface.addIndex('air_quality_data', 
      ['station_id', 'measurement_time', 'data_source'], 
      { unique: true, name: 'unique_measurement' }
    );
    
    // Spatial index for location-based queries (if using PostGIS extension)
    // await queryInterface.addIndex('air_quality_data', ['latitude', 'longitude'], 
    //   { using: 'gist', name: 'spatial_index' });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('air_quality_data');
  }
};
