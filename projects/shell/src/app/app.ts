import { Component, signal } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

import { ClientesPage } from './clientes/clientes-page';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <svg
      class="fondo"
      viewBox="0 0 1200 800"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cinta" x1="0" x2="1">
          <stop offset="0" stop-color="#ff8500" />
          <stop offset="0.55" stop-color="#ffa53d" />
          <stop offset="1" stop-color="#f26d00" />
        </linearGradient>
      </defs>
      <path class="azul" d="M-60 760 C 200 560 420 860 680 700 S 1040 420 1260 560" />
      <path
        d="M-60 330 C 90 380 130 640 340 560 S 640 330 800 390 S 1010 560 1080 260 S 1000 -20 860 40 S 420 60 300 -60"
      />
    </svg>
    <div class="container-xl sticky-top pt-3">
      <nav class="barra vidrio" aria-label="Principal">
        <a class="marca" routerLink="/clientes"><span>Mi</span>cartera</a>
        @if (pagina(); as p) {
          <button class="btn btn-primary" type="button" (click)="p.nuevo()">Nuevo cliente</button>
        }
      </nav>
    </div>
    <router-outlet (activate)="pagina.set($event)" (deactivate)="pagina.set(null)" />
  `,
  styles: `
    .fondo {
      background: linear-gradient(160deg, #fff 30%, var(--azul-claro));
      height: 100%;
      inset: 0;
      position: fixed;
      width: 100%;
      z-index: -1;
    }
    path {
      fill: none;
      stroke: url(#cinta);
      stroke-linecap: round;
      stroke-width: 58;
    }
    .azul {
      opacity: 0.22;
      stroke: var(--azul);
      stroke-width: 90;
    }
    .barra {
      align-items: center;
      border-radius: 999px;
      display: flex;
      justify-content: space-between;
      padding: 0.6rem 0.6rem 0.6rem 1.25rem;
    }
    .marca {
      color: var(--titulo);
      font-size: 1.35rem;
      font-weight: 500;
      text-decoration: none;
    }
    .marca span {
      background: var(--naranja);
      border-radius: 8px;
      box-shadow: inset 0 1px 1px rgb(255 255 255 / 60%);
      font-weight: 700;
      margin-right: 4px;
      padding: 0.3rem 0.45rem;
    }
  `,
})
export class App {
  protected readonly pagina = signal<ClientesPage | null>(null);
}
