# Hawaiian Fruits — Enhancements: Más Contenido y Animaciones

**Fecha:** 2026-05-14  
**Estado:** Aprobado

---

## Objetivo

Enriquecer la página existente con 4 nuevas secciones de contenido y 4 nuevos tipos de animación, manteniendo la paleta y el estilo profesional ya establecidos.

---

## Nuevas Secciones

### 1. Números (Stats)
**Posición:** Después del Hero, antes de Sabores.  
**Fondo:** Negro (`var(--black)`)  
**Layout:** 4 columnas en desktop, 2x2 en tablet, 1 columna en mobile  
**Contenido (4 stats):**
- `+50,000` — Clientes satisfechos
- `6` — Sabores únicos
- `3` — Fábricas en México
- `2020` — Año de fundación

**Animación:** Al entrar en viewport (IntersectionObserver), cada número hace count-up desde 0 hasta su valor final en 2 segundos con easing cuadrático. El prefijo `+` y sufijos (si aplica) aparecen al finalizar el conteo.

**Markup del stat:**
```
<div class="stat-item">
  <span class="stat-number" data-target="50000" data-prefix="+">0</span>
  <span class="stat-label">Clientes satisfechos</span>
</div>
```

---

### 2. Sabores (Productos)
**Posición:** Después de Números, antes de Quiénes Somos.  
**Fondo:** Crema (`var(--cream)`)  
**Layout:** Grid 3 columnas desktop, 2 tablet, 1 mobile  
**Título de sección:** `"Nuestros Sabores"` con etiqueta `"PRODUCTOS"` encima  

**6 tarjetas:**
| Sabor | Color acento | Imagen (Unsplash placeholder) |
|-------|-------------|-------------------------------|
| Sandía Tropical | `#e05252` | photo-1563636619-e9143da7973b (sandía) |
| Mango Hawaiano | `#e07a30` | photo-1601493700631-2b16ec4b4716 (mango) |
| Piña Colada | `#d4a017` | photo-1490474418585-ba9bad8fd0ea (piña) |
| Lychee Exótico | `#c46fa0` | photo-1518977676601-b53f82aba655 (lychee/frutas) |
| Maracuyá Sunset | `#9b6bc4` | photo-1528825871115-3581a5387919 (maracuyá) |
| Cereza Aloha | `#c43a3a` | photo-1528825871115-3581a5387919 (cereza/frutos rojos) |

**Estructura de cada tarjeta:**
- Imagen rectangular (ratio 4:3), object-fit cover
- Nombre del sabor en bold
- Descripción corta (1 línea)
- Peso: `90g`
- Línea de color acento en el borde inferior (`3px solid <color>`)

**Hover effect:** `translateY(-8px)` + `box-shadow` elevado + la línea de color acento se expande a todo el borde izquierdo (border-left). Transición 0.3s ease.

---

### 3. Proceso de Fabricación
**Posición:** Después de Quiénes Somos, antes de Dónde Estamos.  
**Fondo:** Imagen parallax oscura (misma técnica que el Hero: div `.proceso-bg` con `inset: -30%` y JS scroll handler). Overlay oscuro `rgba(0,0,0,0.75)`. Texto blanco.  
**Imagen placeholder:** `https://images.unsplash.com/photo-1565793979468-c24e0ec3e5b8?w=1920&q=80` (fábrica)  
**Layout:** 3 columnas centradas con línea conectora horizontal entre ellas (en desktop). En mobile: vertical con línea conectora.  

**3 pasos:**
1. **Selección de Ingredientes** — "Elegimos las mejores frutas naturales de cada temporada para garantizar sabor auténtico en cada pieza."
2. **Producción Artesanal** — "Nuestros procesos combinan técnicas tradicionales con tecnología de punta para una textura perfecta."
3. **Control de Calidad** — "Cada lote pasa por pruebas rigurosas antes de llegar a tus manos. Sin compromisos."

**Estructura de cada paso:**
- Número grande (`01`, `02`, `03`) en color semi-transparente blanco
- Título del paso en bold blanco
- Párrafo en blanco semi-transparente

**Parallax:** Mismo patrón que el hero — `div.proceso-bg` con `position: absolute; inset: -30%`, actualizado en el mismo scroll handler JS. Se agrega al `updateParallax()` existente usando el `scrollTop` relativo a la posición de la sección.

---

