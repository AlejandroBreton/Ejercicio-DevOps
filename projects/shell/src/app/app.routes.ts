import { Routes } from '@angular/router';

import { ClientesPage } from './clientes/clientes-page';
import { RankingPage } from './ranking/ranking-page';

export const routes: Routes = [
  { path: 'clientes', component: ClientesPage, title: 'Clientes' },
  { path: 'ranking', component: RankingPage, title: 'Ranking de clientes' },
  { path: '**', redirectTo: 'clientes' },
];
