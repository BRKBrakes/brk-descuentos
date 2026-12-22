# BRK · Calculadora de Margen — Runbook

## Actualizar precios, costos y stock (uso normal)
La app ya no carga archivos. Los datos se actualizan con el sincronizador SIESA (el mismo que alimenta Smart Catalog):
1. En el PC de Carlos (con VPN/RDP a SIESA) ejecutar `ActualizarBRK.bat`.
2. Revisar en el panel **DATA** la fecha de "Estado actual" y el total de referencias.
Si no sincroniza: revisar que haya VPN, que el `.env` esté completo y que `SUPABASE_SESSION_TOKEN` (sesión admin de Smart Catalog) no haya expirado.

## Si "Exportar" da error
- "Clave incorrecta": verificar la clave. Se guarda como hash en `descuentos.admin_auth` (id=1); nunca en el código.
- El mensaje se oculta a propósito; ver la consola del navegador.

## Si la búsqueda da `permission denied for schema descuentos`
```sql
grant usage on schema descuentos to authenticated;
```

## Al recrear una función (`drop function` + `create function`)
Postgres vuelve a dar EXECUTE a PUBLIC. Siempre repetir:
```sql
revoke execute on function descuentos.<fn>(<args>) from public, anon;
grant execute on function descuentos.<fn>(<args>) to authenticated;
```
Verificar que solo `listar_ultima_carga` quede con `anon`:
`select proname from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='descuentos' and has_function_privilege('anon',p.oid,'execute');`

## Login
- Usuario único en Supabase → Authentication → Users. Sesión en `sessionStorage` (sobrevive a `Ctrl+R`, se borra al cerrar el navegador). Botón "Salir" la cierra.
- Cambio de clave: por SQL (`update auth.users set encrypted_password = extensions.crypt('<nueva>', extensions.gen_salt('bf')) where email = '...';`). La recuperación por correo requiere que la Site URL de Supabase Auth sea el dominio de Vercel.

## Actualizar el código
Los datos viven en Supabase: reemplazar el HTML nunca borra datos. Push a `main` → Vercel despliega solo.

## Límite de filas de la API
Supabase limita a 1000 filas por defecto; ya está en 20000 (Settings → Data API → Max Rows). Si la tabla supera ese número, subirlo.
