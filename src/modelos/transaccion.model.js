const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');
const Cuenta = require('./cuenta.model');
const Canal = require('./canal.model');

const Transaccion = sequelize.define('Transaccion', {
  id_transaccion: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  id_cuenta_origen: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: Cuenta,
      key: 'id_cuenta'
    }
  },
  id_cuenta_destino: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Cuenta,
      key: 'id_cuenta'
    }
  },
  tipo_transaccion: {
    type: DataTypes.STRING(40),
    allowNull: false
  },
  monto: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false
  },
  moneda: {
    type: DataTypes.CHAR(3),
    defaultValue: 'COP'
  },
  fecha: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  id_canal: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Canal,
      key: 'id_canal'
    }
  },
  medio: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  comision: {
    type: DataTypes.DECIMAL(12, 2),
    defaultValue: 0
  },
  referencia: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  estado: {
    type: DataTypes.STRING(20),
    defaultValue: 'COMPLETED'
  }
}, {
  tableName: 'transaccion',
  timestamps: false,
  indexes: [
    { fields: ['fecha'] },
    { fields: ['id_cuenta_origen'] }
  ]
});

module.exports = Transaccion;