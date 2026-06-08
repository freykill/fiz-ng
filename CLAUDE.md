# FIZ — UI & Design Context

Angular 21 (standalone, control-flow `@if`/`@for`) + PrimeNG 21 + Tailwind CSS v4. Prettier: `printWidth: 120`, `singleQuote: true`.

Scripts: `npm start` (ng serve), `npm run build`, `npm test` (vitest).

## Backend API & Services

Backend: Express + TypeScript + Sequelize + PostgreSQL. JWT auth (`Authorization: Bearer <accessToken>`; access 15 min, refresh 7 días). Base URL en `environment.apiBaseUrl`.

**Envelope de respuesta** — todo viene envuelto:

```jsonc
{ "success": true, "message": "…", "data": { } }   // error: { success: false, message }
```

Modelado en `src/app/core/common/response.model.ts`:
- `ResponseGeneric<T>` → `{ success, message, data?: T }`.
- `Paginated<T>` → `{ items: T[], pagination: { page, limit, total, totalPages } }`.
- `PaginationQuery` → `{ page?, limit?, sortBy?, sortOrder?, search? }` (base de los query por recurso).
- `emptyPaginated<T>()` → fallback para `catchError`.

**Listados son paginados.** `GET /accounts`, `/categories`, `/transactions` devuelven `data: { items, pagination }` (NO un array plano). Siempre leer la lista como `res.data?.items ?? []`. `limit` máx. 100; para poblar dropdowns/sel=ALL pasar `{ limit: 100 }`. Los endpoints de `/dashboard/*` SÍ devuelven arrays directos en `data`.

> Causa raíz del `_data.slice is not a function` de PrimeNG: pasar `res.data` (objeto paginado) al `[value]` de `p-table`. Usar `res.data?.items`.

**Servicios** (`src/app/core/services`):
- `BusinessService` — accounts, categories, transactions, dashboard. Los list-methods aceptan un objeto query (`AccountQuery` / `CategoryQuery` / `TransactionQuery`, definidos junto a su modelo) y devuelven `ResponseGeneric<Paginated<T>>`. Helper privado `buildParams()` omite `undefined`/`null`/`''`.
- `AuthService` — `/auth/login|register|refresh|logout`. Sesión en `localStorage` (`currentSession`). `LoginResponse.data.users.idUser` (no `userId`).
- `UserService` — `GET/PUT /users/me` (`UserModel`, `UpdateUserRequest`).

**Filtros de transacciones** (`TransactionQuery`): `type`, `idAccount`, `idCategory` (usar `'null'` para "sin categoría"), `startDate`, `endDate`, + paginación. `TransactionModel.idCategory` es `number | null`.

**Reglas de negocio** (vienen del backend, no replicar en front): crear/editar/borrar transacción ajusta el `balance` de la cuenta; mover entre cuentas corrige ambos balances; borrar categoría deja `idCategory: null` en sus transacciones; borrar cuenta borra sus transacciones.

## Admin Screen Pattern

For business feature pages, **reuse the shared shell components in `src/app/shared/components` before writing page-specific layout markup.**

Import from the barrel:

```ts
import { FizDataPanel, FizPageHeader } from '../../../shared/components';
```

### `FizPageHeader` (`<fiz-page-header>`)

Page breadcrumb + title + description + main action.

| Input | Type | Notes |
| --- | --- | --- |
| `title` | `string` | Page title |
| `description` | `string` | Optional subtitle; hidden if empty |
| `breadcrumbHome` | `MenuItem` | PrimeNG breadcrumb home item (e.g. `{ icon: 'pi pi-home', routerLink: '/principal/dashboard' }`) |
| `breadcrumbItems` | `MenuItem[]` | Breadcrumb trail |

Content slot: `[page-actions]` → projected on the right of the header (use for the primary create button).

### `FizDataPanel` (`<fiz-data-panel>`)

Card section for tables/lists with its own header (title, description, filters/actions) and body.

| Input | Type | Notes |
| --- | --- | --- |
| `title` | `string` | Panel title |
| `description` | `string` | Optional; hidden if empty |

Content slots:
- `[panel-actions]` → filters / search / toolbar in the panel header.
- default (no slot) → panel body (the table/list).

### Template skeleton

