# Hawaiian Fruits Enhancements — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Añadir 4 nuevas secciones (Números, Sabores, Proceso, Testimonios) y 4 nuevas animaciones (contadores, parallax en Proceso, hover en tarjetas, typewriter en hero) al index.html existente.

**Architecture:** Single file `index.html`. Se insertan nuevas secciones en el `<body>` en posiciones específicas, se agregan estilos al `<style>` existente, y se extiende el `<script>` existente. No se crea ningún archivo nuevo.

**Tech Stack:** HTML5, CSS3, JavaScript vanilla (requestAnimationFrame para contadores, IntersectionObserver existente extendido, scroll handler existente extendido).

---

## Orden final de secciones en el body

```
nav#navbar
section#inicio.hero          ← existente (se modifica: typewriter en .hero-sub)
section#numeros              ← NUEVO
section#sabores              ← NUEVO
section#nosotros             ← existente (sin cambios)
section#proceso              ← NUEVO
section#ubicacion            ← existente (sin cambios)
section#testimonios          ← NUEVO
section#contacto             ← existente (sin cambios)
footer.footer                ← existente (sin cambios)
script                       ← existente (se extiende)
```

---

### Task 1: Typewriter en hero subtitle

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Vaciar el texto de `.hero-sub` en el HTML**

Buscar en `index.html`:
```html
    <p class="hero-sub">Sabores tropicales elaborados con ingredientes naturales</p>
```
Reemplazar con:
```html
    <p class="hero-sub" data-typewriter="Sabores tropicales elaborados con ingredientes naturales"></p>
```

- [ ] **Step 2: Agregar JS del typewriter al bloque `<script>` existente**

Añadir al final del `<script>`, antes del cierre `</script>`:

```js
  // Typewriter hero subtitle
  (function () {
    const el = document.querySelector('.hero-sub');
    if (!el) return;
    const text = el.dataset.typewriter || '';
    let i = 0;
    function type() {
      if (i <= text.length) {
        el.textContent = text.slice(0, i);
        i++;
        setTimeout(type, 40);
      }
    }
    setTimeout(type, 900);
  })();
```

- [ ] **Step 3: Verificar en navegador**

Abrir `http://localhost:3333`. Al cargar la página, el subtítulo del hero debe aparecer vacío y luego escribirse letra por letra a partir del segundo ~0.9.

---

### Task 2: Sección Números con contadores animados

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Insertar HTML de la sección Números**

Buscar en el body el comentario `<!-- HERO -->` seguido de `<section id="inicio"`. La sección Números va DESPUÉS del cierre de la sección hero (`</section>`), es decir, después de `</section>` del hero y antes de cualquier otra sección.

Insertar este HTML justo después del `</section>` del hero:

```html
<!-- NÚMEROS -->
<section id="numeros" class="numeros-section">
  <div class="numeros-grid">
    <div class="stat-item">
      <span class="stat-number" data-target="50000" data-prefix="+" data-separator=",">0</span>
      <span class="stat-label">Clientes satisfechos</span>
    </div>
    <div class="stat-item">
      <span class="stat-number" data-target="6">0</span>
      <span class="stat-label">Sabores únicos</span>
    </div>
    <div class="stat-item">
      <span class="stat-number" data-target="3">0</span>
      <span class="stat-label">Fábricas en México</span>
    </div>
    <div class="stat-item">
      <span class="stat-number" data-target="2020">0</span>
      <span class="stat-label">Año de fundación</span>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Agregar CSS de la sección Números**

Añadir antes de `</style>`:

```css
/* ── NÚMEROS ── */
.numeros-section {
  background: var(--black);
  padding: 5rem 10%;
}

.numeros-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 2rem;
  max-width: 1100px;
  margin: 0 auto;
  text-align: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.stat-number {
  font-size: clamp(2.5rem, 5vw, 4rem);
  font-weight: 700;
  color: var(--white);
  letter-spacing: -0.02em;
  line-height: 1;
}

