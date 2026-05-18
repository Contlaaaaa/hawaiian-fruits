# Saturn Hero Animation — Spec

**Fecha:** 2026-05-14 | **Estado:** Aprobado

## Objetivo
Agregar animación tipo Saturno al hero: el texto "HAWAIIAN FRUITS" en el centro y 6 emojis de frutas orbitando en una elipse que pasa por delante y por detrás, creando profundidad 3D.

## Layout del Hero
- **Izquierda (~50%):** texto existente (etiqueta, H1, subtítulo typewriter)
- **Derecha (~50%):** animación Saturn centrada verticalmente

## Animación Saturn
- **Planeta:** texto "HAWAIIAN\nFRUITS" grande, blanco, z-index:2
- **Órbita:** elipse horizontal (rx≈180px, ry≈65px)
- **Items:** 6 emojis distribuidos uniformemente — 🍉 🥭 🍍 🍒 ✨ 🌺
- **Efecto 3D:** items en mitad inferior → z-index:3, escala 100%, opacidad 100% (enfrente). Items en mitad superior → z-index:1, escala 75%, opacidad 65% (detrás)
- **Velocidad:** 0.008 rad/frame (~2.5 RPM)
- **Motor:** requestAnimationFrame, JS puro

## Responsive
- Desktop (>900px): layout split izquierda/derecha
- Mobile (≤900px): Saturn oculto, hero queda centrado con solo el texto

## Archivos
- Modify: `index.html` únicamente
