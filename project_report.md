# Informe del Proyecto

## 15 de septiembre de 2025

### Problemas y Soluciones:

*   **Problema Inicial: Conexión Rechazada al Backend (`ERR_CONNECTION_REFUSED`)**
    *   **Diagnóstico:** El frontend no podía conectarse al servidor backend en `http://localhost:3001`. Se identificó que el servidor no estaba en ejecución o que el puerto estaba ocupado por otro proceso.
    *   **Resolución:**
        1.  Se utilizó `netstat` para identificar el PID del proceso que ocupaba el puerto 3001.
        2.  Se terminó el proceso identificado usando `taskkill`.
        3.  Se inició el servidor backend en segundo plano (`node index.js &`) dentro del directorio `backend`.

### Refactorización del Panel de Administración:

*   **Solicitud del Usuario:** Mejorar la estructura del panel de administración, que se consideraba mal estructurado.
*   **Cambios Realizados:**
    1.  **`src/components/AdminLayout.jsx`**: Se refactorizó para incluir el encabezado (con el título "Panel de Administración" y el botón "Cerrar Sesión") y la barra lateral de navegación. Esto asegura una disposición consistente en todas las páginas de administración y facilita la adición de nuevas secciones. Los enlaces de navegación ahora se gestionan mediante un array de objetos para mayor mantenibilidad.
    2.  **`src/pages/AdminDashboardPage.jsx`**: Se simplificó para contener únicamente un mensaje de bienvenida, ya que la estructura de diseño (encabezado y barra lateral) ahora es proporcionada por `AdminLayout.jsx`.
    3.  **`src/App.jsx`**: Se limpió la configuración de rutas eliminando una ruta redundante `path="dashboard"` para `AdminDashboardPage`, ya que la ruta `index` ya maneja la misma funcionalidad.

### Recurrencia del Problema de Conexión:

*   **Problema:** Después de la refactorización del panel de administración, el error `ERR_CONNECTION_REFUSED` volvió a aparecer al intentar cargar noticias y misiones.
*   **Resolución:** Se reinició el servidor backend en segundo plano (`node index.js &`), lo que solucionó nuevamente el problema de conexión.

---

## 16 de septiembre de 2025

### Finalización de la Tarea del Panel de Administración

*   **Resumen:** Se completó la reestructuración del panel de administración. El nuevo dashboard ahora sirve como un punto de acceso centralizado y bien estructurado para todas las secciones de gestión, solucionando los problemas de organización del diseño anterior.
*   **Estado:** La tarea se considera finalizada.

### Actualización de la Tabla `eventos`

*   **Cambios en el Esquema:** Se modificó la tabla `public.eventos` para incluir las siguientes columnas y restricciones de clave externa:
    *   `mission_id` (UUID, nulo): Clave externa que referencia `id` en la tabla `missions`. Configurada con `on delete set null`.
    *   `news_id` (UUID, nulo): Clave externa que referencia `id` en la tabla `news`. Configurada con `on delete set null`.
*   **Propósito:** Estas adiciones permiten vincular eventos directamente con misiones y noticias, facilitando la gestión y visualización de contenido relacionado.

### Implementación de Vinculación de Eventos y Mejoras en la Visualización

*   **Backend (`backend/index.js`):**
    *   Se confirmó que el endpoint `/api/events` ya realiza `LEFT JOIN` con las tablas `missions` y `news` para recuperar `mission_name_es`, `news_title_es`, etc., lo que permite la vinculación de eventos con misiones y noticias.
*   **Frontend - Página de Calendario (`src/pages/CalendarPage.jsx`):**
    *   Se implementó el sombreado visual para los días que contienen eventos, reemplazando el indicador de punto pequeño anterior.
    *   Se mejoró la lista de eventos que se muestra al hacer clic en un día para incluir enlaces clicables a los artículos de misiones o noticias asociados.
*   **Frontend - Componente de Línea de Tiempo (`src/Timeline.jsx`):**
    *   Se confirmó que la lógica existente ya soporta la visualización de enlaces a misiones y noticias relacionadas, ahora completamente funcional con los datos actualizados del backend.
*   **Formulario de Administración de Eventos (`src/components/AdminEventForm.jsx`):**
    *   Se verificó que el formulario ya incluye la funcionalidad para seleccionar y vincular eventos a misiones y noticias a través de menús desplegables, obteniendo los datos de `/admin/missions` y `/admin/news`.
