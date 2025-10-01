<?php
// Funciones específicas para la página de calendario completa.

require_once __DIR__ . '/martian_functions.php';

/**
 * Obtiene un array de los soles que tienen eventos para un mes y año marciano dados.
 *
 * @param int $year Año marciano.
 * @param int $monthIndex Índice del mes marciano (0-17).
 * @return array Un array donde las claves son los números de sol que tienen eventos.
 */
function getEventSolsForMonth($year, $monthIndex) {
    $conn = new mysqli("localhost", "u488581551_marciano", "Salamanca.6953", "u488581551_horizonte_marc");
    if ($conn->connect_error) {
        return [];
    }

    $events_by_sol = [];
    $sols_in_month = getMonthLength($year, $monthIndex);

    // Calcular el rango de fechas terrestres para todo el mes marciano, con un margen
    $start_date_obj = getEarthDateObject($year, $monthIndex, 1);
    $end_date_obj = getEarthDateObject($year, $monthIndex, $sols_in_month);
    $end_date_obj->modify('+1 day'); // Añadir margen para eventos en el último sol

    $start_date_str = $start_date_obj->format('Y-m-d 00:00:00');
    $end_date_str = $end_date_obj->format('Y-m-d 23:59:59');

    $stmt = $conn->prepare("SELECT event_datetime FROM eventos WHERE event_datetime BETWEEN ? AND ?");
    $stmt->bind_param("ss", $start_date_str, $end_date_str);
    $stmt->execute();
    $result = $stmt->get_result();

    while ($row = $result->fetch_assoc()) {
        $event_date_obj = new DateTime($row['event_datetime'], new DateTimeZone('UTC'));
        $martian_date_info = getMartianDate($event_date_obj);
        
        // Asegurarse de que el evento pertenece al mes que estamos consultando
        if ($martian_date_info['martianYear'] == $year && $martian_date_info['martianMonth'] == $monthIndex) {
            $events_by_sol[$martian_date_info['martianDay']] = true;
        }
    }

    $stmt->close();
    $conn->close();

    return $events_by_sol;
}

/**
 * Obtiene los detalles de todos los eventos para un sol marciano específico.
 *
 * @param int $year Año marciano.
 * @param int $monthIndex Índice del mes marciano (0-17).
 * @param int $sol Sol marciano.
 * @return array Lista de eventos.
 */
function getEventsForSol($year, $monthIndex, $sol) {
    $conn = new mysqli("localhost", "u488581551_marciano", "Salamanca.6953", "u488581551_horizonte_marc");
    if ($conn->connect_error) {
        return [];
    }

    $earthDateStartObj = getEarthDateObject($year, $monthIndex, $sol);
    $earthDateEndObj = getEarthDateObject($year, $monthIndex, $sol + 1);
    $day_start = $earthDateStartObj->format('Y-m-d H:i:s');
    $day_end = $earthDateEndObj->format('Y-m-d H:i:s');

    $events = [];
    $stmt = $conn->prepare("SELECT e.*, m.name_es as mission_name_es, m.name_en as mission_name_en, n.title_es as news_title_es, n.title_en as news_title_en
                           FROM eventos e
                           LEFT JOIN missions m ON e.mission_id = m.id
                           LEFT JOIN news n ON e.news_id = n.id
                           WHERE e.event_datetime >= ? AND e.event_datetime < ? ORDER BY e.event_datetime ASC");
    $stmt->bind_param("ss", $day_start, $day_end);
    $stmt->execute();
    $result = $stmt->get_result();
    while ($row = $result->fetch_assoc()) {
        $events[] = $row;
    }
    $stmt->close();
    $conn->close();

    return $events;
}

?>
