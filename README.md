<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/fiz/logo-full-white.svg">
  <img src="public/fiz/logo-full.svg" alt="FIZ" width="170">
</picture>

### Controla tu dinero con claridad

Finanzas personales en una sola vista: cuentas, transacciones, categorías y presupuestos, con un panel de indicadores en tiempo real y modo claro/oscuro.

![Angular](https://img.shields.io/badge/Angular-161616?style=flat-square&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-161616?style=flat-square&logo=typescript&logoColor=white)
![PrimeNG](https://img.shields.io/badge/PrimeNG-161616?style=flat-square&logo=primeng&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-161616?style=flat-square&logo=tailwindcss&logoColor=white)
![RxJS](https://img.shields.io/badge/RxJS-161616?style=flat-square&logo=reactivex&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-161616?style=flat-square&logo=vitest&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-161616?style=flat-square&logo=docker&logoColor=white)

</div>

<!--
  Sugerencia: agrega una captura del dashboard aquí para que el README luzca mucho más.
  Guárdala en docs/ y descomenta:

  <p align="center">
    <img src="docs/dashboard.png" alt="Dashboard de FIZ" width="820">
  </p>
-->

## Sobre el proyecto

FIZ es una aplicación de finanzas personales pensada para registrar movimientos de
dinero de forma rápida y entender en qué se va el mes. El frontend consume una API
propia (Express + PostgreSQL) con autenticación JWT; toda la lógica de balances y
reglas de negocio vive en el backend, y la interfaz se concentra en una experiencia
limpia, reactiva y con soporte real de tema claro/oscuro.

## Características

- **Dashboard** con balances consolidados, ingresos/gastos y métricas por período.
- **Cuentas** múltiples cuyo saldo se ajusta automáticamente con cada movimiento.
- **Transacciones** de ingreso, gasto y transferencia, filtrables por tipo, cuenta,
  categoría y rango de fechas.
- **Categorías** para clasificar ingresos y gastos.
- **Presupuestos** por categoría para controlar el gasto.
- **Exportación a CSV** compatible con Excel (BOM UTF-8, acentos correctos).
- **Autenticación JWT** con refresh token automático e inicio de sesión de demostración.
- **Tema claro/oscuro** sobre un sistema de tokens de diseño propio.

## Stack

| Capa | Tecnologías |
| --- | --- |
| Framework | Angular 21 — standalone components, señales y control-flow (`@if` / `@for`) |
| UI | PrimeNG 21 · PrimeIcons |
| Estilos | Tailwind CSS v4 · tokens de diseño FIZ |
| Reactividad | RxJS (`BehaviorSubject` + `switchMap` para streams de datos) |
| Testing | Vitest |
| Backend | Express · TypeScript · Sequelize · PostgreSQL *(repositorio aparte)* |
| Entrega | Docker multi-stage · Nginx |

## Instalación

Requiere **Node.js 20+** y **npm 11+**.

```bash
git clone <url-del-repo>
cd fiz-ng
npm install
npm start
```

La app queda disponible en `http://localhost:4200`. Espera el backend en la URL
definida en `src/environments/environment.ts` (`http://localhost:3000` por defecto);
ajusta `apiBaseUrl` según tu entorno.

## Scripts

| Comando | Descripción |
| --- | --- |
| `npm start` | Servidor de desarrollo con recarga en caliente |
| `npm run build` | Build de producción en `dist/Fiz/browser` |
| `npm test` | Tests unitarios con Vitest |
| `npm run watch` | Build incremental en modo watch |

## Estructura

```
src/app/
├─ core/        Servicios, guards, interceptores y modelos compartidos
├─ features/
│  ├─ auth/     Login, registro y layout de autenticación
│  └─ business/ Dashboard, cuentas, transacciones, categorías y presupuestos
└─ shared/      Componentes reutilizables (page-header, data-panel, …)
```

## Despliegue

Incluye un `Dockerfile` multi-stage que compila la aplicación y la sirve con Nginx:

```bash
docker build -t fiz-frontend .                                  # production (por defecto)
docker build --build-arg CONFIGURATION=dev -t fiz-frontend .    # apunta a la API de desarrollo
docker run -d -p 80:80 fiz-frontend
```

### Despliegue automático (GitHub Actions + runner self-hosted)

La URL del backend se **incrusta al compilar**, así que cada entorno se compila con su configuración:

| Rama      | Workflow          | Servidor (etiqueta del runner) | Configuración | API (`apiBaseUrl`)                      |
| --------- | ----------------- | ------------------------------ | ------------- | --------------------------------------- |
| `develop` | `deploy-dev.yml`  | homelab (`homelab`)            | `dev`         | `https://api-dev.egeek.shop/fiz`        |
| `main`    | `deploy-prod.yml` | VPS (`vps`)                    | `production`  | la de `src/environments/environment.prod.ts` |

Ambos usan el mismo `compose.yml`. El contenedor `fiz-ng` no publica puertos: un proxy Caddy lo expone
por nombre de dominio (`fiz-dev.egeek.shop` en desarrollo). También se pueden lanzar a mano desde
**Actions → Run workflow**.

El backend debe tener el origen del frontend en su `CORS_ORIGIN`.

---

<div align="center">
  Desarrollado por <b>Ivan Diaz</b>
</div>
