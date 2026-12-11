# INFORME DE CORRECCIÓN SELECTIVA WCAG 2.2 NIVEL AA – RESTOXYZ

**Fecha:** 11 de diciembre de 2026  
**Alcance autorizado:** Remediación selectiva exclusiva de 8 criterios WCAG 2.2 (Nivel A y AA).  
**Declaración de cumplimiento:** Este informe documenta la corrección técnica de los **8 criterios autorizados**. Debido a que permanecen pendientes otros criterios WCAG 2.2 A/AA fuera del alcance de esta intervención y no se ejecutaron pruebas dinámicas en navegador real dentro del entorno contenedor, **no se declara cumplimiento total de WCAG 2.2 Nivel AA**.

---

## 1. Fase 1 – Protección del Proyecto

Antes de modificar archivos se verificó el estado del repositorio:

- **Comando ejecutado:** `git status`
- **Resultado:** El directorio `/app/applet` no contiene repositorio `.git` (`fatal: not a git repository`, código de salida 128). No existían ramas, cambios en *stage*, cambios *unstaged* ni archivos pendientes de control de versiones.
- **Integridad funcional:** No se ejecutaron comandos destructivos ni se alteró la lógica de negocio, cálculos de precios, impuestos, descuentos, gestión de mesas/pedidos/caja/facturación ni permisos RBAC.

---

## 2. Alcance de Criterios Intervenidos

Se corrigieron exclusivamente los ocho criterios aprobados:

1. **1.1.1 – Contenido no textual (Nivel A)**
2. **1.3.1 – Información y relaciones (Nivel A)**
3. **1.3.3 – Características sensoriales (Nivel A)**
4. **1.4.1 – Uso del color (Nivel A)**
5. **4.1.2 – Nombre, rol y valor (Nivel A)**
6. **1.4.3 – Contraste mínimo (Nivel AA)**
7. **1.4.11 – Contraste no textual (Nivel AA)**
8. **2.5.8 – Tamaño del objetivo (mínimo) (Nivel AA)**

---

## 3. Archivos Modificados (23 componentes)

