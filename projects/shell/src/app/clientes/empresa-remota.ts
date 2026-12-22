import {
  Component,
  DestroyRef,
  InjectionToken,
  OnInit,
  Type,
  ViewContainerRef,
  inject,
  input,
  inputBinding,
  output,
  outputBinding,
  signal,
  viewChild,
} from '@angular/core';
import { loadRemoteModule } from '@angular-architects/native-federation';

import { Cliente, Empresa } from './cliente';

export const CARGAR_EMPRESA = new InjectionToken<() => Promise<Type<unknown>>>('CARGAR_EMPRESA', {
  providedIn: 'root',
  factory: () => async () =>
    (await loadRemoteModule<{ AsignarEmpresa: Type<unknown> }>('mfe-empresa', './AsignarEmpresa'))
      .AsignarEmpresa,
});

/** Carga el microfrontend de empresa y conecta sus entradas y salidas. */
@Component({
  selector: 'app-empresa-remota',
  template: `
    <ng-container #destino />
    @if (estado() === 'cargando') {
      <p role="status">Cargando empresas…</p>
    } @else if (estado() === 'error') {
      <div class="alert alert-warning" role="alert">
        No se pudo cargar el módulo de empresa. Recarga la página e intenta de nuevo.
      </div>
      <button class="btn btn-outline-primary" type="button" (click)="cancelar.emit()">
        Cerrar
      </button>
    }
  `,
})
export class EmpresaRemota implements OnInit {
  readonly cliente = input.required<Cliente>();
  readonly empresas = input.required<Empresa[]>();
  readonly asignada = output<string | null>();
  readonly cancelar = output<void>();

  protected readonly estado = signal<'cargando' | 'listo' | 'error'>('cargando');
  private readonly destino = viewChild.required('destino', { read: ViewContainerRef });
  private readonly cargar = inject(CARGAR_EMPRESA);
  private destruido = false;

  constructor() {
    inject(DestroyRef).onDestroy(() => (this.destruido = true));
  }

  async ngOnInit() {
    try {
      const componente = await this.cargar();
      if (this.destruido) return;
      this.destino().createComponent(componente, {
        bindings: [
          inputBinding('empresas', () => this.empresas()),
          inputBinding(
            'nombreCliente',
            () => `${this.cliente().nombre} ${this.cliente().apellido}`,
          ),
          inputBinding('empresaId', () => this.cliente().empresaId),
          outputBinding<string | null>('asignada', (nombre) => this.asignada.emit(nombre)),
          outputBinding<void>('cancelar', () => this.cancelar.emit()),
        ],
      });
      this.estado.set('listo');
    } catch (error) {
      console.error(error);
      if (!this.destruido) this.estado.set('error');
    }
  }
}
