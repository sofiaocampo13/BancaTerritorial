const { LogAuditoria, UsuarioSistema, Cliente } = require('../modelos');

// Crear un registro de auditoría
exports.crearLog = async (req, res) => {
  try {
    const { usuario_id, cliente_id, accion, descripcion, ip_origen, estado_accion } = req.body;

    // Validar campos obligatorios
    if (!usuario_id || !accion || !descripcion || !estado_accion) {
      return res.status(400).json({
        error: "usuario_id, accion, descripcion y estado_accion son obligatorios"
      });
    }

    // Verificar que el usuario exista
    const usuario = await UsuarioSistema.findByPk(usuario_id);
    if (!usuario) {
      return res.status(404).json({ error: `Usuario con id ${usuario_id} no encontrado` });
    }

    // Verificar que el cliente exista si se proporciona
    if (cliente_id) {
      const cliente = await Cliente.findByPk(cliente_id);
      if (!cliente) {
        return res.status(404).json({ error: `Cliente con id ${cliente_id} no encontrado` });
      }
    }

    // Crear registro
    const log = await LogAuditoria.create({ usuario_id, cliente_id, accion, descripcion, ip_origen, estado_accion });
    res.status(201).json(log);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los registros de auditoría
exports.obtenerLogs = async (req, res) => {
  try {
    const logs = await LogAuditoria.findAll({
      include: [
        { model: UsuarioSistema, as: 'usuario', attributes: ['usuario_id', 'usuario'] },
        { model: Cliente, as: 'cliente', attributes: ['id_cliente', 'primer_nombre', 'primer_apellido'] }
      ],
      order: [['fecha_hora', 'DESC']]
    });
    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un registro por ID
exports.obtenerLogPorId = async (req, res) => {
  try {
    const log = await LogAuditoria.findByPk(req.params.id, {
      include: [
        { model: UsuarioSistema, as: 'usuario', attributes: ['usuario_id', 'usuario'] },
        { model: Cliente, as: 'cliente', attributes: ['id_cliente', 'primer_nombre', 'primer_apellido'] }
      ]
    });
    if (!log) return res.status(404).json({ error: "Registro de auditoría no encontrado" });
    res.status(200).json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar un registro (opcional, generalmente no se actualizan logs)
exports.actualizarLog = async (req, res) => {
  try {
    const log = await LogAuditoria.findByPk(req.params.id);
    if (!log) return res.status(404).json({ error: "Registro de auditoría no encontrado" });

    await log.update(req.body);
    res.status(200).json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un registro de auditoría
exports.eliminarLog = async (req, res) => {
  try {
    const log = await LogAuditoria.findByPk(req.params.id);
    if (!log) return res.status(404).json({ error: "Registro de auditoría no encontrado" });

    await log.destroy();
    res.status(200).json({ mensaje: "Registro eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};