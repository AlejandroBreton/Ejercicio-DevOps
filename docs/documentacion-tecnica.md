# Documentación técnica

CRUD de clientes con dos aplicaciones Angular independientes: un shell y un microfrontend que asigna la empresa de cada cliente. Para una introducción rápida, lee el [README](../README.md). Las versiones, los tipos, las pruebas y los últimos cambios se actualizan solos en la [referencia generada](referencia.md).

## Tecnologías

| Tecnología        | Versión | Uso                                                         |
| ----------------- | ------- | ----------------------------------------------------------- |
| Angular           | 22      | Shell y microfrontend, con componentes standalone y signals |
| Native Federation | 22      | Carga del microfrontend en tiempo de ejecución              |
| Bootstrap         | 5.3     | Rejilla, formularios, tablas y botones (solo CSS)           |
| Vitest            | 4       | Pruebas unitarias                                           |
| Node              | 24      | Entorno de desarrollo y de CI (`.nvmrc`)                    |

Las versiones exactas están en `package-lock.json`.

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] --> S["Shell :4200"]
  S -->|remoteEntry.json| M["mfe-empresa :4201"]
  S --> D["ClientesDatos (memoria)"]
  I[datos-iniciales.ts] --> D
```

No hay backend. El shell guarda los datos en memoria y se los pasa al microfrontend, que solo devuelve la empresa elegida.

El shell siempre busca el microfrontend en `/mfe-empresa`. En desarrollo, un proxy envía esa ruta al puerto 4201. En el build, el microfrontend se copia dentro del sitio del shell.

### Carpetas

| Ruta                                                 | Contenido                                                     |
| ---------------------------------------------------- | ------------------------------------------------------------- |
| `projects/shell/src/app/app.ts`                      | Navbar, fondo y rutas                                         |
| `projects/shell/src/app/clientes/`                   | Lista, formulario, datos y carga del microfrontend            |
| `projects/mfe-empresa/src/app/asignar-empresa.ts`    | Componente que expone el microfrontend                        |
| `styles/theme.css`                                   | Colores, efecto de vidrio, botones y campos de ambas apps     |
| `projects/shell/src/app/clientes/datos-iniciales.ts` | Clientes y empresas de ejemplo                                |
| `proxy.conf.json`                                    | Envía `/mfe-empresa` a `localhost:4201` durante el desarrollo |
| `.github/workflows/deploy-dev.yml`                   | Integración continua y despliegue                             |

### Componentes del shell

| Componente      | Responsabilidad                                                   |
| --------------- | ----------------------------------------------------------------- |
| `App`           | Muestra la navbar y abre el alta desde el botón "Nuevo cliente"   |
| `ClientesPage`  | Muestra la lista, la búsqueda, los avisos y el diálogo            |
| `RankingPage`   | Muestra a los 5 clientes con mayor y a los 5 con menor puntuación |
| `ClienteForm`   | Valida y emite los datos; no los guarda                           |
| `EmpresaRemota` | Carga el microfrontend y conecta sus entradas y salidas           |
| `ClientesDatos` | Guarda clientes y empresas en memoria y los modifica              |

## Contrato del microfrontend

`mfe-empresa` expone `./AsignarEmpresa`, que exporta la clase `AsignarEmpresa`.

| Tipo    | Nombre          | Valor                                               |
| ------- | --------------- | --------------------------------------------------- |
| Entrada | `nombreCliente` | `string`, obligatorio                               |
| Entrada | `empresas`      | `{ id, nombre }[]`, obligatorio                     |
| Entrada | `empresaId`     | `number` o `null`                                   |
| Salida  | `asignada`      | Nombre de la empresa, o `null` si queda sin empresa |
| Salida  | `cancelar`      | Sin valor                                           |

Un cambio de nombre o tipo en esta tabla obliga a actualizar también `empresa-remota.ts` en el shell. TypeScript no detecta la diferencia, porque la carga ocurre en tiempo de ejecución.

### Flujo de asignación

```mermaid
sequenceDiagram
  participant S as Shell
  participant M as mfe-empresa
  S->>M: Carga el componente con el cliente y las empresas
  M-->>S: asignada(nombre)
  opt La empresa es nueva
    S->>S: Crea la empresa
  end
  S->>S: Actualiza al cliente y cierra el diálogo