### 4. Testimonios
**Posición:** Después de Dónde Estamos, antes del CTA.  
**Fondo:** Blanco (`var(--white)`)  
**Layout:** 3 columnas desktop, 1 columna mobile  
**Título:** `"Lo que dicen nuestros clientes"` con etiqueta `"TESTIMONIOS"` encima  

**3 testimonios:**
1. **María G.** — Guadalajara, Jalisco — ★★★★★ — *"Son las mejores gomitas que he probado en mi vida. El sabor a mango es increíblemente natural. Las pido cada semana sin falta."*
2. **Carlos R.** — Ciudad de México — ★★★★★ — *"Empecé a comprarlas para mis hijos y terminé siendo el más adicto. La calidad es superior a cualquier otra marca."*
3. **Sofía M.** — Monterrey, N.L. — ★★★★★ — *"Las regalé en una reunión de trabajo y todos me pidieron el contacto. Producto increíble, presentación muy profesional."*

**Estructura de cada tarjeta:**
- Fondo blanco, borde sutil beige
- 5 estrellas (`★★★★★`) en un tono dorado suave `#c8a84b`
- Texto de la reseña en cursiva
- Avatar circular con iniciales (no foto), color de fondo beige
- Nombre en bold + ciudad en gris

---

## Nuevas Animaciones

### A. Contadores Animados (Sección Números)
- Trigger: IntersectionObserver con threshold 0.5 en la sección `#numeros`
- Duración: 2000ms por contador
- Easing: cuadrático (`t => t * (2 - t)`)
- Algoritmo: `requestAnimationFrame` loop, calcula progreso por tiempo transcurrido
- Solo se dispara una vez (se desconecta el observer tras activar)
- Formato especial: `50000` → `50,000` con coma de miles; `2020` sin coma

### B. Parallax en Sección Proceso
- Mismo patrón que el hero: `div.proceso-bg` con `position: absolute; inset: -30%`
- En el scroll handler existente `updateParallax()`, agregar lógica para `proceso-bg`:
  ```js
  const procesoSection = document.getElementById('proceso');
  const procesoOffset = procesoSection.offsetTop;
  const procesoScroll = window.scrollY - procesoOffset;
  if (procesoScroll > -window.innerHeight && procesoScroll < procesoSection.offsetHeight) {
    procesoBg.style.transform = `translateY(${procesoScroll * 0.3}px)`;
  }
  ```
- Desactivado en mobile (mismo `isMobile()` check)

### C. Hover Effects en Tarjetas de Sabores
- CSS puro, sin JS
- Default: `transform: none; box-shadow: 0 2px 12px rgba(0,0,0,0.06); border-left: 3px solid transparent`
- Hover: `transform: translateY(-8px); box-shadow: 0 16px 40px rgba(0,0,0,0.12); border-left: 3px solid <color-acento>`
- Transición: `all 0.3s ease`

### D. Typewriter Effect en Hero
- Aplica al elemento `.hero-sub` (el subtítulo del hero)
- Al cargar la página (después de 800ms de delay para que cargue la fuente), el texto se escribe letra por letra
- Velocidad: 40ms por carácter
- El elemento `.hero-sub` empieza vacío en HTML y se llena con JS
- No usar cursor parpadeante (demasiado informal)
- Texto a escribir: `"Sabores tropicales elaborados con ingredientes naturales"`

---

## Orden Final de Secciones

1. Navbar (existente)
2. Hero (existente) + typewriter en subtítulo
3. **Números** (nuevo)
4. **Sabores** (nuevo)
5. Quiénes Somos (existente)
6. **Proceso** (nuevo) + parallax
7. Dónde Estamos (existente)
8. **Testimonios** (nuevo)
9. CTA + Contacto (existente)
10. Footer (existente)

---

## Consideraciones Técnicas

- Todo en el mismo `index.html` (single file, sin build step)
- Las nuevas secciones de contenido llevan clase `reveal` para el scroll reveal existente
- Las imágenes Unsplash de las tarjetas de sabores: usar `source.unsplash.com` o IDs directos — el usuario las reemplazará con fotos reales
- Los contadores usan `data-target` y `data-prefix` attributes para configuración declarativa
- La sección Proceso reutiliza el sistema parallax existente, solo se extiende el handler

---

## Fuera de Alcance

- Backend real para testimonios o formulario
- Animaciones de página completa (full-page scroll snap)
- Video de fondo
- Carrito de compras o precios
