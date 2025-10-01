<?php
ini_set('display_errors', 1);
error_reporting(E_ALL);
header('Content-Type: application/json');

require_once 'includes/page_calendar_functions.php';

$year = isset($_GET['year']) ? (int)$_GET['year'] : 0;
$month = isset($_GET['month']) ? (int)$_GET['month'] : 0;
$sol = isset($_GET['sol']) ? (int)$_GET['sol'] : 0;

if (!$year || !$month || !$sol) {
    echo json_encode(['error' => 'Parámetros incompletos.']);
    exit;
}

// --- Lógica de la fecha ---
$earthDateObj = getEarthDateObject($year, $month - 1, $sol);
$earthDateRangeStart = getEarthDate($year, $month - 1, $sol, '00:00:00');
$earthDateRangeEnd = getEarthDate($year, $month - 1, $sol, '23:59:59');
$earthDateRange = $earthDateRangeStart['earthDate'] . ' ' . $earthDateRangeStart['earthTime'] . ' - ' . $earthDateRangeEnd['earthDate'] . ' ' . $earthDateRangeEnd['earthTime'];

$martianDate = [
    'year' => $year,
    'monthName' => $GLOBALS['MONTH_NAMES'][$month - 1]['es'],
    'sol' => $sol
];

// --- Lógica de coincidencia ---
$coincidenceDateTime = getCoincidenceTime($earthDateObj);
$coincidenceTime = null;
if ($coincidenceDateTime) {
    $coincidenceTime = $coincidenceDateTime->format('H:i:s');
}

// --- Lógica de eventos ---
$events = getEventsForSol($year, $month - 1, $sol);

// --- Respuesta JSON ---
$response = [
    'martianDate' => $martianDate,
    'earthDate' => $earthDateRange,
    'events' => $events,
    'coincidenceTime' => $coincidenceTime
];

echo json_encode($response);
?>
