const { Barrio, Comuna } = require('../modelos');

// Crear un nuevo barrio
exports.crearBarrio = async (req, res) => {
  try {
    const { id_barrio, nombre, id_comuna } = req.body;

    // Validar campos obligatorios
    if (!id_barrio || !nombre || !id_comuna) {
      return res.status(400).json({ error: "id_barrio, nombre y id_comuna son obligatorios" });
    }

    // Verificar existencia de la comuna
    const comuna = await Comuna.findByPk(id_comuna);
    if (!comuna) {
      return res.status(404).json({ error: `La comuna con id ${id_comuna} no existe` });
    }

    // Evitar duplicados
    const existente = await Barrio.findByPk(id_barrio);
    if (existente) {
      return res.status(409).json({ error: `Ya existe un barrio con id_barrio ${id_barrio}` });
    }

    // Crear el barrio
    const nuevoBarrio = await Barrio.create({ id_barrio, nombre, id_comuna });
    res.status(201).json(nuevoBarrio);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los barrios
exports.obtenerBarrios = async (req, res) => {
    try {
        const barrios = await Barrio.findAll({
            include: {
                model: Comuna,
                as: 'comuna', // 👈 Debe coincidir con el alias en el modelo
                attributes: ['id_comuna', 'nombre']
            }
        });
        res.status(200).json(barrios);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Obtener un barrio por ID
exports.obtenerBarrioPorId = async (req, res) => {
    try {
        const barrio = await Barrio.findByPk(req.params.id, {
            include: {
                model: Comuna,
                as: 'comuna', // 👈 Debe coincidir con el alias en el modelo
                attributes: ['id_comuna', 'nombre']
            }
        });
        if (!barrio) return res.status(404).json({ mensaje: 'Barrio no encontrado' });
        res.status(200).json(barrio);
    } catch (error) {
        res.status(500).json({ mensaje: error.message });
    }
};

// Actualizar un barrio
exports.actualizarBarrio = async (req, res) => {
  try {
    const { id } = req.params; // id_barrio a actualizar
    const { nombre, id_comuna } = req.body;

    // Buscar el barrio
    const barrio = await Barrio.findByPk(id);
    if (!barrio) {
      return res.status(404).json({ error: "Barrio no encontrado" });
    }

    // Si se envía un id_comuna, verificar que exista
    if (id_comuna) {
      const comuna = await Comuna.findByPk(id_comuna);
      if (!comuna) {
        return res.status(404).json({ error: `La comuna con id ${id_comuna} no existe` });
      }
    }

    // Actualizar el barrio
    await barrio.update({ nombre, id_comuna });
    res.status(200).json(barrio);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un barrio
exports.eliminarBarrio = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar el barrio
    const barrio = await Barrio.findByPk(id);
    if (!barrio) {
      return res.status(404).json({ error: "Barrio no encontrado" });
    }

    // Eliminar el barrio
    await barrio.destroy();
    res.status(200).json({ mensaje: "Barrio eliminado correctamente" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};