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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});