| Archivo | Criterios atendidos | Cambios realizados |
|---|---|---|
| `src/components/tables/TableCard.tsx` | 1.1.1, 1.3.1, 4.1.2, 1.4.3, 1.4.11, 2.5.8 | Sustitución de tarjeta interactiva anidada por `<article>` con botón principal hermano y acciones secundarias (`z-10 pointer-events-auto`) separadas; `aria-hidden="true"` en indicadores/barras decorativas; `aria-disabled`; bordes exteriores y de estado reforzados a `border-slate-500` (4.76:1), `border-purple-600`/`700` (5.38:1 / 6.51:1), `border-amber-700` (5.02:1), `border-sky-600`/`700` (4.10:1 / 5.57:1), `border-rose-600`/`700` (4.70:1 / 5.72:1) y `border-emerald-700` (5.21:1); objetivos `min-h-7`/`min-h-8`. |
| `src/components/tables/TableManagementScreen.tsx` | 1.3.1, 1.3.3, 4.1.2, 1.4.3, 1.4.11, 2.5.8 | Extracción de acciones CRUD (editar, eliminar, nuevo salón) fuera de `role="tablist"` hacia un `<div role="group" aria-label="Acciones de salón">`; asignación de `id="salon-tab-*"` y `aria-controls="table-floor-canvas"` en pestañas, `role="tabpanel"` y `aria-labelledby` en el plano; sustitución de `"filtro superior"` por `"filtro de estado"` (`1.3.3`); ampliación del botón `Cancelar` del banner de fusión a `min-h-8` (`2.5.8`); ajuste de `handleStartTableDrag` a `React.PointerEvent<HTMLElement>`; `bg-amber-700` en insignia de fusión; bordes `border-slate-500`/`*-600` y `placeholder-slate-600`; zoom y botones de cierre con `min-w-8 min-h-8`/`min-h-9`. |
| `src/components/cashier/CashierManagementScreen.tsx` | 1.3.1, 4.1.2, 1.4.3, 1.4.11, 2.5.8 | Vinculación completa `role="tablist"`, `role="tab"`, `aria-controls` y `role="tabpanel"` con `aria-labelledby`; reemplazo de `<tr onClick>` por `<button type="button">` semántico en folio de documento; mejora de contraste textual y bordes `border-slate-500`. |
| `src/components/cashier/HistoricalInvoiceCard.tsx` | 1.1.1, 1.4.3, 1.4.11 | `aria-hidden="true"` en iconos decorativos; actualización de etiquetas `text-slate-400` a `text-slate-300` sobre fondo oscuro (`9.85:1`); refuerzo de borde del botón `Copiar` de `border-slate-600` a `border-slate-400` (`5.71:1` sobre `slate-800`); actualización de hover en botón de impresión (`hover:bg-emerald-800`). |
| `src/components/devops/SprintAndDevOpsHub.tsx` | 1.1.1, 1.3.1, 4.1.2, 1.4.3, 1.4.11, 2.5.8 | Relaciones `tab`/`tabpanel` completas para las 7 vistas; botones con `aria-pressed`; barra de velocidad con `role="progressbar"` y atributos `aria-value*`; `aria-hidden="true"` en iconos de copia; mejora de contraste, bordes `border-slate-500` y altura `min-h-8`. |
| `src/components/reports/ReportsAuditScreen.tsx` | 1.1.1, 1.4.1, 1.4.3, 1.4.11, 2.5.8 | Leyenda explícita con niveles de demanda (`Alta ≥80%`, `Media 50–79%`, `Normal <50%`), porcentajes textuales y `role="progressbar"` en franjas horarias; actualización de barra y punto de demanda media de `bg-amber-600` a `bg-amber-700` (≥ 3:1 sobre pista `bg-slate-200`); refuerzo del borde del botón `Facturas Históricas` de `border-emerald-300` a `border-emerald-700` (`5.21:1`); `aria-hidden="true"` en iconos; bordes `border-slate-500` y objetivos `min-h-8`. |
| `src/components/kds/KitchenDisplayScreen.tsx` | 1.1.1, 4.1.2, 1.4.3, 1.4.11 | `aria-hidden="true"` en `ChefHat`, punto pulsante, `CheckCircle`, `Clock` y `Store`; eliminación de `opacity-80` en ítems completados; mejora de contraste vacío (`text-slate-300`); refuerzo de bordes interactivos sobre tema oscuro (`border-slate-700`/`700/80` → `border-slate-400` `5.71:1`–`6.96:1`; `border-amber-500/40` → `border-amber-500` `8.31:1`; `border-emerald-500/40` → `border-emerald-500` `5.77:1`); hover `hover:bg-emerald-800`. |
| `src/components/pos/PosOrderingScreen.tsx` | 1.1.1, 1.3.3, 1.4.3, 1.4.11, 2.5.8 | Sustitución de instrucción sensorial (`"de la izquierda"`) por `"Selecciona productos del catálogo..."`; bordes `border-slate-500` y refuerzo en botones secundarios `PRECUENTA` (`border-purple-700`, `6.51:1`), `DIVIDIR` (`border-sky-700`, `5.57:1`) y eliminar ítem (`border-rose-700`, `5.72:1`); `min-h-8`/`min-h-9`/`min-h-11`; contraste en `text-slate-600`/`amber-800`/`emerald-800`/`sky-800`. |
| `src/components/pos/ModifierModal.tsx` | 1.1.1, 1.3.3, 4.1.2, 1.4.3, 1.4.11 | Reemplazo de `role="radiogroup"`/`role="radio"` incompletos por `<div role="group" aria-labelledby="modifier-options-heading">` con `<button type="button" aria-pressed={isSelected}>`; eliminación de referencia sensorial `"a la izquierda"`; `aria-hidden="true"` en `Flame`, `Zap`, `Check`; mejora de contraste y bordes `border-slate-500`. |
| `src/components/pos/PaymentModal.tsx` | 1.1.1, 1.4.3, 1.4.11, 2.5.8 | `bg-emerald-700`, `text-emerald-800`/`amber-800`/`sky-800`; `aria-hidden="true"` en `Banknote` y `Printer`; bordes `border-slate-500`/`emerald-600`/`sky-600`/`purple-600`; altura mínima `min-h-8`/`min-h-9`/`min-h-10` en botones de autocompletado, efectivo rápido, impresión y retorno a mesas. |
| `src/components/pos/PreBillModal.tsx` | 1.4.11 | Agregado de `border border-slate-500` en Cerrar y `border-purple-600` en Marcar Precuenta. |
| `src/components/pos/SplitBillModal.tsx` | 1.4.3, 1.4.11 | `border-slate-500` y `placeholder-slate-600` en botones de división predefinida, inputs, selects y Cancelar. |
| `src/components/pos/DiscountAuthModal.tsx` | 1.4.11 | `border-slate-500` en botones de porcentaje, inputs, select y Cancelar; `border-amber-700` en campo PIN. |
| `src/components/layout/TopNavbar.tsx` | 1.1.1, 1.4.11 | `alt=""` en avatar decorativo redundante junto a `currentUser.name`; `border-rose-500` en botón de cierre de sesión. |
| `src/components/admin/AdminConfigLayout.tsx` | 1.1.1, 1.4.3, 1.4.11 | `bg-emerald-700`, `text-slate-300`, `alt=""` en avatar redundante, borde `border-slate-400` en botón `Cerrar Sesión` (`5.71:1` sobre `slate-800`) y hover `hover:bg-emerald-800` en Abrir Terminal POS. |
| `src/components/auth/LoginScreen.tsx` | 1.1.1, 1.4.3, 1.4.11 | `border-slate-500`, `placeholder-slate-600` y `alt=""` en avatares decorativos dentro de tarjetas de persona con nombre visible. |
| `src/components/channel/ChannelSelectScreen.tsx` | 1.4.3, 1.4.11 | `border-slate-500` en botones Canal A, Canal B y grupo de plataformas; hover `hover:bg-emerald-800` en acceso a Backoffice. |
| `src/components/admin/AdminUsersView.tsx` | 1.1.1, 1.4.3, 1.4.11, 2.5.8 | `aria-hidden="true"` en iconos decorativos y avatares redundantes; `text-slate-600` y `border-slate-500` en inputs, select y Cancelar; `min-h-9` (`≥ 36 px`) en barra de búsqueda. |
| `src/components/admin/AdminProductsView.tsx` | 1.1.1, 1.4.3, 1.4.11, 2.5.8 | `aria-hidden="true"` en iconos; `text-slate-600`/`amber-900`/`sky-900`; `border-slate-500` en formularios/toggles/Cancelar; checkboxes ampliados a `w-6 h-6` (`24×24 px`); `min-h-9` en buscador y filtro de categoría. |
| `src/components/admin/AdminDiscountsView.tsx` | 1.1.1, 1.4.3, 1.4.11, 2.5.8 | Eliminación de `opacity-60` en tarjeta inactiva; `aria-hidden="true"` en iconos; mejora de contraste, bordes `border-slate-500` y checkboxes `w-6 h-6`. |
| `src/components/admin/AdminChannelsView.tsx` | 1.1.1, 1.4.3, 1.4.11 | Eliminación de `opacity-60` en canal inactivo; `aria-hidden="true"` en iconos e insignia de código; bordes `border-slate-500` y `border-emerald-600`; contraste mejorado. |
| `src/components/admin/AdminProfilesView.tsx` | 1.1.1, 1.4.3, 1.4.11 | `aria-hidden="true"` en `ShieldCheck`/`Info`; `text-slate-600`; bordes `border-emerald-600`/`border-slate-500` en celdas de matriz RBAC. |
| `src/components/admin/AdminMenusView.tsx` | 1.1.1, 1.4.3, 1.4.11, 2.5.8 | `aria-hidden="true"` en iconos; eliminación de `opacity-60` en fila deshabilitada; `text-rose-700` (`5.72:1` sobre `rose-50`) en eliminar producto interno; `text-slate-600/700`; `border-slate-500` en inputs/selects/textarea/Cancelar; checkboxes `w-6 h-6`; `min-h-8`/`min-h-9` en buscador, filtros, selects e inputs de precios/sustituciones; botón `+ Añadir Modificador` en `min-h-7`. |

