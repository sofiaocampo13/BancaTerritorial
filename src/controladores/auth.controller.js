const { UsuarioSistema, Cliente } = require('../modelos'); // <-- desde index.js
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

// Registro de usuario
exports.register = async (req, res) => {
  try {
    const { usuario, contrasena, rol } = req.body;
    if (!usuario || !contrasena || !rol) return res.status(400).json({ error: 'Datos incompletos' });

    // Verificar si el usuario ya existe
    const existing = await UsuarioSistema.findOne({ where: { usuario } });
    if (existing) return res.status(400).json({ error: 'Usuario ya existe' });

    // Encriptar contraseña
    const hash = await bcrypt.hash(contrasena, 10);

    const nuevoUsuario = await UsuarioSistema.create({ usuario, contrasena_hash: hash, rol });
    res.status(201).json({ message: 'Usuario creado', usuario: nuevoUsuario.usuario });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Login
exports.login = async (req, res) => {
  try {
    const { usuario, contrasena } = req.body;
    if (!usuario || !contrasena) return res.status(400).json({ error: 'Datos incompletos' });

    const user = await UsuarioSistema.findOne({ where: { usuario } });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });

    // Verificar contraseña
    const valid = await bcrypt.compare(contrasena, user.contrasena_hash);
    if (!valid) return res.status(401).json({ error: 'Contraseña incorrecta' });

    // Generar JWT
    const token = jwt.sign(
      { id: user.id_usuario, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: '8h' }
    );

    res.json({ message: 'Login exitoso', token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

//CLIENTE
// Login

exports.loginCliente = async (req, res) => {
  try {
    const { tipo_identificacion, numero_identificacion, clave_virtual } = req.body;
    const cliente = await Cliente.findOne({ where: { tipo_identificacion, numero_identificacion } });
    if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });

    const hash = cliente.clave_virtual;
    if (!hash) return res.status(500).json({ error: 'Usuario sin clave configurada' });

    const valid = await bcrypt.compare(clave_virtual, hash);
    if (!valid) return res.status(401).json({ error: 'Clave incorrecta' });

    const token = jwt.sign({ id: cliente.id_cliente, tipo: 'cliente' }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Registro
exports.registerCliente = async (req, res) => {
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

    if (!tipo_identificacion || !numero_identificacion || !primer_nombre || !primer_apellido || !direccion || !clave_virtual) {
      return res.status(400).json({ error: 'Datos incompletos' });
    }

    // Verificar si ya existe el cliente
    const existing = await Cliente.findOne({
      where: { tipo_identificacion, numero_identificacion }
    });

    if (existing) return res.status(400).json({ error: 'Cliente ya registrado' });

    // Hashear clave virtual
    const hash = await bcrypt.hash(clave_virtual, 10);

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
      clave_virtual_hash: hash
    });

    res.status(201).json({ message: 'Cliente creado', cliente: nuevoCliente.numero_identificacion });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};