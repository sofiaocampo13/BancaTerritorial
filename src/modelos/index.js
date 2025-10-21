// src/modelos/index.js
const sequelize = require('../baseDatos/db');

const Departamento = require('./departamento.model');
const Municipio = require('./municipio.model');
const Comuna = require('./comuna.model');
const Barrio = require('./barrio.model');
const Canal = require('./canal.model');
const Cliente = require('./cliente.model');
const Cuenta = require('./cuenta.model');
const CuentaCliente = require('./cuentaCliente.model');
const Transaccion = require('./transaccion.model');
const UsuarioSistema = require('./usuarioSistema.model');
const LogAuditoria = require('./logAuditoria.model');

// Ejecutar asociaciones
require('./relaciones')({
  Departamento,
  Municipio,
  Comuna,
  Barrio,
  Canal,
  Cliente,
  Cuenta,
  CuentaCliente,
  Transaccion,
  UsuarioSistema,
  LogAuditoria
});

module.exports = {
  sequelize,
  Departamento,
  Municipio,
  Comuna,
  Barrio,
  Canal,
  Cliente,
  Cuenta,
  CuentaCliente,
  Transaccion,
  UsuarioSistema,
  LogAuditoria
};