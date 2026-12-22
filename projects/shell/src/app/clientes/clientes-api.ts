import { HttpClient } from '@angular/common/http';
import { Service, inject } from '@angular/core';

import { Cliente, DatosCliente, Empresa } from './cliente';

@Service()
export class ClientesApi {
  private readonly http = inject(HttpClient);

  listar() {
    return this.http.get<Cliente[]>('/api/clientes');
  }

  listarEmpresas() {
    return this.http.get<Empresa[]>('/api/empresas');
  }

  crear(datos: DatosCliente) {
    return this.http.post<Cliente>('/api/clientes', {
      ...datos,
      empresaId: null,
      puntuacion: null,
    });
  }

  // PATCH conserva la empresa, que administra el microfrontend.
  actualizar(id: number, datos: DatosCliente) {
    return this.http.patch<Cliente>(`/api/clientes/${id}`, datos);
  }

  eliminar(id: number) {
    return this.http.delete<void>(`/api/clientes/${id}`);
  }
}
