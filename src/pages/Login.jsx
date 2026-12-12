import { useState } from "react";
import Mascota from "../components/Mascota";
import { loginUsuarioApi } from "../utils/auth";

export default function Login({
  mensajeExito,
  onLoginExitoso,
  onVolver,
  onIrARegistro,
}) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const correoLimpio = correo.trim().toLowerCase();
    if (!correoLimpio || !password) {
      setError("Por favor ingresa tu correo y contraseña.");
      return;
    }

    try {
      setCargando(true);
      const datos = await loginUsuarioApi({
        correo: correoLimpio,
        contrasena: password,
      });
      onLoginExitoso(datos.usuario);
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
        <h2>Iniciar sesión</h2>
      </div>

      <div className="center">
        <Mascota size={90} />
      </div>

      <form className="card" onSubmit={manejarSubmit} noValidate>
        {mensajeExito && (
          <div className="ok" role="status">
            {mensajeExito}
          </div>
        )}

        <label htmlFor="login-correo">Correo</label>
        <input
          id="login-correo"
          type="email"
          autoComplete="email"
          placeholder="correo@ejemplo.com"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />

        <label htmlFor="login-pass">Contraseña</label>
        <input
          id="login-pass"
          type="password"
          autoComplete="current-password"
          placeholder="Tu contraseña"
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
          {cargando ? "Entrando..." : "Entrar"}
        </button>
      </form>

      <button className="link" type="button" onClick={onIrARegistro}>
        Crear una cuenta
      </button>
    </>
  );
}