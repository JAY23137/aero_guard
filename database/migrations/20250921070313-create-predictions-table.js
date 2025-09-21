'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('predictions', {
      id: {
        type: Sequelize.UUID,
        defaultValue: Sequelize.UUIDV4,
        primaryKey: true,
      },
      prediction_id: {
        type: Sequelize.STRING(100),
        allowNull: false,
        unique: true,
      },
      model_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      model_version: {
        type: Sequelize.STRING(50),
        allowNull: false,
      },
      prediction_type: {
        type: Sequelize.ENUM('realtime', 'hourly_forecast', 'daily_forecast', 'weekly_forecast'),
        allowNull: false,
      },
      latitude: {
        type: Sequelize.DECIMAL(10, 8),
        allowNull: false,
      },
      longitude: {
        type: Sequelize.DECIMAL(11, 8),
        allowNull: false,
      },
      prediction_time: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      forecast_time: {
        type: Sequelize.DATE,
        allowNull: false,
      },
      // Predicted air quality parameters
      predicted_pm25: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      predicted_pm10: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      predicted_ozone: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      predicted_no2: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      predicted_so2: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      predicted_co: {
        type: Sequelize.DECIMAL(8, 3),
        allowNull: true,
      },
      predicted_aqi: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      predicted_category: {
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
      // Confidence metrics
      confidence_score: {
        type: Sequelize.DECIMAL(3, 2),
        allowNull: true,
      },
      confidence_interval_lower: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      confidence_interval_upper: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // Input features used for prediction
      input_features: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // Weather data used
      weather_data: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // Historical data context
      historical_context: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // Model performance metrics
      model_accuracy: {
        type: Sequelize.DECIMAL(5, 4),
        allowNull: true,
      },
      model_rmse: {
        type: Sequelize.DECIMAL(8, 4),
        allowNull: true,
      },
      // Status and validation
      status: {
        type: Sequelize.ENUM('pending', 'completed', 'failed', 'validated'),
        defaultValue: 'pending',
        allowNull: false,
      },
      validation_status: {
        type: Sequelize.ENUM('pending', 'validated', 'rejected'),
        defaultValue: 'pending',
        allowNull: false,
      },
      // Actual values for comparison (populated later)
      actual_values: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // Error metrics (calculated after validation)
      prediction_error: {
        type: Sequelize.JSONB,
        allowNull: true,
      },
      // Metadata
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
    await queryInterface.addIndex('predictions', ['prediction_id'], { unique: true });
    await queryInterface.addIndex('predictions', ['model_name']);
    await queryInterface.addIndex('predictions', ['prediction_type']);
    await queryInterface.addIndex('predictions', ['latitude', 'longitude']);
    await queryInterface.addIndex('predictions', ['prediction_time']);
    await queryInterface.addIndex('predictions', ['forecast_time']);
    await queryInterface.addIndex('predictions', ['status']);
    await queryInterface.addIndex('predictions', ['validation_status']);
    await queryInterface.addIndex('predictions', ['created_at']);
    
    // Composite indexes for common queries
    await queryInterface.addIndex('predictions', ['model_name', 'prediction_type']);
    await queryInterface.addIndex('predictions', ['forecast_time', 'status']);
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('predictions');
  }
};
