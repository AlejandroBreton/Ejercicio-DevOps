# Ejercicio DevOps: CRUD de clientes

Sitio responsivo en Angular y Bootstrap para administrar clientes. La empresa de cada cliente se asigna desde un microfrontend aparte.

| Pieza                                 | Carpeta                | Puerto |
| ------------------------------------- | ---------------------- | ------ |
| Shell: lista, alta, edición y borrado | `projects/shell`       | 4200   |
| Microfrontend de empresa              | `projects/mfe-empresa` | 4201   |

El shell carga el microfrontend en tiempo de ejecución con Native Federation. El sitio no usa ningún backend: los datos de ejemplo están en `projects/shell/src/app/clientes/datos-iniciales.ts`.

La arquitectura, los datos y el despliegue se explican en la [documentación técnica](docs/documentacion-tecnica.md).

## Correr en tu equipo

Requiere Node 24.15 o más nuevo de la versión 24 (con nvm: `nvm use`).

```bash
npm ci
npm start
```

Abre http://localhost:4200. Los cambios se guardan en memoria: al recargar la página vuelven los datos iniciales.

## Lint, pruebas y build

```bash
npm run lint
npm test
npm run build
```

## Publicar

`npm run build` deja el sitio completo, con el microfrontend incluido, en `dist/shell/browser`. Sube esa carpeta a la raíz de un hosting de archivos estáticos y configúralo para devolver `index.html` en rutas como `/clientes`.
