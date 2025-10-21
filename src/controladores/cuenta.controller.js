const { Sequelize } = require('sequelize');
const { Cuenta, CuentaCliente, Cliente } = require('../modelos');

//Obtener cuentas para el cliente que inicia sesión

exports.obtenerCuentasCliente = async (req, res) => {
  try {
    const userId = req.user.id; // el cliente autenticado

    const cuentasCliente = await CuentaCliente.findAll({
      where: { id_cliente: userId },
      attributes: ['rol', 'fecha_asignacion'], // solo traemos lo necesario de la intermedia
      include: [
        {
          model: Cuenta,
          as: 'cuenta',
          attributes: [
            'id_cuenta',
            'numero_cuenta',
            'tipo_cuenta',
            'fecha_apertura',
            'saldo',
            'saldo_minimo',
            'cuota_manejo',
            'estado'
          ]
        }
      ]
    });

    if (!cuentasCliente || cuentasCliente.length === 0) {
      return res.status(404).json({ error: 'El cliente no tiene cuentas asociadas' });
    }

    // Transformamos la respuesta para que sea más clara
    const resultado = cuentasCliente.map(cc => ({
      rol: cc.rol,
      fecha_asignacion: cc.fecha_asignacion,
      ...cc.cuenta.get({ plain: true }) // sacamos la info de la cuenta
    }));

    res.json(resultado);
  } catch (error) {
    console.error("Error en obtenerCuentasCliente:", error);
    res.status(500).json({ error: 'Error interno en el servidor' });
  }
};

exports.crearCuenta = async (req, res) => {
  try {
    const { numero_cuenta, tipo_cuenta, saldo, saldo_minimo, cuota_manejo, estado } = req.body;

    // Crear la cuenta
    const nuevaCuenta = await Cuenta.create({
      numero_cuenta,
      tipo_cuenta,
      saldo: saldo || 0,
      saldo_minimo: saldo_minimo || 0,
      cuota_manejo: cuota_manejo || 0,
      estado: estado || 'CREADA'
    });

    res.status(201).json(nuevaCuenta);

  } catch (error) {
    // Manejar error de llave duplicada
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({
        error: `Ya existe una cuenta con numero_cuenta "${req.body.numero_cuenta}"`
      });
    }

    // Otros errores
    res.status(500).json({ error: error.message });
  }
};

// Obtener todas las cuentas con clientes asociados
exports.obtenerCuentas = async (req, res) => {
  try {
    const cuentas = await Cuenta.findAll({
      include: {
        model: CuentaCliente,
        as: 'cuentaClientes',   // 👈 debe coincidir con el alias en relaciones.js
        include: {
          model: Cliente,
          as: 'cliente'         // 👈 también debe coincidir
        }
      }
    });
    res.status(200).json(cuentas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener una cuenta por ID con sus clientes
exports.obtenerCuentaPorId = async (req, res) => {
  try {
    const cuenta = await Cuenta.findByPk(req.params.id, {
      include: {
        model: CuentaCliente,
        as: 'cuentaClientes',
        include: {
          model: Cliente,
          as: 'cliente'
        }
      }
    });

    if (!cuenta) {
      return res.status(404).json({ error: 'Cuenta no encontrada' });
    }

    res.status(200).json(cuenta);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar cuenta 
exports.actualizarCuenta = async (req, res) => {
  try {
    const cuenta = await Cuenta.findByPk(req.params.id);
    if (!cuenta) return res.status(404).json({ error: 'Cuenta no encontrada' });

    // Solo validar unicidad si envían numero_cuenta
    if (req.body && req.body.numero_cuenta) {
      const numero = req.body.numero_cuenta;
      const existe = await Cuenta.findOne({
        where: {
          numero_cuenta: numero,
          id_cuenta: { [Sequelize.Op.ne]: cuenta.id_cuenta }
        }
      });
      if (existe) {
        return res.status(409).json({
          error: `Ya existe otra cuenta con numero_cuenta "${numero}"`
        });
      }
    }

    // Actualizar solo con los campos que vienen en req.body
    await cuenta.update(req.body);

    res.status(200).json(cuenta);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar cuenta
exports.eliminarCuenta = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar la cuenta
    const cuenta = await Cuenta.findByPk(id);
    if (!cuenta) {
      return res.status(404).json({ error: "Cuenta no encontrada" });
    }

    // Eliminar la cuenta
    await cuenta.destroy();
    res.status(200).json({ mensaje: "Cuenta eliminada correctamente" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
