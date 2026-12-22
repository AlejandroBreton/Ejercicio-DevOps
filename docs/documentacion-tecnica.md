# Documentación técnica

CRUD de clientes con dos aplicaciones Angular independientes: un shell y un microfrontend que asigna la empresa de cada cliente. Para una introducción rápida, lee el [README](../README.md). Las versiones, los tipos, las pruebas y los últimos cambios se actualizan solos en la [referencia generada](referencia.md).

## Tecnologías

| Tecnología        | Versión | Uso                                                         |
| ----------------- | ------- | ----------------------------------------------------------- |
| Angular           | 22      | Shell y microfrontend, con componentes standalone y signals |
| Native Federation | 22      | Carga del microfrontend en tiempo de ejecución              |
| Bootstrap         | 5.3     | Rejilla, formularios, tablas y botones (solo CSS)           |
| json-server       | 0.17    | API temporal sobre un archivo JSON                          |
| Vitest            | 4       | Pruebas unitarias                                           |
| Node              | 24      | Entorno de desarrollo y de CI (`.nvmrc`)                    |

Las versiones exactas están en `package-lock.json`.

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> S["Shell :4200"]
  S -->|remoteEntry.json| M["mfe-empresa :4201"]
  S -->|/api| P[Proxy de desarrollo]
  P --> A["json-server :3000"]
  A --> D[(api/db.json)]
```

El componente del microfrontend se ejecuta dentro de la página del shell. Por eso sus peticiones a `/api` también pasan por el proxy del shell.

### Carpetas

| Ruta                                              | Contenido                                                    |
| ------------------------------------------------- | ------------------------------------------------------------ |
| `projects/shell/src/app/app.ts`                   | Navbar, fondo y rutas                                        |
| `projects/shell/src/app/clientes/`                | Lista, formulario, acceso a la API y carga del microfrontend |
| `projects/mfe-empresa/src/app/asignar-empresa.ts` | Componente que expone el microfrontend                       |
| `styles/theme.css`                                | Colores, efecto de vidrio, botones y campos de ambas apps    |
| `api/db.json`                                     | Datos de ejemplo                                             |
| `proxy.conf.json`                                 | Envía `/api` a `localhost:3000` durante el desarrollo        |
| `.github/workflows/deploy-dev.yml`                | Integración continua y despliegue                            |

### Componentes del shell

| Componente      | Responsabilidad                                                    |
| --------------- | ------------------------------------------------------------------ |
| `App`           | Muestra la navbar y abre el alta desde el botón "Nuevo cliente"    |
| `ClientesPage`  | Guarda el estado de la lista, la búsqueda, los avisos y el diálogo |
| `RankingPage`   | Muestra a los 5 clientes con mayor y a los 5 con menor puntuación  |
| `ClienteForm`   | Valida y emite los datos; no llama a la API                        |
| `EmpresaRemota` | Carga el microfrontend y conecta sus entradas y salidas            |
| `ClientesApi`   | Reúne las llamadas HTTP del shell                                  |

## Contrato del microfrontend

`mfe-empresa` expone `./AsignarEmpresa`, que exporta la clase `AsignarEmpresa`.

| Tipo    | Nombre          | Valor                                           |
| ------- | --------------- | ----------------------------------------------- |
| Entrada | `clienteId`     | `number`, obligatorio                           |
| Entrada | `nombreCliente` | `string`, obligatorio                           |
| Entrada | `empresaId`     | `number` o `null`                               |
| Salida  | `asignada`      | `{ id, nombre }`, o `null` si queda sin empresa |
| Salida  | `cancelar`      | Sin valor                                       |

Un cambio de nombre o tipo en esta tabla obliga a actualizar también `empresa-remota.ts` en el shell. TypeScript no detecta la diferencia, porque la carga ocurre en tiempo de ejecución.

### Flujo de asignación

```mermaid
sequenceDiagram
  participant S as Shell
  participant M as mfe-empresa
  participant A as API
  S->>M: Carga el componente con los datos del cliente
  M->>A: GET /api/empresas
  opt La empresa es nueva
    M->>A: POST /api/empresas
  end
  M->>A: PATCH /api/clientes/:id
  M-->>S: asignada(empresa)
  S->>S: Actualiza la lista y cierra el diálogo
