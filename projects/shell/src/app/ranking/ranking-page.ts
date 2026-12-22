import { Component, computed, inject } from '@angular/core';

import { ClientesDatos } from '../clientes/clientes-datos';
import { calcularRanking } from './ranking';

@Component({
  selector: 'app-ranking-page',
  templateUrl: './ranking-page.html',
  styleUrl: './ranking-page.scss',
})
export class RankingPage {
  protected readonly datos = inject(ClientesDatos);
  private readonly ranking = computed(() => calcularRanking(this.datos.clientes()));

  protected readonly listas = computed(() => [
    {
      clave: 'mejores',
      titulo: 'Top 5 mejores',
      detalle: 'De mayor a menor puntuación',
      clientes: this.ranking().mejores,
    },
    {
      clave: 'peores',
      titulo: 'Top 5 peores',
      detalle: 'De menor a mayor puntuación',
      clientes: this.ranking().peores,
    },
  ]);
}
