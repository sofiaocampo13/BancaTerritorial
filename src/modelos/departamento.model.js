const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');

const Departamento = sequelize.define('Departamento', {
  id_departamento: {
    type: DataTypes.STRING(2),
    primaryKey: true
  },
  nombre: {
    type: DataTypes.STRING(100),
    allowNull: false
  }
}, {
  tableName: 'departamento',
  timestamps: false
});

module.exports = Departamento;