```

Si el nombre escrito ya existe, sin distinguir mayúsculas, se usa esa empresa en lugar de crear otra. Si el microfrontend no carga, el shell muestra un aviso y el resto del CRUD sigue disponible.

## Modelo de datos

### Cliente

| Campo                | Tipo            | Validación en el formulario              |
| -------------------- | --------------- | ---------------------------------------- |
| `id`                 | número          | Lo asigna la API                         |
| `nombre`, `apellido` | texto           | Obligatorios                             |
| `correo`             | texto           | Formato de correo                        |
| `direccion`          | texto           | Obligatoria                              |
| `telefono`           | texto           | 10 dígitos                               |
| `puesto`             | texto           | Obligatorio                              |
| `rol`                | texto           | `Administrador`, `Operador` o `Consulta` |
| `empresaId`          | número o `null` | Lo cambia solo el microfrontend          |
| `puntuacion`         | número o `null` | De 0 a 100; no se edita en el formulario |

El `rol` es un dato del cliente. No controla permisos en la aplicación.

La `puntuacion` de los clientes de ejemplo es ficticia. Un cliente nuevo empieza en `null` y no aparece en el ranking hasta que la API le asigne un valor. Con menos de 10 clientes puntuados, la lista de peores muestra menos de 5 para no repetir a nadie.

### Empresa

| Campo    | Tipo   |
| -------- | ------ |
| `id`     | número |
| `nombre` | texto  |

## API

| Método   | Ruta                | Quién la usa                                      |
| -------- | ------------------- | ------------------------------------------------- |
| `GET`    | `/api/clientes`     | Shell                                             |
| `POST`   | `/api/clientes`     | Shell; envía `empresaId` y `puntuacion` en `null` |
| `PATCH`  | `/api/clientes/:id` | Shell (datos) y microfrontend (`empresaId`)       |
| `DELETE` | `/api/clientes/:id` | Shell                                             |
| `GET`    | `/api/empresas`     | Shell y microfrontend                             |
| `POST`   | `/api/empresas`     | Microfrontend                                     |

La edición usa `PATCH` para no sobrescribir la empresa. Las validaciones están solo en el navegador: `json-server` acepta cualquier dato.

Dos decisiones sobre `json-server`:

- **Sin `--watch`:** se reiniciaba al detectar sus propias escrituras y cortaba las respuestas. Si editas `api/db.json` a mano, reinicia `npm start`.
- **Con `--foreignKeySuffix _ref`:** evita que trate `empresaId` como llave foránea y responda con un error 500 al borrar cuando hay valores `null`.

## Desarrollo

```bash
nvm use
npm ci
npm start
```

| Comando         | Qué hace                                     |
| --------------- | -------------------------------------------- |
| `npm start`     | Enciende la API, el microfrontend y el shell |
| `npm run lint`  | Revisa el código con ESLint                  |
| `npm test`      | Corre las pruebas de ambas apps en paralelo  |
| `npm run build` | Compila ambas apps en `dist/`                |

### Lint

`npm run lint` revisa TypeScript, plantillas de Angular y accesibilidad. Las reglas están en `eslint.config.mjs`. Cualquier error o advertencia detiene el workflow.

### Pruebas

- **Shell:** navbar, lista, búsqueda sin acentos, alta, edición, error al borrar, asignación de empresa con un microfrontend falso y ranking.
- **Microfrontend:** cambio de empresa, alta de una nueva, nombres repetidos y error al guardar.

La carga real del microfrontend no tiene prueba automática. Revísala en el navegador si cambias el contrato o la configuración de federación.

## Integración y despliegue

El workflow `deploy-dev.yml` tiene cuatro etapas:

1. **`lint`:** revisa el código con ESLint, en paralelo con `build` y en los mismos casos.
2. **`build`:** corre en cada push a `main`, en cada PR y a mano. Instala, prueba, compila y guarda `dist/` como `sitio-<commit>` durante 14 días.
3. **`deploy-dev`:** corre solo en `main` si `lint` y `build` pasan. Descarga ese archivo, revisa que esté completo y registra el despliegue en el ambiente `dev`.
4. **`docs`:** corre solo en `main` si `lint` y `build` pasan. Genera `docs/referencia.md` con `scripts/actualizar-docs.mjs` y, si cambió, lo guarda en un commit de `github-actions[bot]`.

Como ese commit llega a `main` después del tuyo, ejecuta `git pull --rebase` antes de tu siguiente push. Los textos explicativos de este documento se siguen editando a mano.

**El despliegue es simulado:** no publica el sitio en ningún servidor.

Para descargar un build, abre la pestaña **Actions**, elige una ejecución y busca **Artifacts**.

### Pendientes para un despliegue real

1. Sustituir el paso simulado por la publicación, por ejemplo en S3 y CloudFront.
2. Cambiar `http://localhost:4201` por la dirección pública del microfrontend en `projects/shell/public/federation.manifest.json`.
3. Permitir por CORS que el shell descargue los archivos del microfrontend, si están en dominios distintos.
4. Reemplazar `json-server` por una API con autenticación y validación, disponible en `/api`.
5. Devolver `index.html` en rutas como `/clientes`, para que funcionen al recargar.

## Problemas comunes

| Síntoma                                  | Causa y solución                                                                             |
| ---------------------------------------- | -------------------------------------------------------------------------------------------- |
| Angular rechaza la versión de Node       | Ejecuta `nvm use` en la carpeta del proyecto                                                 |
| "No se pudieron cargar los clientes"     | La API no responde en el puerto 3000. Revisa la salida de `npm start`                        |
| "No se pudo cargar el módulo de empresa" | El microfrontend no responde en el puerto 4201. Enciéndelo y recarga la página               |
| Página en blanco después de un build     | `npm run build` y `npm start` comparten caché. Reinicia `npm start` y no los corras a la vez |
| Ambas apps usan el mismo puerto          | La variable `PORT` está definida. Ejecuta `unset PORT` antes de `npm start`                  |
