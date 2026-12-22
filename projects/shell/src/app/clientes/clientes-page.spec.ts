import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component, input, output } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Cliente, Empresa } from './cliente';
import { ClientesPage } from './clientes-page';
import { CARGAR_EMPRESA } from './empresa-remota';

@Component({
  selector: 'app-empresa-falsa',
  template: `<button id="asignar" (click)="asignada.emit({ id: 9, nombre: 'Nueva SA' })">
    Asignar
  </button>`,
})
class EmpresaFalsa {
  readonly clienteId = input<number>();
  readonly nombreCliente = input<string>();
  readonly empresaId = input<number | null>();
  readonly asignada = output<Empresa | null>();
  readonly cancelar = output<void>();
}

const ana: Cliente = {
  id: 1,
  nombre: 'Ana',
  apellido: 'Núñez',
  correo: 'ana@example.com',
  direccion: 'Calle 1',
  telefono: '5550100101',
  puesto: 'Contadora',
  rol: 'Operador',
  empresaId: 1,
  puntuacion: 80,
};
const luis: Cliente = {
  ...ana,
  id: 2,
  nombre: 'Luis',
  apellido: 'Paz',
  correo: 'luis@example.com',
  empresaId: null,
};

describe('ClientesPage', () => {
  let fixture: ComponentFixture<ClientesPage>;
  let http: HttpTestingController;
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
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: CARGAR_EMPRESA, useValue: async () => EmpresaFalsa },
      ],
    });
    fixture = TestBed.createComponent(ClientesPage);
    html = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/clientes').flush([ana, luis]);
    http.expectOne('/api/empresas').flush([{ id: 1, nombre: 'Acme' }]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('lista clientes con su empresa y busca sin acentos', async () => {
    expect(html.querySelectorAll('tbody tr').length).toBe(2);
    expect(html.textContent).toContain('Acme');
    expect(html.textContent).toContain('Sin empresa');
    escribir('#busqueda', 'nunez');
    await fixture.whenStable();
    expect(html.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('no envía un formulario vacío y crea un cliente válido', async () => {
    await clic('header button');
    await clic('form button[type=submit]');
    expect(html.querySelectorAll('.invalid-feedback').length).toBe(7);

    const datos = {
      nombre: 'Eva',
      apellido: 'Ríos',
      correo: 'eva@example.com',
      telefono: '5550100109',
      direccion: 'Calle 2',
      puesto: 'Directora',
    };
    for (const [clave, valor] of Object.entries(datos)) escribir(`#${clave}`, valor);
    escribir('#rol', 'Consulta', 'change');
    await clic('form button[type=submit]');
    const peticion = http.expectOne({ method: 'POST', url: '/api/clientes' });
    expect(peticion.request.body).toEqual({
      ...datos,
      rol: 'Consulta',
      empresaId: null,
      puntuacion: null,
    });
    peticion.flush({ ...peticion.request.body, id: 3 });
    await fixture.whenStable();
    expect(html.querySelectorAll('tbody tr').length).toBe(3);
  });

  it('edita sin tocar la empresa', async () => {
    await clic('[aria-label="Editar a Ana Núñez"]');
    escribir('#puesto', 'Gerente');
    await clic('form button[type=submit]');
    const peticion = http.expectOne({ method: 'PATCH', url: '/api/clientes/1' });
    expect(peticion.request.body).not.toHaveProperty('empresaId');
    peticion.flush({ ...ana, puesto: 'Gerente' });
    await fixture.whenStable();
    expect(html.textContent).toContain('Gerente');
  });

  it('conserva al cliente si falla el borrado y lo quita si funciona', async () => {
    await clic('[aria-label="Eliminar a Luis Paz"]');
    await clic('dialog .btn-danger');
    http.expectOne({ method: 'DELETE', url: '/api/clientes/2' }).error(new ProgressEvent('error'));
    await fixture.whenStable();
    expect(html.querySelectorAll('tbody tr').length).toBe(2);
    expect(html.querySelector('dialog .alert-danger')).not.toBeNull();
    await clic('dialog .btn-danger');
    http.expectOne({ method: 'DELETE', url: '/api/clientes/2' }).flush({});
    await fixture.whenStable();
    expect(html.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('muestra la empresa que asigna el microfrontend', async () => {
    await clic('[aria-label="Empresa de Luis Paz"]');
    await clic('#asignar');
    expect(html.querySelectorAll('tbody tr')[1].textContent).toContain('Nueva SA');
  });
});
