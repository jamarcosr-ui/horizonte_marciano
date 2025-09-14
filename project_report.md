# Informe del Proyecto: Horizonte Marciano

## 1. Resumen del Proyecto:
"Horizonte Marciano" es una aplicación web construida con React, Vite y Tailwind CSS, diseñada para explorar información sobre Marte. Incluye secciones como noticias, una línea de tiempo, un calendario y misiones. La arquitectura ha sido actualizada para incluir un backend con Node.js y una base de datos PostgreSQL (Supabase).

## 2. Cambios Clave Implementados hasta Ahora:

*   **Arquitectura Full-Stack y Migración de Datos:**
    *   **Configuración del Servidor Backend:** Se ha creado un servidor backend en la carpeta `/backend` con Node.js y Express, que se ejecuta en `http://localhost:3001`.
        *   Utiliza `dotenv` para gestionar las variables de entorno de la base de datos.
        *   Conecta a una base de datos PostgreSQL en Supabase a través del cliente `pg`.
        *   Usa `cors` para permitir peticiones desde el frontend.
    *   **Migración Completa de Datos al Backend:** Todas las secciones de contenido principal ahora son dinámicas, obteniendo la información de una base de datos PostgreSQL.
        *   **Noticias y Misiones:** Los datos se obtienen a través de endpoints de la API (`/news`, `/missions`) que consultan la base de datos. Se ha implementado paginación en el backend para manejar grandes volúmenes de datos eficientemente.
        *   **Cronograma (Timeline):** Se ha completado la migración de esta sección.
            *   **Endpoint `/timeline`:** Se creó una nueva ruta en el backend que obtiene y combina eventos de noticias y misiones marcados como relevantes para la cronología, ordenándolos por fecha.
            *   **Refactorización del Frontend:** El componente `TimelineSection.jsx` ahora obtiene los datos directamente de la API, eliminando la dependencia del fichero estático `timeline.json`.

*   **Funcionalidad de Múltiples Páginas (Enrutamiento):**
    *   Se utiliza `react-router-dom` para la navegación fluida entre las distintas páginas de la aplicación, incluyendo `HomePage`, `NewsListPage`, `NewsDetailPage`, `MissionsListPage`, `MissionDetailPage` y `ConverterPage`.

*   **Reloj Marciano (MTC) y UTC en Tiempo Real:**
    *   Se ha implementado una nueva funcionalidad de reloj dual en la barra lateral de la aplicación, proporcionando información horaria relevante para Marte y la Tierra.
    *   **Cálculo de Hora Marciana:** Se creó el hook `useMtcClock.js` que calcula el Tiempo Coordinado de Marte (MTC) en tiempo real basándose en la hora terrestre actual.
    *   **Visualización en Componente:** Se desarrolló un nuevo componente `MtcClock.jsx` para mostrar tanto la hora MTC como la hora UTC. Este componente se actualiza cada segundo para funcionar como un reloj en vivo y dinámico.
    *   **Integración en la UI:** El reloj se ha integrado de forma prominente en el componente `Aside.jsx`, proporcionando un dato interesante y dinámico para el usuario.

*   **Mejoras en la Interfaz de Usuario (UI) y el Diseño (Layout):**
    *   **Paginación:** Se implementó una interfaz funcional de paginación en las páginas de listas de noticias y misiones, mejorando la navegabilidad y la experiencia del usuario.
    *   **Componente `Footer`:** Rediseñado para ser más visual, informativo y funcional, incluyendo enlaces relevantes y derechos de autor.
    *   **Desacoplamiento de Lógica:** Se separó la lógica del calendario y del conversor de fechas en hooks independientes (`useMartianCalendar`, `useMarsConverter`) para mejorar la modularidad, la reutilización del código y evitar conflictos.
    *   **Corrección de Diseño en `CalendarPage.jsx`:** Se ajustó el espaciado superior en la página del calendario (`CalendarPage.jsx`) añadiendo la clase `pt-20` al elemento `<section>`, resolviendo el problema de superposición del contenido con la barra de navegación.
    *   **Mejora de Visibilidad en `CalendarPage.jsx`:** Se aumentó el tamaño de la fuente para los nombres del mes y el año en la página del calendario, cambiando la clase de `text-2xl` a `text-4xl` en el elemento `<h3>` para una mejor legibilidad.

