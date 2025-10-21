const { Departamento } = require('../modelos');

// Crear un nuevo departamento
exports.crearDepartamento = async (req, res) => {
  try {
    const { id_departamento, nombre } = req.body;

    // Validar campos obligatorios
    if (!id_departamento || !nombre) {
      return res.status(400).json({ error: "id_departamento y nombre son obligatorios" });
    }

    // Validar duplicado
    const existe = await Departamento.findByPk(id_departamento);
    if (existe) {
      return res.status(409).json({
        error: `Ya existe un departamento con id_departamento ${id_departamento}`
      });
    }

    const nuevo = await Departamento.create({ id_departamento, nombre });
    res.status(201).json(nuevo);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los departamentos
exports.obtenerDepartamentos = async (req, res) => {
  try {
    const lista = await Departamento.findAll();
    res.status(200).json(lista);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un departamento por ID
exports.obtenerDepartamento = async (req, res) => {
  try {
    const depto = await Departamento.findByPk(req.params.id);
    if (!depto) return res.status(404).json({ error: "Departamento no encontrado" });
    res.status(200).json(depto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar un departamento
exports.actualizarDepartamento = async (req, res) => {
  try {
    const depto = await Departamento.findByPk(req.params.id);
    if (!depto) return res.status(404).json({ error: "Departamento no encontrado" });

    await depto.update(req.body);
    res.status(200).json(depto);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un departamento
exports.eliminarDepartamento = async (req, res) => {
  try {
    const depto = await Departamento.findByPk(req.params.id);
    if (!depto) return res.status(404).json({ error: "Departamento no encontrado" });

    await depto.destroy();
    res.status(200).json({ mensaje: "Departamento eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};