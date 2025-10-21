const { Sequelize } = require('sequelize');
const bcrypt = require('bcrypt');
const { Cliente, CuentaCliente, Cuenta, Barrio } = require('../modelos');

// Obtener cliente con token para iniciar sesión
exports.obtenerPerfil = async (req, res) => {
  try {
    const userId = req.user.id;

    const cliente = await Cliente.findByPk(userId);

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.json(cliente);
  } catch (error) {
    console.error("Error en obtenerPerfil:", error);
    res.status(500).json({ error: 'Error interno en el servidor' });
  }
};

// Crear cliente
exports.crearCliente = async (req, res) => {
  try {
    const {
      tipo_identificacion,
      numero_identificacion,
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      direccion,
      id_barrio,
      telefono,
      email,
      clave_virtual
    } = req.body;

    // Validar campos obligatorios
    if (!tipo_identificacion) {
      return res.status(400).json({ error: "El campo 'Tipo de identificación' es obligatorio" });
    }
    if (!numero_identificacion) {
      return res.status(400).json({ error: "El campo 'Número de identificación' es obligatorio" });
    }
    if (!primer_nombre) {
      return res.status(400).json({ error: "El campo 'Primer nombre' es obligatorio" });
    }
    if (!primer_apellido) {
      return res.status(400).json({ error: "El campo 'Primer apellido' es obligatorio" });
    }
    if (!direccion) {
      return res.status(400).json({ error: "El campo 'Dirección' es obligatorio" });
    }
    if (!id_barrio) {
      return res.status(400).json({ error: "El campo 'Barrio' es obligatorio" });
    }
    if (!telefono) {
      return res.status(400).json({ error: "El campo 'Teléfono' es obligatorio" });
    }
    if (!email) {
      return res.status(400).json({ error: "El campo 'Email' es obligatorio" });
    }
    if (!clave_virtual) {
      return res.status(400).json({ error: "El campo 'Clave virtual' es obligatorio" });
    }

    // Verificar que el barrio exista si se envía
    if (id_barrio) {
      const barrio = await Barrio.findByPk(id_barrio);
      if (!barrio) {
        return res.status(404).json({ error: `El barrio con id ${id_barrio} no existe` });
      }
    }

    // Evitar duplicados por tipo + número de identificación
    const existente = await Cliente.findOne({
      where: { tipo_identificacion, numero_identificacion }
    });
    if (existente) {
      return res.status(409).json({ error: "Ya existe un cliente con esa identificación" });
    }

    // Encriptar la clave_virtual antes de guardar
    const hashedPassword = await bcrypt.hash(clave_virtual, 10);

    // Crear el cliente
    const nuevoCliente = await Cliente.create({
      tipo_identificacion,
      numero_identificacion,
      primer_nombre,
      segundo_nombre,
      primer_apellido,
      segundo_apellido,
      direccion,
      id_barrio,
      telefono,
      email,
      clave_virtual: hashedPassword // Guardamos el hash, no la clave en texto plano
    });

    res.status(201).json(nuevoCliente);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los clientes con sus cuentas
exports.obtenerClientes = async (req, res) => {
  try {
    const clientes = await Cliente.findAll({
      include: {
        model: CuentaCliente,
        as: 'cuentaClientes',  // 👈 alias definido en relaciones.js
        include: {
          model: Cuenta,
          as: 'cuenta'
        }
      }
    });
    res.status(200).json(clientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener cliente por ID
exports.obtenerClientePorId = async (req, res) => {
  try {
    const cliente = await Cliente.findByPk(req.params.id, {
      include: {
        model: CuentaCliente,
        as: 'cuentaClientes',
        include: {
          model: Cuenta,
          as: 'cuenta'
        }
      }
    });

    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    res.status(200).json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

//Actualizar clientes
exports.actualizarCliente = async (req, res) => {
  try {
    const cliente = await Cliente.findByPk(req.params.id);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

    // Validar unicidad si envían tipo+numero_identificacion
    const tipo = req.body.tipo_identificacion ?? cliente.tipo_identificacion;
    const numero = req.body.numero_identificacion ?? cliente.numero_identificacion;

    if (req.body.tipo_identificacion || req.body.numero_identificacion) {
      const existe = await Cliente.findOne({
        where: {
          tipo_identificacion: tipo,
          numero_identificacion: numero,
          id_cliente: { [Sequelize.Op.ne]: cliente.id_cliente }
        }
      });
      if (existe) {
        return res.status(409).json({
          error: `Ya existe otro cliente con tipo_identificacion "${tipo}" y numero_identificacion "${numero}"`
        });
      }
    }

    // Validar existencia de barrio si se envía
    if (req.body.id_barrio) {
      const barrio = await Barrio.findByPk(req.body.id_barrio);
      if (!barrio) return res.status(404).json({ error: `El barrio con id ${req.body.id_barrio} no existe` });
    }

    // Solo permitir actualizar campos específicos
    const camposPermitidos = [
      "tipo_identificacion", "numero_identificacion", "primer_nombre",
      "segundo_nombre", "primer_apellido", "segundo_apellido",
      "direccion", "id_barrio", "telefono", "email"
    ];

    const datosActualizar = {};
    camposPermitidos.forEach(campo => {
      if (req.body[campo] !== undefined) datosActualizar[campo] = req.body[campo];
    });

    await cliente.update(datosActualizar);

    // Traer cliente actualizado con barrio
    const clienteActualizado = await Cliente.findByPk(cliente.id_cliente, {
      include: { model: Barrio, as: 'barrio' }
    });

    res.status(200).json(clienteActualizado);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar cliente
exports.eliminarCliente = async (req, res) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByPk(id);
    if (!cliente) return res.status(404).json({ error: "Cliente no encontrado" });

    await cliente.destroy();
    res.status(200).json({ mensaje: "Cliente eliminado correctamente" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Verificar KYC
exports.verificarKYC = async (req, res) => {
  try {
    const { id } = req.params;

    const cliente = await Cliente.findByPk(id);
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente no encontrado' });
    }

    cliente.kyc_verified = true;
    await cliente.save();

    res.json({
      mensaje: 'Cliente verificado exitosamente',
      cliente
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error al verificar KYC del cliente' });
  }
};