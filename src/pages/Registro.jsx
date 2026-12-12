import { useState } from "react";
import { EMAIL_REGEX, registrarUsuarioApi } from "../utils/auth";

export default function Registro({ onRegistroExitoso, onVolver, onIrALogin }) {
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const nombreLimpio = nombre.trim();
    const correoLimpio = correo.trim().toLowerCase();

    if (
      nombreLimpio.length < 2 ||
      !EMAIL_REGEX.test(correoLimpio) ||
      password.length < 6
    ) {
      setError(
        "Revisa tus datos: nombre (mín. 2 letras), correo válido y contraseña de mínimo 6 caracteres."
      );
      return;
    }

    try {
      setCargando(true);
      await registrarUsuarioApi({
        nombre: nombreLimpio,
        correo: correoLimpio,
        contrasena: password,
      });
      onRegistroExitoso();
    } catch (err) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <>
      <div className="top">
        <button className="back" type="button" onClick={onVolver}>
          ←
        </button>
        <h2>Crear cuenta</h2>
      </div>

      <form className="card" onSubmit={manejarSubmit} noValidate>
        <label htmlFor="reg-nombre">Nombre</label>
        <input
          id="reg-nombre"
          type="text"
          autoComplete="name"
          placeholder="Tu nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <label htmlFor="reg-correo">Correo</label>
        <input
          id="reg-correo"
          type="email"
          autoComplete="email"
          placeholder="correo@ejemplo.com"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />

        <label htmlFor="reg-pass">Contraseña</label>
        <input
          id="reg-pass"
          type="password"
          autoComplete="new-password"
          placeholder="Mínimo 6 caracteres"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <div className="err" role="alert">
            {error}
          </div>
        )}

        <div style={{ height: "16px" }} />
        <button className="btn" type="submit" disabled={cargando}>
          {cargando ? "Registrando..." : "Registrarse"}
        </button>
      </form>

      <button className="link" type="button" onClick={onIrALogin}>
        Ya tengo cuenta
      </button>
    </>
  );
}