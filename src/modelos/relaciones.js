module.exports = ({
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
}) => {

  // =====================
  // Geografía
  // =====================
  Departamento.hasMany(Municipio, { foreignKey: 'id_departamento', as: 'municipios' });
  Municipio.belongsTo(Departamento, { foreignKey: 'id_departamento', as: 'departamento' });

  Municipio.hasMany(Comuna, { foreignKey: 'id_municipio', as: 'comunas' });
  Comuna.belongsTo(Municipio, { foreignKey: 'id_municipio', as: 'municipio' });

  Comuna.hasMany(Barrio, { foreignKey: 'id_comuna', as: 'barrios' });
  Barrio.belongsTo(Comuna, { foreignKey: 'id_comuna', as: 'comuna' });

  Barrio.hasMany(Canal, { foreignKey: 'id_barrio', as: 'canales' });
  Canal.belongsTo(Barrio, { foreignKey: 'id_barrio', as: 'barrio' });

  // =====================
  // Cliente ↔ Cuenta (N:M con tabla intermedia CuentaCliente)
  // =====================
  Cuenta.hasMany(CuentaCliente, { foreignKey: 'id_cuenta', as: 'cuentaClientes' });
  Cliente.hasMany(CuentaCliente, { foreignKey: 'id_cliente', as: 'cuentaClientes' });

  CuentaCliente.belongsTo(Cuenta, { foreignKey: 'id_cuenta', as: 'cuenta' });
  CuentaCliente.belongsTo(Cliente, { foreignKey: 'id_cliente', as: 'cliente' });

  // =====================
  // Transacciones
  // =====================
  Cuenta.hasMany(Transaccion, { foreignKey: 'id_cuenta_origen', as: 'transaccionesOrigen' });
  Cuenta.hasMany(Transaccion, { foreignKey: 'id_cuenta_destino', as: 'transaccionesDestino' });

  Transaccion.belongsTo(Cuenta, { foreignKey: 'id_cuenta_origen', as: 'CuentaOrigen' });
  Transaccion.belongsTo(Cuenta, { foreignKey: 'id_cuenta_destino', as: 'CuentaDestino' });
  Transaccion.belongsTo(Canal, { foreignKey: 'id_canal', as: 'canal' });

  // =====================
  // UsuarioSistema ↔ LogAuditoria
  // =====================
  UsuarioSistema.hasMany(LogAuditoria, { foreignKey: 'usuario_id', as: 'logs' });
  LogAuditoria.belongsTo(UsuarioSistema, { foreignKey: 'usuario_id', as: 'usuario' });

  Cliente.hasMany(LogAuditoria, { foreignKey: 'cliente_id', as: 'logs' });
  LogAuditoria.belongsTo(Cliente, { foreignKey: 'cliente_id', as: 'cliente' });
};