# Dirección de diseño — AMASISA

## 1. Concepto

**«Del suelo degradado al bosque productivo», tejido como un chumbi.**

La web cuenta una regeneración: empieza oscura y densa (teal profundo, selva de noche, suelo cansado) y se abre hacia la luz (crema, verdes y el producto). El hilo conductor visual sale del propio catálogo: el **chumbi**, la faja tejida nativa de San Martín que ata el *Coffret Chumbi Absoluto*, y el motivo de **chevron** que el catálogo usa en sus portadillas. En la web, ese tejido es **la urdimbre de la página**:

- Una **franja tejida vertical** (SVG, en los colores de la paleta) recorre el borde izquierdo en escritorio y se convierte en una banda horizontal en móvil. Es índice de capítulos y barra de progreso: a medida que se baja, el tejido **se va llenando de color** (de hilos teal oscuros y ralos a verdes, arena y un hilo rojo puntual). La regeneración se lee en el propio tejido.
- Un **hilo dorado fino** (los filetes dorados del catálogo) une los pasos del ciclo SAF, los puntos del mapa y la trazabilidad del grano: es el «hilo de procedencia» que va del suelo a la tableta.
- Las transiciones entre capítulos son **bandas tejidas** de 12–24 px, no bloques de color planos.

Proceso Impeccable: modo *Persuade*; tirada `concept-seed` 59f3d566. Lista propia ordenada por resonancia: (1) perfil de suelo → dosel, (2) etiqueta Gran Cru / coffret joya, (3) estratos del SAF, (4) lámina de herbario (*Erythrina amasisa*), (5) mapa de la cuenca de Ishichihui, (6) **chumbi tejido**, (7) cajón de fermentación. La tirada asignó la **nº 6**. Retadores evaluados: *cinta de procedencia* → **competitivo** (gana en claridad de producto; se fusiona como hilo dorado de trazabilidad); *pila de cajas de zapatillas* → **competitivo** solo en la vitrina (se adopta su etiqueta de canto: nombre · genética · %); *muestrario bordado*, *atardecer synthwave*, *cuarto oscuro*, *panel de conexiones* → descartados (de este último se conserva la numeración 01–06 como anclas estables). El concepto del brief («del suelo degradado al bosque productivo», de oscuro a luz) manda sobre la tirada: el chumbi es la forma, la regeneración es la historia.

## 2. Paleta aplicada (solo colores oficiales y sus tintes 75/50/25 %)

| Token | Hex | Rol |
|---|---|---|
| `--teal-900` | `#003333` | Suelo de los capítulos oscuros (hero, filosofía, ciclo), footer. Texto principal sobre crema. |
| `--teal-700` | `#006666` | Capítulos de transición (proyectos), enlaces sobre crema, hilos del tejido. |
| `--green-600` | `#339966` | Brotes: hilos de la segunda mitad del tejido, rellenos e ilustración. **No** para texto (2,9:1 sobre crema, 3,9:1 sobre teal 900). |
| `--green-300` | `#66cc99` | Luz sobre fondo oscuro: acentos de texto pequeños, puntos del mapa, foco visible. |
| `--cacao-600` | `#996633` | Marrón del logotipo: cifras gigantes (70 / 88), etiquetas de variedad ≥ 24 px, filetes. |
| `--sand-400` | `#cc9966` | Filete dorado del catálogo (líneas de 1 px), hilo de procedencia. |
| `--sand-100` | `#cc9966` al 25 % sobre blanco = `#f2e6d9` | **Crema**: fondo de los capítulos de luz (producto, premios, noticias). |
| `--sand-50` | `#cc9966` al 12 % = `#f9f3ed` | Superficies sobre crema (fichas, tablas). |
| `--red-500` | `#ff3333` | **Solo** el hilo rojo del chumbi (1 por pantalla como máximo) y el marcador del punto «Perú» en el mapa. Nunca texto ni botones. |

Estrategia de color: **comprometida por capítulos**. Cada capítulo pertenece entero a un campo (teal 900 → teal 700 → crema), sin bandas planas: cada campo lleva grano (SVG `feTurbulence` al 6–8 %) y, en los oscuros, siluetas de hoja del catálogo al 6 %.

Contraste calculado (WCAG): crema `#f2e6d9` ↔ teal 900 = 11,2:1; verde 300 sobre teal 900 = 7,0:1; arena 400 sobre teal 900 = 5,5:1; teal 700 sobre crema = 5,5:1 (enlaces); cacao 600 sobre crema = 4,0:1 → **solo texto grande ≥ 24 px**; verde 600 no se usa para texto.

