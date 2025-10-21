const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');
const Barrio = require('./barrio.model');

const Canal = sequelize.define('Canal', {
  id_canal: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true  // <- Muy importante para columnas identity
  },
  tipo: {
    type: DataTypes.STRING(30),
    allowNull: false
  },
  direccion: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  id_barrio: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: {
      model: Barrio,
      key: 'id_barrio'
    }
  },
  horario: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  servicios: {
    type: DataTypes.JSONB,
    allowNull: false
  },
  latitud: {
    type: DataTypes.NUMERIC(10,6)
  },
  longitud: {
    type: DataTypes.NUMERIC(10,6)
  },
  estado: {
    type: DataTypes.STRING(20),
    allowNull: false
  }
}, {
  tableName: 'canal',
  timestamps: false
});

module.exports = Canal;