---

## 4. Comparativa Antes vs Después

| Criterio | Estado Anterior | Estado Después |
|---|---|---|
| **1.1.1 Contenido no textual** | Iconos decorativos sin `aria-hidden`, avatares redundantes con texto alternativo duplicado, gráficas porcentuales sin alternativa textual programática. | Iconos puramente visuales con `aria-hidden="true"`, avatares redundantes con `alt=""` (manteniendo descripciones en imágenes de menú), y barras con `role="progressbar"` + `aria-label`/`aria-valuenow` y valores visibles. |
| **1.3.1 Información y relaciones** | Botones anidados en `TableCard`, acciones CRUD dentro de `role="tablist"` en salones, pestañas sin `aria-controls`/`tabpanel`, filas `<tr onClick>` en Caja. | `<article>` con botones hermanos en `TableCard`; acciones CRUD separadas en `<div role="group">`; relación completa `tablist` / `tab` / `tabpanel` con `aria-controls` y `aria-labelledby`; botones semánticos en celdas de tabla. |
| **1.3.3 Características sensoriales** | Instrucciones basadas en ubicación visual (`"de la izquierda"`, `"a la izquierda"`, `"filtro superior"`). | Referencias funcionales por nombre de sección/control (`"del catálogo"`, `"filtro de estado"`, nombres de grupos y opciones). |
| **1.4.1 Uso del color** | Gráficas de demanda horaria y canales dependientes principalmente del color de barra. | Leyenda explícita (`Alta ≥80%`, `Media 50–79%`, `Normal <50%`), etiquetas textuales de nivel de demanda y porcentajes visibles junto al color. |
| **4.1.2 Nombre, rol y valor** | `role="radiogroup"`/`role="radio"` incompleto sin gestión de teclado radio; controles sin estados `aria-pressed`/`aria-disabled` claros. | Grupos semánticos con `<button type="button" aria-pressed={...}>`; atributos nativos `disabled` y `aria-disabled` en controles aplicables; roles de pestaña consistentes. |
| **1.4.3 Contraste mínimo** | Textos secundarios `text-slate-400/500`, icono `text-rose-600`, etiquetas `amber-600`/`emerald-600` con texto blanco, tarjetas inactivas atenuadas con `opacity-60/80`, hover `emerald-600`. | Textos secundarios ajustados a `text-slate-600/700/800` (claro, ≥ 7.5:1) y `slate-200/300` (oscuro, ≥ 9.85:1), icono en `text-rose-700` (`5.72:1`), fondos `emerald-700`/`amber-700`, hover `emerald-800`, y eliminación de `opacity-*` en contenido no deshabilitado. |
| **1.4.11 Contraste no textual** | Tarjetas interactivas (`TableCard`) y botones con `border-slate-200`/`300`/`sky-500`/`emerald-300`; controles oscuros (`KDS`, `AdminConfigLayout`, `HistoricalInvoiceCard`) con `border-slate-600`/`700` o `/40`; barra `bg-amber-600` sobre `bg-slate-200`. | Bordes en modo claro reforzados a `border-slate-500` (`4.76:1`), `*-600`/`*-700` (`4.10:1`–`6.51:1`); bordes sobre modo oscuro elevados a `border-slate-400` (`5.71:1`–`6.96:1`) y `border-emerald-500`/`amber-500` sólidos (`5.77:1`–`8.31:1`); barra de demanda media en `bg-amber-700`. |
| **2.5.8 Tamaño del objetivo (mínimo)** | Checkboxes `w-4 h-4`/`w-5 h-5` (16–20 px), botón cancelar fusión, buscadores y selectores compactos (`py-1`/`py-1.5`) sin altura mínima garantizada, botones de zoom/cierre/modificador menores a 24 × 24 px. | Checkboxes de backoffice ampliados a `w-6 h-6` (24 × 24 px) y botones, buscadores, selectores e inputs compactos dotados de `min-h-7`/`min-h-8`/`min-h-9` (≥ 28–36 px). |

