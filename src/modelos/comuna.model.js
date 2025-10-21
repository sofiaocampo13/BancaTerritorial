const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');
const Municipio = require('./municipio.model');

const Comuna = sequelize.define('Comuna', {
  id_comuna: {
    type: DataTypes.STRING(10),
    primaryKey: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  id_municipio: {
    type: DataTypes.STRING(5),
    allowNull: false,
    references: {
      model: Municipio,
      key: 'id_municipio'
    }
  }
}, {
  tableName: 'comuna',
  timestamps: false
});


module.exports = Comuna;