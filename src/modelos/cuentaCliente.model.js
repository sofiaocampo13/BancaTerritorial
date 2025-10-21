const Cuenta = require('./cuenta.model');
const Cliente = require('./cliente.model');
const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');

const CuentaCliente = sequelize.define('CuentaCliente', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  id_cuenta: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Cuenta, key: 'id_cuenta' } // <--- usar el modelo
  },
  id_cliente: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: { model: Cliente, key: 'id_cliente' } // <--- usar el modelo
  },
  rol: { type: DataTypes.STRING(20), allowNull: false },
  fecha_asignacion: { type: DataTypes.DATE, defaultValue: DataTypes.NOW }
}, {
  tableName: 'cuenta_cliente',
  timestamps: false,
  indexes: [{ unique: true, fields: ['id_cuenta', 'id_cliente'] }]
});

module.exports = CuentaCliente;