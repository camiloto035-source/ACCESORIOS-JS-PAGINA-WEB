## Resumen

Convertir el Excel `INVENTARIO` en la fuente de datos del catálogo. Los 256 SKU se cargan al navegador, se agrupan por **Categoría + Marca + Modelo** (1 producto) con sus variantes (color × talla). El admin gestiona todo desde `/admin`.

## Almacenamiento

- **Productos / stock / precios / imágenes**: `localStorage` (clave `motogear:catalog:v1`).
- **Login admin**: Lovable Cloud (Supabase Auth) con email + contraseña + tabla `user_roles` para el rol `admin`. *Único uso del backend por ahora.*
- Migración futura a Cloud queda preparada: misma estructura de datos.

## Flujo de datos

1. Al primer arranque, si `localStorage` está vacío, se carga `src/data/inventory-seed.json` (generado ahora desde tu Excel).
2. El admin puede re-importar un `.xlsx` desde `/admin/importar`:
   - Se parsea en el navegador con **SheetJS**.
   - Cada fila se hace **upsert por SKU**: actualiza precio/stock/estado si existe, crea si no.
   - Productos no presentes en el Excel **no se borran** (se preserva trabajo manual). Hay un toggle "eliminar faltantes" opcional.
3. Catálogo público lee del mismo store (sin cambios visuales).

## Mapeo Excel → Producto

| Excel | App |
|---|---|
| SKU Interno | `variant.sku` |
| Categoría | `product.category` (normalizada: Casco→cascos, etc.) |
| Marca | `product.brand` |
| Modelo | `product.model` |
| Tipo | `product.type` |
| Talla | `variant.size` |
| Color | `variant.color` |
| Precio Costo | `variant.cost` (oculto al cliente) |
| Precio Venta | `variant.price` |
| Stock Actual | `variant.stock` |
| Estado | derivado (agotado si stock 0) |

Las hojas `VENTAS`, `SALIDAS`, `RESUMEN DIARIO` se ignoran ahora pero el importador deja un hook para procesarlas en el futuro.

## Imágenes

- Al importar: cada producto nuevo usa el **placeholder de su categoría** (ya existe).
- En `/admin/producto/:code` el botón **"Generar imagen con IA"** llama al endpoint de imágenes de Lovable AI y guarda el resultado en base64 dentro de `localStorage` (por color). Esto te deja controlar el gasto de créditos.
- También botón **"Subir imagen"** para fotos reales (se guardan base64 hasta que migres a Supabase Storage).

> Generar las 256 imágenes automáticamente en el import gastaría muchos créditos; lo dejo a un clic por producto + un botón "Generar faltantes en esta categoría".

## Panel /admin

```text
/admin/login            email + contraseña
/admin                  dashboard (totales, agotados, bajo stock)
/admin/productos        tabla con buscador, filtro por categoría, marca, estado
/admin/producto/:code   editar precio, stock por variante, agotado, imágenes
/admin/producto/nuevo   crear producto manual
/admin/importar         subir .xlsx, preview de cambios, confirmar
```

Protección: layout `_admin` con `beforeLoad` que verifica sesión Supabase + rol `admin` via RPC `has_role`. Sin sesión → redirect a `/admin/login`.

## Backend (Cloud) — mínimo

- Tabla `user_roles` + enum `app_role` + función `has_role` (patrón estándar).
- Auth: email/password, sin confirmación de email para que puedas entrar de una.
- Tras crear tu cuenta, te asigno rol `admin` con un seed.

## Catálogo público

- Sin cambios visuales. Sólo se reemplaza `src/lib/products.ts` (datos hardcoded) por un store que lee de `localStorage` + seed.
- Hooks `useCatalog()`, `useProduct(code)` con suscripción a cambios para que el admin vea el efecto en vivo.

## Archivos clave

- `src/data/inventory-seed.json` — 256 SKU del Excel agrupados.
- `src/lib/catalog-store.ts` — store + upsert + persistencia.
- `src/lib/excel-import.ts` — parser SheetJS + reglas de upsert.
- `src/routes/admin/` — rutas del panel.
- Migración Supabase: `app_role`, `user_roles`, `has_role`.

## Lo que NO incluye (queda preparado)

- POS, ventas, facturación, clientes, estadísticas, hojas Ventas/Salidas/Resumen Diario.

¿Procedo?