import { Service, signal } from '@angular/core';

import { Cliente, DatosCliente } from './cliente';
import { CLIENTES, EMPRESAS } from './datos-iniciales';

const siguienteId = (lista: { id: number }[]) => Math.max(0, ...lista.map((x) => x.id)) + 1;

/** Guarda los datos en memoria: al recargar la página vuelven los iniciales. */
@Service()
export class ClientesDatos {
  private readonly _clientes = signal(CLIENTES);
  private readonly _empresas = signal(EMPRESAS);
  readonly clientes = this._clientes.asReadonly();
  readonly empresas = this._empresas.asReadonly();

  crear(datos: DatosCliente) {
    this._clientes.update((lista) => [
      ...lista,
      { ...datos, id: siguienteId(lista), empresaId: null, puntuacion: null },
    ]);
  }

  actualizar(id: number, cambios: Partial<Omit<Cliente, 'id'>>) {
    this._clientes.update((lista) => lista.map((c) => (c.id === id ? { ...c, ...cambios } : c)));
  }

  eliminar(id: number) {
    this._clientes.update((lista) => lista.filter((c) => c.id !== id));
  }

  /** Asigna la empresa por nombre. Si no existe, la crea; con `null` deja al cliente sin empresa. */
  asignarEmpresa(clienteId: number, nombre: string | null) {
    this.actualizar(clienteId, { empresaId: nombre === null ? null : this.idDeEmpresa(nombre) });
  }

  nombreEmpresa(cliente: Cliente) {
    return this.empresas().find((e) => e.id === cliente.empresaId)?.nombre ?? 'Sin empresa';
  }

  private idDeEmpresa(nombre: string) {
    const existente = this.empresas().find((e) => e.nombre.toLowerCase() === nombre.toLowerCase());
    if (existente) return existente.id;
    const id = siguienteId(this.empresas());
    this._empresas.update((lista) => [...lista, { id, nombre }]);
    return id;
  }
}
