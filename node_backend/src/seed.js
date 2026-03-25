const bcrypt = require('bcryptjs');
const { sequelize } = require('./config/database');
const { DataTypes } = require('sequelize');

// Model
const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('editor', 'viewer'), defaultValue: 'viewer' },
}, { tableName: 'users', timestamps: true });

const createUsers = async () => {
  await sequelize.sync();

  const adminPass = await bcrypt.hash('admin1234', 10);
  const viewerPass = await bcrypt.hash('viewer1234', 10);

  await User.create({
    username: 'admin',
    email: 'admin@eventhub.com',
    password: adminPass,
    role: 'editor'
  });

  await User.create({
    username: 'viewer',
    email: 'viewer@eventhub.com',
    password: viewerPass,
    role: 'viewer'
  });

  console.log('Users created 🚀');
  process.exit();
};

createUsers();