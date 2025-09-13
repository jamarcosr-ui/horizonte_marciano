# Informe del Proyecto: Horizonte Marciano

## 1. Resumen del Proyecto:
"Horizonte Marciano" es una aplicación web construida con React, Vite y Tailwind CSS, diseñada para explorar información sobre Marte. Incluye secciones como noticias, una línea de tiempo, un calendario y misiones. La arquitectura ha sido actualizada para incluir un backend con Node.js y una base de datos PostgreSQL (Supabase).

## 2. Cambios Clave Implementados hasta Ahora:

*   **Reloj Marciano (MTC) y UTC en Tiempo Real:**
    *   Se ha implementado una nueva funcionalidad de reloj dual en la barra lateral de la aplicación.
    *   **Cálculo de Hora Marciana:** Se creó el hook `useMtcClock.js` que calcula el Tiempo Coordinado de Marte (MTC) en tiempo real basándose en la hora terrestre actual.
    *   **Visualización en Componente:** Se desarrolló un nuevo componente `MtcClock.jsx` para mostrar tanto la hora MTC como la hora UTC. Este componente se actualiza cada segundo para funcionar como un reloj en vivo.
    *   **Integración en la UI:** El reloj se ha integrado de forma prominente en el componente `Aside.jsx`, proporcionando un dato interesante y dinámico para el usuario.

*   **Arquitectura Full-Stack y Migración de Datos:**
    *   **Configuración del Servidor Backend:** Se ha creado un servidor backend en la carpeta `/backend` con Node.js y Express, que se ejecuta en `http://localhost:3001`.
        *   Utiliza `dotenv` para gestionar las variables de entorno de la base de datos.
        *   Conecta a una base de datos PostgreSQL en Supabase a través del cliente `pg`.
        *   Usa `cors` para permitir peticiones desde el frontend.
    *   **Migración Completa de Datos al Backend:** Todas las secciones de contenido principal ahora son dinámicas.
        *   **Noticias y Misiones:** Los datos se obtienen a través de endpoints de la API (`/news`, `/missions`) que consultan la base de datos. Se ha implementado paginación en el backend.
        *   **Cronograma (Timeline):** Se ha completado la migración de esta sección.
            *   **Endpoint `/timeline`:** Se creó una nueva ruta en el backend que obtiene y combina eventos de noticias y misiones marcados como relevantes para la cronología, ordenándolos por fecha.
            *   **Refactorización del Frontend:** El componente `TimelineSection.jsx` ahora obtiene los datos directamente de la API, eliminando la dependencia del fichero estático `timeline.json`.

*   **Corrección de Errores y Refactorización:**
    *   **Error de Rutas en Backend:** Se solucionó un error crítico en `backend/index.js` donde la ruta genérica `/news/:id` interceptaba las llamadas a `/news/tags`. Se corrigió reordenando las rutas para dar prioridad a la más específica.
    *   **Eliminación de "Prop Drilling":** Se refactorizó `App.jsx` y `HomePage.jsx` para eliminar el paso innecesario de la propiedad `timelineEvents`, limpiando el flujo de datos ahora que el componente `TimelineSection` es autónomo.
    *   **Errores de Importación:** Se corrigió un error en `Aside.jsx` donde una importación fue eliminada por error durante una modificación anterior.

*   **Funcionalidad de Múltiples Páginas (Enrutamiento):**
    *   Se utiliza `react-router-dom` para la navegación entre las distintas páginas: `HomePage`, `NewsListPage`, `NewsDetailPage`, `MissionsListPage`, `MissionDetailPage` y `ConverterPage`.

*   **Mejoras en la Interfaz de Usuario (UI) y el Diseño (Layout):**
    *   **Paginación:** Interfaz funcional en las páginas de listas de noticias y misiones.
    *   **Componente `Footer`:** Rediseñado para ser más visual y funcional.
    *   **Desacoplamiento de Lógica:** Se separó la lógica del calendario y del conversor de fechas en hooks independientes (`useMartianCalendar`, `useMarsConverter`) para evitar conflictos.

## 3. Estado Actual del Proyecto:

*   La aplicación es **funcional, estable y visualmente coherente**.
*   La arquitectura es un **modelo Full-Stack robusto y escalable**.
*   Las secciones de **Noticias, Misiones y Cronograma son 100% dinámicas** y se gestionan desde el backend.
*   Se ha añadido una nueva funcionalidad de **reloj dual MTC/UTC en tiempo real**.
*   El sistema de enrutamiento, paginación y los componentes de UI principales están completos y funcionando.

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
    *   **Centralizar URL de la API:** La URL del backend (`http://localhost:3001`) está actualmente hardcodeada en varios componentes del frontend. Se debe mover a una única variable de entorno (ej: `VITE_API_URL` en un fichero `.env`) para facilitar los despliegues y cambios de entorno.
    *   **Limpieza de Datos Estáticos:** Eliminar los ficheros `.json` (`news.json`, `missions.json`, `timeline.json`) de la carpeta `src/data/`, ya que han sido completamente reemplazados por la API del backend.

*   **Mejoras de Funcionalidad:**
    *   **Búsqueda y Filtrado:** Implementar la lógica de búsqueda y filtrado en el lado del servidor para que sea más eficiente, en lugar de filtrar solo los datos visibles en el cliente.

*   **Pruebas y Optimización:**
    *   Considerar añadir pruebas unitarias y de integración para asegurar la fiabilidad del código.
    *   Revisar y optimizar la carga de imágenes.
