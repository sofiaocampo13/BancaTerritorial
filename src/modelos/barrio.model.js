const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');
const Comuna = require('./comuna.model'); // Importar modelo relacionado

const Barrio = sequelize.define('Barrio', {
  id_barrio: {
    type: DataTypes.STRING(10),
    primaryKey: true,
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false,
  },
  id_comuna: {
    type: DataTypes.STRING(10),
    allowNull: false,
    references: {
      model: 'comuna',
      key: 'id_comuna',
    },
  },
}, {
  tableName: 'barrio',
  timestamps: false,
});


module.exports = Barrio;