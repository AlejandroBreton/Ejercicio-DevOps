import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { Cliente } from '../clientes/cliente';
import { calcularRanking } from './ranking';
import { RankingPage } from './ranking-page';

const cliente = (id: number, puntuacion: number | null): Cliente => ({
  id,
  nombre: `Cliente ${String(id).padStart(2, '0')}`,
  apellido: 'Prueba',
  correo: 'cliente@example.com',
  direccion: 'Calle 1',
  telefono: '5550100101',
  puesto: 'Analista',
  rol: 'Consulta',
  empresaId: null,
  puntuacion,
});
const puntos = (lista: { puntuacion: number }[]) => lista.map((c) => c.puntuacion);

describe('Ranking', () => {
  it('ordena a los 5 mejores y a los 5 peores', () => {
    const datos = [50, 10, 90, 30, 70, 20, 100, 0, 60, 40, 80].map((p, i) => cliente(i + 1, p));
    const { mejores, peores } = calcularRanking(datos);
    expect(puntos(mejores)).toEqual([100, 90, 80, 70, 60]);
    expect(puntos(peores)).toEqual([0, 10, 20, 30, 40]);
  });

  it('no repite clientes si hay menos de 10 y omite a los que no tienen puntuación', () => {
    const datos = [cliente(1, null), ...[7, 6, 5, 4, 3, 2, 1].map((p, i) => cliente(i + 2, p))];
    const { mejores, peores } = calcularRanking(datos);
    expect(puntos(mejores)).toEqual([7, 6, 5, 4, 3]);
    expect(puntos(peores)).toEqual([1, 2]);
  });

  it('muestra ambas listas y permite reintentar si falla la carga', async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const fixture = TestBed.createComponent(RankingPage);
    const html: HTMLElement = fixture.nativeElement;
    const http = TestBed.inject(HttpTestingController);
    http.expectOne('/api/empresas');
    http.expectOne('/api/clientes').error(new ProgressEvent('error'));
    await fixture.whenStable();
    html.querySelector<HTMLElement>('[role=alert] button')!.click();
    http
      .expectOne('/api/clientes')
      .flush(Array.from({ length: 12 }, (_, i) => cliente(i + 1, i * 5)));
    http.expectOne('/api/empresas').flush([]);
    await fixture.whenStable();
    expect(html.querySelectorAll('.mejores li').length).toBe(5);
    expect(html.querySelectorAll('.peores li').length).toBe(5);
    expect(html.querySelector('.mejores li')!.textContent).toContain('Cliente 12');
    expect(html.querySelector('.peores li')!.textContent).toContain('Cliente 01');
  });
});
