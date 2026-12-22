# BRK · Calculadora de Margen — Arquitectura

## Qué es
App standalone (un solo `index.html` + Supabase) para calcular margen y descuentos por código BRK.
Uso exclusivo de Carlos Gómez — no es una herramienta de equipo.

## Stack
- Frontend: HTML/CSS/JS vanilla, sin build, un solo `index.html`. PWA (`manifest.json`, `sw.js`, iconos 192/512).
- Backend: Supabase (proyecto compartido "BRK", `ytgziytuldsqhymqjyig`). Las funciones y tablas propias viven en el schema **`descuentos`**; `public` pertenece a Smart Catalog y otras apps — nunca modificarlo sin confirmar.
- Hosting: Vercel (equipo `brk-brakes`), auto-deploy al hacer push a `main` (repo `BRKBrakes/brk-descuentos`).
- Auth: Supabase Auth (email/clave), usuario único `carlos.gomez@brkbrakes.com`. Token en `sessionStorage`.
- Librerías: ExcelJS (export con estilos).

## Fuente de datos
Todo viene en vivo de **`public.catalogo_precios_brk`** (tabla compartida con Smart Catalog; RLS activo, sin políticas: solo se lee vía funciones `security definer`).
Columnas: `cod, costo, precio_lv1, precio_lv2, precio_mt1, existencia, existencia_bog, marca, familia, notas, actualizado_en`.
- `existencia` = stock **Medellín (bodega 10001)** · `existencia_bog` = stock **Bogotá (bodega 34201)**.
- La tabla se llena con el sincronizador SIESA (`ActualizarBRK.bat` → `sincronizar_siesa.js`, desde el PC de Carlos) mediante `brk_siesa_cargar_precios` / `brk_siesa_append_precios`. Esta app **no escribe** en ella.
- La referencia se cruza quitando el prefijo `PC` y espacios.

## Schema `descuentos`
| Objeto | Propósito |
|---|---|
| `admin_auth` (tabla) | Hash bcrypt (pgcrypto) de la clave de Exportar |
| `ultima_carga_tipo` (tabla) | Fechas de carga mostradas en el footer |
| `get_producto(p_codigo)` | Búsqueda: costo, LV1/LV2/MT1, existencia, existencia_bog, familia, notas, marca |
| `exportar_productos(p_clave)` | Export completo, exige la clave además de la sesión |
| `estado_catalogo_precios()` | Total y última actualización (panel DATA) |
| `listar_ultima_carga()` | Footer; **única función accesible a `anon`** (se usa antes del login) |

Todas son `security definer` con `set search_path`; `revoke ... from public, anon` y `grant ... to authenticated` (salvo `listar_ultima_carga`).
Dic-2026: se eliminaron las tablas `productos_descuento`, `backups`, `historial_cargas` y las funciones de carga manual (`reemplazar_*`, `upsert_productos`, `crear_backup`, `revertir_ultima_carga`, `registrar_carga`, `listar_historial`, `validar_clave`, `actualizar_carga_tipo`).

## Reglas de negocio
- **Margen, no markup:** `(precio − costo) / precio`
- **Semáforo:** rojo <40 %, naranja 40–50 %, verde >50 %
- **Precio mínimo (40 %):** `costo / (1 − 0.40)` · **% máx. autorizado (margen 50 %):** `(precio − costo/(1 − 0.50)) / precio`
- Precios antes de IVA. Referencias sin costo se muestran igualmente.
- La búsqueda no filtra por familia (encuentra cualquier referencia de `catalogo_precios_brk`).

## Regla fija
Todo cambio estructural (tabla, función RPC, seguridad, arquitectura) actualiza este archivo y `RUNBOOK.md` en el mismo commit; los cambios solo visuales no.
