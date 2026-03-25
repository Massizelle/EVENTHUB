const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Registration = sequelize.define('Registration', {
  id: { type: DataTypes.INTEGER, autoIncrement: true, primaryKey: true },
  event_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'events', key: 'id' },
    onDelete: 'CASCADE',
  },
  participant_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: 'participants', key: 'id' },
    onDelete: 'CASCADE',
  },
  status: {
    type: DataTypes.ENUM('registered', 'waitlisted', 'cancelled'),
    defaultValue: 'registered',
  },
  registered_at: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
  notes: {
    type: DataTypes.TEXT,
    defaultValue: '',
  },
}, {
  tableName: 'registrations',
  timestamps: true,
  indexes: [
    {
      // Prevents the same participant from registering twice for the same event
      unique: true,
      fields: ['event_id', 'participant_id'],
    },
  ],
});

module.exports = Registration;