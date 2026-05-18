# Hawaiian Fruits Redesign — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reemplazar el `index.html` actual con un rediseño profesional y formal inspirado en espv.mx — paleta blanco/negro/beige, parallax en el hero, 4 secciones institucionales y formulario de contacto.

**Architecture:** Archivo único `index.html` con CSS y JS inline. Sin dependencias externas salvo Google Fonts e imágenes de Unsplash como placeholders. El HTML se reemplaza completamente — no se modifica el existente.

**Tech Stack:** HTML5, CSS3 (custom properties, grid, Intersection Observer), JavaScript vanilla (scroll handler, form submit handler).

---

### Task 1: Estructura base, variables CSS y fuentes

**Files:**
- Modify: `index.html` (reemplazar contenido completo)

- [ ] **Step 1: Reemplazar el `index.html` completo con la estructura base**

Abrir `index.html` y reemplazar TODO el contenido con:

```html
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Hawaiian Fruits</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <style>
    *, *::before, *::after {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    :root {
      --cream: #f8f6f1;
      --black: #1a1a1a;
      --gray: #999999;
      --beige: #d4cfc6;
      --beige-light: #e0ddd7;
      --white: #ffffff;
    }

    html {
      scroll-behavior: smooth;
    }

    body {
      font-family: 'Inter', sans-serif;
      background: var(--cream);
      color: var(--black);
      line-height: 1.6;
      overflow-x: hidden;
    }

    img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .label {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.2em;
      text-transform: uppercase;
      color: var(--gray);
    }
  </style>
</head>
<body>

  <!-- Sections go here -->

</body>
</html>
```

- [ ] **Step 2: Verificar en el navegador**

Abrir `index.html` en el navegador. Debe verse una página en blanco crema (`#f8f6f1`) sin errores en consola.

---

### Task 2: Navbar

**Files:**
- Modify: `index.html` — sección `<body>` y bloque `<style>`

- [ ] **Step 1: Agregar el HTML del navbar dentro de `<body>`**

Reemplazar el comentario `<!-- Sections go here -->` con:

```html
<!-- NAVBAR -->
<nav id="navbar">
  <a href="#inicio" class="nav-logo">HAWAIIAN FRUITS</a>
  <ul class="nav-links">
    <li><a href="#inicio">Inicio</a></li>
    <li><a href="#nosotros">Nosotros</a></li>
    <li><a href="#ubicacion">Ubicación</a></li>
    <li><a href="#contacto" class="nav-cta">Contacto</a></li>
  </ul>
  <button class="hamburger" id="hamburger" aria-label="Abrir menú">
    <span></span><span></span><span></span>
  </button>
</nav>

<!-- Sections go here -->
```

- [ ] **Step 2: Agregar CSS del navbar al bloque `<style>`**

Agregar antes del cierre `</style>`:

```css
/* ── NAVBAR ── */
#navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem 5%;
  transition: background 0.3s ease, padding 0.3s ease, box-shadow 0.3s ease;
}

#navbar.scrolled {
  background: var(--cream);
  padding: 1rem 5%;
  box-shadow: 0 1px 0 var(--beige-light);
}

.nav-logo {
  font-size: 1rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: var(--white);
  text-decoration: none;
  transition: color 0.3s;
}

#navbar.scrolled .nav-logo {
  color: var(--black);
}

.nav-links {
  list-style: none;
  display: flex;
  gap: 2.5rem;
  align-items: center;
}

.nav-links a {
  font-size: 0.85rem;
  font-weight: 600;
  color: rgba(255,255,255,0.75);
  text-decoration: none;
  letter-spacing: 0.05em;
  transition: color 0.2s;
}

.nav-links a:hover {
  color: var(--white);
}

#navbar.scrolled .nav-links a {
  color: var(--gray);
}

#navbar.scrolled .nav-links a:hover {
  color: var(--black);
}

.nav-cta {
  background: var(--white) !important;
  color: var(--black) !important;
  padding: 0.55rem 1.25rem;
  font-size: 0.8rem !important;
}

#navbar.scrolled .nav-cta {
  background: var(--black) !important;
  color: var(--white) !important;
}

.hamburger {
  display: none;
  flex-direction: column;
  gap: 5px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
}

.hamburger span {
  display: block;
  width: 22px;
  height: 2px;
  background: var(--white);
  transition: all 0.3s;
}

#navbar.scrolled .hamburger span {
  background: var(--black);
}

.hamburger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.hamburger.open span:nth-child(2) { opacity: 0; }
.hamburger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

@media (max-width: 768px) {
  .hamburger { display: flex; }

  .nav-links {
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: var(--black);
    flex-direction: column;
    justify-content: center;
    gap: 2.5rem;
    transform: translateX(100%);
    transition: transform 0.3s ease;
  }

  .nav-links.open {
    transform: translateX(0);
  }

  .nav-links a, #navbar.scrolled .nav-links a {
    color: var(--white);
    font-size: 1.1rem;
  }

  .nav-cta, #navbar.scrolled .nav-cta {
    background: transparent !important;
    color: var(--white) !important;
    padding: 0 !important;
  }
}
```

