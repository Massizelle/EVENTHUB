const { Sequelize } = require('sequelize');
const path = require('path');

const sequelize = new Sequelize({
  dialect: process.env.DB_DIALECT || 'sqlite',
  storage: path.join(__dirname, '../../eventhub.sqlite'),
  // For PostgreSQL, use:
  // dialect: 'postgres',
  // host: process.env.DB_HOST,
  // port: process.env.DB_PORT || 5432,
  // database: process.env.DB_NAME,
  // username: process.env.DB_USER,
  // password: process.env.DB_PASSWORD,
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
});

module.exports = { sequelize };
