const API_URL = "http://localhost:3001/api";
const SESION_KEY = "brotito_sesion_v1";

export const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function cargarSesion() {
  try {
    return JSON.parse(localStorage.getItem(SESION_KEY)) || null;
  } catch {
    return null;
  }
}

export function guardarSesion(usuario) {
  if (usuario) {
    localStorage.setItem(SESION_KEY, JSON.stringify(usuario));
  } else {
    localStorage.removeItem(SESION_KEY);
  }
}

export async function registrarUsuarioApi({ nombre, correo, contrasena }) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}/registro`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nombre, correo, contrasena }),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Verifica que el backend esté encendido.");
  }

  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || "No se pudo completar el registro.");
  }
  return datos;
}

export async function loginUsuarioApi({ correo, contrasena }) {
  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ correo, contrasena }),
    });
  } catch {
    throw new Error("No se pudo conectar con el servidor. Verifica que el backend esté encendido.");
  }

  const datos = await respuesta.json();
  if (!respuesta.ok) {
    throw new Error(datos.error || "Credenciales incorrectas.");
  }
  return datos;
}