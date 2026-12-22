import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { App } from './app';

it('muestra la barra con enlaces a clientes y ranking', () => {
  TestBed.configureTestingModule({ providers: [provideRouter([])] });
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  const enlaces = [...fixture.nativeElement.querySelectorAll('nav a.enlace')];
  expect(enlaces.map((a) => a.getAttribute('href'))).toEqual(['/clientes', '/ranking']);
});
