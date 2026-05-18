# Pletor AI Marketing Dashboard — Spec

**Fecha:** 2026-05-15 | **Estado:** Aprobado

---

## Objetivo

Crear un dashboard privado (`dashboard.html`) para el equipo de Hawaiian Fruits. Los usuarios inician sesión, eligen un agente de Pletor, suben una foto de producto, disparan la generación, y descargan los resultados (imágenes o video). Todas las generaciones quedan en historial.

---

## Arquitectura

- **Frontend:** `dashboard.html` — HTML/CSS/JS inline, sin framework ni build step
- **Auth:** Supabase Auth — email + contraseña. Sin registro público. Admin agrega usuarios manualmente.
- **Almacenamiento de uploads:** Supabase Storage bucket `uploads` — foto original del usuario
- **Outputs:** URLs permanentes de Pletor CDN (`large_url`) — no se re-suben a Supabase
- **Edge Function 1:** `start-generation` — sube imagen a Pletor, crea el run, guarda registro en DB, retorna inmediatamente
- **Edge Function 2:** `poll-generation` — consulta estado del run en Pletor; cuando termina, recoge URLs de outputs y actualiza DB
- **Base de datos:** tabla `generations` en Supabase

---

## Agentes de Pletor

Tres agentes disponibles, hardcodeados en el frontend y la Edge Function:

### 1. Quick Product Shot
- **agent_id:** `f6aff53f-f109-4570-a521-42b2beccd596`
- **Costo estimado:** 30 créditos
- **Inputs requeridos:**
  - `1c2960bb-b385-4581-9580-49f629ae03a0` — `text_input` — "How to represent the product" **(obligatorio)**
  - `3a94961e-cf55-4c1c-88e3-ba7c31c29a01` — `image_input` — "Drop your product image here" **(obligatorio)**
  - `001ee71c-a9bd-46ab-9ea0-b3cbca4abbb1` — `image_input` — "Visual references" **(omitir)**
- **Outputs:** 2 nodos de imágenes
  - `42b26ee9-e6bc-47bd-b6e7-509bb36e4d6a`
  - `2236e93a-7cd8-46f8-bfee-38dd4e96d4a2`
- **output_type:** `images`

### 2. Ads Resizer
- **agent_id:** `d2139dfb-9b3f-4808-8cac-de9ff1a93046`
- **Costo estimado:** 60 créditos
- **Inputs requeridos:**
  - `8a92f335-7807-4839-aa7b-a9f052526af2` — `image_input` — "Drop a static ad here" **(obligatorio)**
- **Outputs:** 4 nodos de imágenes (16:9, 1:1, 9:16, 3:4)
  - `097e32ea-194e-424b-88bb-a8f3791d9352`
  - `42555899-8b99-48e4-95d6-cba7fc3ca1a1`
  - `7652a3dc-dffc-42ef-919c-06aa5e11f6af`
  - `10224066-1c04-4c42-b5a4-59aaf7d5ce1f`
- **output_type:** `images`

### 3. Quick UGC Product Video
- **agent_id:** `b08f2719-febf-4d11-9229-b0cd3c8213c5`
- **Costo estimado:** 148 créditos
- **Inputs requeridos:**
  - `afa77833-9995-487b-bbf7-5628d32081ec` — `text_input` — "Type your brief here" **(obligatorio)**
  - `be95f029-a89e-4356-ab1f-5785e7fac3f3` — `image_input` — "Upload a product picture" **(obligatorio)**
- **Outputs:** 1 nodo de video
  - `9a63afe3-3954-45ee-82e4-59b2daf7404e`
- **output_type:** `videos`

---

## Pletor API

- **Base URL:** `https://api.pletor.ai/api/public/v1/`
- **Auth header:** `X-Api-Key: <PLETOR_API_KEY>`
- **Secret en Supabase:** variable de entorno `PLETOR_API_KEY` configurada en Supabase Dashboard → Edge Functions → Secrets

### Endpoints usados

