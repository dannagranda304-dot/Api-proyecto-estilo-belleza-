import { api, TOKEN_KEY } from "./api.js";
import { Usuarios } from "./components/Usuarios.jsx";
import React, { useEffect, useState } from "react";
import { Header, Sidebar, Login } from "./components/Layout.jsx";
import {
  Clientes,
  CrudModule,
  Dashboard,
  Reportes,
  money,
} from "./components/Modules.jsx";
const seed = {
  clientes: [
    {
      id: 1,
      nombre: "Laura",
      apellido: "Gómez",
      documento: "1000123456",
      telefono: "3001234567",
    },
    {
      id: 2,
      nombre: "María",
      apellido: "Rojas",
      documento: "1000789123",
      telefono: "3119876543",
    },
  ],
  empleados: [
    {
      id: 1,
      nombre: "Andrea Torres",
      documento: "1023456789",
      telefono: "3123456789",
      cargo: "Estilista",
    },
    {
      id: 2,
      nombre: "Camila Ruiz",
      documento: "1098765432",
      telefono: "3007654321",
      cargo: "Manicurista",
    },
  ],
  servicios: [
    {
      id: 1,
      nombre: "Corte de cabello",
      descripcion: "Corte y asesoría de estilo",
      precio: 35000,
      duracion: "45 minutos",
    },
    {
      id: 2,
      nombre: "Manicure",
      descripcion: "Cuidado y esmaltado",
      precio: 30000,
      duracion: "60 minutos",
    },
    {
      id: 3,
      nombre: "Tinte",
      descripcion: "Coloración capilar",
      precio: 120000,
      duracion: "120 minutos",
    },
  ],
  citas: [
    {
      id: 1,
      cliente: "Laura Gómez",
      servicio: "Corte de cabello",
      fecha: "2026-11-18",
      hora: "10:00",
      empleado: "Andrea Torres",
      estado: "Programada",
    },
    {
      id: 2,
      cliente: "María Rojas",
      servicio: "Manicure",
      fecha: "2026-11-19",
      hora: "14:00",
      empleado: "Camila Ruiz",
      estado: "Programada",
    },
  ],
  productos: [
    {
      id: 1,
      nombre: "Champú nutritivo",
      descripcion: "Cuidado capilar",
      cantidad: 12,
      precio: 28000,
    },
    {
      id: 2,
      nombre: "Mascarilla capilar",
      descripcion: "Hidratación",
      cantidad: 3,
      precio: 42000,
    },
  ],
  ventas: [
    {
      id: 1,
      cliente: "Laura Gómez",
      concepto: "Corte de cabello",
      valor: 35000,
      fecha: "2026-11-10",
      metodo: "Efectivo",
    },
    {
      id: 2,
      cliente: "María Rojas",
      concepto: "Manicure",
      valor: 30000,
      fecha: "2026-11-11",
      metodo: "Transferencia",
    },
  ],
};
function useStored(key) {
  const [items, setItems] = useState(() => {
    try {
      const v = JSON.parse(localStorage.getItem("estiloybelleza_" + key));
      return Array.isArray(v) ? v : seed[key];
    } catch {
      return seed[key];
    }
  });
  useEffect(
    () => localStorage.setItem("estiloybelleza_" + key, JSON.stringify(items)),
    [key, items],
  );
  return [items, setItems];
}
export default function App() {
  const [logged, setLogged] = useState(false);
  const [checking, setChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState(null);
  const [sessionError, setSessionError] = useState("");
  const [active, setActive] = useState("Inicio");
  const [displayName, setDisplayName] = useState("Administración");
  const [clientes, setClientes] = useStored("clientes"),
    [empleados, setEmpleados] = useStored("empleados"),
    [servicios, setServicios] = useStored("servicios"),
    [citas, setCitas] = useStored("citas"),
    [productos, setProductos] = useStored("productos"),
    [ventas, setVentas] = useStored("ventas");
  const data = { clientes, empleados, servicios, citas, productos, ventas };
  const login = (usuario) => {
    setCurrentUser(usuario);
    setDisplayName(usuario.nombre);
    setSessionError("");
    setLogged(true);
  };
  const logout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem("eyb_logged");
    sessionStorage.removeItem("eyb_name");
    setLogged(false);
    setCurrentUser(null);
    setActive("Inicio");
  };
  useEffect(() => {
    let mounted = true;
    const expired = () => {
      logout();
      setSessionError("La sesión terminó. Inicia sesión nuevamente.");
    };
    window.addEventListener("eyb-session-expired", expired);
    const verify = async () => {
      if (!sessionStorage.getItem(TOKEN_KEY)) {
        if (mounted) setChecking(false);
        return;
      }
      try {
        const token = sessionStorage.getItem(TOKEN_KEY);
        const result = await api("/api/auth/me");
        if (mounted && sessionStorage.getItem(TOKEN_KEY) === token)
          login(result.usuario);
      } catch (error) {
        if (mounted) {
          logout();
          setSessionError(error.message);
        }
      } finally {
        if (mounted) setChecking(false);
      }
    };
    verify();
    // Revalidamos la cuenta y su rol mientras permanece abierta la aplicación.
    const timer = setInterval(verify, 60000);
    return () => {
      mounted = false;
      clearInterval(timer);
      window.removeEventListener("eyb-session-expired", expired);
    };
  }, []);
  if (checking) return <p role="status">Comprobando sesión…</p>;
  if (!logged)
    return (
      <>
        {sessionError && (
          <div className="error" role="alert">
            {sessionError}
          </div>
        )}
        <Login onLogin={login} />
      </>
    );
  let body;
  switch (active) {
    case "Usuarios":
      body = (
        <Usuarios
          currentUser={currentUser}
          onUpdate={login}
          onDeleteSelf={logout}
        />
      );
      break;
    case "Inicio":
      body = <Dashboard data={data} onNavigate={setActive} />;
      break;
    case "Clientes":
      body = <Clientes rows={clientes} setRows={setClientes} />;
      break;
    case "Empleados":
      body = (
        <CrudModule
          title="Empleados"
          subtitle="Organiza la información del personal de la peluquería."
          rows={empleados}
          setRows={setEmpleados}
          fields={[
            { key: "nombre", label: "Nombre completo" },
            { key: "documento", label: "Documento" },
            { key: "telefono", label: "Teléfono" },
            { key: "cargo", label: "Cargo" },
          ]}
        />
      );
      break;
    case "Servicios":
      body = (
        <CrudModule
          title="Servicios"
          subtitle="Administra los tratamientos, precios y duración."
          rows={servicios}
          setRows={setServicios}
          fields={[
            { key: "nombre", label: "Nombre" },
            { key: "descripcion", label: "Descripción" },
            { key: "precio", label: "Precio", type: "number" },
            { key: "duracion", label: "Duración" },
          ]}
          format={{ precio: money }}
        />
      );
      break;
    case "Citas":
      body = (
        <CrudModule
          title="Citas"
          subtitle="Programa y consulta las reservas de atención."
          rows={citas}
          setRows={setCitas}
          fields={[
            {
              key: "cliente",
              label: "Cliente",
              options: clientes.map((c) => c.nombre + " " + c.apellido),
            },
            {
              key: "servicio",
              label: "Servicio",
              options: servicios.map((s) => s.nombre),
            },
            { key: "fecha", label: "Fecha", type: "date" },
            { key: "hora", label: "Hora", type: "time" },
            {
              key: "empleado",
              label: "Empleado",
              options: empleados.map((e) => e.nombre),
            },
            {
              key: "estado",
              label: "Estado",
              options: ["Programada", "Confirmada", "Atendida", "Cancelada"],
            },
          ]}
          buttonLabel="Nueva cita"
        />
      );
      break;
    case "Productos":
      body = (
        <CrudModule
          title="Productos e inventario"
          subtitle="Consulta existencias y controla los artículos disponibles."
          rows={productos}
          setRows={setProductos}
          fields={[
            { key: "nombre", label: "Producto" },
            { key: "descripcion", label: "Descripción" },
            { key: "cantidad", label: "Cantidad", type: "number" },
            { key: "precio", label: "Precio", type: "number" },
          ]}
          format={{ precio: money }}
        />
      );
      break;
    case "Ventas y pagos":
      body = (
        <CrudModule
          title="Ventas y pagos"
          subtitle="Registra operaciones económicas del establecimiento."
          rows={ventas}
          setRows={setVentas}
          fields={[
            { key: "cliente", label: "Cliente" },
            { key: "concepto", label: "Servicio o producto" },
            { key: "valor", label: "Valor", type: "number" },
            { key: "fecha", label: "Fecha", type: "date" },
            {
              key: "metodo",
              label: "Método de pago",
              options: ["Efectivo", "Transferencia", "Tarjeta"],
            },
          ]}
          format={{ valor: money }}
          buttonLabel="Nueva venta"
        />
      );
      break;
    default:
      body = <Reportes data={data} />;
  }
  return (
    <div className="shell">
      <Sidebar active={active} onNavigate={setActive} />
      <div className="main">
        <Header onLogout={logout} displayName={displayName} />
        <main className="content">{body}</main>
        <footer>Estilo y Belleza · Sistema de gestión del salón</footer>
      </div>
    </div>
  );
}
