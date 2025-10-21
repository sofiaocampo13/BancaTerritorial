const { Sequelize } = require('sequelize');
const { CuentaCliente, Cuenta, Cliente } = require('../modelos');

// Obtener todos los cuentas-clientes
const obtenerCuentaClientes = async (req, res) => {
  try {
    const cuentasClientes = await CuentaCliente.findAll({
      include: [
        { model: Cuenta, as: 'cuenta' },   // <--- usar el alias definido
        { model: Cliente, as: 'cliente' }  // <--- usar el alias definido
      ]
    });
    res.json(cuentasClientes);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

// Obtener cuenta-cliente por id
const obtenerCuentaClientePorId = async (req, res) => {
  try {
    const { id } = req.params;
    const cuentaCliente = await CuentaCliente.findByPk(id, {
      include: [
        { model: Cuenta, as: 'cuenta' },   // alias definido en relaciones
        { model: Cliente, as: 'cliente' }  // alias definido en relaciones
      ]
    });
    if (!cuentaCliente) {
      return res.status(404).json({ error: 'CuentaCliente no encontrada' });
    }
    res.json(cuentaCliente);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

// Crear cuenta-cliente
const crearCuentaCliente = async (req, res) => {
  try {
    const { id_cuenta, id_cliente, rol } = req.body;

    // Validar campos obligatorios
    if (!id_cuenta || !id_cliente || !rol) {
      return res.status(400).json({ error: 'id_cuenta, id_cliente y rol son obligatorios' });
    }

    // Verificar existencia de la cuenta
    const cuenta = await Cuenta.findByPk(id_cuenta);
    if (!cuenta) return res.status(404).json({ error: 'Cuenta no encontrada' });

    // Verificar existencia del cliente
    const cliente = await Cliente.findByPk(id_cliente);
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

    // Evitar duplicados
    const existente = await CuentaCliente.findOne({ where: { id_cuenta, id_cliente } });
    if (existente) return res.status(409).json({ error: 'Esta relación ya existe' });

    // Crear relación
    const nuevaCuentaCliente = await CuentaCliente.create({ id_cuenta, id_cliente, rol });

    // Traer la relación completa con alias correctos
    const resultado = await CuentaCliente.findByPk(nuevaCuentaCliente.id, {
      include: [
        { model: Cuenta, as: 'cuenta' },
        { model: Cliente, as: 'cliente' }
      ]
    });

    res.status(201).json(resultado);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

//Actualizar
const actualizarCuentaCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_cuenta, id_cliente, rol } = req.body;

    const cuentaCliente = await CuentaCliente.findByPk(id, {
      include: [
        { model: Cuenta, as: 'cuenta' },
        { model: Cliente, as: 'cliente' }
      ]
    });
    if (!cuentaCliente) {
      return res.status(404).json({ error: 'CuentaCliente no encontrada' });
    }

    // Validar unicidad del par id_cuenta + id_cliente
    if (id_cuenta || id_cliente) {
      const nuevaCuenta = id_cuenta ?? cuentaCliente.id_cuenta;
      const nuevoCliente = id_cliente ?? cuentaCliente.id_cliente;

      const existe = await CuentaCliente.findOne({
        where: {
          id_cuenta: nuevaCuenta,
          id_cliente: nuevoCliente,
          id: { [Sequelize.Op.ne]: cuentaCliente.id }
        }
      });

      if (existe) {
        return res.status(409).json({
          error: `Ya existe una relación entre la cuenta ${nuevaCuenta} y el cliente ${nuevoCliente}`
        });
      }
    }

    // Actualizar registro
    await cuentaCliente.update({ id_cuenta, id_cliente, rol });

    // Volver a traer con relaciones actualizadas
    const cuentaClienteActualizado = await CuentaCliente.findByPk(id, {
      include: [
        { model: Cuenta, as: 'cuenta' },
        { model: Cliente, as: 'cliente' }
      ]
    });

    res.json(cuentaClienteActualizado);

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

// Eliminar cuenta-cliente
const eliminarCuentaCliente = async (req, res) => {
  try {
    const { id } = req.params;
    const cuentaCliente = await CuentaCliente.findByPk(id, {
      include: [
        { model: Cuenta, as: 'cuenta' },
        { model: Cliente, as: 'cliente' }
      ]
    });
    if (!cuentaCliente) {
      return res.status(404).json({ error: 'CuentaCliente no encontrada' });
    }

    await cuentaCliente.destroy();
    res.json({ mensaje: 'CuentaCliente eliminada correctamente', cuentaCliente });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
};

module.exports = {
  obtenerCuentaClientes,
  obtenerCuentaClientePorId,
  crearCuentaCliente,
  actualizarCuentaCliente,
  eliminarCuentaCliente
};