- [ ] **Step 3: Agregar JS del navbar al final de `<body>` (antes de `</body>`)**

```html
<script>
  // Navbar scroll
  const navbar = document.getElementById('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 80);
  });

  // Hamburger
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.querySelector('.nav-links');
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.addEventListener('click', e => {
    if (e.target.tagName === 'A') {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    }
  });
</script>
```

- [ ] **Step 4: Verificar en navegador**

- Navbar visible en la parte superior con texto blanco sobre fondo transparente.
- Al hacer scroll hacia abajo > 80px, el fondo cambia a crema y el texto a negro.
- En mobile (<768px), los links se ocultan y aparece el botón hamburguesa.

---

### Task 3: Hero con parallax

**Files:**
- Modify: `index.html` — agregar sección hero y sus estilos

- [ ] **Step 1: Agregar HTML del hero después del navbar**

Reemplazar el comentario `<!-- Sections go here -->` con:

```html
<!-- HERO -->
<section id="inicio" class="hero">
  <div class="hero-bg"></div>
  <div class="hero-overlay"></div>
  <div class="hero-content">
    <p class="label" style="color: rgba(255,255,255,0.55);">Desde 2020</p>
    <h1>Gomitas premium<br>de Hawaii</h1>
    <p class="hero-sub">Sabores tropicales elaborados con ingredientes naturales</p>
  </div>
</section>

<!-- Sections go here -->
```

- [ ] **Step 2: Agregar CSS del hero**

```css
/* ── HERO ── */
.hero {
  position: relative;
  height: 100vh;
  min-height: 500px;
  display: flex;
  align-items: center;
  overflow: hidden;
}

.hero-bg {
  position: absolute;
  inset: -30%;
  background-image: url('https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=1920&q=80');
  background-size: cover;
  background-position: center;
  will-change: transform;
}

.hero-overlay {
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0,0,0,0.7) 50%, rgba(0,0,0,0.2));
}

.hero-content {
  position: relative;
  z-index: 2;
  padding: 0 10%;
  max-width: 650px;
}

.hero-content h1 {
  font-size: clamp(2.8rem, 6vw, 5rem);
  font-weight: 700;
  color: var(--white);
  line-height: 1.15;
  margin: 0.75rem 0 1.25rem;
}

.hero-sub {
  font-size: 1.1rem;
  color: rgba(255,255,255,0.7);
  font-weight: 400;
  max-width: 420px;
}
```

- [ ] **Step 3: Agregar JS del parallax al bloque `<script>` existente**

Dentro del `<script>`, agregar después del código del hamburger:

```js
  // Parallax hero
  const heroBg = document.querySelector('.hero-bg');
  const isMobile = () => window.innerWidth <= 768;
  function updateParallax() {
    if (!isMobile()) {
      heroBg.style.transform = `translateY(${window.scrollY * 0.4}px)`;
    } else {
      heroBg.style.transform = '';
    }
  }
  window.addEventListener('scroll', updateParallax, { passive: true });
  window.addEventListener('resize', updateParallax);
```

- [ ] **Step 4: Verificar en navegador**

- Hero ocupa toda la pantalla con imagen de fondo de frutas tropicales.
- Al hacer scroll, la imagen se mueve más lento que la página (efecto parallax).
- En mobile la imagen es estática (sin parallax).
- El texto `"Gomitas premium de Hawaii"` es grande, blanco y centrado-izquierda.

---

### Task 4: Sección Quiénes Somos

**Files:**
- Modify: `index.html` — agregar sección y estilos

- [ ] **Step 1: Agregar HTML después del hero**

Reemplazar `<!-- Sections go here -->` con:

