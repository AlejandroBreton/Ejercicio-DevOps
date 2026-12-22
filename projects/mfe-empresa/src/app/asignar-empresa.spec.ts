import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AsignarEmpresa } from './asignar-empresa';

describe('AsignarEmpresa', () => {
  let fixture: ComponentFixture<AsignarEmpresa>;
  let html: HTMLElement;
  let asignadas: (string | null)[];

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
    fixture = TestBed.createComponent(AsignarEmpresa);
    fixture.componentRef.setInput('empresas', [
      { id: 1, nombre: 'Acme' },
      { id: 2, nombre: 'Beta' },
    ]);
    fixture.componentRef.setInput('nombreCliente', 'Ana');
    fixture.componentRef.setInput('empresaId', 1);
    asignadas = [];
    fixture.componentInstance.asignada.subscribe((e) => asignadas.push(e));
    html = fixture.nativeElement;
    await fixture.whenStable();
  });

  it('muestra la empresa actual y asigna otra', async () => {
    expect(html.querySelector('select')!.value).toBe('1');
    await elegir('2');
    guardar();
    expect(asignadas).toEqual(['Beta']);
  });

  it('asigna una empresa nueva y pide su nombre si falta', async () => {
    await elegir('nueva');
    guardar();
    await fixture.whenStable();
    expect(asignadas).toEqual([]);
    expect(html.querySelector('[role=alert]')!.textContent).toContain('Escribe el nombre');
    escribir(' Gama ');
    guardar();
    expect(asignadas).toEqual(['Gama']);
  });

  it('permite dejar al cliente sin empresa', async () => {
    await elegir('');
    guardar();
    expect(asignadas).toEqual([null]);
  });
});