*   **Corrección de Errores:**
    *   Se resolvió un error de sintaxis preexistente en `src/pages/AdminNewsPage.jsx` que impedía la compilación exitosa del proyecto.
*   **Estado de Compilación del Proyecto:**
    *   El proyecto se compiló con éxito después de todas las modificaciones, asegurando que no se introdujeron nuevos errores.
*   **Estado:** La tarea de vinculación de eventos y mejoras en la visualización se considera finalizada.

### Próximos Pasos - Administración de Eventos

*   **Observación del Usuario:** El usuario ha señalado que no se observan cambios en los formularios de administración de noticias y misiones con respecto a los eventos. Se ha planteado la necesidad de un formulario específico para eventos que permita su vinculación con noticias y misiones.
*   **Planificación:** Se procederá a revisar y, si es necesario, crear o adaptar un formulario de administración de eventos (`AdminEventForm.jsx`) para asegurar que la vinculación con noticias y misiones sea clara y funcional desde la interfaz de administración.

---

## 17 de septiembre de 2025

### Resumen de Problemas Recientes con la Gestión de Eventos

Se han identificado múltiples errores al intentar gestionar eventos (crear, actualizar, obtener) en la aplicación, afectando tanto al backend como al frontend.

#### 1. Errores de Base de Datos y Backend:

*   **`23502: column "event_datetime" of relation "eventos" contains null values`**: Se intentó insertar un valor `NULL` en la columna `event_datetime` de la tabla `eventos`, la cual está definida como `NOT NULL`.
*   **`Error fetching events: error: column e.event_date does not exist`**: El código del backend (`backend/index.js`) está intentando consultar una columna llamada `event_date`, pero el esquema de la base de datos la define como `event_datetime`. Esto indica una inconsistencia en el nombre de la columna entre el código y la base de datos.
*   **`SyntaxError: await is only valid in async functions and the top level bodies of modules`** en `backend/index.js` (línea 434): Se está utilizando `await pool.connect()` fuera de una función `async` o de un contexto de módulo superior válido, lo que provoca un error de sintaxis en Node.js.

#### 2. Errores del Frontend (React) y API:

*   **`GET http://localhost:3001/api/events 500 (Internal Server Error)`**: El frontend no puede obtener la lista de eventos debido a los errores internos del backend.
*   **`PUT http://localhost:3001/api/events/2 403 (Forbidden)`**: Al intentar actualizar un evento existente, el servidor responde con un error 403, lo que sugiere problemas de autorización o una configuración incorrecta de la ruta de actualización.
*   **`POST http://localhost:3001/api/events 404 (Not Found)`**: Al intentar crear un nuevo evento, el servidor responde con un error 404, indicando que la ruta `POST /api/events` no está definida o está mal configurada en el backend.

#### 3. Consola del Frontend (`AdminEventsPage.jsx`, `AdminEventForm.jsx`):

*   Múltiples mensajes de `Error fetching events: AxiosError {message: 'Request failed with status code 500', ...}` y `Error saving event: AxiosError {message: 'Request failed with status code 403/404', ...}` confirman que el frontend está recibiendo los errores del backend al intentar interactuar con la API de eventos.

#### Próximos Pasos:

Se requiere una revisión y corrección exhaustiva del backend para resolver las inconsistencias en los nombres de las columnas, los errores de sintaxis de `async/await` y los problemas de enrutamiento/autorización de la API. Una vez que el backend sea estable, se verificará el comportamiento del frontend.

---

## 29 de septiembre de 2025

### Replicación del Calendario Marciano en PHP

*   **Objetivo:** Replicar la funcionalidad completa del calendario marciano, originalmente implementado en React, a una versión puramente en PHP y JavaScript para ser compatible con el nuevo entorno de servidor.

*   **Análisis y Planificación:**
    *   Se analizaron los componentes y hooks de React del proyecto anterior (`CalendarPage.jsx`, `CalendarSection.jsx`, `useMarsConverter.js`, `useCoincidence.js`) para entender la lógica de cálculo de fechas y la interfaz de usuario.

*   **Implementación en PHP:**
    1.  **Centralización de la Lógica:** Se creó un archivo `public/includes/martian_functions.php` para albergar toda la lógica de conversión de fechas (terrestre a marciana y viceversa) y los cálculos de coincidencia horaria. Esto resolvió un error fatal de "redeclaración de funciones" que ocurría porque la lógica estaba duplicada en otros archivos (`aside.php`).
    2.  **Componente de Calendario:** Se creó el archivo `public/includes/martian_calendar.php`, que contiene la estructura HTML del calendario y la lógica de presentación, utilizando las funciones del archivo centralizado.
    3.  **Integración en la Interfaz:** El calendario se integró inicialmente en el cuerpo principal de `index.php` y posteriormente se movió a la barra lateral (`aside.php`) a petición del usuario para replicar el diseño original.

