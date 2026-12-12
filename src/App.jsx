import { useEffect, useState } from "react";
import { cargarSesion, guardarSesion } from "./utils/auth";
import Mascota from "./components/Mascota";
import Bienvenida from "./pages/Bienvenida";
import Registro from "./pages/Registro";
import Login from "./pages/Login";

export default function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(() => cargarSesion());
  const [vista, setVista] = useState(() =>
    cargarSesion() ? "inicio" : "welcome"
  );
  const [mensajeLogin, setMensajeLogin] = useState("");
  const [toast, setToast] = useState("");

  useEffect(() => {
    guardarSesion(usuarioActivo);
  }, [usuarioActivo]);

  const mostrarToast = (texto) => {
    setToast(texto);
    setTimeout(() => setToast(""), 2600);
  };

  const manejarRegistro = () => {
    setMensajeLogin("¡Registro exitoso! Ya puedes iniciar sesión.");
    setVista("login");
    mostrarToast("¡Registro exitoso! 🎉");
  };

  const manejarLogin = (usuario) => {
    setUsuarioActivo(usuario);
    setMensajeLogin("");
    setVista("inicio");
    mostrarToast(`¡Hola de nuevo, ${usuario.nombre.split(" ")[0]}!`);
  };

  const cerrarSesion = () => {
    setUsuarioActivo(null);
    setVista("welcome");
  };

  return (
    <div id="app">
      <div id="toast" className={toast ? "show" : ""}>
        {toast}
      </div>

      {vista === "welcome" && (
        <Bienvenida
          onIrARegistro={() => setVista("register")}
          onIrALogin={() => {
            setMensajeLogin("");
            setVista("login");
          }}
        />
      )}

      {vista === "register" && (
        <Registro
          onRegistroExitoso={manejarRegistro}
          onVolver={() => setVista("welcome")}
          onIrALogin={() => setVista("login")}
        />
      )}

      {vista === "login" && (
        <Login
          mensajeExito={mensajeLogin}
          onLoginExitoso={manejarLogin}
          onVolver={() => setVista("welcome")}
          onIrARegistro={() => {
            setMensajeLogin("");
            setVista("register");
          }}
        />
      )}

      {vista === "inicio" && usuarioActivo && (
        <div className="hero center">
          <Mascota size={110} />
          <h2 style={{ marginTop: "12px" }}>
            ¡Bienvenido, {usuarioActivo.nombre}!
          </h2>
          <p className="mut" style={{ margin: "8px 0 24px" }}>
            Sesión iniciada con: {usuarioActivo.correo}
          </p>
          <button className="btn alt" onClick={cerrarSesion}>
            Cerrar sesión
          </button>
        </div>
      )}
    </div>
  );
}