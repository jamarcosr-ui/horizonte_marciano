# Informe del Proyecto: Horizonte Marciano

## 1. Resumen del Proyecto:
"Horizonte Marciano" es una aplicación web construida con React, Vite y Tailwind CSS, diseñada para explorar información sobre Marte. Incluye secciones como noticias, una línea de tiempo, un calendario y misiones. La arquitectura ha sido actualizada para incluir un backend con Node.js y una base de datos PostgreSQL (Supabase).

## 2. Cambios Clave Implementados hasta Ahora:

*   **Arquitectura Full-Stack (Frontend + Backend):**
    *   **Configuración del Servidor Backend:** Se ha creado un servidor backend en la carpeta `/backend` con Node.js y Express, que se ejecuta en `http://localhost:3001`.
        *   Se utilizó `dotenv` para gestionar las variables de entorno (host, usuario, contraseña, nombre, puerto de la DB) de forma segura.
        *   Se configuró el cliente `pg` (PostgreSQL) para la conexión a una base de datos alojada en Supabase, incluyendo la configuración SSL necesaria.
        *   Se instaló y configuró el middleware `cors` para permitir que la aplicación frontend (React) realice solicitudes al backend sin problemas de seguridad de origen cruzado.
    *   **Conexión a Base de Datos (Supabase):** Se ha establecido una conexión exitosa entre el backend y una base de datos PostgreSQL alojada en Supabase, sentando las bases para una aplicación dinámica y escalable.

*   **Migración de Datos a la Base de Datos:**
    *   **Sección de Noticias:**
        *   **Tabla `news`:** Se creó y pobló la tabla `news` en Supabase. La estructura fue actualizada para soportar contenido multilingüe (`title_es`, `title_en`, `excerpt_es`, `excerpt_en`, `content_es`, `content_en`) y para incluir campos de fecha marciana (`sol`, `martian_month`, `martian_year`).
        *   **Endpoints de API:** Se crearon dos rutas en el backend:
            *   `GET /news`: Devuelve una lista paginada de todas las noticias.
            *   `GET /news/:id`: Devuelve una noticia específica por su ID.
        *   **Integración Frontend:** Se refactorizó el frontend para que la sección de noticias (`NewsSection.jsx`), la página de lista de noticias (`NewsListPage.jsx`) y la página de detalle (`NewsDetailPage.jsx`) obtengan sus datos desde el backend en lugar de un archivo JSON estático.
    *   **Sección de Misiones:**
        *   **Tabla `missions`:** Se creó y pobló la tabla `missions` en Supabase, con soporte para contenido multilingüe (`name_es`, `name_en`, `summary_es`, `summary_en`, `content_es`, `content_en`) y un campo para la imagen (`image_file`).
        *   **Endpoints de API:** Se crearon dos rutas en el backend:
            *   `GET /missions`: Devuelve una lista paginada de todas las misiones.
            *   `GET /missions/:id`: Devuelve una misión específica por su ID.
        *   **Integración Frontend:** Se refactorizó `MissionsSection.jsx` y se crearon `MissionsListPage.jsx` y `MissionDetailPage.jsx` para obtener los datos desde el backend.

*   **Funcionalidad de Múltiples Páginas (Enrutamiento):**
    *   **Instalación de `react-router-dom`:** Se añadió la librería para gestionar la navegación entre páginas.
    *   **Estructura de Rutas:** Se reestructuró `App.jsx` para que actúe como un contenedor principal con un layout común (Header, Footer) y un sistema de rutas (`<Routes>`) que renderiza diferentes componentes de página (`HomePage`, `NewsListPage`, `NewsDetailPage`, `MissionsListPage`, `MissionDetailPage`).
    *   **Navegación:** Se actualizaron los componentes `Header`, `NewsSection` y `MissionsSection` para usar el componente `<Link>` de React Router, permitiendo una navegación fluida entre la página principal y las nuevas páginas de listas y detalles.

*   **Mejoras en la Interfaz de Usuario (UI) y el Diseño (Layout):**
    *   **Paginación:** Se implementó una interfaz de paginación en `NewsListPage.jsx` y `MissionsListPage.jsx` con botones "Siguiente" y "Anterior" para navegar entre los resultados.
    *   **Visibilidad de Fechas:** Se añadió un sombreado de texto (`text-shadow`) a las fechas que se superponen en las imágenes de las noticias para garantizar su legibilidad sobre fondos claros.
    *   **Componente `Aside`:** Se ajustó el comportamiento "pegajoso" para que no se superponga con la barra de navegación superior al hacer scroll.
    *   **Componente `Footer`:** Se rediseñó completamente para hacerlo más visualmente atractivo y funcional, con más contenido y una estructura de cuatro columnas.

*   **Refactorización y Desacoplamiento de Lógica:**
    *   **Problema Identificado:** Se detectó que el conversor de fechas y el calendario principal compartían estado, causando errores y comportamientos inesperados.
    *   **Solución Radical (Desacoplamiento Completo):** Se duplicó y separó la lógica de fechas en dos hooks independientes:
        *   **`useMartianCalendar.js`:** Ahora solo se encarga del reloj en tiempo real y de los cálculos de coincidencia horaria.
        *   **`useMarsConverter.js`:** Nuevo hook que gestiona exclusivamente la herramienta de conversión de fechas.
    *   **Beneficio:** Esta reestructuración garantiza que el calendario y el conversor son 100% independientes, eliminando errores y mejorando la mantenibilidad del código.

*   **Funcionalidades del Calendario:**
    *   **Navegación por Año:** Se añadieron botones para saltar un año completo hacia adelante o hacia atrás.
    *   **Soles de Coincidencia Horaria:** Se implementó y corrigió la lógica para calcular y resaltar los días en los que la hora UTC y MTC coinciden.

## 3. Estado Actual del Proyecto:

*   La aplicación es **funcional, estable y visualmente coherente**.
*   La arquitectura ha evolucionado a un **modelo Full-Stack**, con un frontend en React y un backend en Node.js conectado a una base de datos PostgreSQL, lo que la hace mucho más robusta y escalable.
*   Las secciones de **Noticias y Misiones son completamente dinámicas**, obteniendo sus datos desde la base de datos.
*   Se ha implementado un **sistema de enrutamiento y paginación** funcional para ambas secciones.
*   El **Conversor de Fechas** y el **Calendario Marciano** son totalmente independientes y funcionan correctamente.

## 4. Próximos Pasos / Áreas para Futuro Trabajo:

*   **Integración Backend (Cronograma):**
    *   Migrar la sección `TimelineSection` para que obtenga sus datos del servidor backend, en lugar del archivo `timeline.json`.
    *   Crear la tabla `timeline` en la base de datos y añadir el endpoint `/timeline` en el backend.
*   **Mejoras de Funcionalidad:**
    *   Implementar la funcionalidad de búsqueda y filtrado de noticias y misiones en el lado del servidor para mayor eficiencia.
*   **Diseño Responsivo:**
    *   Realizar una revisión exhaustiva del diseño en diferentes tamaños de pantalla.
*   **Pruebas y Optimización:**
    *   Considerar añadir pruebas unitarias y de integración.
    *   Implementar optimizaciones de carga de imágenes (lazy loading).
*   **Mapa Interactivo:**
    *   Retomar la implementación del mapa interactivo, ahora que la base del proyecto es más sólida.