*   **Implementación de Interfaz Dinámica (AJAX):**
    1.  **APIs de Soporte:**
        *   Se creó `public/api_calendar.php` para obtener los detalles de un "sol" específico (su correspondencia en fecha terrestre) al hacer clic.
        *   Se creó `public/api_get_calendar.php` para devolver el HTML completo de un mes/año específico, permitiendo la navegación sin recargar la página.
    2.  **Lógica JavaScript (`public/js/main.js`):**
        *   Se implementó la funcionalidad para que, al hacer clic en un día, se muestren sus detalles dinámicamente.
        *   Se implementó la navegación entre meses y años sin recargar la página. El script ahora obtiene el nuevo calendario desde la API y lo reemplaza en el DOM, solucionando el problema de pérdida de scroll. Se utilizó `history.pushState` para mantener la URL actualizada.

*   **Ajustes de Estilo:**
    *   Se ajustó el estilo del calendario (altura de las celdas y tamaño de fuente) para que se adapte mejor al diseño compacto de la barra lateral.
    *   Se cambió el título del calendario a un estilo de "píldora" para mantener la consistencia visual con el resto del sitio.

*   **Estado:** La tarea de replicar el calendario marciano se considera **finalizada**. La nueva versión en PHP es funcionalmente equivalente a la original de React y está correctamente integrada en el diseño de la página.

---

## 1 de octubre de 2025

### Implementación del Mapa Orbital

*   **Objetivo:** Crear una página dedicada para un mapa orbital 2D en SVG que muestre las posiciones relativas de la Tierra y Marte alrededor del Sol.

*   **Procesamiento de Datos:**
    *   Se creó un script PHP (`public/process_csv.php`) para procesar los archivos `coordenadastierra.csv` y `coordenadasmarte.csv`.
    *   El script limpia y convierte los datos de coordenadas (originalmente en km con formato de separador de miles y comas decimales) a un formato JSON limpio (`earth_positions.json` y `mars_positions.json`), con las unidades convertidas a millones de kilómetros para facilitar el escalado.

*   **Desarrollo de la API:**
    *   Se implementó una API en `public/api_get_planetary_positions.php` que lee los archivos JSON generados y devuelve las posiciones de la Tierra y Marte para la fecha actual, así como la distancia entre ambos planetas en kilómetros.

*   **Creación de la Interfaz del Mapa:**
    1.  **Estructura SVG:** Se creó el archivo `public/includes/orbital_map_section.php` con la estructura SVG estática del mapa, incluyendo el Sol, las órbitas y los placeholders para los planetas.
    2.  **Lógica JavaScript:** Se desarrolló el script `public/js/orbital_map.js` para:
        *   Obtener los datos de las posiciones planetarias desde la API.
        *   Obtener los datos completos de las órbitas desde los archivos JSON.
        *   Actualizar dinámicamente las posiciones de la Tierra y Marte en el mapa SVG.
        *   Dibujar las trayectorias orbitales.
        *   Mostrar la distancia actualizada entre los planetas.
    3.  **Recursos Gráficos:** Se crearon los archivos SVG para la Tierra (`public/images/earth.svg`) y Marte (`public/images/mars.svg`).

*   **Integración y Refactorización:**
    *   Inicialmente, el mapa se integró en la página principal (`index.php`).
    *   A petición del usuario, se movió el mapa a una página independiente (`public/mapa_orbital.php`) para una visualización exclusiva.
    *   Se añadió un enlace "Mapa Orbital" en la barra de navegación principal (`public/includes/header_nav.php`) para facilitar el acceso.

*   **Corrección de Errores y Ajustes:**
    *   Se corrigió un error en el script de procesamiento de CSV que generaba archivos JSON vacíos.
    *   Se ajustó la lógica de escalado en el JavaScript para que coincidiera con las unidades (millones de kilómetros) de los datos procesados, solucionando problemas de visualización donde los planetas no aparecían o se mostraban incorrectamente.

*   **Estado:** La funcionalidad del mapa orbital está **implementada y accesible** en su propia página. Aunque se reconoce que puede haber futuras mejoras, la versión actual es funcional y cumple con los requisitos iniciales.