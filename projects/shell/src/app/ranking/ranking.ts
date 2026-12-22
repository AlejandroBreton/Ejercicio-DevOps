import { Cliente } from '../clientes/cliente';

export const TOP = 5;

export type ClientePuntuado = Cliente & { puntuacion: number };

/** Separa a los mejores y a los peores. Nadie aparece en las dos listas. */
export function calcularRanking(clientes: Cliente[]) {
  const orden = clientes
    .filter((c): c is ClientePuntuado => typeof c.puntuacion === 'number')
    .sort(
      (a, b) =>
        b.puntuacion - a.puntuacion ||
        `${a.nombre} ${a.apellido}`.localeCompare(`${b.nombre} ${b.apellido}`, 'es'),
    );
  return {
    mejores: orden.slice(0, TOP),
    peores: orden.slice(TOP).slice(-TOP).reverse(),
  };
}
