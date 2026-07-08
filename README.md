# FIZ — Controla tu dinero con claridad

Aplicación web de finanzas personales para gestionar cuentas, transacciones, categorías y presupuestos, con un panel de indicadores en tiempo real y modo claro/oscuro.

Construida con **Angular 21** (standalone components + control-flow `@if`/`@for`), **PrimeNG 21** y **Tailwind CSS v4**, sobre un backend propio en Express + PostgreSQL con autenticación JWT.

<!-- Demo en vivo: reemplaza con tu URL pública -->
<!-- **Demo:** https://tu-dominio.com  ·  Cuenta de prueba disponible desde el botón "Entrar como demo" -->

## Funcionalidades

- **Dashboard** con resumen de balances, ingresos/gastos y métricas por período.
- **Cuentas** — múltiples cuentas con balance que se ajusta automáticamente según los movimientos.
- **Transacciones** — ingresos, gastos y transferencias entre cuentas, con filtros por tipo, cuenta, categoría y rango de fechas.
- **Categorías** — organización de gastos e ingresos.
- **Presupuestos** — control de gasto por categoría.
- **Perfil de usuario** — datos de cuenta y preferencias.
- **Exportación a CSV** compatible con Excel (BOM UTF-8).
- **Autenticación JWT** con refresh token automático e inicio de sesión demo.
- **Modo claro/oscuro** con sistema de tokens de diseño propio (FIZ).

## Stack técnico

| Área | Tecnología |
| --- | --- |
| Framework | Angular 21 (standalone, señales, control-flow) |
| UI | PrimeNG 21 + PrimeIcons |
| Estilos | Tailwind CSS v4 + tokens de diseño FIZ |
| Estado / datos | RxJS (streams reactivos con `BehaviorSubject` + `switchMap`) |
| Testing | Vitest |
| Backend | Express + TypeScript + Sequelize + PostgreSQL (repositorio aparte) |
| Despliegue | Docker multi-stage + Nginx |

## Requisitos

- Node.js 20+
- npm 11+

## Puesta en marcha

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (http://localhost:4200)
npm start
```

La app espera el backend en la URL definida en `src/environments/environment.ts`
(`http://localhost:3000` por defecto). Ajusta `apiBaseUrl` según tu entorno.

## Scripts

```bash
npm start        # servidor de desarrollo
npm run build    # build de producción → dist/Fiz/browser
npm test         # tests unitarios con Vitest
npm run watch    # build en modo watch (desarrollo)
```

## Estructura del proyecto

```
src/app/
├── core/            # servicios, guards, interceptores, modelos comunes
├── features/
│   ├── auth/        # login, registro, layout de autenticación
│   └── business/    # dashboard, cuentas, transacciones, categorías, presupuestos
└── shared/          # componentes reutilizables (page-header, data-panel, etc.)
```

## Despliegue

El proyecto incluye un `Dockerfile` multi-stage que compila la app y la sirve con Nginx:

```bash
docker build -t fiz-frontend .
docker run -d -p 80:80 fiz-frontend
```

---

Proyecto personal desarrollado por Fabricio Diaz.
