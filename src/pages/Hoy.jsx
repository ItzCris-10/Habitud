import { useEffect, useState } from "react";
import Mascota from "../components/Mascota";
import { eliminarHabitoApi, obtenerHabitosApi } from "../utils/habitos";

export default function Hoy({
  usuarioActivo,
  onNuevoHabito,
  onCerrarSesion,
  onNotificar,
}) {
  const [habitos, setHabitos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError("");

    obtenerHabitosApi(usuarioActivo.id)
      .then((lista) => {
        if (activo) setHabitos(lista);
      })
      .catch((err) => {
        if (activo) setError(err.message);
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [usuarioActivo.id]);

  const manejarEliminar = async (idHabito) => {
    if (!window.confirm("¿Eliminar este hábito?")) return;

    try {
      await eliminarHabitoApi(idHabito);
      setHabitos((prev) => prev.filter((h) => h.id_habito !== idHabito));
      onNotificar("Hábito eliminado");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <>
      <div className="row sp" style={{ marginBottom: "16px" }}>
        <div>
          <h2>Hola, {usuarioActivo.nombre.split(" ")[0]} 🌱</h2>
          <p className="mut">Tus hábitos registrados</p>
        </div>
        <button className="btn alt sm" onClick={onCerrarSesion}>
          Salir
        </button>
      </div>

      <button
        className="btn"
        style={{ marginBottom: "16px" }}
        onClick={onNuevoHabito}
      >
        + Nuevo hábito
      </button>

      {error && (
        <div className="err" role="alert" style={{ marginBottom: "12px" }}>
          {error}
        </div>
      )}

      {cargando ? (
        <p className="mut center" style={{ marginTop: "24px" }}>
          Cargando hábitos...
        </p>
      ) : habitos.length === 0 ? (
        <div className="card empty">
          <Mascota size={90} />
          <h3 style={{ marginTop: "10px" }}>Aún no tienes hábitos</h3>
          <p className="mut" style={{ marginTop: "6px" }}>
            Crea tu primer hábito para empezar a hacer seguimiento.
          </p>
        </div>
      ) : (
        habitos.map((h) => (
          <div className="card hab" key={h.id_habito}>
            <div className="emo">🌱</div>
            <div className="grow">
              <h3>{h.nombre}</h3>
              {h.descripcion && <p className="mut">{h.descripcion}</p>}
              <span className="chip">
                Objetivo diario: {h.objetivo_diario}
              </span>
            </div>
            <button
              className="btn warn sm"
              onClick={() => manejarEliminar(h.id_habito)}
            >
              Eliminar
            </button>
          </div>
        ))
      )}
    </>
  );
}