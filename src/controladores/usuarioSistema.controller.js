const { UsuarioSistema } = require('../modelos');
const bcrypt = require('bcrypt');

// Crear un nuevo usuario
exports.crearUsuario = async (req, res) => {
  try {
    const { usuario, contrasena, rol, estado } = req.body;

    // Validar campos obligatorios
    if (!usuario || !contrasena || !rol) {
      return res.status(400).json({ error: 'usuario, contrasena y rol son obligatorios' });
    }

    // Verificar que el usuario no exista
    const existente = await UsuarioSistema.findOne({ where: { usuario } });
    if (existente) {
      return res.status(409).json({ error: 'El usuario ya existe' });
    }

    // Hashear la contraseña
    const contrasena_hash = await bcrypt.hash(contrasena, 10);

    // Crear usuario
    const nuevoUsuario = await UsuarioSistema.create({
      usuario,
      contrasena_hash,
      rol,
      estado: estado || 'ACTIVA'
    });

    res.status(201).json(nuevoUsuario);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener todos los usuarios
exports.obtenerUsuarios = async (req, res) => {
  try {
    const usuarios = await UsuarioSistema.findAll({
      attributes: { exclude: ['contrasena_hash'] } // no mostrar contraseña
    });
    res.status(200).json(usuarios);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Obtener un usuario por ID
exports.obtenerUsuarioPorId = async (req, res) => {
  try {
    const usuario = await UsuarioSistema.findByPk(req.params.id, {
      attributes: { exclude: ['contrasena_hash'] }
    });
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.status(200).json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Actualizar usuario
exports.actualizarUsuario = async (req, res) => {
  try {
    const usuario = await UsuarioSistema.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Si envían nueva contraseña, hashearla
    if (req.body.contrasena) {
      req.body.contrasena_hash = await bcrypt.hash(req.body.contrasena, 10);
      delete req.body.contrasena;
    }

    await usuario.update(req.body);
    res.status(200).json(usuario);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Eliminar usuario
exports.eliminarUsuario = async (req, res) => {
  try {
    const usuario = await UsuarioSistema.findByPk(req.params.id);
    if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });

    await usuario.destroy();
    res.status(200).json({ mensaje: 'Usuario eliminado correctamente' });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};