| Operación | Método | Path |
|-----------|--------|------|
| Subir imagen | `POST` | `/assets/upload/` (multipart/form-data, campo `file`) |
| Crear run | `POST` | `/runs/` |
| Consultar run | `GET` | `/runs/{run_id}` |
| Detalle de asset | `GET` | `/assets/{asset_id}` |

### URL permanente de assets

Cada asset de Pletor tiene una `large_url` pública sin expiración:
- Imágenes: `https://app.pletor.ai/public/assets/{asset_id}_large.png`
- Videos: obtener del campo `url` en `GET /assets/{asset_id}` (formato varía)

### Subir imagen a Pletor (multipart)

```
POST /assets/upload/
X-Api-Key: ...
Content-Type: multipart/form-data

file: <binary>
```

Response: `{ "id": "asset-uuid", "url": "...", "large_url": "...", ... }`

### Crear run

```json
POST /runs/
{
  "agent_id": "<agent_id>",
  "inputs": [
    { "id": "<text_node_id>", "value": "texto del prompt" },
    { "id": "<image_node_id>", "value": { "asset_ids": ["<pletor_asset_id>"] } }
  ]
}
```

Response: `{ "id": "run-uuid", "status": "in_progress", ... }`

### Consultar run (polling)

```
GET /runs/{run_id}
```

- `status: "in_progress"` → seguir esperando
- `status: "completed"` → extraer `results[].value.asset_ids`
- `status: "failed"` → marcar error

### Extraer outputs del run completado

```json
{
  "status": "completed",
  "results": [
    { "id": "output_node_id", "value": { "asset_ids": ["out-asset-1", "out-asset-2"] } }
  ]
}
```

Para cada `asset_id` de output: llamar `GET /assets/{asset_id}` para obtener `large_url` (imágenes) o `url` (videos).

---

## Base de Datos

### Tabla `generations`

```sql
CREATE TABLE generations (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id       uuid        NOT NULL REFERENCES auth.users,
  created_at    timestamptz NOT NULL DEFAULT now(),
  agent_id      text        NOT NULL,
  agent_name    text        NOT NULL,
  input_url     text        NOT NULL,  -- URL pública Supabase Storage de la foto subida
  text_input    text,                  -- prompt de texto (null si el agente no lo requiere)
  pletor_run_id text,                  -- ID del run en Pletor (para polling)
  output_urls   jsonb       NOT NULL DEFAULT '[]',  -- array de URLs permanentes de Pletor
  output_type   text        NOT NULL DEFAULT 'images',  -- 'images' | 'videos'
  status        text        NOT NULL DEFAULT 'pending'   -- 'pending' | 'done' | 'error'
);
```

### Row Level Security (RLS)

```sql
ALTER TABLE generations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "users_own_generations" ON generations
  FOR ALL USING (user_id = auth.uid());
```

---

## Supabase Storage

### Bucket `uploads`

- Visibilidad: **público** (para que la Edge Function pueda descargar por URL)
- Sin bucket de outputs — los outputs usan URLs de Pletor directamente

### Path de uploads

```
uploads/{user_id}/{generation_id}.{ext}
```

La Edge Function descarga el archivo por su URL pública de Supabase Storage y lo sube a Pletor como binary.

---

## Edge Function 1: `start-generation`

**Ruta:** `POST /functions/v1/start-generation`  
**Auth:** JWT de Supabase en header `Authorization: Bearer <jwt>`

### Request body

```json
{
  "generation_id": "uuid",
  "agent_id": "f6aff53f-...",
  "agent_name": "Quick Product Shot",
  "input_storage_path": "uploads/{user_id}/{generation_id}.jpg",
  "text_input": "Fondo blanco profesional, enfoque en la textura"
}
```

(`text_input` es opcional — omitir o null para Ads Resizer)

### Lógica

