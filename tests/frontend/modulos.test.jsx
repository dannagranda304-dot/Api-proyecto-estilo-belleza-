// @vitest-environment jsdom
import React from "react";
import { afterEach, describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  within,
} from "@testing-library/react";
import {
  Clientes,
  CrudModule,
  Dashboard,
  Reportes,
  DataTable,
  FormularioClientes,
} from "../../src/components/Modules.jsx";
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe("Clientes y formulario", () => {
  it("guarda los datos capturados", () => {
    const save = vi.fn();
    render(<FormularioClientes onSave={save} onCancel={() => {}} />);
    for (const [label, value] of [
      ["Nombre", "Ana"],
      ["Apellido", "Rojas"],
      ["Documento", "123"],
      ["Teléfono", "3001234567"],
    ])
      fireEvent.change(screen.getByLabelText(label), { target: { value } });
    fireEvent.submit(
      screen.getByRole("button", { name: "Guardar cliente" }).closest("form"),
    );
    expect(save).toHaveBeenCalledWith({
      nombre: "Ana",
      apellido: "Rojas",
      documento: "123",
      telefono: "3001234567",
    });
  });
  it("filtra clientes por texto", () => {
    render(
      <Clientes
        rows={[
          { id: 1, nombre: "Ana", apellido: "Rojas" },
          { id: 2, nombre: "Luis", apellido: "Pérez" },
        ]}
        setRows={() => {}}
      />,
    );
    fireEvent.change(screen.getByPlaceholderText("Buscar cliente..."), {
      target: { value: "Luis" },
    });
    expect(screen.queryByText("Ana")).toBeNull();
    expect(screen.getByText("Luis")).toBeTruthy();
  });
  it("elimina un cliente cuando se confirma", () => {
    vi.spyOn(window, "confirm").mockReturnValue(true);
    const setRows = vi.fn();
    render(<Clientes rows={[{ id: 1, nombre: "Ana" }]} setRows={setRows} />);
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(setRows).toHaveBeenCalledWith([]);
  });
});
describe.each([
  "Empleados",
  "Servicios",
  "Citas",
  "Productos",
  "Ventas y pagos",
])("CRUD local de %s", (title) => {
  it("agrega un registro con identificador", () => {
    const save = vi.fn();
    render(
      <CrudModule
        title={title}
        rows={[]}
        setRows={save}
        fields={[{ key: "nombre", label: "Nombre" }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Agregar registro/ }));
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Registro de prueba" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: "Guardar" }).closest("form"),
    );
    expect(save.mock.calls[0][0][0]).toMatchObject({
      nombre: "Registro de prueba",
      id: expect.any(Number),
    });
  });
  it("actualiza conservando el identificador", () => {
    const save = vi.fn();
    render(
      <CrudModule
        title={title}
        rows={[{ id: 7, nombre: "Anterior" }]}
        setRows={save}
        fields={[{ key: "nombre", label: "Nombre" }]}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Nombre"), {
      target: { value: "Actualizado" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: "Guardar" }).closest("form"),
    );
    expect(save).toHaveBeenCalledWith([{ id: 7, nombre: "Actualizado" }]);
  });
});
const data = {
  clientes: [{ id: 1, nombre: "Ana" }],
  empleados: [],
  servicios: [{ nombre: "Corte" }],
  citas: [
    { cliente: "Ana", servicio: "Corte", fecha: "2026-11-29", hora: "10:00" },
  ],
  productos: [
    { nombre: "Champú", cantidad: 3 },
    { nombre: "Gel", cantidad: 8 },
  ],
  ventas: [{ valor: 35000 }],
};
describe("Indicadores y tablas", () => {
  it("Dashboard permite navegar a Citas", () => {
    const navigate = vi.fn();
    render(<Dashboard data={data} onNavigate={navigate} />);
    fireEvent.click(screen.getByRole("button", { name: /Ver todas/ }));
    expect(navigate).toHaveBeenCalledWith("Citas");
  });
  it("Reportes muestra productos que requieren reposición", () => {
    render(<Reportes data={data} />);
    expect(screen.getByRole("cell", { name: "Champú" })).toBeTruthy();
    expect(screen.queryByRole("cell", { name: "Gel" })).toBeNull();
  });
  it("tabla vacía informa la ausencia de registros", () => {
    render(
      <DataTable rows={[]} columns={[{ key: "nombre", label: "Nombre" }]} />,
    );
    expect(screen.getByText("No hay registros para mostrar.")).toBeTruthy();
  });
});
