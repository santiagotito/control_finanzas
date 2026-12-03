# PROJECT HANDOVER — Control Financiero

## ESTADO ACTUAL

> **2026-12-03 (commit ed26641, publicado):** el resumen mensual ahora suma los cargos **validados** de tarjeta de los **meses siguientes** al mes de trabajo, por mes de afectación. Antes solo contaba los del mes de trabajo, y la Black de dic-26 salía en 0 teniendo 277,73. No hay doble conteo: una regla recurrente ya registrada con el mismo nombre en ese mes no se proyecta.
> Última actualización: 2026-12-01

**Branch activo:** `main` (publicado en GitHub Pages: santiagotito.github.io/control_finanzas)
**Último cambio (2026-12-01, commit 97a5acf): MES DE TRABAJO + TRASPASO DE SALDO**
- El mes activo **no avanza con el calendario**: avanza cuando Santi toca "Cerrar <mes>" (en Transacciones).
  - Los cierres se guardan en la hoja **Configuracion** (Tipo `MesCerrado`, Valor `MES-YYYY-MM`).
  - Al primer uso se registró `MES-2026-10`: el mes de trabajo es noviembre de 2026.
- Panel (`MonthlyAccountsMatrix`): usa el mes de trabajo. **Las tarjetas se cuentan por MES DE AFECTACIÓN** (mes de la compra), no por mes de pago. Santi lo lleva así; probar por mes de pago fue un error y se revirtió.
- Transacciones: abre en el mes de trabajo. El botón **"Pasar saldo a <mes siguiente>"** (monto editable) crea 2 movimientos validados en la misma cuenta, con categoría **"Traspaso de saldo"**: salida en el mes y entrada en el siguiente.
- Los traspasos se excluyen de análisis, insights, BudgetGauge y CashFlowChart (`isCarryover` en `financialUtils`).
- **OJO:** la config local estaba desactualizada (apuntaba al Web App viejo, con datos hasta sep-2026). Antes de trabajar: **`git pull`**.
- Pendiente opcional: que el formulario proponga el mes de trabajo en "Mes afectación" (hoy propone el mes del calendario).

**Cambios recientes (últimos 5 commits):**
- `afce824` Fix login syntax error and improve backend robustness
- `174b658` Publicación para GitHub Pages: moviendo archivos a la raíz
- `a9d473b` Reestructurando para GitHub Pages: moviendo contenido de app a la raíz
- `d5132d4` Mejoras en Crecimiento Personal: hábitos custom, gratitud, frases y feedback visual
- `9283867` feat: Configure deployment to control_finanzas repo con GitHub Actions

**Pendiente prioritario:**
- [ ] Definir próximas features con BMAD (PRD / epics) — proyecto recién preparado para el flujo BMAD
- [ ] Actualizar README.md (todavía es el template genérico de Vite, no describe la app)
- [ ] Revisar que el deploy de GitHub Pages siga funcionando tras 5 meses sin cambios

**Archivos más activos del proyecto:**
- `backend.gs` — Backend Apps Script sobre Google Sheets (auth, CRUD, saldos)
- `src/services/api.js` — Cliente HTTP hacia el Apps Script
- `src/pages/Dashboard.jsx` — Dashboard principal con gráficos
- `src/pages/AnalysisPage.jsx` — Análisis y drill-down de deudas
- `src/context/AppContext.jsx` — Estado global de datos financieros
- `src/utils/financialUtils.js` — Cálculos financieros (cuotas, proyecciones)

**Decisiones activas (no están en el código):**
- El backend es un Web App de Google Apps Script pegado manualmente en el editor de Apps Script — `backend.gs` en el repo es la copia de referencia; cambios ahí requieren re-desplegar el Web App a mano.
- La app se movió del subdirectorio `app/` a la raíz del repo para simplificar el deploy a GitHub Pages (el directorio `app/` quedó vacío como remanente).
- Las peticiones POST al Apps Script usan `Content-Type: text/plain` para evitar preflight CORS.
- Deploy: GitHub Actions (`.github/workflows/deploy.yml`) publica al repo `control_finanzas` en GitHub Pages.

---

## HISTORIAL DE SPRINTS

### 2026-07-08 — Preparación del proyecto: handover + BMAD

**Qué se hizo:**
- Se creó este documento de handover (`PROJECT_HANDOVER.md`) con la sección ESTADO ACTUAL para habilitar `/handover prime` en próximas sesiones.
- Se preparó el proyecto para trabajar con la metodología BMAD (generación de contexto de proyecto para agentes IA).

**Archivos clave modificados:**
- `PROJECT_HANDOVER.md` — creado (este documento)
- `docs/project-context.md` — contexto del proyecto para agentes BMAD

**Decisiones técnicas:**
- El handover doc vive en la raíz del repo (no en `docs/`) para máxima visibilidad.

**Pendiente para la próxima sesión:**
- [ ] Correr `/handover prime` al iniciar la próxima sesión para cargar contexto barato
- [ ] Usar los skills BMAD (PRD, epics, stories) para planificar la siguiente ronda de features

### Resumen histórico (reconstruido desde git, feb 2026 y anteriores)

**Qué se hizo (últimas rondas de trabajo antes de este handover):**
- Login con email/password contra hoja `User` de Google Sheets + mejoras de robustez del backend (v5).
- Migración de la app desde `app/` a la raíz del repo y configuración de CI/CD a GitHub Pages (router basename, 404 handling, workflow en la raíz).
- Módulo de Crecimiento Personal: hábitos custom, registro de gratitud, frases motivacionales y feedback visual (`HabitContext`, hojas `Habitos`, `HabitosLog`, `Gratitud`, `Frases`).
- Dashboard rediseñado: alertas inteligentes, sincronización de cuotas, drill-down de deudas (modal en AnalysisPage), flujo de caja proyectado con filtros corregidos.
- Organización por cuenta en reglas recurrentes y pagos; ordenamiento en desgloses del Dashboard.

**Funcionalidad actual de la app (páginas):**
Dashboard, Transacciones, Cuentas, Metas, Objetivos Mensuales, Alertas de Pago, Reglas Recurrentes, Análisis, Configuración, Login. Herramientas: calculadora de compras diferidas, gauge de presupuesto, gráficos (Recharts).