1. Verificar JWT (Supabase verifica automáticamente con `verify_jwt = true`)
2. Descargar imagen desde Supabase Storage URL pública
3. Subir imagen a Pletor: `POST /assets/upload/` como multipart → obtener `pletor_asset_id`
4. Determinar nodos de input según `agent_id` (tabla hardcodeada)
5. Crear run en Pletor: `POST /runs/` con `agent_id` + inputs → obtener `pletor_run_id`
6. Insertar registro en `generations`: `status: 'pending'`, `pletor_run_id`, `input_url` (Supabase public URL)
7. Retornar `{ "generation_id": "...", "pletor_run_id": "..." }`

### Manejo de errores

- Pletor upload falla → retornar 500, no insertar en DB
- Pletor run create falla → retornar 500
- JWT inválido → Supabase retorna 401 automáticamente

---

## Edge Function 2: `poll-generation`

**Ruta:** `GET /functions/v1/poll-generation?run_id={pletor_run_id}&generation_id={uuid}`  
**Auth:** JWT de Supabase

### Lógica

1. Verificar JWT
2. Llamar `GET /runs/{run_id}` en Pletor
3. Si `status = 'in_progress'`: retornar `{ "status": "pending", "progress": <0-1> }`
4. Si `status = 'completed'`:
   a. Recopilar todos los `asset_ids` de todos los nodos de output (`results[].value.asset_ids`)
   b. Para cada asset_id: llamar `GET /assets/{asset_id}` → extraer `large_url` (imágenes) o `url` (videos)
   c. Actualizar `generations` en DB: `status = 'done'`, `output_urls = [...]`
   d. Retornar `{ "status": "done", "output_urls": [...], "output_type": "images"|"videos" }`
5. Si `status = 'failed'`:
   a. Actualizar `generations`: `status = 'error'`
   b. Retornar `{ "status": "error" }`

---

## Dashboard UI (`dashboard.html`)

### Estado 1: Login

- Fondo crema (`#f8f6f1`), formulario centrado verticalmente, máx 400px ancho
- Logo `HAWAIIAN FRUITS` encima con `letter-spacing` amplio
- Etiqueta `DASHBOARD` en gris pequeño
- Campos: Email + Contraseña (borde solo inferior, sin border-radius)
- Botón `"Entrar"` — negro, texto blanco, ancho completo
- Mensaje de error inline (rojo sutil) si credenciales incorrectas
- Al autenticarse → mostrar Estado 2

### Estado 2: Dashboard Principal

**Header fijo (80px):**
- Logo `HAWAIIAN FRUITS` a la izquierda
- Email del usuario en gris + botón `"Cerrar sesión"` a la derecha
- Fondo `#f8f6f1`, `border-bottom: 1px solid #e0ddd7`

**Sección de generación (padding 2rem, max-width 900px, centrado):**

*Selector de agente — 3 botones horizontales:*
- `"Product Shot"` | `"Ads Resizer"` | `"UGC Video"`
- Botón activo: fondo negro, texto blanco. Inactivo: fondo beige, texto negro.
- Al cambiar agente: actualizar campos visibles y etiqueta de créditos

*Créditos estimados:* texto pequeño en gris debajo del selector — `"~30 créditos"` / `"~60 créditos"` / `"~148 créditos"`

*Campo de texto (condicional — visible para Product Shot y UGC Video):*
- Label: `"Descripción"` (Product Shot) o `"Brief de campaña"` (UGC Video)
- Textarea de 3 líneas, borde solo inferior
- Placeholder Product Shot: `"Ej: Fondo blanco, enfoque en la textura del producto"`
- Placeholder UGC: `"Ej: Video para Instagram dirigido a jóvenes 18-30, tono divertido"`

*Zona de upload:*
- Borde punteado `2px dashed #d4cfc6`, padding 2rem, cursor pointer
- Estado vacío: texto `"Arrastra una foto aquí"` + `"o haz clic para seleccionar"` en gris
- Estado con imagen: preview miniatura (200px max) + nombre del archivo + botón `"×"` para quitar
- `<input type="file" accept="image/*">` oculto

