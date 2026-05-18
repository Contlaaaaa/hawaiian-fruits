# Hawaiian Fruits — Rediseño de Página Web

**Fecha:** 2026-05-14  
**Estado:** Aprobado

---

## Objetivo

Rediseñar la página actual (colorida, con emojis, estilo infantil) a una presentación profesional y formal, inspirada en espv.mx. La página pasa de ser una tienda de producto a ser una presentación institucional de la marca.

---

## Paleta y Estilo Visual

- **Fondo principal:** Blanco crema (`#f8f6f1`)
- **Color de texto:** Negro oscuro (`#1a1a1a`)
- **Acento secundario:** Beige / gris cálido (`#d4cfc6`, `#e0ddd7`)
- **Botones / navbar scrolled / CTA fondo:** Negro (`#1a1a1a`)
- **Texto sobre negro:** Blanco (`#ffffff`)
- **Fuente:** Inter (Google Fonts) — sans-serif limpio y neutral
- **Cero emojis.** Cero colores brillantes (verde hawaii, amarillo, naranja).
- **Imágenes placeholder:** `https://images.unsplash.com` — fotografías de frutas tropicales y fábricas de alimentos. Se sustituirán por imágenes reales después.

---

## Estructura de Secciones

### 1. Navbar
- Posición: `fixed`, top
- Estado inicial: fondo transparente, texto blanco (sobre el hero)
- Estado al hacer scroll (>80px): fondo blanco crema, texto negro, sombra sutil
- Logo: `HAWAIIAN FRUITS` en texto, tipografía con `letter-spacing` amplio
- Links: Inicio · Nosotros · Ubicación · Contacto (scroll suave a cada sección)
- Botón CTA: negro con texto blanco `"Contacto"`, sin bordes redondeados (estilo cuadrado/rectangular)
- Mobile: menú hamburguesa que despliega links en panel vertical

### 2. Hero
- Altura: `100vh`
- Fondo: imagen de fondo full-cover (placeholder: paisaje tropical o fruta)
- Efecto parallax: la imagen se mueve a 0.5x la velocidad del scroll (implementado con `background-attachment: fixed` o JS scroll handler)
- Overlay: gradiente oscuro de izquierda a derecha (`rgba(0,0,0,0.65)` izquierda → transparente derecha)
- Contenido (alineado a la izquierda, verticalmente centrado):
  - Etiqueta pequeña: `"DESDE 2020"` en gris claro, `letter-spacing` amplio
  - Título H1 grande: `"Gomitas premium\nde Hawaii"` en blanco, fuente bold
  - Subtítulo: `"Sabores tropicales elaborados con ingredientes naturales"` en blanco semitransparente
  - Sin botones en el hero

### 3. Quiénes Somos
- Fondo: blanco crema (`#f8f6f1`)
- Layout: dos columnas 50/50, padding vertical generoso (`6rem`)
- **Columna izquierda (texto):**
  - Etiqueta: `"QUIÉNES SOMOS"` en gris, `letter-spacing` amplio, `font-size` pequeño
  - Título H2: `"Una marca hecha con pasión tropical"`
  - Párrafo: descripción de la empresa (placeholder: fundada en 2020, comprometida con la calidad, ingredientes naturales, sabores inspirados en Hawaii)
  - Segundo párrafo: misión/valores (placeholder)
- **Columna derecha (imagen):**
  - Imagen rectangular, object-fit cover
  - Sin bordes redondeados (estilo cuadrado, elegante)
  - Placeholder: fotografía de proceso de producción o ingredientes
- Responsive: columna única en mobile (imagen arriba, texto abajo)

### 4. Dónde Estamos
- Fondo: blanco puro (`#ffffff`)
- Layout: dos columnas 50/50, columnas invertidas respecto a la sección anterior
- **Columna izquierda (imagen/mapa):**
  - Imagen placeholder de instalaciones industriales/fábrica
  - Mismas proporciones y estilo que la imagen de Quiénes Somos
- **Columna derecha (texto + ubicaciones):**
  - Etiqueta: `"DÓNDE ESTAMOS"` en gris, estilo consistente
  - Título H2: `"Nuestras fábricas"`
  - Subtítulo/intro: `"Producimos en tres puntos estratégicos de México para garantizar frescura y distribución rápida."`
  - Lista de 3 ubicaciones (placeholder, usuario las cambiará):
    - **Ciudad de México** — Av. Industrial 1234, Col. Industrial Vallejo, CDMX
    - **Guadalajara** — Blvd. Manufacturero 567, Zona Industrial, Jalisco
    - **Monterrey** — Carr. a Saltillo Km 12, Parque Industrial, N.L.
  - Cada ubicación: nombre de ciudad en bold + dirección en gris

### 5. CTA + Formulario de Contacto
- Fondo: negro (`#1a1a1a`)
- Padding vertical generoso
- Layout: centrado, máximo 600px de ancho
- Contenido:
  - Etiqueta: `"CONTACTO"` en gris claro
  - Título H2: `"¿Quieres saber más?"` en blanco
  - Subtítulo: `"Escríbenos y te respondemos a la brevedad."` en gris claro
  - Formulario con 3 campos:
    - Nombre completo
    - Correo electrónico
    - Mensaje (textarea)
  - Estilos de campos: fondo transparente, borde inferior blanco semitransparente, texto blanco, sin bordes redondeados
  - Botón `"Enviar"`: blanco con texto negro, sin bordes redondeados
  - Acción del formulario: `preventDefault`, mostrar mensaje de confirmación inline `"Gracias, nos pondremos en contacto pronto."` (no hay backend real)

### 6. Footer
- Fondo: negro (`#1a1a1a`)
- Separador del CTA: línea `border-top: 1px solid rgba(255,255,255,0.1)`
- Contenido en una línea: logo `HAWAIIAN FRUITS` a la izquierda · copyright a la derecha
- Texto: `"© 2026 Hawaiian Fruits · Todos los derechos reservados"`
- Color: gris semitransparente

---

## Comportamiento Parallax

El efecto parallax del hero se implementa con `background-attachment: fixed` en CSS como primera opción (funciona bien en desktop). En mobile, donde `background-attachment: fixed` tiene soporte inconsistente, se desactiva y se usa `background-attachment: scroll`.

---

## Animaciones y Transiciones

- **Scroll reveal:** Secciones de texto e imágenes aparecen con `opacity: 0 → 1` + `translateY(30px → 0)` al entrar en viewport (Intersection Observer, threshold 0.15)
- **Navbar transition:** `transition: all 0.3s ease` al cambiar de transparente a sólido
- **Hover en links:** subrayado deslizante o cambio de opacidad sutil
- **Sin animaciones exageradas.** Todo discreto y profesional.

---

## Tipografía

- **Fuente:** Inter — importar desde Google Fonts (`weights: 400, 600, 700`)
- **H1 hero:** `clamp(3rem, 6vw, 5rem)`, weight 700
- **H2 secciones:** `clamp(2rem, 4vw, 3rem)`, weight 700
- **Etiquetas:** `0.75rem`, weight 600, `letter-spacing: 0.2em`, `text-transform: uppercase`
- **Párrafos:** `1.1rem`, weight 400, `line-height: 1.8`

---

## Archivos

- Proyecto: archivo único `index.html` (HTML + CSS + JS inline)
- Sin dependencias externas excepto Google Fonts e imágenes de Unsplash

---

## Fuera de Alcance

- Backend real para el formulario
- Sección de sabores/productos (eliminada en este rediseño)
- Testimoniales (eliminados)
- Tienda / carrito de compras
- Blog