## 3. Tipografía

- **Texto: Lato** (fuente web oficial): 400, 400 itálica, 700, 900. Autoalojada (woff2, latin + latin-ext).
- **Titulares: Sofia Sans Extra Condensed** (variable 300–800, OFL). Humanista y estrecha como Grenale 2 Condensed, sin parecerse a Oswald o Bebas: terminales abiertas, contraste suave. Autoalojada. Grenale **no** se carga; el logotipo va siempre en SVG.

Escala fluida (`clamp`, base 1 rem = 16 px, ratio ≈ 1,25 en texto y saltos libres en display):

| Rol | Fuente | Tamaño (390 → 1440 px) | Uso |
|---|---|---|---|
| `numeral` | Sofia 300, interlínea 0,8 | 7 → 15 rem | Solo cifras como elemento gráfico (70 / 88, fechas): pedido explícito del brief |
| `display-xl` | Sofia 600, mayúsculas, interlínea 0,88 | 3 → 6 rem (techo) | H1 del hero |
| `display-l` | Sofia 600 | 2,6 → 6 rem | Apertura de capítulo |
| `display-m` | Sofia 600 | 1,9 → 3,2 rem | Títulos de sección |
| `label` | Sofia 500, versalitas, +0,08 em | 0,95 → 1,05 rem | Números de paso 01–06 del ciclo (la secuencia informa), rótulos de la urdimbre, metadatos. **Nunca** como antetítulo sobre un titular. |
| `lead` | Lato 400 | 1,2 → 1,45 rem | Entradillas, citas |
| `body` | Lato 400 | 1,0625 rem (17 px) / interlínea 1,6 | Texto; medida 34–38 em |
| `small` | Lato 400 | 0,875 rem | Pies de foto, metadatos |
| `data` | Lato 700, cifras tabulares | 0,95 rem | Fichas técnicas |

## 4. Retícula

- **Móvil (base)**: 4 columnas, márgenes 20 px, medianil 16 px. Las imágenes sangran a los bordes; el texto nunca.
- **≥ 768 px**: 8 columnas. **≥ 1100 px**: 12 columnas en un contenedor de 1320 px máx., más una **columna de urdimbre** de 56 px a la izquierda (la franja tejida).
- Texto en columnas estrechas (5–6 de 12). Imágenes de 7–9 columnas que **salen** de la retícula por un lado. Solapamientos de 1–2 columnas entre foto y texto o entre foto y foto.
- Ritmo vertical: múltiplos de 8; más aire **antes** de un titular que después. Ningún capítulo repite la composición del anterior.

## 5. Movimiento

IntersectionObserver + CSS. Revelados por **máscara** (`clip-path: inset()`) en titulares y fotos; parallax suave (≤ 8 % de desplazamiento) solo en el hero y en la lámina de *Erythrina*; el tejido se llena según el progreso de scroll. Con `prefers-reduced-motion: reduce` desaparece todo movimiento (el contenido es visible por defecto y el JS solo añade estados).

## 6. Bocetos por página

### 6.1 Inicio (relato en scroll)
```
[HERO — teal 900, foto a sangre (finca agroforestal), grano, máscara de hojas]
 H1 display-xl en 5 líneas (texto oficial), revelado línea a línea
 lead: «Un cacao né de la régénération des écosystèmes péruviens» (catálogo)
 [Découvrir nos chocolats →]  [Le cycle ↓]          franja tejida (casi vacía)
----------------------------------------------------------------------------
[PHILOSOPHIE — teal 900 denso]
 col 1–6: cita grande (texto oficial de filosofía) en lead/display-m
 col 8–12: lámina botánica Erythrina (sobresale arriba, parallax)
 «Amasisa = madre de cacao» como pie de lámina (texto oficial)
----------------------------------------------------------------------------
[EL CICLO — teal 900 → teal 700, sticky]
 izquierda (sticky): diagrama SVG circular con 6 nodos unidos por hilo dorado
 derecha: 6 pasos (01–06) que se activan al hacer scroll; ilustración del paso
 (catálogo) + texto oficial asociado
----------------------------------------------------------------------------
[PROYECTOS — teal 700, mapa]
 mapa SVG Atlántico (Perú · Francia · Guayana) con puntos pulsantes e hilo
 ficha flotante por punto: foto, nombre del proyecto, 1 frase oficial, enlace
----------------------------------------------------------------------------
[banda tejida: el tejido «florece» → crema]
[CHOCOLATES — crema, el producto]
 cifras gigantes «70» y «88» en cacao 600 como titulares de gama
 vitrina horizontal (scroll-snap) con filtro Armonía · Absoluto · Derivados
 etiqueta de canto: nombre · gramaje · variedades
----------------------------------------------------------------------------
[PREMIOS — crema + filete dorado]
 3 variedades premiadas como «etiquetas de cata» grandes, medallas AVPA reales
----------------------------------------------------------------------------
[NOTICIAS — crema, lista editorial]
 3 últimas: fecha enorme a la izquierda, titular, extracto; 1 con foto que sangra
----------------------------------------------------------------------------
[ODS — banda de los 7 iconos oficiales como hilera tejida]
[FOOTER — teal 900: logo blanco, navegación, contactos Perú/Francia, redes]
```

