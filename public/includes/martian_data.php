<?php

// Nombres de los 18 meses del calendario marciano personalizado.
// El índice del array corresponde al número del mes (0 para el mes 1, 1 para el mes 2, etc.)
$martian_months_es = [
    "Acidalo", "Curioso", "Deimo", "Elyso", "Galo", "Hespero",
    "Isido", "Korolo", "Luno", "Marinero", "Nilo", "Oppo",
    "Phobo", "Ravo", "Schiapo", "Tharso", "Utopo", "Vikingo"
];

// Versión en inglés (traducción simple, se puede mejorar si es necesario)
$martian_months_en = [
    "Acidalo", "Curioso", "Deimo", "Elyso", "Galo", "Hespero",
    "Isido", "Korolo", "Luno", "Marinero", "Nilo", "Oppo",
    "Phobo", "Ravo", "Schiapo", "Tharso", "Utopo", "Vikingo"
];

/**
 * Formatea una fecha marciana en el formato deseado.
 * Ejemplo: "sol 5 del mes de Korolo del año 23"
 *
 * @param int|null $sol El número del sol.
 * @param string|null $month_name El nombre del mes marciano.
 * @param int|null $year El número del año marciano.
 * @param string $lang El idioma ('es' o 'en').
 * @return string|null La fecha formateada o null si faltan datos.
 */
function formatMartianDate($sol, $month_name, $year, $lang = 'es') {
    if ($sol === null || $month_name === null || $year === null) {
        return null;
    }

    if ($lang === 'en') {
        return sprintf("Sol %d of the month of %s of year %d", $sol, $month_name, $year);
    }
    
    return sprintf("Sol %d del mes de %s del año %d", $sol, $month_name, $year);
}

/**
 * Formatea una fecha terrestre en un formato largo y localizado.
 * Ejemplo: "lunes, 29 de septiembre de 2025"
 *
 * @param string|null $dateString La fecha en formato Y-m-d.
 * @param string $lang El idioma ('es' o 'en').
 * @return string|null La fecha formateada o null si la entrada es nula.
 */
function formatEarthDate($dateString, $lang = 'es') {
    if (!$dateString) return null;
    $date = new DateTime($dateString);
    $formatter = new IntlDateFormatter($lang === 'es' ? 'es_ES' : 'en_US', IntlDateFormatter::LONG, IntlDateFormatter::NONE);
    return $formatter->format($date);
}


?>
