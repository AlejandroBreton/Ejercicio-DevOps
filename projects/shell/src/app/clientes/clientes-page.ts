import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';

import { Cliente, DatosCliente } from './cliente';
import { ClienteForm } from './cliente-form';
import { ClientesDatos } from './clientes-datos';
import { EmpresaRemota } from './empresa-remota';

type Panel =
  | { tipo: 'formulario'; cliente: Cliente | null }
  | { tipo: 'empresa'; cliente: Cliente }
  | { tipo: 'eliminar'; cliente: Cliente };

const normalizar = (texto: string) =>
  texto
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();

@Component({
  selector: 'app-clientes-page',
  imports: [ClienteForm, EmpresaRemota],
  templateUrl: './clientes-page.html',
  styleUrl: './clientes-page.scss',
})
export class ClientesPage {
  protected readonly datos = inject(ClientesDatos);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly busqueda = signal('');
  protected readonly panel = signal<Panel | null>(null);
  protected readonly aviso = signal('');

  protected readonly filtrados = computed(() => {
    const texto = normalizar(this.busqueda().trim());
    return this.datos
      .clientes()
      .filter((c) =>
        normalizar(
          [
            c.nombre,
            c.apellido,
            c.correo,
            c.telefono,
            c.puesto,
            c.rol,
            this.datos.nombreEmpresa(c),
          ].join(' '),
        ).includes(texto),
      );
  });

  nuevo() {
    this.abrir({ tipo: 'formulario', cliente: null });
  }

  protected abrir(panel: Panel) {
    this.aviso.set('');
    this.panel.set(panel);
    this.dialogo().nativeElement.showModal();
  }

  protected cerrar() {
    this.dialogo().nativeElement.close();
    this.panel.set(null);
  }

  protected guardar(cliente: Cliente | null, datos: DatosCliente) {
    if (cliente) this.datos.actualizar(cliente.id, datos);
    else this.datos.crear(datos);
    this.terminar(cliente ? 'Cliente actualizado.' : 'Cliente agregado.');
  }

  protected eliminar(cliente: Cliente) {
    this.datos.eliminar(cliente.id);
    this.terminar('Cliente eliminado.');
  }

  protected empresaAsignada(cliente: Cliente, nombre: string | null) {
    this.datos.asignarEmpresa(cliente.id, nombre);
    this.terminar(nombre === null ? 'Cliente sin empresa.' : `Empresa asignada: ${nombre}.`);
  }

  private terminar(aviso: string) {
    this.cerrar();
    this.aviso.set(aviso);
  }
}
