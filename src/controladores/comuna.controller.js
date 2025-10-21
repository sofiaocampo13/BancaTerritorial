const { Comuna, Municipio } = require('../modelos');

// Crear una nueva comuna
exports.crearComuna = async (req, res) => {
  try {
    const { id_comuna, nombre, id_municipio } = req.body;

    // Validar campos obligatorios
    if (!id_comuna || !nombre || !id_municipio) {
      return res.status(400).json({ error: "id_comuna, nombre y id_municipio son obligatorios" });
    }

    // Verificar existencia del municipio
    const municipio = await Municipio.findByPk(id_municipio);
    if (!municipio) {
      return res.status(404).json({ error: `El municipio con id ${id_municipio} no existe` });
    }

    // Evitar duplicados
    const existente = await Comuna.findByPk(id_comuna);
    if (existente) {
      return res.status(409).json({ error: `Ya existe una comuna con id_comuna ${id_comuna}` });
    }

    // Crear la comuna
    const nuevaComuna = await Comuna.create({ id_comuna, nombre, id_municipio });
    res.status(201).json(nuevaComuna);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todas las comunas con su municipio
exports.obtenerComunas = async (req, res) => {
  try {
    const comunas = await Comuna.findAll({
      include: {
        model: Municipio,
        as: 'municipio', // 🔹 alias definido en el modelo
        attributes: ['id_municipio', 'nombre']
      },
      order: [['nombre', 'ASC']] // opcional: ordenar por nombre de comuna
    });
    res.status(200).json(comunas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener una comuna por ID con su municipio
exports.obtenerComunaPorId = async (req, res) => {
  try {
    const comuna = await Comuna.findByPk(req.params.id, {
      include: {
        model: Municipio,
        as: 'municipio', // 🔹 alias definido en el modelo
        attributes: ['id_municipio', 'nombre']
      }
    });

    if (!comuna) {
      return res.status(404).json({ error: "Comuna no encontrada" });
    }

    res.status(200).json(comuna);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar una comuna
exports.actualizarComuna = async (req, res) => {
  try {
    const { id } = req.params; // id_comuna a actualizar
    const { nombre, id_municipio } = req.body;

    // Buscar la comuna
    const comuna = await Comuna.findByPk(id);
    if (!comuna) {
      return res.status(404).json({ error: "Comuna no encontrada" });
    }

    // Si se envía un id_municipio, verificar que exista
    if (id_municipio) {
      const municipio = await Municipio.findByPk(id_municipio);
      if (!municipio) {
        return res.status(404).json({ error: `El municipio con id ${id_municipio} no existe` });
      }
    }

    // Actualizar la comuna
    await comuna.update({ nombre, id_municipio });
    res.status(200).json(comuna);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar una comuna
exports.eliminarComuna = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar la comuna
    const comuna = await Comuna.findByPk(id);
    if (!comuna) {
      return res.status(404).json({ error: "Comuna no encontrada" });
    }

    // Eliminar la comuna
    await comuna.destroy();
    res.status(200).json({ mensaje: "Comuna eliminada correctamente" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};