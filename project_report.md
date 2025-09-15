# Informe del Proyecto: Horizonte Marciano

## 1. Resumen del Proyecto

"Horizonte Marciano" es una aplicación web full-stack que proporciona información sobre Marte, incluyendo noticias, misiones, una línea de tiempo y un calendario. La aplicación se construye con React, Vite y Tailwind CSS en el frontend, y un backend con Node.js, Express y PostgreSQL (gestionado a través de Supabase).

## 2. Estado Actual de Implementación

### 2.1. Funcionalidades Principales

*   **Arquitectura Full-Stack:** Implementación completa de la arquitectura con frontend (React/Vite/Tailwind) y backend (Node.js/Express/PostgreSQL).
*   **Contenido Dinámico:** Noticias, Misiones y Cronología obtienen sus datos de la base de datos PostgreSQL.
    *   Paginación implementada para listas de noticias y misiones.
*   **Navegación:** Enrutamiento completo entre páginas (Inicio, Noticias, Misiones, Calendario, Convertidor, Páginas de Detalle, Panel de Administración) utilizando `react-router-dom`.
*   **Reloj Dual (MTC/UTC):** Visualización en tiempo real del Tiempo Coordinado de Marte (MTC) y UTC.
*   **Interfaz de Usuario (UI):**
    *   Diseño responsivo y coherente.
    *   Componentes de pie de página y calendario mejorados.
    *   Lógica de calendario y conversión de fechas modularizada en hooks (`useMartianCalendar`, `useMarsConverter`).
*   **Búsqueda y Filtrado:**
    *   Funcionalidad de búsqueda y filtrado en el lado del servidor para Noticias (por título/contenido y etiquetas) y Misiones (por nombre/descripción).
    *   Integración de inputs de búsqueda y filtros en el frontend.

### 2.2. Panel de Administración

*   **Autenticación Segura:** Sistema de login para administradores con JWT y rutas protegidas.
*   **Gestión de Noticias (CRUD):** Funcionalidades completas para crear, leer, actualizar y eliminar noticias.
*   **Gestión de Misiones (CRUD):** Funcionalidades completas para crear, leer, actualizar y eliminar misiones.
*   **Gestión de Imágenes:** Conversión automática a WebP, deduplicación y estandarización de URLs de imágenes.
*   **Formularios Mejorados:** Formularios de misión con desplegables para tipo, estado y mes marciano.
*   **Soporte Multi-idioma:** Implementado para tipos de misión, estados y filtros.

### 2.3. Mejoras Técnicas y Refactorización

*   **Centralización de API URL:** La URL del backend se gestiona mediante una variable de entorno (`VITE_API_URL`).
*   **Eliminación de Datos Estáticos:** Archivos `.json` de datos estáticos han sido eliminados, ya que toda la información es dinámica.
*   **Corrección de Errores:** Solucionados errores de enrutamiento en el backend, "prop drilling" en el frontend, errores de importación/sintaxis y problemas de cálculo de tiempo marciano.

## 3. Tareas Pendientes para la Finalización del Proyecto

1.  **Clarificación y Refinamiento de Fechas Marcianas:**
    *   Asegurar la correcta visualización y funcionamiento de las fechas de lanzamiento de misiones, especialmente en relación con la distinción entre fechas "pasadas" y "no pasadas" en el contexto marciano.
    *   Confirmar que el desplegable de los 18 meses marcianos en el formulario de misiones funciona como se espera y cubre todos los escenarios.
2.  **Verificación de Visualización de Fechas en Misiones (Homepage):**
    *   Confirmar visualmente que las fechas terrestres y marcianas se muestran correctamente en las tarjetas de misión de la página de inicio.
3.  **Verificación de Visualización de Imágenes en Noticias (Homepage):**
    *   Confirmar visualmente que las imágenes de las noticias destacadas se visualizan correctamente en la página de inicio.
4.  **Implementación de Pruebas:**
    *   Desarrollar pruebas unitarias y de integración para asegurar la fiabilidad y estabilidad del código base.
5.  **Optimización de Carga de Imágenes:**
    *   Revisar y optimizar la estrategia de carga de imágenes para mejorar el rendimiento general de la aplicación.
