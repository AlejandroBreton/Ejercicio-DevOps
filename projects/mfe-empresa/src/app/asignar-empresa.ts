import { Component, OnInit, input, output, signal } from '@angular/core';

export interface Empresa {
  id: number;
  nombre: string;
}

@Component({
  selector: 'emp-asignar-empresa',
  template: `
    <form (submit)="$event.preventDefault(); guardar()">
      <h2 class="h4">Empresa del cliente</h2>
      <p>Elige la empresa a la que pertenece {{ nombreCliente() }}.</p>

      @if (error()) {
        <div class="alert alert-danger" role="alert">{{ error() }}</div>
      }

      <label class="form-label" for="empresa">Empresa</label>
      <select #lista class="form-select" id="empresa" (change)="seleccion.set(lista.value)">
        <option value="" [selected]="seleccion() === ''">Sin empresa</option>
        @for (empresa of empresas(); track empresa.id) {
          <option [value]="empresa.id" [selected]="seleccion() === '' + empresa.id">
            {{ empresa.nombre }}
          </option>
        }
        <option value="nueva" [selected]="seleccion() === 'nueva'">Agregar otra empresa…</option>
      </select>

      @if (seleccion() === 'nueva') {
        <label class="form-label mt-3" for="nueva-empresa">Nombre de la empresa</label>
        <input
          #texto
          class="form-control"
          id="nueva-empresa"
          [value]="nombreNueva()"
          (input)="nombreNueva.set(texto.value)"
        />
      }

      <div class="d-flex justify-content-end gap-2 mt-4">
        <button class="btn btn-outline-primary" type="button" (click)="cancelar.emit()">
          Cancelar
        </button>
        <button class="btn btn-primary" type="submit">Guardar empresa</button>
      </div>
    </form>
  `,
})
export class AsignarEmpresa implements OnInit {
  readonly nombreCliente = input.required<string>();
  readonly empresas = input.required<Empresa[]>();
  readonly empresaId = input<number | null>(null);
  /** Nombre de la empresa elegida o nueva; `null` si queda sin empresa. */
  readonly asignada = output<string | null>();
  readonly cancelar = output<void>();

  protected readonly seleccion = signal('');
  protected readonly nombreNueva = signal('');
  protected readonly error = signal('');

  ngOnInit() {
    this.seleccion.set(`${this.empresaId() ?? ''}`);
  }

  protected guardar() {
    if (this.seleccion() !== 'nueva') {
      const elegida = this.empresas().find((e) => `${e.id}` === this.seleccion());
      this.asignada.emit(elegida?.nombre ?? null);
      return;
    }
    const nombre = this.nombreNueva().trim();
    if (nombre) this.asignada.emit(nombre);
    else this.error.set('Escribe el nombre de la empresa.');
  }
}