```html
<!-- QUIÉNES SOMOS -->
<section id="nosotros" class="section-split reveal">
  <div class="split-text">
    <p class="label">Quiénes somos</p>
    <h2>Una marca hecha<br>con pasión tropical</h2>
    <p>Somos una empresa mexicana fundada en 2020 con una misión clara: llevar los sabores únicos de las islas de Hawaii a cada rincón de México. Cada gomita que producimos es el resultado de un proceso cuidadoso que combina ingredientes naturales con recetas desarrolladas por nuestro equipo.</p>
    <p>Nuestro compromiso con la calidad no es un eslogan — es la razón por la que seguimos creciendo. Producimos sin colorantes artificiales, sin conservadores innecesarios y con el sabor auténtico que nos distingue.</p>
  </div>
  <div class="split-image">
    <img src="https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=900&q=80" alt="Producción Hawaiian Fruits" loading="lazy">
  </div>
</section>

<!-- Sections go here -->
```

- [ ] **Step 2: Agregar CSS de las secciones split**

```css
/* ── SECCIONES SPLIT ── */
.section-split {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 600px;
}

.section-split.reverse {
  direction: rtl;
}

.section-split.reverse > * {
  direction: ltr;
}

.split-text {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.25rem;
  padding: 6rem 5% 6rem 10%;
  background: var(--cream);
}

.section-split.reverse .split-text {
  padding: 6rem 10% 6rem 5%;
  background: var(--white);
}

.split-text h2 {
  font-size: clamp(2rem, 3.5vw, 2.75rem);
  font-weight: 700;
  line-height: 1.2;
  color: var(--black);
}

.split-text p {
  font-size: 1rem;
  color: #555;
  line-height: 1.85;
  max-width: 480px;
}

.split-image {
  overflow: hidden;
}

.split-image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.6s ease;
}

.split-image:hover img {
  transform: scale(1.03);
}

@media (max-width: 900px) {
  .section-split {
    grid-template-columns: 1fr;
    min-height: auto;
  }

  .section-split.reverse {
    direction: ltr;
  }

  .split-text,
  .section-split.reverse .split-text {
    padding: 4rem 5%;
  }

  .split-image {
    height: 300px;
  }
}
```

- [ ] **Step 3: Verificar en navegador**

- Sección de dos columnas: texto a la izquierda, imagen a la derecha.
- Fondo crema en el lado del texto.
- La imagen ocupa toda la altura de la columna.
- En mobile las columnas se apilan verticalmente.

---

### Task 5: Sección Dónde Estamos

**Files:**
- Modify: `index.html` — agregar sección

- [ ] **Step 1: Agregar HTML después de Quiénes Somos**

Reemplazar `<!-- Sections go here -->` con:

```html
<!-- DÓNDE ESTAMOS -->
<section id="ubicacion" class="section-split reverse reveal">
  <div class="split-text">
    <p class="label">Dónde estamos</p>
    <h2>Nuestras fábricas</h2>
    <p>Producimos en tres puntos estratégicos de México para garantizar frescura y distribución rápida a todo el país.</p>
    <ul class="location-list">
      <li>
        <strong>Ciudad de México</strong>
        <span>Av. Industrial 1234, Col. Industrial Vallejo, CDMX, 02300</span>
      </li>
      <li>
        <strong>Guadalajara</strong>
        <span>Blvd. Manufacturero 567, Zona Industrial Norte, Jalisco, 44940</span>
      </li>
      <li>
        <strong>Monterrey</strong>
        <span>Carr. a Saltillo Km 12, Parque Industrial Santa Catarina, N.L., 66350</span>
      </li>
    </ul>
  </div>
  <div class="split-image">
    <img src="https://images.unsplash.com/photo-1565793979468-c24e0ec3e5b8?w=900&q=80" alt="Fábricas Hawaiian Fruits" loading="lazy">
  </div>
</section>

<!-- Sections go here -->
```

- [ ] **Step 2: Agregar CSS de la lista de ubicaciones**

```css
/* ── UBICACIONES ── */
.location-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
  margin-top: 0.5rem;
}

.location-list li {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding-bottom: 1.5rem;
  border-bottom: 1px solid var(--beige-light);
}

.location-list li:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.location-list strong {
  font-size: 0.95rem;
  font-weight: 700;
  color: var(--black);
}

.location-list span {
  font-size: 0.875rem;
  color: var(--gray);
  line-height: 1.5;
}
```

- [ ] **Step 3: Verificar en navegador**

- Columnas invertidas respecto a Quiénes Somos: imagen a la izquierda, texto a la derecha.
- Fondo blanco en el lado del texto.
- Las 3 ubicaciones aparecen separadas por líneas sutiles.
- En mobile se apilan correctamente.

---

### Task 6: CTA y formulario de contacto

**Files:**
- Modify: `index.html` — agregar sección

- [ ] **Step 1: Agregar HTML del CTA después de Dónde Estamos**

Reemplazar `<!-- Sections go here -->` con:

