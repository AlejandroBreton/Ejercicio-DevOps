# Referencia generada

> No edites este archivo: el workflow lo reemplaza en cada push a `main`. Las explicaciones están en la [documentación técnica](documentacion-tecnica.md).

## Últimos cambios

| Commit | Fecha | Mensaje |
|---|---|---|
| `e813b0f` | 2026-12-22 | Agrega ranking con los 5 mejores y los 5 peores clientes |
| `dccaffe` | 2026-12-21 | Agrega lint con ESLint al proyecto y al workflow |
| `53a094c` | 2026-12-21 | Actualiza la referencia técnica en cada push a main |
| `8868b58` | 2026-12-21 | Documentación técnica del proyecto |
| `db06586` | 2026-12-21 | Workflow de build y despliegue simulado a dev |
| `cc66313` | 2026-12-21 | Estilo Liquid Glass en navbar, lista y diálogos |
| `6fd8598` | 2026-12-21 | CRUD de clientes en Angular con microfrontend de empresa |

## Llamadas a la API

| Método | Ruta | Desde |
|---|---|---|
| `GET` | `/api/clientes` | `shell` |
| `POST` | `/api/clientes` | `shell` |
| `DELETE` | `/api/clientes/:id` | `shell` |
| `PATCH` | `/api/clientes/:id` | `mfe-empresa` |
| `PATCH` | `/api/clientes/:id` | `shell` |
| `GET` | `/api/empresas` | `mfe-empresa` |
| `GET` | `/api/empresas` | `shell` |
| `POST` | `/api/empresas` | `mfe-empresa` |

## Modelo de datos

| Interfaz | Campo | Tipo |
|---|---|---|
| `DatosCliente` | `nombre` | `string` |
| `DatosCliente` | `apellido` | `string` |
| `DatosCliente` | `correo` | `string` |
| `DatosCliente` | `direccion` | `string` |
| `DatosCliente` | `telefono` | `string` |
| `DatosCliente` | `puesto` | `string` |
| `DatosCliente` | `rol` | `string` |
| `Cliente` | Todos los de `DatosCliente` |  |
| `Cliente` | `id` | `number` |
| `Cliente` | `empresaId` | `number \| null` |
| `Cliente` | `puntuacion` | `number \| null` |
| `Empresa` | `id` | `number` |
| `Empresa` | `nombre` | `string` |

## Contrato del microfrontend

| Clase | Nombre | Tipo | Obligatorio |
|---|---|---|---|
| Entrada | `clienteId` | `number` | Sí |
| Entrada | `nombreCliente` | `string` | Sí |
| Entrada | `empresaId` | `number \| null` | No |
| Salida | `asignada` | `Empresa \| null` | No |
| Salida | `cancelar` | `void` | No |

## Pruebas

| App | Qué comprueba |
|---|---|
| `mfe-empresa` | muestra la empresa actual y asigna otra |
| `mfe-empresa` | crea una empresa nueva y la asigna |
| `mfe-empresa` | pide el nombre y no duplica una empresa existente |
| `mfe-empresa` | avisa si no se pudo guardar |
| `shell` | muestra la barra con enlaces a clientes y ranking |
| `shell` | lista clientes con su empresa y busca sin acentos |
| `shell` | no envía un formulario vacío y crea un cliente válido |
| `shell` | edita sin tocar la empresa |
| `shell` | conserva al cliente si falla el borrado y lo quita si funciona |
| `shell` | muestra la empresa que asigna el microfrontend |
| `shell` | ordena a los 5 mejores y a los 5 peores |
| `shell` | no repite clientes si hay menos de 10 y omite a los que no tienen puntuación |
| `shell` | muestra ambas listas y permite reintentar si falla la carga |

## Comandos

| Comando | Ejecuta |
|---|---|
| `npm run ng` | `ng` |
| `npm run start` | `concurrently -k -n api,empresa,shell "npm:start:api" "npm:start:empresa" "npm:start:shell"` |
| `npm run start:api` | `json-server api/db.json --port 3000 --foreignKeySuffix _ref` |
| `npm run start:empresa` | `ng serve mfe-empresa` |
| `npm run start:shell` | `ng serve shell` |
| `npm run build` | `npm run build:empresa && npm run build:shell` |
| `npm run build:empresa` | `ng build mfe-empresa` |
| `npm run build:shell` | `ng build shell` |
| `npm run lint` | `eslint . --max-warnings 0` |
| `npm run test` | `concurrently -n shell,empresa "npm:test:shell" "npm:test:empresa"` |
| `npm run test:shell` | `ng test shell --watch=false` |
| `npm run test:empresa` | `ng test mfe-empresa --watch=false` |
| `npm run docs` | `node scripts/actualizar-docs.mjs` |

## Versiones instaladas

| Paquete | Versión |
|---|---|
| `@angular-architects/native-federation` | 22.3.2 |
| `@angular/build` | 22.3.2 |
| `@angular/cli` | 22.3.2 |
| `@angular/common` | 22.3.4 |
| `@angular/compiler` | 22.3.4 |
| `@angular/compiler-cli` | 22.3.4 |
| `@angular/core` | 22.3.4 |
| `@angular/forms` | 22.3.4 |
| `@angular/platform-browser` | 22.3.4 |
| `@angular/router` | 22.3.4 |
| `@eslint/js` | 10.0.1 |
| `@fontsource/roboto` | 5.3.1 |
| `@softarc/native-federation-orchestrator` | 4.11.0 |
| `angular-eslint` | 22.8.0 |
| `bootstrap` | 5.3.9 |
| `concurrently` | 10.1.0 |
| `es-module-shims` | 2.8.4 |
| `eslint` | 10.17.0 |
| `jsdom` | 28.1.0 |
| `json-server` | 0.17.4 |
| `prettier` | 3.10.3 |
| `rxjs` | 7.8.2 |
| `tslib` | 2.9.1 |
| `typescript` | 6.0.3 |
| `typescript-eslint` | 8.77.0 |
| `vitest` | 4.1.12 |
