const { Canal, Barrio, Comuna, Municipio } = require('../modelos');

// Crear un canal
exports.crearCanal = async (req, res) => {
  try {
    const { tipo, direccion, id_barrio, horario, servicios, latitud, longitud, estado } = req.body;

    // Validar campos obligatorios
    if (!tipo || !direccion || !id_barrio || !horario || !servicios || !estado) {
      return res.status(400).json({ error: "tipo, direccion, id_barrio, horario, servicios y estado son obligatorios" });
    }

    // Verificar existencia del barrio
    const barrio = await Barrio.findByPk(id_barrio);
    if (!barrio) {
      return res.status(404).json({ error: `El barrio con id ${id_barrio} no existe` });
    }

    // Crear el canal (sin incluir id_canal)
    const nuevoCanal = await Canal.create({
      tipo,
      direccion,
      id_barrio,
      horario,
      servicios,
      latitud,
      longitud,
      estado
    });

    // Incluir información del barrio en la respuesta
    const canalConBarrio = await Canal.findByPk(nuevoCanal.id_canal, {
      include: { model: Barrio, as: 'barrio', attributes: ['id_barrio', 'nombre'] }
    });

    res.status(201).json(canalConBarrio);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Listar todos los canales con información del barrio
exports.obtenerCanales = async (req, res) => {
  try {
    const canales = await Canal.findAll({
      include: { 
        model: Barrio, 
        as: 'barrio', 
        attributes: ['id_barrio', 'nombre'],
        include: {
          model: Comuna,
          as: 'comuna',
          attributes: ['id_comuna', 'nombre'],
          include: {
            model: Municipio,
            as: 'municipio',
            attributes: ['id_municipio', 'nombre'] // <-- aquí está la ciudad
          }
        }
      },
      order: [['id_canal', 'ASC']]
    });
    res.status(200).json(canales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


// Obtener un canal por ID con información del barrio
exports.obtenerCanalPorId = async (req, res) => {
  try {
    const canal = await Canal.findByPk(req.params.id, {
      include: { model: Barrio, as: 'barrio', attributes: ['id_barrio', 'nombre'] }
    });
    if (!canal) return res.status(404).json({ mensaje: 'Canal no encontrado' });
    res.status(200).json(canal);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar un canal
exports.actualizarCanal = async (req, res) => {
  try {
    const { id } = req.params; // id_canal a actualizar
    const { tipo, direccion, id_barrio, horario, servicios, latitud, longitud, estado } = req.body;

    // Buscar el canal
    const canal = await Canal.findByPk(id);
    if (!canal) return res.status(404).json({ error: "Canal no encontrado" });

    // Si se envía un id_barrio, verificar que exista
    if (id_barrio) {
      const barrio = await Barrio.findByPk(id_barrio);
      if (!barrio) return res.status(404).json({ error: `El barrio con id ${id_barrio} no existe` });
    }

    // Actualizar el canal
    await canal.update({ tipo, direccion, id_barrio, horario, servicios, latitud, longitud, estado });

    // Incluir información del barrio en la respuesta
    const canalActualizado = await Canal.findByPk(canal.id_canal, {
      include: { model: Barrio, as: 'barrio', attributes: ['id_barrio', 'nombre'] }
    });

    res.status(200).json(canalActualizado);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un canal
exports.eliminarCanal = async (req, res) => {
  try {
    const { id } = req.params;

    // Buscar el canal
    const canal = await Canal.findByPk(id);
    if (!canal) return res.status(404).json({ error: "Canal no encontrado" });

    // Eliminar el canal
    await canal.destroy();
    res.status(200).json({ mensaje: "Canal eliminado correctamente" });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};