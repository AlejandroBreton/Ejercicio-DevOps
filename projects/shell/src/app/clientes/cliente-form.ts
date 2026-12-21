import { Component, OnInit, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { Cliente, DatosCliente, ROLES } from './cliente';

const conTexto = Validators.pattern(/\S/);

@Component({
  selector: 'app-cliente-form',
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="enviar()" novalidate>
      <h2 class="h4 mb-4">{{ cliente() ? 'Editar cliente' : 'Nuevo cliente' }}</h2>
      <div class="row g-3">
        @for (campo of campos; track campo.clave) {
          <div [class]="campo.ancho">
            <label class="form-label" [for]="campo.clave">{{ campo.etiqueta }}</label>
            <input
              class="form-control"
              [id]="campo.clave"
              [type]="campo.tipo"
              [formControlName]="campo.clave"
              [class.is-invalid]="invalido(campo.clave)"
              [attr.aria-invalid]="invalido(campo.clave)"
              [attr.aria-describedby]="invalido(campo.clave) ? campo.clave + '-error' : null"
            />
            @if (invalido(campo.clave)) {
              <div class="invalid-feedback" [id]="campo.clave + '-error'">{{ campo.error }}</div>
            }
          </div>
        }
        <div class="col-sm-6">
          <label class="form-label" for="rol">Rol</label>
          <select
            class="form-select"
            id="rol"
            formControlName="rol"
            [class.is-invalid]="invalido('rol')"
            [attr.aria-invalid]="invalido('rol')"
            [attr.aria-describedby]="invalido('rol') ? 'rol-error' : null"
          >
            <option value="" disabled>Elige un rol</option>
            @for (rol of roles; track rol) {
              <option [value]="rol">{{ rol }}</option>
            }
          </select>
          @if (invalido('rol')) {
            <div class="invalid-feedback" id="rol-error">Elige un rol.</div>
          }
        </div>
      </div>
      <div class="d-flex justify-content-end gap-2 mt-4">
        <button class="btn btn-outline-primary" type="button" (click)="cancelar.emit()">
          Cancelar
        </button>
        <button class="btn btn-primary" type="submit" [disabled]="ocupado()">
          {{ ocupado() ? 'Guardando…' : 'Guardar cliente' }}
        </button>
      </div>
    </form>
  `,
})
export class ClienteForm implements OnInit {
  readonly cliente = input<Cliente | null>(null);
  readonly ocupado = input(false);
  readonly guardar = output<DatosCliente>();
  readonly cancelar = output<void>();

  protected readonly roles = ROLES;
  protected readonly campos: {
    clave: keyof DatosCliente;
    etiqueta: string;
    tipo: string;
    ancho: string;
    error: string;
  }[] = [
    {
      clave: 'nombre',
      etiqueta: 'Nombre',
      tipo: 'text',
      ancho: 'col-sm-6',
      error: 'Escribe el nombre.',
    },
    {
      clave: 'apellido',
      etiqueta: 'Apellido',
      tipo: 'text',
      ancho: 'col-sm-6',
      error: 'Escribe el apellido.',
    },
    {
      clave: 'correo',
      etiqueta: 'Correo',
      tipo: 'email',
      ancho: 'col-sm-6',
      error: 'Escribe un correo válido, como nombre@empresa.com.',
    },
    {
      clave: 'telefono',
      etiqueta: 'Teléfono',
      tipo: 'tel',
      ancho: 'col-sm-6',
      error: 'Escribe los 10 dígitos, sin espacios.',
    },
    {
      clave: 'direccion',
      etiqueta: 'Dirección',
      tipo: 'text',
      ancho: 'col-12',
      error: 'Escribe la dirección.',
    },
    {
      clave: 'puesto',
      etiqueta: 'Puesto',
      tipo: 'text',
      ancho: 'col-sm-6',
      error: 'Escribe el puesto.',
    },
  ];

  protected readonly form = inject(NonNullableFormBuilder).group({
    nombre: ['', [Validators.required, conTexto]],
    apellido: ['', [Validators.required, conTexto]],
    correo: ['', [Validators.required, Validators.email]],
    direccion: ['', [Validators.required, conTexto]],
    telefono: ['', [Validators.required, Validators.pattern(/^\d{10}$/)]],
    puesto: ['', [Validators.required, conTexto]],
    rol: ['', Validators.required],
  });

  ngOnInit() {
    const cliente = this.cliente();
    if (cliente) this.form.patchValue(cliente);
  }

  protected invalido(clave: keyof DatosCliente) {
    const control = this.form.controls[clave];
    return control.invalid && control.touched;
  }

  protected enviar() {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.ocupado()) return;
    const datos = this.form.getRawValue();
    for (const clave of Object.keys(datos) as (keyof DatosCliente)[]) {
      datos[clave] = datos[clave].trim();
    }
    this.guardar.emit(datos);
  }
}
