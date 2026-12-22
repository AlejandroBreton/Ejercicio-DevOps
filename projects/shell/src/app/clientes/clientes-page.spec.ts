import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Empresa } from './cliente';
import { ClientesDatos } from './clientes-datos';
import { ClientesPage } from './clientes-page';
import { CARGAR_EMPRESA } from './empresa-remota';

@Component({
  selector: 'app-empresa-falsa',
  template: `<button id="asignar" (click)="asignada.emit('Nueva SA')">Asignar</button>`,
})
class EmpresaFalsa {
  readonly empresas = input<Empresa[]>();
  readonly nombreCliente = input<string>();
  readonly empresaId = input<number | null>();
  readonly asignada = output<string | null>();
  readonly cancelar = output<void>();
}

describe('ClientesPage', () => {
  let fixture: ComponentFixture<ClientesPage>;
  let datos: ClientesDatos;
  let html: HTMLElement;

  const clic = async (selector: string) => {
    html.querySelector<HTMLElement>(selector)!.click();
    await fixture.whenStable();
  };
  const escribir = (selector: string, valor: string, evento = 'input') => {
    const campo = html.querySelector<HTMLInputElement>(selector)!;
    campo.value = valor;
    campo.dispatchEvent(new Event(evento));
  };

  beforeEach(async () => {
    // jsdom no implementa los métodos de <dialog>.
    HTMLDialogElement.prototype.showModal = function () {
      this.open = true;
    };
    HTMLDialogElement.prototype.close = function () {
      this.open = false;
    };
    TestBed.configureTestingModule({
      providers: [{ provide: CARGAR_EMPRESA, useValue: async () => EmpresaFalsa }],
    });
    fixture = TestBed.createComponent(ClientesPage);
    html = fixture.nativeElement;
    datos = TestBed.inject(ClientesDatos);
    await fixture.whenStable();
  });

  const filas = () => html.querySelectorAll('tbody tr');

  it('lista los clientes iniciales con su empresa y busca sin acentos', async () => {
    expect(filas().length).toBe(12);
    expect(filas()[0].textContent).toContain('Comercial del Valle');
    expect(filas()[2].textContent).toContain('Sin empresa');
    escribir('#busqueda', 'lopez');
    await fixture.whenStable();
    expect(filas().length).toBe(1);
  });

  it('no envía un formulario vacío y crea un cliente válido', async () => {
    await clic('header button');
    await clic('form button[type=submit]');
    expect(html.querySelectorAll('.invalid-feedback').length).toBe(7);

    const nuevo = {
      nombre: 'Eva',
      apellido: 'Ríos',
      correo: 'eva@example.com',
      telefono: '5550100109',
      direccion: 'Calle 2',
      puesto: 'Directora',
    };
    for (const [clave, valor] of Object.entries(nuevo)) escribir(`#${clave}`, valor);
    escribir('#rol', 'Consulta', 'change');
    await clic('form button[type=submit]');
    expect(filas().length).toBe(13);
    expect(datos.clientes().at(-1)).toEqual({
      ...nuevo,
      rol: 'Consulta',
      id: 13,
      empresaId: null,
      puntuacion: null,
    });
  });

  it('edita sin tocar la empresa ni la puntuación', async () => {
    const antes = datos.clientes()[0];
    await clic('[aria-label="Editar a Mariana López Ortega"]');
    escribir('#puesto', 'Gerente general');
    await clic('form button[type=submit]');
    expect(filas()[0].textContent).toContain('Gerente general');
    expect(datos.clientes()[0]).toEqual({ ...antes, puesto: 'Gerente general' });
  });

  it('elimina solo al cliente confirmado', async () => {
    await clic('[aria-label="Eliminar a Jorge Ramírez Soto"]');
    expect(filas().length).toBe(12);
    await clic('dialog .btn-danger');
    expect(filas().length).toBe(11);
    expect(html.querySelector('tbody')!.textContent).not.toContain('Jorge');
  });

  it('muestra la empresa que asigna el microfrontend', async () => {
    await clic('[aria-label="Empresa de Lucía Hernández Vega"]');
    await clic('#asignar');
    expect(filas()[2].textContent).toContain('Nueva SA');
  });

  it('reutiliza una empresa existente y permite quitarla', () => {
    datos.asignarEmpresa(3, 'logística norte');
    expect(datos.clientes()[2].empresaId).toBe(2);
    expect(datos.empresas().length).toBe(3);
    datos.asignarEmpresa(3, null);
    expect(datos.clientes()[2].empresaId).toBeNull();
  });
});