### 6.2 Amasisa (`#philosophie`, `#savoir-faire`, `#equipe`)
Filosofía como manifiesto a pantalla con la lámina *Erythrina*. Know-how en 3 bloques asimétricos con números de texto («1800 investisseurs», «25 % à 50 %», «ESUS depuis 2015» — solo cifras oficiales). Equipo: mosaico de 8 retratos (5 + 3 consultores) en rejilla irregular; hover/tap revela bio y cita destacada; cargo y año solo si existen.

### 6.3 Proyectos
Tres capítulos con el mismo esquema narrativo de la web («La problématique / Notre réponse / Notre bilan / Nos partenaires») pero composiciones distintas: **Perú** (oscuro, enriquecido con el catálogo: mapa San Martín → El Dorado, fundos, altitud), **Francia** (claro, almendros de Provenza y Duras), **Guayana** (teal 700, restauración de suelos mineros). Galerías en tira horizontal. Socios en una línea de logos monocromos.

### 6.4 Servicios
Una sola página narrativa: los 4 servicios como un recorrido de izquierda a derecha en escritorio (columna de capítulo fija + contenido que avanza); *Services agroécologiques* con sus 8 sub-bloques como un índice tejido desplegable.

### 6.5 Cacao & Chocolates
Origen (mapa + texto del catálogo) → variedades como **fichas de cata que se voltean** (frente: nombre, genética, medalla; dorso: nota sensorial) → gamas Armonía y Absoluto (vitrina) → derivados → premios → chocolateros aliados.

### 6.6 Fichas técnicas
Tabs **Grano / Chocolates / Derivados**; tabla de calidad del grano en gran formato (parámetro · valor, cifras tabulares, filetes dorados); normas NTP-ISO y protocolo ISCQF; botón «Imprimir» con hoja de estilos de impresión (A4, sin navegación).

### 6.7 Almendra y Avellana
Página clara (crema/verde): dos columnas que se cruzan (Provence ↔ Lot-et-Garonne), cifras oficiales de mercado (35 000 t / 800 t; 11 000 t / 20 000 t) como gráficos tipográficos, La Joualle explicada con su foto.

### 6.8 Noticias
Listado tipo índice editorial (fecha grande, titular, extracto) con filtro por año; artículo con medida de lectura de 38 em, imagen de apertura a sangre, navegación anterior/siguiente; Revista de prensa como sección del listado.

### 6.9 Contacto
Dos sedes (Perú / Francia) como tarjetas de visita grandes (datos exactos del catálogo), formulario (endpoint en `config.js`, respaldo `mailto`), redes, oferta de empleo.

### 6.10 Aviso legal y Cookies
Páginas de lectura sobrias: índice lateral, medida 38 em.

## 7. Lo que NO se hace
Antetítulos (eyebrows) sobre los titulares; números de sección decorativos; título centrado + párrafo + 3 tarjetas; sombras en cajas; iconos de librería; degradados «startup»; bandas planas; todo centrado o del mismo ancho; imágenes de stock donde hay fotos del cliente.

## 8. Riesgos y pendientes
- Las fotos actuales son de baja resolución: el hero usa un tratamiento (grano + capa teal + máscara) que disimula la resolución; al llegar los originales solo se sustituye el archivo.
- El mosaico del equipo necesita retratos de al menos 800 px.
- Los textos de interfaz nuevos (botones, rótulos de capítulo) se marcan en `traducciones-nuevas.md`.
