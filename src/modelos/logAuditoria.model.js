const { DataTypes } = require('sequelize');
const sequelize = require('../baseDatos/db');
const UsuarioSistema = require('./usuarioSistema.model');
const Cliente = require('./cliente.model');

const LogAuditoria = sequelize.define('LogAuditoria', {
  id_log: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: UsuarioSistema,
      key: 'id_usuario'
    }
  },
  cliente_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: Cliente,
      key: 'id_cliente'
    }
  },
  accion: {
    type: DataTypes.STRING(100),
    allowNull: false
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  fecha_hora: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  },
  ip_origen: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  estado_accion: {
    type: DataTypes.STRING(20),
    allowNull: false
  }
}, {
  tableName: 'log_auditoria',
  timestamps: false
});

module.exports = LogAuditoria;