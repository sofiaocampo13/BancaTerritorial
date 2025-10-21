const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');

const UsuarioSistema = sequelize.define('UsuarioSistema', {
  id_usuario: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  usuario: {
    type: DataTypes.STRING(50),
    unique: true,
    allowNull: false
  },
  contrasena_hash: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  rol: {
    type: DataTypes.STRING(30),
    allowNull: false
  },
  estado: {
    type: DataTypes.STRING(20),
    defaultValue: 'ACTIVA'
  },
  ultimo_login: {
    type: DataTypes.DATE
  },
  intentos_fallidos: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  }
}, {
  tableName: 'usuario_sistema',
  timestamps: false
});

module.exports = UsuarioSistema;