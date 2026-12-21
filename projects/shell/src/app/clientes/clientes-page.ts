import { Component, ElementRef, computed, inject, signal, viewChild } from '@angular/core';
import { Observable, forkJoin } from 'rxjs';

import { Cliente, DatosCliente, Empresa } from './cliente';
import { ClienteForm } from './cliente-form';
import { ClientesApi } from './clientes-api';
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
  private readonly api = inject(ClientesApi);
  private readonly dialogo = viewChild.required<ElementRef<HTMLDialogElement>>('dialogo');

  protected readonly clientes = signal<Cliente[]>([]);
  protected readonly empresas = signal<Empresa[]>([]);
  protected readonly estado = signal<'cargando' | 'listo' | 'error'>('cargando');
  protected readonly busqueda = signal('');
  protected readonly panel = signal<Panel | null>(null);
  protected readonly ocupado = signal(false);
  protected readonly aviso = signal('');
  protected readonly errorPanel = signal('');

  private readonly nombres = computed(
    () => new Map(this.empresas().map((empresa) => [empresa.id, empresa.nombre])),
  );

  protected readonly filtrados = computed(() => {
    const texto = normalizar(this.busqueda().trim());
    return this.clientes().filter((c) =>
      normalizar(
        [c.nombre, c.apellido, c.correo, c.telefono, c.puesto, c.rol, this.empresaDe(c)].join(' '),
      ).includes(texto),
    );
  });

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.estado.set('cargando');
    forkJoin([this.api.listar(), this.api.listarEmpresas()]).subscribe({
      next: ([clientes, empresas]) => {
        this.clientes.set(clientes);
        this.empresas.set(empresas);
        this.estado.set('listo');
      },
      error: () => this.estado.set('error'),
    });
  }

  protected empresaDe(cliente: Cliente) {
    return cliente.empresaId === null ? '' : (this.nombres().get(cliente.empresaId) ?? '');
  }

  nuevo() {
    this.abrir({ tipo: 'formulario', cliente: null });
  }

  protected abrir(panel: Panel) {
    this.aviso.set('');
    this.errorPanel.set('');
    this.panel.set(panel);
    this.dialogo().nativeElement.showModal();
  }

  protected cerrar() {
    this.dialogo().nativeElement.close();
    this.panel.set(null);
  }

  protected guardar(cliente: Cliente | null, datos: DatosCliente) {
    const peticion = cliente ? this.api.actualizar(cliente.id, datos) : this.api.crear(datos);
    this.ejecutar(peticion, (guardado) => {
      this.clientes.update((lista) =>
        cliente ? lista.map((c) => (c.id === guardado.id ? guardado : c)) : [...lista, guardado],
      );
      this.aviso.set(cliente ? 'Cliente actualizado.' : 'Cliente agregado.');
    });
  }

  protected eliminar(cliente: Cliente) {
    this.ejecutar(this.api.eliminar(cliente.id), () => {
      this.clientes.update((lista) => lista.filter((c) => c.id !== cliente.id));
      this.aviso.set('Cliente eliminado.');
    });
  }

  protected empresaAsignada(cliente: Cliente, empresa: Empresa | null) {
    if (empresa && !this.nombres().has(empresa.id)) {
      this.empresas.update((lista) => [...lista, empresa]);
    }
    this.clientes.update((lista) =>
      lista.map((c) => (c.id === cliente.id ? { ...c, empresaId: empresa?.id ?? null } : c)),
    );
    this.cerrar();
    this.aviso.set(empresa ? `Empresa asignada: ${empresa.nombre}.` : 'Cliente sin empresa.');
  }

  private ejecutar<T>(peticion: Observable<T>, alTerminar: (resultado: T) => void) {
    this.ocupado.set(true);
    this.errorPanel.set('');
    peticion.subscribe({
      next: (resultado) => {
        this.ocupado.set(false);
        this.cerrar();
        alTerminar(resultado);
      },
      error: () => {
        this.ocupado.set(false);
        this.errorPanel.set('No se guardaron los cambios. Revisa la conexión e intenta de nuevo.');
      },
    });
  }
}
