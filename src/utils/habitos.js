const API_URL = "http://localhost:3001/api/habitos";

export async function obtenerHabitosApi(usuarioId) {
  const respuesta = await fetch(`${API_URL}/${usuarioId}`);
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || "No se pudieron cargar los hábitos.");
  }
  return datos.habitos;
}

export async function crearHabitoApi({
  usuario_id,
  nombre,
  descripcion,
  objetivo_diario,
}) {
  const respuesta = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario_id, nombre, descripcion, objetivo_diario }),
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || "No se pudo guardar el hábito.");
  }
  return datos.habito;
}

export async function eliminarHabitoApi(idHabito) {
  const respuesta = await fetch(`${API_URL}/${idHabito}`, {
    method: "DELETE",
  });
  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || "No se pudo eliminar el hábito.");
  }
  return datos;
}