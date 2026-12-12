import { useState } from "react";
import { crearHabitoApi } from "../utils/habitos";

export default function FormHabito({
  usuarioId,
  onHabitoCreado,
  onVolver,
}) {
  const [nombre, setNombre] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [objetivoDiario, setObjetivoDiario] = useState(1);
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const nombreLimpio = nombre.trim();
    const objetivo = Number(objetivoDiario);

    if (nombreLimpio.length < 2) {
      setError("Por favor escribe el nombre del hábito (mínimo 2 caracteres).");
      return;
    }

    if (!(objetivo >= 1 && objetivo <= 50)) {
      setError("El objetivo diario debe estar entre 1 y 50.");
      return;
    }

    try {
      setCargando(true);
      await crearHabitoApi({
        usuario_id: usuarioId,
        nombre: nombreLimpio,
        descripcion: descripcion.trim(),
        objetivo_diario: objetivo,
      });
      onHabitoCreado();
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
        <h2>Nuevo hábito</h2>
      </div>

      <form className="card" onSubmit={manejarSubmit} noValidate>
        <label htmlFor="hab-nombre">Nombre del hábito</label>
        <input
          id="hab-nombre"
          type="text"
          maxLength={80}
          placeholder="Ej. Tomar agua, Leer 15 min..."
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />

        <label htmlFor="hab-desc">Descripción (opcional)</label>
        <textarea
          id="hab-desc"
          rows={3}
          maxLength={255}
          placeholder="Ej. Al menos 8 vasos al día"
          value={descripcion}
          onChange={(e) => setDescripcion(e.target.value)}
        />

        <label htmlFor="hab-obj">Objetivo diario (veces por día)</label>
        <input
          id="hab-obj"
          type="number"
          min={1}
          max={50}
          value={objetivoDiario}
          onChange={(e) => setObjetivoDiario(e.target.value)}
        />

        {error && (
          <div className="err" role="alert">
            {error}
          </div>
        )}

        <div style={{ height: "16px" }} />
        <button className="btn" type="submit" disabled={cargando}>
          {cargando ? "Guardando..." : "Guardar hábito"}
        </button>
      </form>
    </>
  );
}