*   **Corrección de Errores y Refactorización:**
    *   **Error de Rutas en Backend:** Se solucionó un error crítico en `backend/index.js` donde la ruta genérica `/news/:id` interceptaba incorrectamente las llamadas a `/news/tags`. Se corrigió reordenando las rutas para dar prioridad a la más específica (`/news/tags`) antes que la genérica (`/news/:id`).
    *   **Eliminación de "Prop Drilling":** Se refactorizó `App.jsx` y `HomePage.jsx` para eliminar el paso innecesario de la propiedad `timelineEvents`, limpiando el flujo de datos y mejorando la mantenibilidad del código ahora que el componente `TimelineSection` es autónomo y obtiene sus propios datos.
    *   **Errores en `Aside.jsx`:** Se abordaron dos problemas en el componente `Aside.jsx`:
        *   **Error de Importación:** Se corrigió una importación que fue eliminada por error durante una modificación anterior, asegurando que todos los componentes necesarios estuvieran disponibles.
        *   **Error de Sintaxis:** Se resolvió un `Internal Server Error (500)` causado por una declaración `export default Aside;` duplicada en el archivo `src/components/Aside.jsx`. La eliminación de la exportación redundante permitió que el componente se cargara correctamente.
    *   **Corrección de Cálculo de Tiempo Marciano:** Se identificó y corrigió un posible error en el cálculo de los segundos MTC dentro de `useMarsConverter.js` que podía llevar a un `Internal Server Error (500)` debido a imprecisiones en la aritmética de punto flotante. La lógica de cálculo de `secondsMTC` fue refactorizada para asegurar resultados consistentes y positivos.

## 3. Estado Actual del Proyecto:

*   La aplicación es **funcional, estable y visualmente coherente**, ofreciendo una experiencia de usuario atractiva y fluida.
*   La arquitectura es un **modelo Full-Stack robusto y escalable**, con un backend Node.js/Express y una base de datos PostgreSQL que gestiona el contenido dinámico.
*   Las secciones de **Noticias, Misiones y Cronograma son 100% dinámicas** y se gestionan eficientemente desde el backend, permitiendo una fácil actualización del contenido.
*   Se ha añadido una nueva funcionalidad de **reloj dual MTC/UTC en tiempo real**, proporcionando un elemento interactivo y educativo.
*   El sistema de enrutamiento, paginación y los componentes de UI principales están completos y funcionando correctamente, garantizando una navegación intuitiva.

## 3. Estado Actual del Proyecto:

*   La aplicación es **funcional, estable y visualmente coherente**, ofreciendo una experiencia de usuario atractiva y fluida.
*   La arquitectura es un **modelo Full-Stack robusto y escalable**, con un backend Node.js/Express y una base de datos PostgreSQL que gestiona el contenido dinámico.
*   Las secciones de **Noticias, Misiones y Cronograma son 100% dinámicas** y se gestionan eficientemente desde el backend, permitiendo una fácil actualización del contenido.
*   Se ha añadido una nueva funcionalidad de **reloj dual MTC/UTC en tiempo real**, proporcionando un elemento interactivo y educativo.
*   El sistema de enrutamiento, paginación y los componentes de UI principales están completos y funcionando correctamente, garantizando una navegación intuitiva.
*   **Autenticación de Administrador (Backend):** Se ha implementado un sistema de autenticación básico en el backend utilizando JWT (JSON Web Tokens) y `bcryptjs` para la gestión segura de contraseñas.
    *   **Endpoint de Login:** `/auth/login` permite a los administradores autenticarse con un nombre de usuario y contraseña.
    *   **Protección de Rutas:** Se ha creado un middleware `authenticateToken` para proteger rutas específicas, asegurando que solo los usuarios autenticados puedan acceder a ellas.
    *   **Usuario de Ejemplo:** Se ha configurado un usuario administrador de ejemplo (`admin`/`password`) con su contraseña hasheada para pruebas iniciales.
*   **Autenticación de Administrador (Frontend):** Se ha implementado la interfaz de usuario y la lógica del lado del cliente para la autenticación de administradores.
    *   **Página de Login:** Se creó `AdminLoginPage.jsx` para manejar el inicio de sesión del administrador.
    *   **Contexto de Autenticación:** `AuthContext.jsx` gestiona el estado de autenticación (`isAuthenticated`) y proporciona funciones de `login` y `logout` a toda la aplicación.
    *   **Rutas Protegidas:** Se implementó `ProtectedRoute.jsx` para asegurar que solo los usuarios autenticados puedan acceder a las rutas del panel de administración, redirigiendo a la página de login si no están autenticados.
    *   **Integración:** `axios` se utiliza para las llamadas a la API de autenticación, y `react-router-dom` gestiona la navegación y las rutas protegidas.