.stat-label {
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.15em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.4);
}

@media (max-width: 768px) {
  .numeros-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 2.5rem;
  }
}

@media (max-width: 480px) {
  .numeros-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Agregar JS de los contadores al bloque `<script>`**

Añadir al final del `<script>`, antes de `</script>`:

```js
  // Contadores animados
  (function () {
    function easeOut(t) { return t * (2 - t); }
    function formatNumber(n, sep) {
      return sep ? n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',') : n.toString();
    }
    function animateCounter(el) {
      const target = parseInt(el.dataset.target, 10);
      const prefix = el.dataset.prefix || '';
      const sep = el.dataset.separator || '';
      const duration = 2000;
      const start = performance.now();
      function step(now) {
        const elapsed = now - start;
        const progress = Math.min(elapsed / duration, 1);
        const value = Math.round(easeOut(progress) * target);
        el.textContent = prefix + formatNumber(value, sep);
        if (progress < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    const numerosSection = document.getElementById('numeros');
    if (!numerosSection) return;
    const counterObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          numerosSection.querySelectorAll('.stat-number').forEach(animateCounter);
          counterObserver.disconnect();
        }
      });
    }, { threshold: 0.5 });
    counterObserver.observe(numerosSection);
  })();
```

- [ ] **Step 4: Verificar en navegador**

Recargar `http://localhost:3333`. Al hacer scroll hasta la sección negra de estadísticas, los números deben contar de 0 hasta su valor final en ~2 segundos. `+50,000` debe mostrar el prefijo `+` y la coma como separador de miles. `2020` sin coma.

---

### Task 3: Sección Sabores con hover effects

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Insertar HTML de la sección Sabores**

Insertar DESPUÉS del `</section>` de la sección `#numeros` y ANTES del `<!-- QUIÉNES SOMOS -->`:

```html
<!-- SABORES -->
<section id="sabores" class="sabores-section reveal">
  <div class="sabores-header">
    <p class="label">Productos</p>
    <h2>Nuestros Sabores</h2>
  </div>
  <div class="sabores-grid">

    <article class="sabor-card" style="--acento: #e05252;">
      <div class="sabor-img">
        <img src="https://images.unsplash.com/photo-1563636619-e9143da7973b?w=600&q=80" alt="Sandía Tropical" loading="lazy">
      </div>
      <div class="sabor-body">
        <h3>Sandía Tropical</h3>
        <p>Dulce, fresca y refrescante</p>
        <span class="sabor-peso">90g</span>
      </div>
    </article>

    <article class="sabor-card" style="--acento: #d4890a;">
      <div class="sabor-img">
        <img src="https://images.unsplash.com/photo-1601493700631-2b16ec4b4716?w=600&q=80" alt="Mango Hawaiano" loading="lazy">
      </div>
      <div class="sabor-body">
        <h3>Mango Hawaiano</h3>
        <p>Intenso y exóticamente dulce</p>
        <span class="sabor-peso">90g</span>
      </div>
    </article>

    <article class="sabor-card" style="--acento: #c8a80a;">
      <div class="sabor-img">
        <img src="https://images.unsplash.com/photo-1490474418585-ba9bad8fd0ea?w=600&q=80" alt="Piña Colada" loading="lazy">
      </div>
      <div class="sabor-body">
        <h3>Piña Colada</h3>
        <p>Tropical con toque de coco</p>
        <span class="sabor-peso">90g</span>
      </div>
    </article>

    <article class="sabor-card" style="--acento: #c46fa0;">
      <div class="sabor-img">
        <img src="https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=600&q=80" alt="Lychee Exótico" loading="lazy">
      </div>
      <div class="sabor-body">
        <h3>Lychee Exótico</h3>
        <p>Floral y misteriosamente suave</p>
        <span class="sabor-peso">90g</span>
      </div>
    </article>

    <article class="sabor-card" style="--acento: #9b6bc4;">
      <div class="sabor-img">
        <img src="https://images.unsplash.com/photo-1528825871115-3581a5387919?w=600&q=80" alt="Maracuyá Sunset" loading="lazy">
      </div>
      <div class="sabor-body">
        <h3>Maracuyá Sunset</h3>
        <p>Ácido y dulce en perfecta armonía</p>
        <span class="sabor-peso">90g</span>
      </div>
    </article>

    <article class="sabor-card" style="--acento: #c43a3a;">
      <div class="sabor-img">
        <img src="https://images.unsplash.com/photo-1611080626919-7cf5a9dbab12?w=600&q=80" alt="Cereza Aloha" loading="lazy">
      </div>
      <div class="sabor-body">
        <h3>Cereza Aloha</h3>
        <p>Clásica con toque tropical</p>
        <span class="sabor-peso">90g</span>
      </div>
    </article>

  </div>
</section>
```

- [ ] **Step 2: Agregar CSS de la sección Sabores**

Añadir antes de `</style>`:

```css
/* ── SABORES ── */
.sabores-section {
  padding: 6rem 5%;
  background: var(--cream);
}

.sabores-header {
  text-align: center;
  margin-bottom: 3.5rem;
}

.sabores-header h2 {
  font-size: clamp(2rem, 4vw, 2.75rem);
  font-weight: 700;
  margin-top: 0.5rem;
  color: var(--black);
}

.sabores-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  max-width: 1100px;
  margin: 0 auto;
}

.sabor-card {
  background: var(--white);
  border-left: 3px solid transparent;
  overflow: hidden;
  transition: transform 0.3s ease, box-shadow 0.3s ease, border-color 0.3s ease;
  box-shadow: 0 2px 12px rgba(0,0,0,0.06);
  cursor: default;
}

.sabor-card:hover {
  transform: translateY(-8px);
  box-shadow: 0 16px 40px rgba(0,0,0,0.12);
  border-left-color: var(--acento);
}

.sabor-img {
  height: 200px;
  overflow: hidden;
}

.sabor-img img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.5s ease;
}

.sabor-card:hover .sabor-img img {
  transform: scale(1.05);
}

.sabor-body {
  padding: 1.25rem 1.5rem 1.5rem;
}

.sabor-body h3 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--black);
  margin-bottom: 0.3rem;
}

.sabor-body p {
  font-size: 0.875rem;
  color: var(--gray);
  margin-bottom: 0.75rem;
}

.sabor-peso {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--beige);
}

@media (max-width: 900px) {
  .sabores-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 560px) {
  .sabores-grid {
    grid-template-columns: 1fr;
  }
}
```

- [ ] **Step 3: Verificar en navegador**

Recargar. La sección de sabores debe mostrar 6 tarjetas en grid 3 columnas. Al pasar el mouse sobre una tarjeta, debe elevarse, mostrar sombra mayor, borde izquierdo de color y la imagen hacer zoom sutil.

---

### Task 4: Sección Proceso con parallax

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Insertar HTML de la sección Proceso**

Insertar DESPUÉS del `</section>` de `#nosotros` (Quiénes Somos) y ANTES del `<!-- DÓNDE ESTAMOS -->`:

```html
<!-- PROCESO -->
<section id="proceso" class="proceso-section">
  <div class="proceso-bg"></div>
  <div class="proceso-overlay"></div>
  <div class="proceso-content">
    <p class="label" style="color: rgba(255,255,255,0.4);">Cómo lo hacemos</p>
    <h2 class="proceso-title">Nuestro proceso</h2>
    <div class="proceso-steps">
      <div class="proceso-step">
        <span class="proceso-num">01</span>
        <h3>Selección de ingredientes</h3>
        <p>Elegimos las mejores frutas naturales de cada temporada para garantizar sabor auténtico en cada pieza.</p>
      </div>
      <div class="proceso-connector"></div>
      <div class="proceso-step">
        <span class="proceso-num">02</span>
        <h3>Producción artesanal</h3>
        <p>Nuestros procesos combinan técnicas tradicionales con tecnología de punta para una textura perfecta.</p>
      </div>
      <div class="proceso-connector"></div>
      <div class="proceso-step">
        <span class="proceso-num">03</span>
        <h3>Control de calidad</h3>
        <p>Cada lote pasa por pruebas rigurosas antes de llegar a tus manos. Sin compromisos.</p>
      </div>
    </div>
  </div>
</section>
```

- [ ] **Step 2: Agregar CSS de la sección Proceso**

Añadir antes de `</style>`:

```css
/* ── PROCESO ── */
.proceso-section {
  position: relative;
  padding: 8rem 10%;
  overflow: hidden;
  display: flex;
  align-items: center;
  min-height: 520px;
}

.proceso-bg {
  position: absolute;
  inset: -30%;
  background-image: url('https://images.unsplash.com/photo-1504307651254-35680f356dfd?w=1920&q=80');
  background-size: cover;
  background-position: center;
  will-change: transform;
}

.proceso-overlay {
  position: absolute;
  inset: 0;
  background: rgba(0,0,0,0.80);
}

.proceso-content {
  position: relative;
  z-index: 2;
  width: 100%;
  max-width: 1100px;
  margin: 0 auto;
}

.proceso-title {
  font-size: clamp(2rem, 4vw, 2.75rem);
  font-weight: 700;
  color: var(--white);
  margin: 0.5rem 0 3.5rem;
}

.proceso-steps {
  display: grid;
  grid-template-columns: 1fr auto 1fr auto 1fr;
  gap: 0;
  align-items: start;
}

.proceso-step {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.proceso-num {
  font-size: 3rem;
  font-weight: 700;
  color: rgba(255,255,255,0.12);
  line-height: 1;
  letter-spacing: -0.02em;
}

.proceso-step h3 {
  font-size: 1.05rem;
  font-weight: 700;
  color: var(--white);
}

.proceso-step p {
  font-size: 0.9rem;
  color: rgba(255,255,255,0.55);
  line-height: 1.7;
  max-width: 280px;
}

.proceso-connector {
  width: 60px;
  height: 1px;
  background: rgba(255,255,255,0.15);
  margin-top: 1.5rem;
  align-self: flex-start;
}

@media (max-width: 900px) {
  .proceso-steps {
    grid-template-columns: 1fr;
    gap: 2.5rem;
  }
  .proceso-connector {
    width: 1px;
    height: 30px;
    margin: 0;
  }
}
```

- [ ] **Step 3: Extender el scroll handler existente para el parallax de Proceso**

En el `<script>`, encontrar la función `updateParallax()` existente. Reemplazarla completamente con esta versión extendida:

```js
  // Parallax hero + proceso
  const heroBg = document.querySelector('.hero-bg');
  const procesoBg = document.querySelector('.proceso-bg');
  const isMobile = () => window.innerWidth <= 768;

  function updateParallax() {
    if (isMobile()) {
      if (heroBg) heroBg.style.transform = '';
      if (procesoBg) procesoBg.style.transform = '';
      return;
    }
    if (heroBg) {
      const hero = document.querySelector('.hero');
      const maxShift = hero.offsetHeight * 0.3;
      const shift = Math.min(window.scrollY * 0.4, maxShift);
      heroBg.style.transform = `translateY(${shift}px)`;
    }
    if (procesoBg) {
      const procesoSection = document.getElementById('proceso');
      if (procesoSection) {
        const procesoTop = procesoSection.offsetTop;
        const relativeScroll = window.scrollY - procesoTop;
        if (relativeScroll > -window.innerHeight && relativeScroll < procesoSection.offsetHeight + window.innerHeight) {
          procesoBg.style.transform = `translateY(${relativeScroll * 0.3}px)`;
        }
      }
    }
  }

  window.addEventListener('scroll', updateParallax, { passive: true });
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(updateParallax, 150);
  }, { passive: true });
```

**Importante:** Eliminar las referencias antiguas a `heroBg`, `isMobile`, `updateParallax`, el `addEventListener('scroll', updateParallax...)` y el `addEventListener('resize', ...)` que ya existían, y reemplazarlas con el bloque anterior completo. No duplicar.

- [ ] **Step 4: Verificar en navegador**

Recargar. La sección "Nuestro proceso" debe tener imagen de fondo con parallax (la imagen se mueve al hacer scroll). Los 3 pasos con números grandes semitransparentes deben verse horizontalmente en desktop y verticalmente en mobile.

---

### Task 5: Sección Testimonios

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Insertar HTML de la sección Testimonios**

Insertar DESPUÉS del `</section>` de `#ubicacion` (Dónde Estamos) y ANTES del `<!-- CTA + CONTACTO -->`:

```html
<!-- TESTIMONIOS -->
<section id="testimonios" class="testimonios-section reveal">
  <div class="testimonios-header">
    <p class="label">Testimonios</p>
    <h2>Lo que dicen nuestros clientes</h2>
  </div>
  <div class="testimonios-grid">

    <div class="testimonio-card">
      <div class="testimonio-stars">★★★★★</div>
      <p class="testimonio-texto">"Son las mejores gomitas que he probado en mi vida. El sabor a mango es increíblemente natural. Las pido cada semana sin falta."</p>
      <div class="testimonio-autor">
        <div class="testimonio-avatar">MG</div>
        <div>
          <strong>María G.</strong>
          <span>Guadalajara, Jalisco</span>
        </div>
      </div>
    </div>

    <div class="testimonio-card">
      <div class="testimonio-stars">★★★★★</div>
      <p class="testimonio-texto">"Empecé a comprarlas para mis hijos y terminé siendo el más adicto. La calidad es superior a cualquier otra marca del mercado."</p>
      <div class="testimonio-autor">
        <div class="testimonio-avatar">CR</div>
        <div>
          <strong>Carlos R.</strong>
          <span>Ciudad de México</span>
        </div>
      </div>
    </div>

    <div class="testimonio-card">
      <div class="testimonio-stars">★★★★★</div>
      <p class="testimonio-texto">"Las regalé en una reunión de trabajo y todos me pidieron el contacto. Producto increíble, presentación muy profesional."</p>
      <div class="testimonio-autor">
        <div class="testimonio-avatar">SM</div>
        <div>
          <strong>Sofía M.</strong>
          <span>Monterrey, N.L.</span>
        </div>
      </div>
    </div>

  </div>
</section>
```

- [ ] **Step 2: Agregar CSS de la sección Testimonios**

Añadir antes de `</style>`:

```css
/* ── TESTIMONIOS ── */
.testimonios-section {
  padding: 6rem 5%;
  background: var(--white);
}

.testimonios-header {
  text-align: center;
  margin-bottom: 3.5rem;
}

.testimonios-header h2 {
  font-size: clamp(2rem, 4vw, 2.75rem);
  font-weight: 700;
  margin-top: 0.5rem;
  color: var(--black);
}

.testimonios-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  max-width: 1100px;
  margin: 0 auto;
}

.testimonio-card {
  background: var(--cream);
  border: 1px solid var(--beige-light);
  padding: 2rem;
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.testimonio-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 30px rgba(0,0,0,0.08);
}

.testimonio-stars {
  color: #c8a84b;
  font-size: 1rem;
  letter-spacing: 0.1em;
}

.testimonio-texto {
  font-size: 0.95rem;
  color: #444;
  line-height: 1.75;
  font-style: italic;
  flex: 1;
}

.testimonio-autor {
  display: flex;
  align-items: center;
  gap: 0.875rem;
  padding-top: 1rem;
  border-top: 1px solid var(--beige-light);
}

.testimonio-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--beige);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 700;
  color: var(--black);
  flex-shrink: 0;
}

.testimonio-autor strong {
  display: block;
  font-size: 0.875rem;
  font-weight: 700;
  color: var(--black);
}

.testimonio-autor span {
  font-size: 0.78rem;
  color: var(--gray);
}

@media (max-width: 900px) {
  .testimonios-grid {
    grid-template-columns: 1fr;
    max-width: 520px;
  }
}
```

- [ ] **Step 3: Verificar en navegador**

Recargar. La sección de testimonios debe mostrar 3 tarjetas en fondo blanco. Las estrellas en dorado, texto en cursiva, avatar con iniciales. Hover eleva la tarjeta levemente.

---

### Task 6: Revisión final — orden, reveal y responsive

**Files:**
- Modify: `index.html`

- [ ] **Step 1: Confirmar que el orden de secciones en el body es correcto**

Leer el archivo y confirmar que el body contiene las secciones en este orden exacto:
1. `nav#navbar`
2. `section#inicio.hero`
3. `section#numeros`
4. `section#sabores.reveal`
5. `section#nosotros.section-split.reveal`
6. `section#proceso`
7. `section#ubicacion.section-split.reverse.reveal`
8. `section#testimonios.reveal`
9. `section#contacto.cta-section.reveal`
10. `footer.footer`
11. `<script>`

- [ ] **Step 2: Confirmar que los links del navbar apuntan correctamente**

El navbar actual tiene links a: `#inicio`, `#nosotros`, `#ubicacion`, `#contacto`. No es necesario cambiarlos — las nuevas secciones no requieren link en el navbar.

- [ ] **Step 3: Verificar scroll reveal en nuevas secciones**

Las secciones con clase `reveal` son: `#sabores`, `#nosotros`, `#ubicacion`, `#testimonios`, `#contacto`. El IntersectionObserver existente usa `document.querySelectorAll('.reveal')` y se ejecuta al cargar la página — automáticamente incluye las nuevas secciones. No requiere cambios en el JS.

La sección `#numeros` no lleva `reveal` porque tiene su propia animación de contadores. La sección `#proceso` no lleva `reveal` porque tiene parallax — ambas aparecen sin fade.

- [ ] **Step 4: Verificar responsive en mobile (DevTools → 375px)**

Abrir DevTools → Toggle Device Toolbar → iPhone SE (375px) y confirmar:
- Sección Números: 2 columnas
- Sección Sabores: 1 columna
- Sección Proceso: pasos en vertical
- Sección Testimonios: 1 columna centrada

- [ ] **Step 5: Verificar ausencia de errores en consola**

Abrir DevTools → Console. No debe haber errores JavaScript. Warnings de CORS de Unsplash son normales.

---

## Self-Review

**Cobertura del spec:**
- [x] Typewriter en hero subtitle — Task 1
- [x] Sección Números con 4 stats — Task 2
- [x] Contadores animados con count-up y easing — Task 2
- [x] Sección Sabores con 6 tarjetas — Task 3
- [x] Hover effects en tarjetas (translateY, shadow, border-left color) — Task 3
- [x] Sección Proceso con parallax background — Task 4
- [x] 3 pasos con números grandes semitransparentes — Task 4
- [x] Parallax extendido al handler existente — Task 4
- [x] Sección Testimonios con 3 cards — Task 5
- [x] Estrellas doradas, avatar con iniciales, hover sutil — Task 5
- [x] Orden final de secciones — Task 6
- [x] Responsive en todas las secciones nuevas — Tasks 2-5 (media queries)

**Consistencia de nombres:**
- `heroBg` → querySelector('.hero-bg') — consistente con Task 4
- `procesoBg` → querySelector('.proceso-bg') — Task 4
- `updateParallax` — función única extendida en Task 4, elimina duplicados
- `animateCounter` / `counterObserver` — Task 2, no colisionan con otros observers