*Botón `"Generar"`:*
- Negro, texto blanco, padding generoso, ancho completo
- Deshabilitado (opacity 0.4, cursor not-allowed) hasta que haya imagen seleccionada
- Para Product Shot y UGC: también requiere texto no vacío

**Sección de historial:**
- Separador `border-top: 1px solid #e0ddd7` + padding-top 2rem
- Etiqueta `"GENERACIONES"` estilo spec (gris, letra-spacing)
- Grid de tarjetas — 1 columna en mobile, 2 en tablet, 3 en desktop
- Cada tarjeta:
  - Miniatura de la foto original (izquierda, 80px × 80px, object-fit cover)
  - Nombre del agente + fecha formateada (`"15 May 2026, 11:34"`) a la derecha
  - Badge de status: `"Generando..."` (gris parpadeante) / `"Listo"` (negro) / `"Error"` (rojo sutil)
  - Grid de outputs (imágenes o `<video>`) debajo, máx 4 visibles
  - Botón de descarga por output (anchor `download`)
- Estado vacío: `"Aún no tienes generaciones."`

### Estado 3: Loading Overlay

- `position: fixed; inset: 0; background: rgba(248,246,241,0.85)`
- Spinner CSS: anillo `border: 3px solid #e0ddd7; border-top-color: #1a1a1a; border-radius: 50%; animation: spin 1s linear infinite`
- Barra de progreso fina debajo del spinner (refleja `progress` de Pletor, 0→1)
- Texto: `"Generando... esto puede tomar entre 1 y 3 minutos"`

---

## Flujo Completo del Cliente

1. Abrir `dashboard.html` → verificar sesión Supabase → si no hay sesión: Estado 1 (login)
2. Login → Supabase Auth → Estado 2
3. Seleccionar agente (default: Product Shot)
4. Llenar texto (si aplica) + seleccionar imagen
5. Click `"Generar"`:
   a. Generar `generation_id = crypto.randomUUID()`
   b. Subir imagen a Supabase Storage → `uploads/{user_id}/{generation_id}.{ext}`
   c. Llamar `start-generation` con `generation_id`, `agent_id`, `storage_path`, `text_input`
   d. Mostrar Estado 3 (loading overlay)
   e. Iniciar polling: llamar `poll-generation?run_id=...&generation_id=...` cada **5 segundos**
   f. Actualizar barra de progreso con `progress` de la respuesta
   g. Cuando `status = 'done'`: ocultar overlay, mostrar outputs en la parte superior, agregar tarjeta al historial
   h. Cuando `status = 'error'`: ocultar overlay, mostrar mensaje de error inline
6. Descargar output: `<a href="{large_url}" download>` — funciona directo desde Pletor CDN

---

## Estilo Visual

Paleta idéntica a `index.html`:
- `--cream: #f8f6f1`
- `--black: #1a1a1a`
- `--gray: #999999`
- `--beige: #d4cfc6`
- `--beige-light: #e0ddd7`
- `--white: #ffffff`

Fuente: Inter (Google Fonts, weights 400/600/700)  
Sin emojis. Sin colores brillantes. Todo cuadrado (sin border-radius en inputs/botones).

---

## Archivos

| Archivo | Acción |
|---------|--------|
| `dashboard.html` | Crear — HTML + CSS + JS inline |
| `supabase/functions/start-generation/index.ts` | Crear — Edge Function Deno/TypeScript |
| `supabase/functions/poll-generation/index.ts` | Crear — Edge Function Deno/TypeScript |
| `supabase/migrations/001_generations.sql` | Crear — tabla + RLS |
| `index.html` | No modificar |

---

## Dependencias Externas

- **Supabase JS SDK v2:** `https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js`
- **Supabase CLI:** para deploy de Edge Functions (`supabase functions deploy`)
- **Google Fonts:** Inter

---

## Fuera de Alcance

- Registro público de usuarios
- Edición de outputs
- Scheduling / publicación automática en redes sociales
- Notificaciones push o email
- Soporte para múltiples imágenes de referencia en Product Shot
