import { Component } from '@angular/core';

/** El módulo se usa desde el shell; esta página solo lo indica. */
@Component({
  selector: 'app-root',
  template: `
    <main class="container py-5">
      <h1 class="h3">Microfrontend de empresa</h1>
      <p>Este módulo se usa desde la <a href="http://localhost:4200">lista de clientes</a>.</p>
    </main>
  `,
})
export class App {}
