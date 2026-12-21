import { HttpClient } from '@angular/common/http';
import { Component, OnInit, inject, input, output, signal } from '@angular/core';
import { Observable, map, of, switchMap } from 'rxjs';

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
      <select
        #lista
        class="form-select"
        id="empresa"
        [disabled]="!cargadas()"
        (change)="seleccion.set(lista.value)"
      >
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
        <button class="btn btn-primary" type="submit" [disabled]="!cargadas() || ocupado()">
          {{ ocupado() ? 'Guardando…' : 'Guardar empresa' }}
        </button>
      </div>
    </form>
  `,
})
export class AsignarEmpresa implements OnInit {
  readonly clienteId = input.required<number>();
  readonly nombreCliente = input.required<string>();
  readonly empresaId = input<number | null>(null);
  readonly asignada = output<Empresa | null>();
  readonly cancelar = output<void>();

  protected readonly empresas = signal<Empresa[]>([]);
  protected readonly cargadas = signal(false);
  protected readonly seleccion = signal('');
  protected readonly nombreNueva = signal('');
  protected readonly ocupado = signal(false);
  protected readonly error = signal('');
  private readonly http = inject(HttpClient);

  ngOnInit() {
    this.http.get<Empresa[]>('/api/empresas').subscribe({
      next: (empresas) => {
        this.empresas.set(empresas);
        this.seleccion.set(`${this.empresaId() ?? ''}`);
        this.cargadas.set(true);
      },
      error: () => this.error.set('No se pudieron cargar las empresas. Cierra e intenta de nuevo.'),
    });
  }

  protected guardar() {
    if (!this.cargadas() || this.ocupado()) return;
    const nombre = this.nombreNueva().trim();
    if (this.seleccion() === 'nueva' && !nombre) {
      this.error.set('Escribe el nombre de la empresa.');
      return;
    }

    this.ocupado.set(true);
    this.error.set('');
    this.empresaElegida(nombre)
      .pipe(
        switchMap((empresa) =>
          this.http
            .patch(`/api/clientes/${this.clienteId()}`, { empresaId: empresa?.id ?? null })
            .pipe(map(() => empresa)),
        ),
      )
      .subscribe({
        next: (empresa) => this.asignada.emit(empresa),
        error: () => {
          this.ocupado.set(false);
          this.error.set('No se guardó la empresa. Revisa la conexión e intenta de nuevo.');
        },
      });
  }

  private empresaElegida(nombre: string): Observable<Empresa | null> {
    if (this.seleccion() !== 'nueva') {
      return of(this.empresas().find((e) => `${e.id}` === this.seleccion()) ?? null);
    }
    // Si ya existe con ese nombre, se reutiliza en vez de duplicarla.
    const existente = this.empresas().find((e) => e.nombre.toLowerCase() === nombre.toLowerCase());
    if (existente) return of(existente);
    return this.http.post<Empresa>('/api/empresas', { nombre }).pipe(
      map((creada) => {
        this.empresas.update((lista) => [...lista, creada]);
        return creada;
      }),
    );
  }
}
