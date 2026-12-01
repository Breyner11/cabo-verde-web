# Cabo Verde: Sabores y Tradiciones

Sitio estático en HTML, CSS y JavaScript sobre la cultura, la gastronomía, los eventos y los paisajes de Cabo Verde. El contenido está en español, inglés y portugués.

La versión de esta carpeta corresponde a la **Fase 4** del curso Programación Web (UNAD): implementación de elementos dinámicos con JavaScript.

## Elementos dinámicos implementados (Fase 4)

- **Menús desplegables**: en escritorio, Gastronomía y Eventos muestran submenús al pasar el mouse (mouseover / mouseout) o al enfocar con teclado.
- **Slider de imágenes**: carrusel automático (setInterval) en la página de inicio con navegación manual (botones anterior/siguiente e indicadores).
- **Mensaje de bienvenida personalizado**: cambia según la hora del día (Buenos días / Buenas tardes / Buenas noches) y se traduce con el sistema de idiomas existente.
- Manipulación del DOM y buenas prácticas de accesibilidad mantenidas de la Fase 3.

## Cómo abrirlo

Puedes abrir `index.html` en el navegador. Para el formulario, el menú y la galería conviene un servidor local:

```bash
python3 -m http.server 41731
```

Después entra en `http://127.0.0.1:41731`.

## Páginas

- `index.html` — portada con slider, mensaje de bienvenida y formulario
- `gastronomia.html` — cachupa, platos, dulces e ingredientes
- `eventos.html` — celebraciones y muestras musicales
- `galeria.html` — símbolos, fauna, flora y paisajes

