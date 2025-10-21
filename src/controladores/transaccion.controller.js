const { Transaccion, Cuenta, Canal, Cliente, CuentaCliente } = require('../modelos');

exports.obtenerTransaccionesCliente = async (req, res) => {
  try {
    const idCliente = req.user.id; // viene del JWT

    // 1. Buscar todas las cuentas asociadas a ese cliente
    const cuentasCliente = await CuentaCliente.findAll({
      where: { id_cliente: idCliente },
      attributes: ['id_cuenta']
    });

    const idsCuentas = cuentasCliente.map(c => c.id_cuenta);

    if (idsCuentas.length === 0) {
      return res.json([]); // no tiene cuentas
    }

    // 2. Buscar transacciones donde la cuenta sea origen o destino
    const transacciones = await Transaccion.findAll({
      where: {
        id_cuenta_origen: idsCuentas // también podrías incluir id_cuenta_destino si aplica
      },
      order: [['fecha', 'DESC']]
    });

    res.json(transacciones);
  } catch (err) {
    console.error("ERROR obtenerTransaccionesCliente:", err);
    res.status(500).json({ error: "Error al obtener transacciones" });
  }
};

// Crear una nueva transacción
exports.crearTransaccion = async (req, res) => {
  try {
    const { id_cuenta_origen, id_cuenta_destino, tipo_transaccion, monto, moneda, id_canal, medio, comision, referencia, estado } = req.body;

    // Validar campos obligatorios
    if (!id_cuenta_origen || !tipo_transaccion || !monto || !medio) {
      return res.status(400).json({
        error: "id_cuenta_origen, tipo_transaccion, monto y medio son obligatorios"
      });
    }

    // =======================
    // Cuenta origen
    // =======================
    const cuentaOrigen = await Cuenta.findByPk(id_cuenta_origen, {
      include: [{
        model: CuentaCliente,
        as: 'cuentaClientes',
        include: [{ model: Cliente, as: 'cliente' }]
      }]
    });

    if (!cuentaOrigen) {
      return res.status(404).json({ error: `Cuenta de origen con id ${id_cuenta_origen} no encontrada` });
    }

    // Buscar cliente titular asociado
    const titularOrigen = cuentaOrigen.cuentaClientes.find(cc => cc.rol === 'TITULAR');
    if (!titularOrigen?.cliente?.kyc_verified) {
      return res.status(403).json({ error: 'El cliente titular de la cuenta de origen no está verificado y no puede realizar transacciones' });
    }

    // =======================
    // Cuenta destino (si aplica)
    // =======================
    let cuentaDestino = null;

    if (id_cuenta_destino) {
      // Buscar directamente por número de cuenta
      cuentaDestino = await Cuenta.findOne({
        where: { numero_cuenta: String(id_cuenta_destino) },
        include: [{
          model: CuentaCliente,
          as: 'cuentaClientes',
          include: [{ model: Cliente, as: 'cliente' }]
        }]
      });

      if (!cuentaDestino) {
        return res.status(404).json({
          error: `Cuenta de destino con número ${id_cuenta_destino} no encontrada`
        });
      }

      // Validar que el titular esté verificado
      const titularDestino = cuentaDestino.cuentaClientes.find(cc => cc.rol === 'TITULAR');
      if (!titularDestino?.cliente?.kyc_verified) {
        return res.status(403).json({
          error: 'El cliente titular de la cuenta destino no está verificado y no puede recibir transacciones'
        });
      }
    }

    // =======================
    // Canal (si aplica)
    // =======================
    if (id_canal) {
      const canal = await Canal.findByPk(id_canal);
      if (!canal) return res.status(404).json({ error: `Canal con id ${id_canal} no encontrado` });
    }

    // =======================
    // Validar saldo y calcular nuevos saldos usando centavos
    // =======================
    const montoCents = Math.round(monto * 100);
    let saldoOrigenCents = Math.round(cuentaOrigen.saldo * 100);
    let saldoDestinoCents = cuentaDestino ? Math.round(cuentaDestino.saldo * 100) : null;

    switch (tipo_transaccion) {
      case 'DEPOSITO':
        saldoOrigenCents += montoCents;
        break;

      case 'RETIRO':
        if (saldoOrigenCents < montoCents) {
          return res.status(400).json({ error: 'Saldo insuficiente en la cuenta de origen' });
        }
        saldoOrigenCents -= montoCents;
        break;

      case 'TRANSFERENCIA':
        if (!cuentaDestino) {
          return res.status(400).json({ error: 'Debe especificar una cuenta de destino para la transferencia' });
        }
        if (saldoOrigenCents < montoCents) {
          return res.status(400).json({ error: 'Saldo insuficiente en la cuenta de origen' });
        }
        saldoOrigenCents -= montoCents;
        saldoDestinoCents += montoCents;
        break;

      default:
        return res.status(400).json({ error: `Tipo de transacción "${tipo_transaccion}" no soportado` });
    }

    // =======================
    // Crear transacción
    // =======================
    const nueva = await Transaccion.create({
      id_cuenta_origen,
      id_cuenta_destino,
      tipo_transaccion,
      monto,
      moneda: moneda || 'COP',
      id_canal,
      medio,
      comision: comision || 0,
      referencia,
      estado: estado || 'COMPLETED'
    });

    // =======================
    // Actualizar saldos
    // =======================
    await cuentaOrigen.update({ saldo: saldoOrigenCents / 100 });
    if (cuentaDestino) {
      await cuentaDestino.update({ saldo: saldoDestinoCents / 100 });
    }

    res.status(201).json(nueva);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Obtener todas las transacciones
exports.obtenerTransacciones = async (req, res) => {
  try {
    const transacciones = await Transaccion.findAll({
      include: [
        { model: Cuenta, as: 'CuentaOrigen', attributes: ['id_cuenta', 'numero_cuenta'] },
        { model: Cuenta, as: 'CuentaDestino', attributes: ['id_cuenta', 'numero_cuenta'] },
        { model: Canal, as: 'canal', attributes: ['id_canal', 'tipo', 'direccion'] } // <- aquí
      ],
      order: [['fecha', 'DESC']]
    });
    res.status(200).json(transacciones);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener una transacción por ID
exports.obtenerTransaccionPorId = async (req, res) => {
  try {
    const transaccion = await Transaccion.findByPk(req.params.id, {
      include: [
        { model: Cuenta, as: 'CuentaOrigen', attributes: ['id_cuenta', 'numero_cuenta'] },
        { model: Cuenta, as: 'CuentaDestino', attributes: ['id_cuenta', 'numero_cuenta'] },
        { model: Canal, as: 'canal', attributes: ['id_canal', 'tipo', 'direccion'] }
      ]
    });
    if (!transaccion) return res.status(404).json({ error: 'Transacción no encontrada' });
    res.status(200).json(transaccion);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar una transacción
exports.actualizarTransaccion = async (req, res) => {
  try {
    const transaccion = await Transaccion.findByPk(req.params.id);
    if (!transaccion) {
      return res.status(404).json({ error: 'Transacción no encontrada' });
    }

    // =======================
    // Validar cuenta de origen si se modifica
    // =======================
    if (req.body.id_cuenta_origen) {
      const cuentaOrigen = await Cuenta.findByPk(req.body.id_cuenta_origen, {
        include: [{
          model: CuentaCliente,
          as: 'cuentaClientes',
          include: [{ model: Cliente, as: 'cliente' }]
        }]
      });

      if (!cuentaOrigen) {
        return res.status(404).json({ error: `Cuenta de origen con id ${req.body.id_cuenta_origen} no encontrada` });
      }

      const titularOrigen = cuentaOrigen.cuentaClientes.find(cc => cc.rol === 'TITULAR');
      if (!titularOrigen?.cliente?.kyc_verified) {
        return res.status(403).json({ error: 'El cliente titular de la cuenta de origen no está verificado y no puede ser utilizada en transacciones' });
      }
    }

    // =======================
    // Validar cuenta de destino si se modifica
    // =======================
    if (req.body.id_cuenta_destino) {
      const cuentaDestino = await Cuenta.findByPk(req.body.id_cuenta_destino, {
        include: [{
          model: CuentaCliente,
          as: 'cuentaClientes',
          include: [{ model: Cliente, as: 'cliente' }]
        }]
      });

      if (!cuentaDestino) {
        return res.status(404).json({ error: `Cuenta de destino con id ${req.body.id_cuenta_destino} no encontrada` });
      }

      const titularDestino = cuentaDestino.cuentaClientes.find(cc => cc.rol === 'TITULAR');
      if (!titularDestino?.cliente?.kyc_verified) {
        return res.status(403).json({ error: 'El cliente titular de la cuenta de destino no está verificado y no puede recibir transacciones' });
      }
    }

    // =======================
    // Validar canal si se modifica
    // =======================
    if (req.body.id_canal) {
      const canal = await Canal.findByPk(req.body.id_canal);
      if (!canal) {
        return res.status(404).json({ error: `Canal con id ${req.body.id_canal} no encontrado` });
      }
    }

    // =======================
    // Actualizar transacción
    // =======================
    await transaccion.update(req.body);
    res.status(200).json(transaccion);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar una transacción
exports.eliminarTransaccion = async (req, res) => {
  try {
    const transaccion = await Transaccion.findByPk(req.params.id);
    if (!transaccion) return res.status(404).json({ error: 'Transacción no encontrada' });

    await transaccion.destroy();
    res.status(200).json({ mensaje: 'Transacción eliminada correctamente' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};