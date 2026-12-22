import { Component, computed, inject, signal } from '@angular/core';
import { forkJoin } from 'rxjs';

import { Cliente, Empresa } from '../clientes/cliente';
import { ClientesApi } from '../clientes/clientes-api';
import { calcularRanking } from './ranking';

@Component({
  selector: 'app-ranking-page',
  templateUrl: './ranking-page.html',
  styleUrl: './ranking-page.scss',
})
export class RankingPage {
  private readonly api = inject(ClientesApi);
  private readonly clientes = signal<Cliente[]>([]);
  private readonly empresas = signal<Empresa[]>([]);
  private readonly ranking = computed(() => calcularRanking(this.clientes()));

  protected readonly estado = signal<'cargando' | 'listo' | 'error'>('cargando');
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

  constructor() {
    this.cargar();
  }

  protected cargar() {
    this.estado.set('cargando');
    forkJoin([this.api.listar(), this.api.listarEmpresas()]).subscribe({
      next: ([clientes, empresas]) => {
        this.clientes.set(clientes);
        this.empresas.set(empresas);
        this.estado.set('listo');
      },
      error: () => this.estado.set('error'),
    });
  }

  protected empresaDe(cliente: Cliente) {
    return this.empresas().find((e) => e.id === cliente.empresaId)?.nombre ?? 'Sin empresa';
  }
}
