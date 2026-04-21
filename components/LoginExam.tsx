"use client";

import { useMemo, useState } from "react";
import {
  autenticarUsuario,
  cerrarSesionUsuario,
  configurarPersistencia,
} from "@/firebase/auth";

type AuthUser = {
  email: string;
};

function esCorreoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

export default function LoginExam() {
  const [correo, setCorreo] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [recordarme, setRecordarme] = useState(false);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState("");
  const [usuario, setUsuario] = useState<AuthUser | null>(null);

  const tituloBoton = useMemo(() => {
    return cargando ? "Entrando..." : "Entrar";
  }, [cargando]);

  async function procesarAcceso(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // TODO: limpiar errores previos.
    setError("");
    // TODO: validar campos vacíos.
    if (!correo.trim() || !contrasena.trim()) {
      setError("Completa todos los campos");
      return;
    }
    // TODO: validar formato de correo.
    if (!esCorreoValido(correo)) {
      setError("Formato de correo invalido");
      return;
    }
    // TODO: activar estado de carga.
    setCargando(true);

    try {
      // TODO: configurar persistencia según recordarme.
      await configurarPersistencia(recordarme);
      // TODO: autenticar usuario.
      const credential = await autenticarUsuario(correo, contrasena);
      //ponemos "user" de firebase esta dentro de la credencial
      const firebaseUser = credential.user;
      // TODO: guardar usuario autenticado en estado.
      if (firebaseUser && firebaseUser.email) {
        setUsuario({ email: firebaseUser.email });
      }
    } catch (e: unknown) {
      // TODO: manejar errores y mostrarlos en pantalla.
      setError("Error de autenticacion: Verifica tus datos");
      console.error(e);
    } finally {
      // TODO: limpiar estado de carga.
      setCargando(false);
    }
  }

  async function salir() {
    // TODO: cerrar sesión en Firebase.
    await cerrarSesionUsuario();
    // TODO: limpiar el usuario en estado.
    setUsuario(null);
    // TODO: limpiar formulario si se desea.
    setCorreo("");
    setContrasena("");
    setRecordarme(false);
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-md bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-gray-900">Acceso escolar</h1>
          <p className="text-gray-500 text-sm">
            Completa la funcionalidad de inicio de sesión.
          </p>
        </div>

        {!usuario ? (
          <form onSubmit={procesarAcceso} className="soace-y-6">
            <div className="flex flex-col gap-2">
              <label
                htmlFor="correo"
                className="text-sm font-semibold text-gray-700"
              >
                Correo electrónico
              </label>
              <input
                id="correo"
                type="email"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focur:ring-blue-500 outline-none transition-all"
                value={correo}
                onChange={(event) => setCorreo(event.target.value)}
                placeholder="alumno@correo.com"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label
                htmlFor="contrasena"
                className="text-sm font-semibold text-gray-700"
              >
                Contraseña
              </label>
              <input
                id="contrasena"
                type="password"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 fpcus:ring-blue-500 outline-none transition-all"
                value={contrasena}
                onChange={(event) => setContrasena(event.target.value)}
                placeholder="******"
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                id="recordarme"
                type="checkbox"
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                checked={recordarme}
                onChange={(event) => setRecordarme(event.target.checked)}
              />
              <label htmlFor="recordarme" className="text-sm text-gray-600">
                Recordarme
              </label>
            </div>

            {/*Mensaje de error visible (UI)*/}
            {error && (
              <div className="bg-red-50 text-red-600 p-3 rounded-lg text-xs font-medium border border-red-100">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={cargando}
              className="w-full bg-slate-900 text-white py-3 rounded-lg font-bold hover:bg-slate-800 transition-all shadow-md"
            >
              {tituloBoton}
            </button>
          </form>
        ) : (
          <div className="text-center space-y-6">
            <div className="bg-green-50 p-6 rounded-xl border border-green-100">
              <p className="text-green-600 font-semibold mb-1 text-sm">
                Inicio de sesión correcto
              </p>
              <h2 className="text-lg font-bold text-gray-800">
                Bienvenido, {usuario.email}
              </h2>
            </div>

            <button
              type="button"
              onClick={salir}
              className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200 transition-all"
            >
              Cerrar sesión
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