```html
<!-- CTA + CONTACTO -->
<section id="contacto" class="cta-section reveal">
  <div class="cta-inner">
    <p class="label" style="color: rgba(255,255,255,0.4);">Contacto</p>
    <h2>¿Quieres saber más?</h2>
    <p class="cta-sub">Escríbenos y te respondemos a la brevedad.</p>

    <form id="contact-form" class="contact-form" novalidate>
      <div class="form-field">
        <label for="nombre">Nombre completo</label>
        <input type="text" id="nombre" name="nombre" required placeholder="Tu nombre">
      </div>
      <div class="form-field">
        <label for="correo">Correo electrónico</label>
        <input type="email" id="correo" name="correo" required placeholder="tu@correo.com">
      </div>
      <div class="form-field">
        <label for="mensaje">Mensaje</label>
        <textarea id="mensaje" name="mensaje" rows="4" required placeholder="¿En qué podemos ayudarte?"></textarea>
      </div>
      <button type="submit" class="form-btn">Enviar</button>
      <p class="form-success" id="form-success">Gracias, nos pondremos en contacto pronto.</p>
    </form>
  </div>
</section>
```

- [ ] **Step 2: Agregar CSS del CTA y formulario**

```css
/* ── CTA + FORMULARIO ── */
.cta-section {
  background: var(--black);
  padding: 7rem 5%;
  display: flex;
  justify-content: center;
}

.cta-inner {
  width: 100%;
  max-width: 580px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.cta-inner h2 {
  font-size: clamp(2rem, 4vw, 3rem);
  font-weight: 700;
  color: var(--white);
  line-height: 1.2;
}

.cta-sub {
  font-size: 1rem;
  color: rgba(255,255,255,0.5);
  margin-bottom: 1rem;
}

.contact-form {
  display: flex;
  flex-direction: column;
  gap: 1.75rem;
  margin-top: 0.5rem;
}

.form-field {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.form-field label {
  font-size: 0.75rem;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: rgba(255,255,255,0.4);
}

.form-field input,
.form-field textarea {
  background: transparent;
  border: none;
  border-bottom: 1px solid rgba(255,255,255,0.2);
  color: var(--white);
  font-family: 'Inter', sans-serif;
  font-size: 1rem;
  padding: 0.6rem 0;
  outline: none;
  resize: none;
  transition: border-color 0.2s;
}

.form-field input::placeholder,
.form-field textarea::placeholder {
  color: rgba(255,255,255,0.2);
}

.form-field input:focus,
.form-field textarea:focus {
  border-bottom-color: var(--white);
}

.form-btn {
  align-self: flex-start;
  margin-top: 0.5rem;
  background: var(--white);
  color: var(--black);
  border: none;
  padding: 0.85rem 2.5rem;
  font-family: 'Inter', sans-serif;
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background 0.2s, color 0.2s;
}

.form-btn:hover {
  background: var(--beige);
}

.form-success {
  display: none;
  font-size: 0.9rem;
  color: rgba(255,255,255,0.6);
  margin-top: 0.5rem;
}

.form-success.visible {
  display: block;
}
```

- [ ] **Step 3: Agregar JS del formulario al bloque `<script>`**

```js
  // Formulario de contacto
  const form = document.getElementById('contact-form');
  const successMsg = document.getElementById('form-success');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const nombre = form.nombre.value.trim();
    const correo = form.correo.value.trim();
    const mensaje = form.mensaje.value.trim();
    if (!nombre || !correo || !mensaje) return;
    form.reset();
    successMsg.classList.add('visible');
    setTimeout(() => successMsg.classList.remove('visible'), 5000);
  });
```

- [ ] **Step 4: Verificar en navegador**

- Sección negra con formulario centrado.
- Los campos tienen solo borde inferior, sin caja, sobre fondo negro.
- Al enviar con campos vacíos, no hace nada.
- Al enviar con campos llenos, muestra el mensaje de éxito y limpia el form.

---

### Task 7: Footer

**Files:**
- Modify: `index.html` — agregar footer

- [ ] **Step 1: Agregar HTML del footer justo antes de `</body>`** (antes del `<script>`)

```html
<!-- FOOTER -->
<footer class="footer">
  <span class="footer-logo">HAWAIIAN FRUITS</span>
  <span class="footer-copy">© 2026 Hawaiian Fruits · Todos los derechos reservados</span>
</footer>
```

- [ ] **Step 2: Agregar CSS del footer**