*   **Gestión de Noticias (Backend):** Se han implementado endpoints CRUD protegidos (`/admin/news`) para la gestión de artículos de noticias.
    *   **GET /admin/news:** Obtiene todas las noticias para el panel de administración.
    *   **POST /admin/news:** Crea una nueva noticia.
    *   **PUT /admin/news/:id:** Actualiza una noticia existente.
    *   **DELETE /admin/news/:id:** Elimina una noticia.
*   **Gestión de Noticias (Frontend):** Se han desarrollado los componentes de interfaz de usuario para la administración de noticias.
    *   **AdminDashboardPage.jsx:** Página principal del panel de administración con enlaces de navegación.
    *   **AdminNewsPage.jsx:** Componente para listar, crear, editar y eliminar noticias, interactuando con los nuevos endpoints del backend.
    *   **AdminNewsForm.jsx:** Formulario reutilizable para la creación y edición de noticias.
*   **Gestión de Misiones (Backend):** Se han implementado endpoints CRUD protegidos (`/admin/missions`) para la gestión de misiones.
    *   **GET /admin/missions:** Obtiene todas las misiones para el panel de administración.
    *   **POST /admin/missions:** Crea una nueva misión.
    *   **PUT /admin/missions/:id:** Actualiza una misión existente.
    *   **DELETE /admin/missions/:id:** Elimina una misión.
*   **Gestión de Misiones (Frontend):** Se han desarrollado los componentes de interfaz de usuario para la administración de misiones.
    *   **AdminMissionsPage.jsx:** Componente para listar, crear, editar y eliminar misiones, interactuando con los nuevos endpoints del backend.
    *   **AdminMissionForm.jsx:** Formulario reutilizable para la creación y edición de misiones.

## 4. Próximos Pasos / Áreas para Futuro Trabajo:

*   **Panel de Control (Admin):**
    *   **Objetivo:** Desarrollar una interfaz de administración para gestionar el contenido dinámico de la web (noticias, misiones, etc.) sin necesidad de modificar la base de datos directamente.
    *   **Funcionalidades Clave:**
        *   **Autenticación:** Un sistema de login seguro para proteger el acceso al panel.
        *   **Gestión de Noticias:** Crear, editar y eliminar artículos de noticias.
        *   **Gestión de Misiones:** Crear, editar y eliminar entradas de misiones.
        *   **Gestión de Cronología:** Poder marcar qué noticias o misiones deben aparecer en la cronología interactiva.
    *   **Tecnología:** Se podría desarrollar como una nueva sección protegida dentro de la aplicación React existente o como una aplicación separada.

*   **Refactorización y Mejoras Técnicas:**
    *   **Centralizar URL de la API:** La URL del backend (`http://localhost:3001`) ha sido centralizada en la variable de entorno `VITE_API_URL` en el fichero `.env` del proyecto, y los componentes del frontend (`AdminLoginPage.jsx`, `AdminNewsPage.jsx`, `AdminMissionsPage.jsx`) han sido actualizados para utilizar esta variable.
    *   **Limpieza de Datos Estáticos:** Los ficheros `.json` (`news.json`, `missions.json`, `timeline.json`) de la carpeta `src/data/` han sido eliminados, ya que han sido completamente reemplazados por la API del backend. 

*   **Mejoras de Funcionalidad:**
    *   **Búsqueda y Filtrado:** Se ha implementado la lógica de búsqueda y filtrado en el lado del servidor para las noticias y misiones.
    *   El endpoint `/news` en el backend ahora acepta parámetros de consulta `search` (para buscar en títulos y contenido) y `tag` (para filtrar por etiquetas).
    *   El componente `NewsListPage.jsx` en el frontend ha sido actualizado para incluir campos de entrada de búsqueda y un selector de etiquetas, enviando estos parámetros al backend para un filtrado eficiente.
    *   El endpoint `/missions` en el backend ahora acepta el parámetro de consulta `search` (para buscar en nombres y descripciones).
    *   El componente `MissionsListPage.jsx` en el frontend ha sido actualizado para incluir un campo de entrada de búsqueda, enviando este parámetro al backend para un filtrado eficiente.

*   **Pruebas y Optimización:**
    *   Considerar añadir pruebas unitarias y de integración para asegurar la fiabilidad del código.
    *   Revisar y optimizar la carga de imágenes.