---

## 5. Validación Técnica y Resultados

| Verificación | Resultado | Detalle |
|---|---|---|
| `npm run lint` (`tsc --noEmit`) | **Aprobado (0 errores)** | Comprobación completa de tipos TypeScript tras todas las ediciones finales. |
| `npm run build` (`vite build`) | **Aprobado** | Compilación de producción completada sin errores. |
| Cálculo matemático de contraste WCAG (valores hex Tailwind) | **Aprobado (25/25 pares críticos)** | Verificados ≥ 3:1 en todos los bordes no textuales (`4.10:1`–`8.31:1`) y ≥ 4.5:1 en textos e iconos (`5.02:1`–`9.85:1`). |
| Inspección estática automatizada (`src/**/*.tsx`, 28 archivos) | **Aprobado (0 hallazgos residuales)** | Verificado: 0 `<img>` sin `alt` (`7/7`), 0 copias sensoriales (`"filtro superior"`, izquierda/derecha), 0 `text-rose-600`, 0 botones/controles interactivos con `border-slate-600`/`700` o `/40`, 0 `role="tab"` sin `aria-controls` (`3 tablist`, `10 tab`, `9 tabpanel`), 0 `<tr onClick>` o `<div role="button">`. |
| Pruebas dinámicas en navegador real (Chromium / axe / focus visual en runtime) | **No ejecutado (limitación de entorno)** | El contenedor de ejecución no dispone de binario `chromium` / `google-chrome` para inspección DOM en vivo. |

