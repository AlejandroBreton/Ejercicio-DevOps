import { Routes } from '@angular/router';

import { ClientesPage } from './clientes/clientes-page';

export const routes: Routes = [
  { path: 'clientes', component: ClientesPage, title: 'Clientes' },
  { path: '**', redirectTo: 'clientes' },
];
