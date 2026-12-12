import { useEffect, useState } from "react";
import { cargarSesion, guardarSesion } from "./utils/auth";
import Bienvenida from "./pages/Bienvenida";
import Registro from "./pages/Registro";
import Login from "./pages/Login";
import Hoy from "./pages/Hoy";
import FormHabito from "./pages/FormHabito";

export default function App() {
  const [usuarioActivo, setUsuarioActivo] = useState(() => cargarSesion());
  const [vista, setVista] = useState(() =>
    cargarSesion() ? "hoy" : "welcome"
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
    setVista("hoy");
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

      {vista === "hoy" && usuarioActivo && (
        <Hoy
          usuarioActivo={usuarioActivo}
          onNuevoHabito={() => setVista("nuevo-habito")}
          onCerrarSesion={cerrarSesion}
          onNotificar={mostrarToast}
        />
      )}

      {vista === "nuevo-habito" && usuarioActivo && (
        <FormHabito
          usuarioId={usuarioActivo.id}
          onHabitoCreado={() => {
            mostrarToast("¡Hábito creado! 🌱");
            setVista("hoy");
          }}
          onVolver={() => setVista("hoy")}
        />
      )}
    </div>
  );
}