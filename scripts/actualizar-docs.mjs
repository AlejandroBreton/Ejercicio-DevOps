// Genera docs/referencia.md a partir del código. Lo corre el workflow en cada push a main.
import { execFileSync } from 'node:child_process';
import { globSync, readFileSync, writeFileSync } from 'node:fs';

const leer = (ruta) => readFileSync(ruta, 'utf8');
const celda = (texto) => String(texto).replace(/[\\|<>`*_[\]]/g, '\\$&');
const codigo = (texto) => `\`${String(texto).replaceAll('|', '\\|')}\``;

function tabla(titulo, encabezados, filas) {
  // Si el código cambia de forma y ya no se reconoce, falla en vez de publicar una tabla vacía.
  if (!filas.length)
    throw new Error(`Sin datos para "${titulo}". Revisa scripts/actualizar-docs.mjs`);
  return [
    `## ${titulo}`,
    '',
    `| ${encabezados.join(' | ')} |`,
    `|${encabezados.map(() => '---').join('|')}|`,
    ...filas.map((fila) => `| ${fila.join(' | ')} |`),
    '',
  ].join('\n');
}

const paquete = JSON.parse(leer('package.json'));
const instalados = JSON.parse(leer('package-lock.json')).packages;
const fuentes = globSync('projects/*/src/**/*.ts').sort();
const app = (ruta) => ruta.split(/[\\/]/)[1];

const versiones = Object.keys({ ...paquete.dependencies, ...paquete.devDependencies })
  .sort()
  .map((nombre) => [codigo(nombre), instalados[`node_modules/${nombre}`].version]);

const comandos = Object.entries(paquete.scripts).map(([nombre, comando]) => [
  codigo(`npm run ${nombre}`),
  codigo(comando),
]);

const modelos = [
  ...leer('projects/shell/src/app/clientes/cliente.ts').matchAll(
    /export interface (\w+)(?: extends (\w+))? \{([^}]*)\}/g,
  ),
].flatMap(([, nombre, base, cuerpo]) => [
  ...(base ? [[codigo(nombre), `Todos los de ${codigo(base)}`, '']] : []),
  ...[...cuerpo.matchAll(/(\w+\??): ([^;]+);/g)].map(([, campo, tipo]) => [
    codigo(nombre),
    codigo(campo),
    codigo(tipo),
  ]),
]);

const llamadas = new Set();
for (const ruta of fuentes.filter((f) => !f.endsWith('.spec.ts'))) {
  const patron = /\.(get|post|put|patch|delete)(?:<[^>]*>)?\(\s*['"`](\/api[^'"`]*)['"`]/g;
  for (const [, metodo, url] of leer(ruta).matchAll(patron)) {
    llamadas.add(`${url.replace(/\$\{[^}]*\}/g, ':id')} ${metodo.toUpperCase()} ${app(ruta)}`);
  }
}
const api = [...llamadas].sort().map((llamada) => {
  const [url, metodo, origen] = llamada.split(' ');
  return [codigo(metodo), codigo(url), codigo(origen)];
});

const contrato = [
  ...leer('projects/mfe-empresa/src/app/asignar-empresa.ts').matchAll(
    /readonly (\w+) = (input|output)(\.required)?<([^>]+)>\(/g,
  ),
].map(([, nombre, clase, obligatorio, tipo]) => [
  clase === 'input' ? 'Entrada' : 'Salida',
  codigo(nombre),
  codigo(tipo),
  obligatorio ? 'Sí' : 'No',
]);

const pruebas = fuentes
  .filter((f) => f.endsWith('.spec.ts'))
  .flatMap((ruta) =>
    [...leer(ruta).matchAll(/\bit\('([^']+)'/g)].map(([, nombre]) => [
      codigo(app(ruta)),
      celda(nombre),
    ]),
  );

const cambios = execFileSync(
  'git',
  [
    'log',
    '-20',
    '--invert-grep',
    '--grep=^Actualiza docs/referencia.md',
    '--format=%h%x09%cs%x09%s',
  ],
  { encoding: 'utf8' },
)
  .trim()
  .split('\n')
  .filter(Boolean)
  .map((linea) => {
    const [hash, fecha, ...mensaje] = linea.split('\t');
    return [codigo(hash), fecha, celda(mensaje.join(' '))];
  });

writeFileSync(
  'docs/referencia.md',
  [
    '# Referencia generada',
    '',
    '> No edites este archivo: el workflow lo reemplaza en cada push a `main`. Las explicaciones están en la [documentación técnica](documentacion-tecnica.md).',
    '',
    tabla('Últimos cambios', ['Commit', 'Fecha', 'Mensaje'], cambios),
    tabla('Llamadas a la API', ['Método', 'Ruta', 'Desde'], api),
    tabla('Modelo de datos', ['Interfaz', 'Campo', 'Tipo'], modelos),
    tabla('Contrato del microfrontend', ['Clase', 'Nombre', 'Tipo', 'Obligatorio'], contrato),
    tabla('Pruebas', ['App', 'Qué comprueba'], pruebas),
    tabla('Comandos', ['Comando', 'Ejecuta'], comandos),
    tabla('Versiones instaladas', ['Paquete', 'Versión'], versiones),
  ].join('\n'),
);