```

Si el nombre escrito ya existe, sin distinguir mayúsculas, se usa esa empresa en lugar de crear otra. Si el microfrontend no carga, el shell muestra un aviso y el resto del CRUD sigue disponible.

## Modelo de datos

### Cliente

| Campo                | Tipo            | Validación en el formulario              |
| -------------------- | --------------- | ---------------------------------------- |
| `id`                 | número          | Lo asigna `ClientesDatos`                |
| `nombre`, `apellido` | texto           | Obligatorios                             |
| `correo`             | texto           | Formato de correo                        |
| `direccion`          | texto           | Obligatoria                              |
| `telefono`           | texto           | 10 dígitos                               |
| `puesto`             | texto           | Obligatorio                              |
| `rol`                | texto           | `Administrador`, `Operador` o `Consulta` |
| `empresaId`          | número o `null` | Lo cambia solo el microfrontend          |
| `puntuacion`         | número o `null` | De 0 a 100; no se edita en el formulario |

El `rol` es un dato del cliente. No controla permisos en la aplicación.

La `puntuacion` de los clientes de ejemplo es ficticia. Un cliente nuevo empieza en `null` y no aparece en el ranking mientras no tenga un valor. Con menos de 10 clientes puntuados, la lista de peores muestra menos de 5 para no repetir a nadie.

### Empresa

| Campo    | Tipo   |
| -------- | ------ |
| `id`     | número |
| `nombre` | texto  |

## Datos

Los datos iniciales están escritos en `datos-iniciales.ts` y viajan dentro del JavaScript del sitio. Para cambiarlos, edita ese archivo y vuelve a compilar.

- Las altas, ediciones y bajas viven en la memoria del navegador. Se conservan al pasar de Clientes a Ranking y se pierden al recargar.
- Cada visitante ve su propia copia; nadie ve los cambios de otro.
- Cualquiera que abra el sitio puede leer estos datos. No pongas información real de personas.

## Desarrollo

```bash
nvm use
npm ci
npm start
```

| Comando         | Qué hace                                                            |
| --------------- | ------------------------------------------------------------------- |
| `npm start`     | Enciende el microfrontend y el shell                                |
| `npm run lint`  | Revisa el código con ESLint                                         |
| `npm test`      | Corre las pruebas de ambas apps en paralelo                         |
| `npm run build` | Compila ambas apps y deja el sitio completo en `dist/shell/browser` |

### Lint

`npm run lint` revisa TypeScript, plantillas de Angular y accesibilidad. Las reglas están en `eslint.config.mjs`. Cualquier error o advertencia detiene el workflow.

### Pruebas

- **Shell:** navbar, lista, búsqueda sin acentos, alta, edición, borrado, asignación de empresa con un microfrontend falso y ranking.
- **Microfrontend:** cambio de empresa, alta de una nueva y cliente sin empresa.

La carga real del microfrontend no tiene prueba automática. Revísala en el navegador si cambias el contrato o la configuración de federación.

## Integración y despliegue

El workflow `deploy-dev.yml` tiene cuatro etapas:

1. **`lint`:** revisa el código con ESLint, en paralelo con `build` y en los mismos casos.
2. **`build`:** corre en cada push a `main`, en cada PR y a mano. Instala, prueba, compila y guarda `dist/shell/browser` como `sitio-<commit>` durante 14 días.
3. **`deploy-dev`:** corre solo en `main` si `lint` y `build` pasan. Descarga ese archivo, revisa que esté completo y registra el despliegue en el ambiente `dev`.
4. **`docs`:** corre solo en `main` si `lint` y `build` pasan. Genera `docs/referencia.md` con `scripts/actualizar-docs.mjs` y, si cambió, lo guarda en un commit de `github-actions[bot]`.

Como ese commit llega a `main` después del tuyo, ejecuta `git pull --rebase` antes de tu siguiente push. Los textos explicativos de este documento se siguen editando a mano.

**El despliegue es simulado:** no publica el sitio en ningún servidor.

Para descargar un build, abre la pestaña **Actions**, elige una ejecución y busca **Artifacts**.

### Pendientes para un despliegue real

1. Sustituir el paso simulado por la publicación, por ejemplo en S3 y CloudFront.
2. Devolver `index.html` en rutas como `/clientes`, para que funcionen al recargar.
3. Si el sitio no queda en la raíz del dominio, compilar el shell con `--base-href`.

## Problemas comunes

| Síntoma                                  | Causa y solución                                                                                                |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| Angular rechaza la versión de Node       | Ejecuta `nvm use` en la carpeta del proyecto                                                                    |
| Los cambios desaparecen al recargar      | Es lo esperado: se guardan solo en memoria                                                                      |
| "No se pudo cargar el módulo de empresa" | En desarrollo, revisa que el puerto 4201 responda. Publicado, revisa que exista `/mfe-empresa/remoteEntry.json` |
| Página en blanco después de un build     | `npm run build` y `npm start` comparten caché. Reinicia `npm start` y no los corras a la vez                    |
| Ambas apps usan el mismo puerto          | La variable `PORT` está definida. Ejecuta `unset PORT` antes de `npm start`                                     |
