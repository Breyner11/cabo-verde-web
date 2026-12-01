/* Interacciones con teclado: menú, panel, galería, reproductores y formulario. */

const raiz = document.documentElement;
const botonMenu = document.querySelector(".menu-boton");
const panelMenu = document.querySelector(".menu-panel");
const botonAccesibilidad = document.querySelector(".accesibilidad-boton");
const panelAccesibilidad = document.querySelector(".accesibilidad-panel");
const opcionesAccesibilidad = document.querySelectorAll("[data-accesibilidad]");
const selectorIdioma = document.querySelector("#idioma");
const botonSubir = document.querySelector(".volver-arriba");
const visor = document.querySelector("#visor-galeria");
const formulario = document.querySelector("#formulario-contacto");

const clasesAccesibilidad = ["texto-grande", "alto-contraste", "reducir-movimiento"];
const IDIOMAS = ["es", "en", "pt"];

let idiomaActual = "es";
let almacenIdioma = true;
let nombreConfirmado = "";
let origenLightbox = null;

function preferenciaMovimiento() {
    return raiz.classList.contains("reducir-movimiento")
        || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function desplazar(destino) {
    destino.scrollIntoView({ behavior: preferenciaMovimiento() ? "auto" : "smooth" });
}

/* ---------------------------------------------------------
   Menú compacto. En escritorio el CSS lo deja siempre abierto.
   --------------------------------------------------------- */

function menuAbierto() {
    return botonMenu && botonMenu.getAttribute("aria-expanded") === "true";
}

function textoMenu(abierto) {
    const texto = botonMenu.querySelector(".menu-boton-texto");
    if (texto) texto.textContent = abierto ? t("nav.cerrar") : t("nav.menu");
}

function cerrarMenu(devolverFoco) {
    if (!botonMenu) return;
    botonMenu.setAttribute("aria-expanded", "false");
    textoMenu(false);
    if (devolverFoco) botonMenu.focus();
}

function abrirMenu() {
    botonMenu.setAttribute("aria-expanded", "true");
    textoMenu(true);
    const primero = panelMenu.querySelector("a, button, select");
    if (primero) primero.focus();
}

function elementosMenu() {
    const internos = [...panelMenu.querySelectorAll("a, button, select, input")]
        .filter((elemento) => !elemento.disabled && elemento.offsetParent !== null);
    return [botonMenu, ...internos];
}

if (botonMenu && panelMenu) {
    botonMenu.addEventListener("click", () => {
        if (menuAbierto()) cerrarMenu(false);
        else abrirMenu();
    });

    panelMenu.querySelectorAll(".menu a").forEach((enlace) => {
        enlace.addEventListener("click", () => {
            if (!window.matchMedia("(min-width: 1024px)").matches) cerrarMenu(false);
        });
    });

    const escritorio = window.matchMedia("(min-width: 1024px)");
    escritorio.addEventListener("change", () => {
        if (escritorio.matches) cerrarMenu(false);
    });
}

/* ---------------------------------------------------------
   Panel de accesibilidad. Las clases viven en <html> para
   que el texto grande afecte a las medidas en rem.
   --------------------------------------------------------- */

function guardarPreferencias() {
    try {
        const preferencias = clasesAccesibilidad.filter((clase) => raiz.classList.contains(clase));
        localStorage.setItem("preferenciasAccesibilidad", JSON.stringify(preferencias));
    } catch (error) {
        /* En file:// el navegador a veces bloquea localStorage. La opción sigue aplicada en la página. */
    }
}

function marcarPulsados(preferencias) {
    opcionesAccesibilidad.forEach((opcion) => {
        const accion = opcion.dataset.accesibilidad;
        if (clasesAccesibilidad.includes(accion)) {
            opcion.setAttribute("aria-pressed", String(preferencias.includes(accion)));
        }
    });
}

function cargarPreferencias() {
    let preferencias = [];
    try {
        preferencias = JSON.parse(localStorage.getItem("preferenciasAccesibilidad") || "[]");
    } catch (error) {
        preferencias = [];
    }
    preferencias.forEach((clase) => {
        if (clasesAccesibilidad.includes(clase)) raiz.classList.add(clase);
    });
    marcarPulsados(preferencias);
}

if (botonAccesibilidad && panelAccesibilidad) {
    cargarPreferencias();

    botonAccesibilidad.addEventListener("click", () => {
        const abierto = botonAccesibilidad.getAttribute("aria-expanded") === "true";
        botonAccesibilidad.setAttribute("aria-expanded", String(!abierto));
        panelAccesibilidad.hidden = abierto;
        if (!abierto) {
            const primero = panelAccesibilidad.querySelector("button");
            if (primero) primero.focus();
        }
    });

    opcionesAccesibilidad.forEach((opcion) => {
        opcion.addEventListener("click", () => {
            const accion = opcion.dataset.accesibilidad;
            if (accion === "restablecer") {
                clasesAccesibilidad.forEach((clase) => raiz.classList.remove(clase));
                marcarPulsados([]);
            } else if (clasesAccesibilidad.includes(accion)) {
                raiz.classList.toggle(accion);
                opcion.setAttribute("aria-pressed", String(raiz.classList.contains(accion)));
            }
            guardarPreferencias();
        });
    });
}

/* Un solo Escape: primero el panel, después el menú.
   El diálogo de la galería lo cierra el navegador. */
document.addEventListener("keydown", (evento) => {
    if (document.querySelector("dialog[open]")) return;

    if (evento.key === "Escape" && panelAccesibilidad && !panelAccesibilidad.hidden) {
        panelAccesibilidad.hidden = true;
        botonAccesibilidad.setAttribute("aria-expanded", "false");
        botonAccesibilidad.focus();
        return;
    }

    if (evento.key === "Escape" && menuAbierto() && !window.matchMedia("(min-width: 1024px)").matches) {
        cerrarMenu(true);
        return;
    }

    if (evento.key !== "Tab" || !menuAbierto()) return;
    if (window.matchMedia("(min-width: 1024px)").matches) return;

    const lista = elementosMenu();
    const indice = lista.indexOf(document.activeElement);
    if (indice === -1) return;
    evento.preventDefault();
    const destino = evento.shiftKey
        ? lista[(indice - 1 + lista.length) % lista.length]
        : lista[(indice + 1) % lista.length];
    destino.focus();
});

document.addEventListener("click", (evento) => {
    if (panelAccesibilidad && !panelAccesibilidad.hidden && botonAccesibilidad) {
        const dentro = panelAccesibilidad.contains(evento.target) || botonAccesibilidad.contains(evento.target);
        if (!dentro) {
            panelAccesibilidad.hidden = true;
            botonAccesibilidad.setAttribute("aria-expanded", "false");
        }
    }
});

/* ---------------------------------------------------------
   Idioma. El diccionario vive en i18n.js (no se descarga).
   Así funciona en file://, en Drive y en un servidor.
   --------------------------------------------------------- */

function t(clave, vars) {
    const tabla = window.TRADUCCIONES || {};
    const activo = tabla[idiomaActual] || {};
    const base = tabla.es || {};
    let texto = Object.prototype.hasOwnProperty.call(activo, clave) ? activo[clave] : base[clave];
    if (texto == null) return "";
    if (vars) {
        Object.keys(vars).forEach((nombre) => {
            texto = texto.split("{" + nombre + "}").join(String(vars[nombre]));
        });
    }
    return texto;
}

function probarAlmacen() {
    try {
        localStorage.setItem("idiomaPrueba", "1");
        localStorage.removeItem("idiomaPrueba");
        return true;
    } catch (error) {
        return false;
    }
}

function guardarIdioma(idioma) {
    try {
        localStorage.setItem("idiomaPreferido", idioma);
        almacenIdioma = true;
    } catch (error) {
        almacenIdioma = false;
    }
}

function leerIdiomaGuardado() {
    try {
        return localStorage.getItem("idiomaPreferido");
    } catch (error) {
        almacenIdioma = false;
        return null;
    }
}

/* Si localStorage falla, cada enlace interno lleva ?lang= */
function marcarEnlaces(idioma) {
    if (almacenIdioma) return;
    document.querySelectorAll("a[href]").forEach((enlace) => {
        const href = enlace.getAttribute("href");
        if (!href || /^(https?:|mailto:|tel:)/i.test(href)) return;
        if (href.startsWith("#") || href.startsWith("img/")) return;
        const corte = href.indexOf("#");
        const hash = corte >= 0 ? href.slice(corte) : "";
        const sinHash = corte >= 0 ? href.slice(0, corte) : href;
        const ruta = sinHash.split("?")[0];
        if (!ruta.endsWith(".html")) return;
        enlace.setAttribute("href", ruta + "?lang=" + encodeURIComponent(idioma) + hash);
    });
}

function aplicarTextos() {
    raiz.lang = idiomaActual;
    document.querySelectorAll("[data-i18n]").forEach((elemento) => {
        elemento.textContent = t(elemento.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-html]").forEach((elemento) => {
        elemento.innerHTML = t(elemento.dataset.i18nHtml);
    });
    document.querySelectorAll("[data-i18n-alt]").forEach((elemento) => {
        elemento.alt = t(elemento.dataset.i18nAlt);
    });
    document.querySelectorAll("[data-i18n-aria]").forEach((elemento) => {
        elemento.setAttribute("aria-label", t(elemento.dataset.i18nAria));
    });
    document.querySelectorAll("[data-i18n-content]").forEach((elemento) => {
        elemento.setAttribute("content", t(elemento.dataset.i18nContent));
    });
    document.querySelectorAll("[data-i18n-desc]").forEach((elemento) => {
        elemento.dataset.descripcion = t(elemento.dataset.i18nDesc);
    });
    document.querySelectorAll("[data-i18n-titulo]").forEach((elemento) => {
        const texto = t(elemento.dataset.i18nTitulo);
        elemento.dataset.titulo = texto;
        if (elemento.tagName === "IFRAME") elemento.title = texto;
    });
    if (botonMenu) textoMenu(menuAbierto());
    if (visor && visor.open && origenLightbox) {
        const clave = origenLightbox.dataset.i18nDesc;
        const imagenVisor = visor.querySelector("#visor-imagen");
        const leyenda = visor.querySelector("#visor-leyenda");
        if (clave && imagenVisor) imagenVisor.alt = t(clave);
        if (clave && leyenda) leyenda.textContent = t(clave);
    }
    if (formulario) {
        formulario.querySelectorAll("input, select, textarea").forEach((campo) => {
            if (campo.getAttribute("aria-invalid") === "true") mostrarError(campo);
        });
        const aviso = document.querySelector("#mensaje-envio");
        if (aviso && !aviso.hidden && nombreConfirmado) {
            aviso.textContent = t("form.exito", { nombre: nombreConfirmado });
        }
    }
    marcarEnlaces(idiomaActual);
}

function cambiarIdioma(idioma, guardar) {
    idiomaActual = IDIOMAS.includes(idioma) ? idioma : "es";
    if (selectorIdioma) selectorIdioma.value = idiomaActual;
    if (guardar) guardarIdioma(idiomaActual);
    aplicarTextos();
}

function iniciarIdioma() {
    if (!selectorIdioma || !window.TRADUCCIONES) return;
    almacenIdioma = probarAlmacen();
    const desdeUrl = new URLSearchParams(location.search).get("lang");
    const desdeAlmacen = almacenIdioma ? leerIdiomaGuardado() : null;
    const inicial = IDIOMAS.includes(desdeUrl) ? desdeUrl : (IDIOMAS.includes(desdeAlmacen) ? desdeAlmacen : "es");
    cambiarIdioma(inicial, true);
    selectorIdioma.addEventListener("change", () => {
        cambiarIdioma(selectorIdioma.value, true);
    });
}

/* ---------------------------------------------------------
   Galería: el enlace abre la imagen sin JS; con JS, un diálogo.
   --------------------------------------------------------- */

if (visor) {
    const imagenVisor = visor.querySelector("#visor-imagen");
    const leyenda = visor.querySelector("#visor-leyenda");

    document.querySelectorAll(".galeria-ampliar").forEach((enlace) => {
        enlace.addEventListener("click", (evento) => {
            evento.preventDefault();
            origenLightbox = enlace;
            const clave = enlace.dataset.i18nDesc;
            const pie = clave ? t(clave) : (enlace.dataset.descripcion || "");
            imagenVisor.src = enlace.getAttribute("href");
            imagenVisor.alt = pie || "Imagen ampliada de Cabo Verde";
            leyenda.textContent = imagenVisor.alt;
            if (typeof visor.showModal === "function") visor.showModal();
        });
    });

    visor.querySelector("[data-cerrar]")?.addEventListener("click", () => visor.close());
    visor.addEventListener("close", () => {
        if (origenLightbox) origenLightbox.focus();
    });
}

/* ---------------------------------------------------------
   Música. YouTube rechaza el reproductor (error 153) si la
   página no tiene origen http(s), como al abrir index.html
   con doble clic (file://) o en una vista sin origen.
   En ese caso se muestra miniatura y enlace. En http(s) el
   clic sigue incrustando youtube-nocookie, enviando origen.
   --------------------------------------------------------- */

function puedeIncrustarYouTube() {
    const protocoloWeb = location.protocol === "http:" || location.protocol === "https:";
    return protocoloWeb && Boolean(location.origin) && location.origin !== "null";
}

function urlIncrustada(id) {
    const parametros = new URLSearchParams({ rel: "0", modestbranding: "1" });
    parametros.set("origin", location.origin);
    return "https://www.youtube-nocookie.com/embed/" + encodeURIComponent(id) + "?" + parametros.toString();
}

function mostrarRespaldoYouTube(enlace) {
    const zona = enlace.closest(".reproductor-zona");
    const id = enlace.dataset.video;
    const titulo = enlace.dataset.titulo || "vídeo de música caboverdiana";
    if (!zona || !id) return;

    const caja = document.createElement("div");
    caja.className = "reproductor-local";

    const foto = document.createElement("img");
    foto.className = "miniatura-video";
    foto.src = "https://i.ytimg.com/vi/" + encodeURIComponent(id) + "/hqdefault.jpg";
    foto.dataset.i18nAlt = enlace.dataset.i18nMiniatura || "";
    foto.alt = enlace.dataset.i18nMiniatura ? t(enlace.dataset.i18nMiniatura) : ("Miniatura del vídeo " + titulo);
    foto.width = 480;
    foto.height = 360;
    foto.decoding = "async";
    foto.addEventListener("error", () => foto.remove());

    const ver = document.createElement("a");
    ver.className = "ver-youtube";
    ver.href = enlace.href;
    ver.target = "_blank";
    ver.rel = "noopener noreferrer";

    const textoVer = document.createElement("span");
    textoVer.dataset.i18n = "evt.verYoutube";
    textoVer.textContent = t("evt.verYoutube");

    const detalle = document.createElement("span");
    detalle.className = "solo-lectura";
    detalle.dataset.i18n = enlace.dataset.i18nNueva || "";
    detalle.textContent = enlace.dataset.i18nNueva ? t(enlace.dataset.i18nNueva) : (": " + titulo);
    ver.append(textoVer, detalle);

    caja.append(foto, ver);
    zona.replaceChildren(caja);
}

document.querySelectorAll(".reproducir").forEach((enlace) => {
    if (!puedeIncrustarYouTube()) {
        mostrarRespaldoYouTube(enlace);
        return;
    }

    enlace.addEventListener("click", (evento) => {
        evento.preventDefault();
        const zona = enlace.closest(".reproductor-zona");
        const titulo = enlace.dataset.titulo || "Vídeo de música caboverdiana";
        const id = enlace.dataset.video;
        if (!zona || !id) return;

        const cerrar = document.createElement("button");
        cerrar.type = "button";
        cerrar.className = "cerrar-reproductor";
        cerrar.dataset.i18n = "evt.cerrarPlayer";
        cerrar.textContent = t("evt.cerrarPlayer");

        const marco = document.createElement("iframe");
        marco.dataset.i18nTitulo = enlace.dataset.i18nTitulo || "";
        marco.title = enlace.dataset.i18nTitulo ? t(enlace.dataset.i18nTitulo) : titulo;
        marco.loading = "lazy";
        marco.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
        marco.allowFullscreen = true;
        /* El referrer se fija antes del src: sin origen YouTube responde error 153. */
        marco.referrerPolicy = "strict-origin-when-cross-origin";
        marco.src = urlIncrustada(id);

        zona.replaceChildren(cerrar, marco);
        cerrar.focus();
        cerrar.addEventListener("click", () => {
            zona.replaceChildren(enlace);
            enlace.focus();
        });
    });
});

/* ---------------------------------------------------------
   Formulario demostrativo. Los errores quedan enlazados
   al campo con aria-invalid y aria-errormessage.
   --------------------------------------------------------- */

function mensajeDe(campo) {
    if (campo.validity.valueMissing) {
        if (campo.type === "checkbox") return t("form.errCasilla");
        if (campo.tagName === "SELECT") return t("form.errTema");
        return t("form.errCampo");
    }
    if (campo.validity.tooShort) {
        return t("form.errCorto", { n: campo.minLength });
    }
    if (campo.validity.typeMismatch) {
        return t("form.errCorreo");
    }
    return t("form.errRevisa");
}

function mostrarError(campo) {
    const error = document.getElementById(campo.getAttribute("aria-errormessage"));
    const valido = campo.checkValidity();
    campo.setAttribute("aria-invalid", String(!valido));
    if (error) error.textContent = valido ? "" : mensajeDe(campo);
    return valido;
}

if (formulario) {
    const aviso = document.querySelector("#mensaje-envio");
    const campos = [...formulario.querySelectorAll("input, select, textarea")];
    let conservarAviso = false;

    campos.forEach((campo) => {
        campo.addEventListener("input", () => {
            if (campo.getAttribute("aria-invalid") === "true") mostrarError(campo);
        });
        campo.addEventListener("blur", () => {
            if (campo.value || campo.type === "checkbox") mostrarError(campo);
        });
    });

    formulario.addEventListener("reset", () => {
        window.setTimeout(() => {
            campos.forEach((campo) => {
                campo.setAttribute("aria-invalid", "false");
                const error = document.getElementById(campo.getAttribute("aria-errormessage"));
                if (error) error.textContent = "";
            });
            if (aviso && !conservarAviso) {
                aviso.hidden = true;
                aviso.textContent = "";
            }
            conservarAviso = false;
        }, 0);
    });

    formulario.addEventListener("submit", (evento) => {
        evento.preventDefault();
        let primeroInvalido = null;
        campos.forEach((campo) => {
            const valido = mostrarError(campo);
            if (!valido && !primeroInvalido) primeroInvalido = campo;
        });
        if (primeroInvalido) {
            primeroInvalido.focus();
            return;
        }
        nombreConfirmado = formulario.nombre.value.trim();
        conservarAviso = true;
        formulario.reset();
        if (aviso) {
            aviso.hidden = false;
            aviso.textContent = t("form.exito", { nombre: nombreConfirmado });
            aviso.focus();
        }
    });
}

/* ---------------------------------------------------------
   Volver arriba, solo tras desplazar la página.
   --------------------------------------------------------- */

if (botonSubir) {
    const alternarSubir = () => {
        botonSubir.hidden = window.scrollY < 500;
    };
    alternarSubir();
    window.addEventListener("scroll", alternarSubir, { passive: true });
    botonSubir.addEventListener("click", () => {
        const inicio = document.querySelector("#contenido-principal");
        if (inicio) {
            desplazar(inicio);
            inicio.focus();
        }
    });
}

iniciarIdioma();

/* ===== Fase 4: Mensaje de bienvenida según hora del día ===== */
function actualizarBienvenida() {
    const el = document.getElementById("mensaje-bienvenida");
    if (!el) return;
    const hora = new Date().getHours();
    let clave = "welcome.noche";
    if (hora >= 5 && hora < 12) clave = "welcome.manana";
    else if (hora >= 12 && hora < 19) clave = "welcome.tarde";
    el.setAttribute("data-i18n", clave);
    el.textContent = t(clave);
}

/* ===== Fase 4: Slider de imágenes ===== */
function iniciarSlider() {
    const slider = document.getElementById("slider-principal");
    if (!slider) return;
    const slides = slider.querySelectorAll(".slider-slide");
    const btnPrev = slider.querySelector(".prev");
    const btnNext = slider.querySelector(".next");
    const indicadores = slider.querySelector(".slider-indicadores");
    let indice = 0;
    let intervalo;

    // Crear indicadores
    slides.forEach((_, i) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.setAttribute("aria-label", `Ir a la diapositiva ${i + 1} de ${slides.length}`);
        btn.setAttribute("aria-current", i === 0 ? "true" : "false");
        if (i === 0) btn.classList.add("activo");
        btn.addEventListener("click", () => irA(i));
        indicadores.appendChild(btn);
    });

    function mostrar(n) {
        slides.forEach((s, i) => s.classList.toggle("activo", i === n));
        indicadores.querySelectorAll("button").forEach((b, i) => {
            b.classList.toggle("activo", i === n);
            b.setAttribute("aria-current", i === n ? "true" : "false");
        });
        slider.querySelector(".slider-contenedor").style.transform = `translateX(-${n * 100}%)`;
    }

    function irA(n) {
        indice = (n + slides.length) % slides.length;
        mostrar(indice);
        reiniciarIntervalo();
    }

    function siguiente() { irA(indice + 1); }
    function anterior() { irA(indice - 1); }

    function reiniciarIntervalo() {
        clearInterval(intervalo);
        if (!preferenciaMovimiento()) {
            intervalo = setInterval(siguiente, 4500);
        }
    }

    if (btnNext) btnNext.addEventListener("click", siguiente);
    if (btnPrev) btnPrev.addEventListener("click", anterior);

    // Eventos mouseover/mouseout para pausar (buena práctica)
    slider.addEventListener("mouseenter", () => clearInterval(intervalo));
    slider.addEventListener("mouseleave", reiniciarIntervalo);

    mostrar(0);
    reiniciarIntervalo();
}

// Inicializar al cargar
document.addEventListener("DOMContentLoaded", () => {
    actualizarBienvenida();
    iniciarSlider();
});