---

## 6. Nuevos Hallazgos Detectados Durante la Remediación

1. **Propagación de tipos al corregir jerarquía semántica (`1.3.1`):** Al migrar la raíz de `TableCard.tsx` de `<div>` a `<article>`, TypeScript detectó el error `TS2345` en `TableManagementScreen.tsx` porque `handleStartTableDrag` esperaba `React.PointerEvent<HTMLDivElement>`. Se generalizó a `React.PointerEvent<HTMLElement>`.
2. **Controles CRUD remanentes en `role="tablist"` (`1.3.1`):** En la verificación posterior, `TableManagementScreen.tsx` conservaba los botones de editar/eliminar salón y `Nuevo salón` dentro de `role="tablist"`, y las pestañas carecían de `id`/`aria-controls`. Se reubicaron en un grupo hermano `Acciones de salón` vinculados a `#table-floor-canvas`.
3. **Bordes de bajo contraste en tarjetas interactivas y modo oscuro (`1.4.11`):** En la auditoría profunda de luminancia se detectaron bordes `< 3:1` en `TableCard.tsx` (`border-slate-200`, `*-300`, `*-500` sobre tintes claros), `KitchenDisplayScreen.tsx` (`border-slate-700/80`, `border-amber-500/40`, `border-emerald-500/40`), `AdminConfigLayout.tsx` (`border-slate-700`), `HistoricalInvoiceCard.tsx` (`border-slate-600`), `PosOrderingScreen.tsx` (`border-sky-500`/`purple-500`/`rose-500`) y `ReportsAuditScreen.tsx` (`border-emerald-300`), todos corregidos a ≥ 4.10:1.
4. **Objetivo compacto, texto sensorial y contraste residual (`2.5.8` / `1.3.3` / `1.4.3`):** Se identificó la frase posicional `"filtro superior"` en `TableManagementScreen.tsx`, el botón `Cancelar` de fusión sin `min-h-8`, buscadores/selectores en `AdminMenusView.tsx`, `AdminProductsView.tsx` y `AdminUsersView.tsx` sin `min-h-*`, etiquetas `text-slate-400` en `HistoricalInvoiceCard.tsx` e icono `text-rose-600` en `AdminMenusView.tsx`; todos resueltos en esta revisión.

---

## 7. Criterios Corregidos vs Pendientes (Fuera de Alcance)

- **Corregidos en esta fase (8 criterios):** `1.1.1`, `1.3.1`, `1.3.3`, `1.4.1`, `4.1.2`, `1.4.3`, `1.4.11`, `2.5.8`.
- **Pendientes fuera del alcance autorizado (sin intervenir):**
  - **2.1.1 Teclado (Nivel A):** Alternativa completa de teclado para reubicación espacial en el lienzo de mesas y cierre/navegación con flechas o `Escape` en menús desplegables personalizados.
  - **2.2.2 Pausar, detener, ocultar (Nivel A):** Control para pausar o detener indicadores con animación continua (`animate-pulse`) en KDS cuando superan los 15 minutos, más allá de `motion-reduce:animate-none`.
  - **1.4.4 / 1.4.10 / 1.4.12 (AA):** Pruebas empíricas en navegador real de ampliación al 200%, reflow a 320 CSS px y espaciado de texto personalizado.
  - **2.4.6 / 2.4.7 / 2.4.11 / 3.3.x (AA):** Auditoría dinámica en navegador del indicador de foco visible (`Focus Not Obscured`), validación/sugerencia de errores y prevención de errores financieros/eliminación.
