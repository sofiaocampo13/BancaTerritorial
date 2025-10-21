const { Municipio, Departamento } = require('../modelos');

// Crear un nuevo municipio
exports.crearMunicipio = async (req, res) => {
  try {
    const { id_municipio, nombre, id_departamento } = req.body;

    // Validar campos obligatorios
    if (!id_municipio || !nombre || !id_departamento) {
      return res.status(400).json({
        error: "id_municipio, nombre e id_departamento son obligatorios"
      });
    }

    // Verificar que el departamento exista
    const departamento = await Departamento.findByPk(id_departamento);
    if (!departamento) {
      return res.status(404).json({
        error: `El departamento con id ${id_departamento} no existe`
      });
    }

    // Verificar si el id_municipio ya existe
    const existe = await Municipio.findByPk(id_municipio);
    if (existe) {
      return res.status(409).json({
        error: `Ya existe un municipio con id_municipio ${id_municipio}`
      });
    }

    // Crear el municipio
    const nuevo = await Municipio.create({ id_municipio, nombre, id_departamento });
    res.status(201).json(nuevo);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los municipios
exports.obtenerMunicipios = async (req, res) => {
  try {
    const lista = await Municipio.findAll({
      include: [
        { model: Departamento, as: 'departamento', attributes: ['id_departamento', 'nombre'] }
      ]
    });
    res.status(200).json(lista);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un municipio por ID
exports.obtenerMunicipio = async (req, res) => {
  try {
    const muni = await Municipio.findByPk(req.params.id, {
      include: [{ model: Departamento, as: 'departamento', attributes: ['id_departamento', 'nombre'] }]
    });
    if (!muni) return res.status(404).json({ error: "Municipio no encontrado" });
    res.status(200).json(muni);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar un municipio
exports.actualizarMunicipio = async (req, res) => {
  try {
    const muni = await Municipio.findByPk(req.params.id);
    if (!muni) return res.status(404).json({ error: "Municipio no encontrado" });

    // Si envían un id_departamento nuevo, verificar existencia
    if (req.body.id_departamento) {
      const departamento = await Departamento.findByPk(req.body.id_departamento);
      if (!departamento) {
        return res.status(404).json({
          error: `El departamento con id ${req.body.id_departamento} no existe`
        });
      }
    }

    await muni.update(req.body);
    res.status(200).json(muni);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar un municipio
exports.eliminarMunicipio = async (req, res) => {
  try {
    const muni = await Municipio.findByPk(req.params.id);
    if (!muni) return res.status(404).json({ error: "Municipio no encontrado" });

    await muni.destroy();
    res.status(200).json({ mensaje: "Municipio eliminado correctamente" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};