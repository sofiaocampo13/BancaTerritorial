const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');

const Cuenta = sequelize.define('Cuenta', {
  id_cuenta: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  numero_cuenta: { type: DataTypes.STRING(30), allowNull: false, unique: true },
  tipo_cuenta: { type: DataTypes.STRING(30), allowNull: false },
  fecha_apertura: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  saldo: { type: DataTypes.DECIMAL(15,2), defaultValue: 0 },
  saldo_minimo: { type: DataTypes.DECIMAL(15,2), defaultValue: 0 },
  cuota_manejo: { type: DataTypes.DECIMAL(12,2), defaultValue: 0 },
  estado: { type: DataTypes.STRING(20), allowNull: false }
}, { tableName: 'cuenta', timestamps: false });


module.exports = Cuenta;