const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  process.env.DB_NAME,       // nombre de la base de datos
  process.env.DB_USER,       // usuario
  process.env.DB_PASSWORD,   // contraseña
  {
    host: process.env.DB_HOST || 'localhost',
    dialect: 'postgres',     // o 'mysql', según tu DB
    logging: false
  }
);

module.exports = sequelize;