```css
/* ── FOOTER ── */
.footer {
  background: var(--black);
  border-top: 1px solid rgba(255,255,255,0.08);
  padding: 2rem 10%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 1rem;
  flex-wrap: wrap;
}

.footer-logo {
  font-size: 0.85rem;
  font-weight: 700;
  letter-spacing: 0.15em;
  color: var(--white);
}

.footer-copy {
  font-size: 0.8rem;
  color: rgba(255,255,255,0.3);
}

@media (max-width: 600px) {
  .footer {
    flex-direction: column;
    align-items: flex-start;
    padding: 2rem 5%;
  }
}
```

- [ ] **Step 3: Verificar en navegador**

- Footer negro con el logo a la izquierda y copyright a la derecha.
- Separado del CTA por una línea muy sutil.
- En mobile el logo y copyright se apilan verticalmente.

---

### Task 8: Scroll reveal animations

**Files:**
- Modify: `index.html` — agregar CSS y JS de reveal

- [ ] **Step 1: Agregar CSS de reveal**

```css
/* ── SCROLL REVEAL ── */
.reveal {
  opacity: 0;
  transform: translateY(40px);
  transition: opacity 0.7s ease, transform 0.7s ease;
}

.reveal.visible {
  opacity: 1;
  transform: translateY(0);
}
```

- [ ] **Step 2: Agregar JS de Intersection Observer al bloque `<script>`**

```js
  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealEls.forEach(el => revealObserver.observe(el));
```

- [ ] **Step 3: Verificar en navegador**

- Las secciones Quiénes Somos, Dónde Estamos y CTA aparecen con fade+slide al entrar en el viewport.
- El Hero y el Navbar no tienen el efecto (no llevan clase `.reveal`).
- Cada sección solo se anima una vez.

---

### Task 9: Revisión final y ajustes responsive

**Files:**
- Modify: `index.html` — ajustes CSS finales

- [ ] **Step 1: Verificar checklist visual completo en desktop**

Abrir en navegador a pantalla completa y confirmar:
- [ ] Navbar transparente en el hero → se vuelve crema al scrollear
- [ ] Hero: imagen full-screen, parallax funcionando, texto bien posicionado
- [ ] Quiénes somos: grid 50/50, imagen derecha, texto izquierda
- [ ] Dónde estamos: grid 50/50 invertido, imagen izquierda, texto derecho con lista
- [ ] CTA negro: formulario centrado, campos estilizados, botón funcional
- [ ] Footer negro con logo y copyright

- [ ] **Step 2: Verificar en mobile (320px y 768px)**

Usar DevTools (F12 → Toggle device toolbar) y revisar en iPhone SE (375px) y iPad (768px):
- [ ] Hamburger aparece y funciona en mobile
- [ ] Secciones split se apilan (imagen arriba, texto abajo)
- [ ] Formulario ocupa el ancho completo
- [ ] No hay scroll horizontal

- [ ] **Step 3: Verificar que las imágenes de Unsplash cargan**

Si alguna imagen da 403 o no carga, reemplazarla con estas alternativas:

- Hero: `https://images.unsplash.com/photo-1511688878353-3a2f5be94cd7?w=1920&q=80`
- Quiénes somos: `https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=900&q=80`
- Dónde estamos: `https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=900&q=80`

- [ ] **Step 4: Revisión final de console errors**

Abrir DevTools → Console. No debe haber errores JavaScript. Warnings de CORS de Unsplash son normales.

---

## Self-Review

**Cobertura del spec:**
- [x] Navbar transparente → sólido al scroll — Task 2
- [x] Logo `HAWAIIAN FRUITS` con letter-spacing — Task 2
- [x] Hero full-screen con parallax — Task 3
- [x] Overlay gradiente en hero — Task 3
- [x] Parallax desactivado en mobile — Task 3 (JS)
- [x] Sección Quiénes Somos: 2 col, etiqueta, H2, párrafos, imagen — Task 4
- [x] Sección Dónde Estamos: 2 col invertidas, 3 ubicaciones placeholder — Task 5
- [x] CTA negro con formulario — Task 6
- [x] Formulario: Nombre, Correo, Mensaje, botón, mensaje confirmación — Task 6
- [x] Footer negro, logo, copyright — Task 7
- [x] Scroll reveal — Task 8
- [x] Responsive mobile — Task 2 (hamburger) + Task 4/5 (grid) + Task 9

**Placeholders intencionales (usuario los cambiará):**
- Imágenes de Unsplash → imágenes reales de la marca
- Direcciones de fábricas → direcciones reales

**Consistencia de tipos:** Todos los selectores CSS y IDs son consistentes entre tareas. El JS referencia `#navbar`, `#hamburger`, `.nav-links`, `.hero-bg`, `#contact-form`, `#form-success` — todos presentes en el HTML.
