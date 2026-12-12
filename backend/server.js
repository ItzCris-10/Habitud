const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
require("dotenv").config();

const pool = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Prueba rápida de que el servidor responde
app.get("/api/salud", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ ok: true, mensaje: "Backend y MySQL conectados" });
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message });
  }
});

// HU-RF01 · Registro de usuario
app.post("/api/registro", async (req, res) => {
  try {
    const nombre = (req.body.nombre || "").trim();
    const correo = (req.body.correo || "").trim().toLowerCase();
    const contrasena = req.body.contrasena || "";

    if (nombre.length < 2 || !EMAIL_REGEX.test(correo) || contrasena.length < 6) {
      return res.status(400).json({
        error: "Revisa tus datos: nombre (mín. 2 letras), correo válido y contraseña de mínimo 6 caracteres.",
      });
    }

    const [existentes] = await pool.query(
      "SELECT id FROM usuario WHERE correo = ?",
      [correo]
    );
    if (existentes.length > 0) {
      return res.status(409).json({
        error: "Este correo ya está registrado. Ingresa uno diferente.",
      });
    }

    const hash = await bcrypt.hash(contrasena, 10);

    const [resultado] = await pool.query(
      "INSERT INTO usuario (nombre, correo, contrasena) VALUES (?, ?, ?)",
      [nombre, correo, hash]
    );

    res.status(201).json({
      mensaje: "¡Registro exitoso! Ya puedes iniciar sesión.",
      usuario: { id: resultado.insertId, nombre, correo },
    });
  } catch (error) {
    console.error("Error en /api/registro:", error);
    res.status(500).json({ error: "No se pudo completar el registro." });
  }
});

// HU-RF02 · Inicio de sesión
app.post("/api/login", async (req, res) => {
  try {
    const correo = (req.body.correo || "").trim().toLowerCase();
    const contrasena = req.body.contrasena || "";

    if (!correo || !contrasena) {
      return res.status(400).json({ error: "Ingresa tu correo y contraseña." });
    }

    const [filas] = await pool.query(
      "SELECT id, nombre, correo, contrasena FROM usuario WHERE correo = ?",
      [correo]
    );

    if (filas.length === 0) {
      return res.status(401).json({
        error: "Credenciales incorrectas. Por favor verifica tus datos.",
      });
    }

    const usuario = filas[0];
    const coincide = await bcrypt.compare(contrasena, usuario.contrasena);

    if (!coincide) {
      return res.status(401).json({
        error: "Credenciales incorrectas. Por favor verifica tus datos.",
      });
    }

    res.json({
      mensaje: "Inicio de sesión exitoso.",
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        correo: usuario.correo,
      },
    });
  } catch (error) {
    console.error("Error en /api/login:", error);
    res.status(500).json({ error: "No se pudo iniciar sesión." });
  }
});

// HU-RF03 · Listar hábitos de un usuario
app.get("/api/habitos/:usuarioId", async (req, res) => {
  try {
    const usuarioId = Number(req.params.usuarioId);
    if (!usuarioId) {
      return res.status(400).json({ error: "Usuario inválido." });
    }

    const [filas] = await pool.query(
      `SELECT id_habito, nombre, descripcion, fecha_ch, objetivo_diario, activo, usuario_id
       FROM habito
       WHERE usuario_id = ? AND activo = 1
       ORDER BY id_habito DESC`,
      [usuarioId]
    );

    res.json({ habitos: filas });
  } catch (error) {
    console.error("Error al listar hábitos:", error);
    res.status(500).json({ error: "No se pudieron cargar los hábitos." });
  }
});

// HU-RF03 · Crear un nuevo hábito
app.post("/api/habitos", async (req, res) => {
  try {
    const usuario_id = Number(req.body.usuario_id);
    const nombre = (req.body.nombre || "").trim();
    const descripcion = (req.body.descripcion || "").trim() || null;
    const objetivo_diario = Number(req.body.objetivo_diario) || 1;

    if (!usuario_id || nombre.length < 2) {
      return res.status(400).json({
        error: "Por favor completa el nombre del hábito (mínimo 2 caracteres).",
      });
    }

    if (objetivo_diario < 1 || objetivo_diario > 50) {
      return res.status(400).json({
        error: "El objetivo diario debe ser un número entre 1 y 50.",
      });
    }

    const [resultado] = await pool.query(
      `INSERT INTO habito (nombre, descripcion, objetivo_diario, usuario_id)
       VALUES (?, ?, ?, ?)`,
      [nombre, descripcion, objetivo_diario, usuario_id]
    );

    res.status(201).json({
      mensaje: "¡Hábito creado! 🌱",
      habito: {
        id_habito: resultado.insertId,
        nombre,
        descripcion,
        objetivo_diario,
        activo: 1,
        usuario_id,
      },
    });
  } catch (error) {
    console.error("Error al crear hábito:", error);
    res.status(500).json({ error: "No se pudo guardar el hábito." });
  }
});

// HU-RF03 · Eliminar un hábito
app.delete("/api/habitos/:idHabito", async (req, res) => {
  try {
    const idHabito = Number(req.params.idHabito);
    const [resultado] = await pool.query(
      "DELETE FROM habito WHERE id_habito = ?",
      [idHabito]
    );

    if (resultado.affectedRows === 0) {
      return res.status(404).json({ error: "Hábito no encontrado." });
    }

    res.json({ mensaje: "Hábito eliminado." });
  } catch (error) {
    console.error("Error al eliminar hábito:", error);
    res.status(500).json({ error: "No se pudo eliminar el hábito." });
  }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});