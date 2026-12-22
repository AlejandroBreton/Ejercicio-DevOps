export const ROLES = ['Administrador', 'Operador', 'Consulta'] as const;

export interface DatosCliente {
  nombre: string;
  apellido: string;
  correo: string;
  direccion: string;
  telefono: string;
  puesto: string;
  rol: string;
}

export interface Cliente extends DatosCliente {
  id: number;
  empresaId: number | null;
  puntuacion: number | null;
}

export interface Empresa {
  id: number;
  nombre: string;
}
