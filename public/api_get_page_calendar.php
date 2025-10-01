<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);

require_once 'includes/page_calendar_functions.php';

$year = isset($_GET['year']) ? (int)$_GET['year'] : null;
$month = isset($_GET['month']) ? (int)$_GET['month'] : null;
$lang = isset($_GET['lang']) ? $_GET['lang'] : 'es';

if ($year === null || $month === null) {
    $currentDate = getMartianDate(new DateTime('now', new DateTimeZone('UTC')));
    $year = $currentDate['martianYear'];
    $month = $currentDate['martianMonth'] + 1;
}

// Obtiene los soles que tienen eventos para este mes y año
$events_by_sol = getEventSolsForMonth($year, $month - 1);

// Incluye la plantilla del calendario de página completa, pasándole las variables
include 'includes/page_calendar_template.php';
?>
