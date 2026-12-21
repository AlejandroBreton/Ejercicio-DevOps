import { Component } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterOutlet],
  template: `
    <div class="container-xl sticky-top pt-3">
      <nav class="barra d-flex align-items-center px-3 py-3" aria-label="Principal">
        <a class="marca" routerLink="/clientes"><span>Mi</span>cartera</a>
      </nav>
    </div>
    <router-outlet />
  `,
  styles: `
    .barra {
      background: #fff;
      border: 1px solid var(--borde);
      border-radius: 16px;
    }
    .marca {
      color: #475569;
      font-size: 1.35rem;
      font-weight: 500;
      text-decoration: none;
    }
    .marca span {
      background: var(--naranja);
      color: var(--titulo);
      font-weight: 700;
      margin-right: 3px;
      padding: 0.3rem 0.4rem;
    }
  `,
})
export class App {}
