# Ejercicio DevOps: CRUD de clientes

Sitio responsivo en Angular y Bootstrap para administrar clientes. La empresa de cada cliente se asigna desde un microfrontend aparte.

| Pieza                                 | Carpeta                | Puerto |
| ------------------------------------- | ---------------------- | ------ |
| Shell: lista, alta, edición y borrado | `projects/shell`       | 4200   |
| Microfrontend de empresa              | `projects/mfe-empresa` | 4201   |
| API temporal sobre un archivo JSON    | `api/db.json`          | 3000   |

El shell carga el microfrontend en tiempo de ejecución con Native Federation. Su dirección está en `projects/shell/public/federation.manifest.json`.

La arquitectura, la API y el despliegue se explican en la [documentación técnica](docs/documentacion-tecnica.md).

## Correr en tu equipo

Requiere Node 24.15 o más nuevo de la versión 24 (con nvm: `nvm use`).

```bash
npm ci
npm start
```

Abre http://localhost:4200. Los cambios se guardan en `api/db.json`. Si editas ese archivo a mano, reinicia `npm start`.

La API corre sin `--watch` porque se reiniciaba con sus propias escrituras. `--foreignKeySuffix _ref` evita que falle al borrar clientes con `empresaId` en `null`.

## Lint, pruebas y build

```bash
npm run lint
npm test
npm run build
```

## Antes de publicar

`json-server` es solo para desarrollo: no tiene autenticación. Para producción hace falta una API real en `/api` y cambiar la dirección del microfrontend en el manifiesto.
