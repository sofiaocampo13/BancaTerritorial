const { DataTypes } = require('sequelize'); // corregido DataTupes → DataTypes
const sequelize = require('../baseDatos/db');

const Municipio = sequelize.define('Municipio', {
  id_municipio: {
    type: DataTypes.INTEGER,   // corregido INTERGER → INTEGER
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING,
    allowNull: false
  },
  id_departamento: {
    type: DataTypes.STRING(2),  // en tu tabla SQL es VARCHAR(2)
    allowNull: false,
    references: {
      model: 'departamento',
      key: 'id_departamento'
    }
  }
}, {
  tableName: 'municipio',
  timestamps: false
});

module.exports = Municipio;