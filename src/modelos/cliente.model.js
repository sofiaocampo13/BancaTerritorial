const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');
const Barrio = require('./barrio.model');

const Cliente = sequelize.define('Cliente', {
  id_cliente: { 
    type: DataTypes.INTEGER, 
    primaryKey: true, 
    autoIncrement: true 
  },
  tipo_identificacion: { 
    type: DataTypes.STRING(20), 
    allowNull: false 
  },
  numero_identificacion: { 
    type: DataTypes.STRING(50), 
    allowNull: false 
  },
  primer_nombre: { 
    type: DataTypes.STRING(80), 
    allowNull: false 
  },
  segundo_nombre: { 
    type: DataTypes.STRING(80), 
    allowNull: true 
  },
  primer_apellido: { 
    type: DataTypes.STRING(80), 
    allowNull: false 
  },
  segundo_apellido: { 
    type: DataTypes.STRING(80), 
    allowNull: true 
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
  telefono: { 
    type: DataTypes.STRING(30), 
    allowNull: false
  },
  email: { 
    type: DataTypes.STRING(100), 
    allowNull: false,
    validate: { isEmail: true } 
  },
  kyc_verified: { 
    type: DataTypes.BOOLEAN, 
    defaultValue: false 
  },
  creado_en: { 
    type: DataTypes.DATE, 
    defaultValue: DataTypes.NOW 
  },
  clave_virtual: { 
    type: DataTypes.STRING, 
    allowNull: false
  }
}, {
  tableName: 'cliente',
  timestamps: false,
  indexes: [
    {
      unique: true,
      fields: ['tipo_identificacion', 'numero_identificacion']
    }
  ]
});

module.exports = Cliente;