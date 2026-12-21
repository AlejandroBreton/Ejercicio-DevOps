import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsignarEmpresa, Empresa } from './asignar-empresa';

describe('AsignarEmpresa', () => {
  let fixture: ComponentFixture<AsignarEmpresa>;
  let http: HttpTestingController;
  let html: HTMLElement;
  let asignadas: (Empresa | null)[];

  const elegir = async (valor: string) => {
    const lista = html.querySelector('select')!;
    lista.value = valor;
    lista.dispatchEvent(new Event('change'));
    await fixture.whenStable();
  };
  const escribir = (valor: string) => {
    const campo = html.querySelector('input')!;
    campo.value = valor;
    campo.dispatchEvent(new Event('input'));
  };
  const guardar = () => html.querySelector<HTMLElement>('[type=submit]')!.click();

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    fixture = TestBed.createComponent(AsignarEmpresa);
    fixture.componentRef.setInput('clienteId', 7);
    fixture.componentRef.setInput('nombreCliente', 'Ana');
    fixture.componentRef.setInput('empresaId', 1);
    asignadas = [];
    fixture.componentInstance.asignada.subscribe((e) => asignadas.push(e));
    html = fixture.nativeElement;
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
    http.expectOne('/api/empresas').flush([
      { id: 1, nombre: 'Acme' },
      { id: 2, nombre: 'Beta' },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  it('muestra la empresa actual y asigna otra', async () => {
    expect(html.querySelector('select')!.value).toBe('1');
    await elegir('2');
    guardar();
    const peticion = http.expectOne({ method: 'PATCH', url: '/api/clientes/7' });
    expect(peticion.request.body).toEqual({ empresaId: 2 });
    peticion.flush({});
    expect(asignadas).toEqual([{ id: 2, nombre: 'Beta' }]);
  });

  it('crea una empresa nueva y la asigna', async () => {
    await elegir('nueva');
    escribir(' Gama ');
    guardar();
    const alta = http.expectOne({ method: 'POST', url: '/api/empresas' });
    expect(alta.request.body).toEqual({ nombre: 'Gama' });
    alta.flush({ id: 3, nombre: 'Gama' });
    http.expectOne('/api/clientes/7').flush({});
    expect(asignadas).toEqual([{ id: 3, nombre: 'Gama' }]);
  });

  it('pide el nombre y no duplica una empresa existente', async () => {
    await elegir('nueva');
    guardar();
    await fixture.whenStable();
    expect(html.querySelector('[role=alert]')!.textContent).toContain('Escribe el nombre');
    escribir('acme');
    guardar();
    http.expectOne('/api/clientes/7').flush({});
    expect(asignadas).toEqual([{ id: 1, nombre: 'Acme' }]);
  });

  it('avisa si no se pudo guardar', async () => {
    await elegir('');
    guardar();
    http.expectOne('/api/clientes/7').error(new ProgressEvent('error'));
    await fixture.whenStable();
    expect(asignadas).toEqual([]);
    expect(html.querySelector('[role=alert]')!.textContent).toContain('No se guardó');
  });
});