```html
<div class="flex min-h-full flex-col gap-5">
  <fiz-page-header
    title="Transacciones"
    description="Gestiona tus ingresos, gastos y transferencias."
    [breadcrumbHome]="breadcrumbHome"
    [breadcrumbItems]="breadcrumbItems"
  >
    <button page-actions icon="pi pi-plus" (click)="newTransaction()" pButton>Nueva transaccion</button>
  </fiz-page-header>

  <fiz-data-panel title="Movimientos" description="Consulta, filtra y administra tus datos.">
    <div panel-actions class="flex flex-col gap-3 lg:flex-row lg:items-center">
      <!-- PrimeNG filters / search / selectbutton go here -->
    </div>

    <!-- PrimeNG table/list component goes here -->
  </fiz-data-panel>
</div>
```

## Styling Rules

- Use **PrimeNG components first** for feature page content when one exists.
- Use **Tailwind classes directly in templates** for page layout and simple custom UI.
- Do **not** add page-specific CSS for content screens unless there is no practical Tailwind/PrimeNG option. Layout/menu components may keep their own CSS when needed.
- Dark mode must use the FIZ tokens (defined in `src/styles.css`). Dark variant: `@custom-variant dark (&:where(.dark, .dark *))`.
- Keep screen surfaces consistent: page background `fiz-bg`, cards `fiz-surface`, elevated headers/toolbars `fiz-card` or `fiz-elevated`.
- Override PrimeNG defaults with Tailwind via the `!` important modifier (e.g. `bg-white! dark:bg-fiz-surface!`) and component `styleClass` inputs.

### FIZ Design Tokens (`src/styles.css` `@theme`)

Reference as Tailwind utilities, e.g. `bg-fiz-surface`, `text-fiz-text-2`, `border-fiz-border`.

**Surfaces (dark — main theme):** `fiz-bg`, `fiz-surface`, `fiz-card`, `fiz-elevated`, `fiz-border`, `fiz-border-subtle`
**Surfaces (light):** `fiz-bg-light`, `fiz-surface-light`, `fiz-card-light`
**Text:** `fiz-text`, `fiz-text-2`, `fiz-text-3`
**Brand:** `fiz-purple`, `fiz-purple-dark`, `fiz-indigo`, `fiz-blue`, `fiz-teal`, `fiz-green`, `fiz-primary`
**Brand gradients:** `fiz-gradient-full`, `fiz-gradient-hero`, `fiz-gradient-purple`, `fiz-gradient-ocean`, `fiz-gradient-emerald`, `fiz-gradient-diagonal`
**Semantic:** `fiz-success`, `fiz-info`, `fiz-warning`, `fiz-error`
**Table:** `fiz-table-header`, `fiz-table-row`, `fiz-table-row-alt` (+ `-light` variants)
**Fonts:** `--font-sans` (Inter), `--font-mono` (JetBrains Mono)

> Note: `styles.css` has a second `@theme` block that overrides the dark surface/text/table tokens — that block is the effective dark palette.

## Reference Screen

`src/app/features/business/pages/transaction` is the canonical reference. It demonstrates:

- `FizPageHeader` with PrimeNG breadcrumb and a primary create action (`[page-actions]`).
- `FizDataPanel` with `[panel-actions]` holding a `p-selectbutton` type filter (`ALL` / `INCOME` / `EXPENSE`) and a `p-iconfield` search input.
- A dedicated list subcomponent (`transaction-list`) rendering a PrimeNG `p-table` in the panel body, with `#header` / `#body` / `#emptymessage` templates, pagination, and `[loading]`.
- Reactive data flow: `combineLatest` of reload/type/search streams → `switchMap` to the service → filtered `transactions$` consumed with `| async`.
- Dark/light color usage via FIZ tokens and `!` overrides on PrimeNG.

### Reference adjustments / conventions to follow

- Pass arrays to `p-table [value]` defensively (`[value]="transactions || []"` / `(stream$ | async) ?? []`) — PrimeNG calls `.slice()` on the value and throws `_data.slice is not a function` if it is not an array.
- Split large screens: page container component (data orchestration) + presentational list/form subcomponents (`@Input`/`@Output`).
- Keep filtering/search reactive with RxJS `BehaviorSubject`s rather than imperative mutation.
- Use `pButton` directive + `icon="pi pi-…"` for actions; use `MessageService` for toasts and `ConfirmationService` for destructive confirmations.
