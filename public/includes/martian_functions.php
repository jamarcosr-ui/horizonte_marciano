<?php
// ====================================================================
// ARCHIVO CENTRAL DE FUNCIONES DEL CALENDARIO MARCIANO
// ====================================================================

// --- CONSTANTES Y DATOS BASE ---
if (!defined('SOL_TO_EARTH_DAY_RATIO')) {
    define('SOL_TO_EARTH_DAY_RATIO', 1.0274912527);
}
if (!defined('MS_IN_A_DAY')) {
    define('MS_IN_A_DAY', 86400000);
}

$MONTH_NAMES = [
    ["es" => "Acidalo", "en" => "Acidalia", "abbr" => "ACI"],
    ["es" => "Curioso", "en" => "Curiosity", "abbr" => "CUR"],
    ["es" => "Deimo", "en" => "Deimos", "abbr" => "DEI"],
    ["es" => "Elyso", "en" => "Elysium", "abbr" => "ELY"],
    ["es" => "Galo", "en" => "Galle", "abbr" => "GAL"],
    ["es" => "Hespero", "en" => "Hesperia", "abbr" => "HES"],
    ["es" => "Isido", "en" => "Isidis", "abbr" => "ISI"],
    ["es" => "Korolo", "en" => "Korolev", "abbr" => "KOR"],
    ["es" => "Luno", "en" => "Lunae", "abbr" => "LUN"],
    ["es" => "Marinero", "en" => "Mariner", "abbr" => "MAR"],
    ["es" => "Nilo", "en" => "Nili", "abbr" => "NIL"],
    ["es" => "Oppo", "en" => "Opportunity", "abbr" => "OPP"],
    ["es" => "Phobo", "en" => "Phobos", "abbr" => "PHO"],
    ["es" => "Ravo", "en" => "Ravi", "abbr" => "RAV"],
    ["es" => "Schiapo", "en" => "Schiaparelli", "abbr" => "SCH"],
    ["es" => "Tharso", "en" => "Tharsis", "abbr" => "THA"],
    ["es" => "Utopo", "en" => "Utopia", "abbr" => "UTO"],
    ["es" => "Vikingo", "en" => "Viking", "abbr" => "VIK"],
];

// --- FUNCIONES DE CÁLCULO DEL CALENDARIO ---

if (!function_exists('getYearLength')) {
    function getYearLength($year) {
        $length = 668;
        if ($year % 2 !== 0) $length += 1;
        if ($year % 11 === 0) $length += 1;
        if ($year % 800 === 0) $length += 1;
        return $length;
    }
}

if (!function_exists('getMonthLength')) {
    function getMonthLength($year, $monthIndex) {
        $length = 37;
        if ($monthIndex === 4 || $monthIndex === 13) $length += 1;
        if ($year % 2 !== 0 && $monthIndex === 9) $length += 1;
        if ($year % 11 === 0 && $monthIndex === 0) $length += 1;
        return $length;
    }
}

if (!function_exists('getDayOfWeek')) {
    function getDayOfWeek($year, $monthIndex, $day) {
        $totalSols = getSolsSinceMartianEpoch($year, $monthIndex, $day);
        return $totalSols % 7;
    }
}

if (!function_exists('getSolsSinceMartianEpoch')) {
    function getSolsSinceMartianEpoch($year, $monthIndex, $day) {
        $totalSols = 0;
        for ($y = 1; $y < $year; $y++) {
            $totalSols += getYearLength($y);
        }
        for ($m = 0; $m < $monthIndex; $m++) {
            $totalSols += getMonthLength($year, $m);
        }
        $totalSols += $day - 1;
        return $totalSols;
    }
}

// --- LÓGICA DE CONVERSIÓN DE FECHAS ---

$REFERENCE_EARTH_DATE = new DateTime('2000-01-06 00:00:00', new DateTimeZone('UTC'));
$REFERENCE_MARS_YEAR = 24;
$REFERENCE_MARS_MONTH = 14; // Schiaparelli
$REFERENCE_MARS_DAY = 6;
$REFERENCE_MARS_SOLS = getSolsSinceMartianEpoch($REFERENCE_MARS_YEAR, $REFERENCE_MARS_MONTH, $REFERENCE_MARS_DAY);

if (!function_exists('getMartianDate')) {
    function getMartianDate($earthDateUTC) {
        global $REFERENCE_EARTH_DATE, $REFERENCE_MARS_SOLS;

        $msSinceEpoch = $earthDateUTC->getTimestamp() * 1000 - $REFERENCE_EARTH_DATE->getTimestamp() * 1000;
        $earthDaysSinceEpoch = $msSinceEpoch / MS_IN_A_DAY;
        $solsSinceEpoch = $earthDaysSinceEpoch / SOL_TO_EARTH_DAY_RATIO;
        
        $solTotal = $REFERENCE_MARS_SOLS + $solsSinceEpoch;

        $currentSol = $solTotal;
        $martianYear = 1;
        while ($currentSol >= getYearLength($martianYear)) {
            $currentSol -= getYearLength($martianYear);
            $martianYear++;
        }
        if ($solTotal < 0) {
            $currentSol = 0;
            $martianYear = 1;
        }

        $solOfYear = floor($currentSol) + 1;
        $martianMonthIndex = 0;
        $solsInPreviousMonths = 0;
        while ($solOfYear > $solsInPreviousMonths + getMonthLength($martianYear, $martianMonthIndex)) {
            $solsInPreviousMonths += getMonthLength($martianYear, $martianMonthIndex);
            $martianMonthIndex++;
        }

        $martianDay = $solOfYear - $solsInPreviousMonths;
        $solFraction = $solTotal - floor($solTotal);
        $totalSecondsMTC = round($solFraction * 24 * 3600);
        $hoursMTC = floor($totalSecondsMTC / 3600);
        $remainingSecondsAfterHours = $totalSecondsMTC % 3600;
        $minutesMTC = floor($remainingSecondsAfterHours / 60);
        $secondsMTC = $remainingSecondsAfterHours % 60;
        $martianTime = sprintf('%02d:%02d:%02d', $hoursMTC, $minutesMTC, $secondsMTC);
        
        return [
            'solTotal' => $solTotal,
            'martianTime' => $martianTime,
            'martianYear' => $martianYear,
            'martianMonth' => $martianMonthIndex,
            'martianDay' => $martianDay,
        ];
    }
}

if (!function_exists('getEarthDateObject')) {
    function getEarthDateObject($martianYear, $martianMonthIndex, $martianDay) {
        global $REFERENCE_EARTH_DATE, $REFERENCE_MARS_SOLS;
        $totalSols = getSolsSinceMartianEpoch($martianYear, $martianMonthIndex, $martianDay);
        $solsSinceEpoch = $totalSols - $REFERENCE_MARS_SOLS;
        $earthDaysSinceEpoch = $solsSinceEpoch * SOL_TO_EARTH_DAY_RATIO;
        $msSinceEpoch = $earthDaysSinceEpoch * MS_IN_A_DAY;
        
        $earthDate = new DateTime('@' . ($REFERENCE_EARTH_DATE->getTimestamp() + $msSinceEpoch / 1000));
        $earthDate->setTimezone(new DateTimeZone('UTC'));
        return $earthDate;
    }
}

if (!function_exists('getEarthDate')) {
    function getEarthDate($martianYear, $martianMonthIndex, $martianDay, $martianTime) {
        global $REFERENCE_EARTH_DATE, $REFERENCE_MARS_SOLS;
        $totalSols = getSolsSinceMartianEpoch($martianYear, $martianMonthIndex, $martianDay);
        list($hours, $minutes, $seconds) = array_map('intval', explode(':', $martianTime));
        $solFraction = ($hours * 3600 + $minutes * 60 + $seconds) / (24 * 3600);
        
        $solsSinceEpoch = ($totalSols + $solFraction) - $REFERENCE_MARS_SOLS;
        $earthDaysSinceEpoch = $solsSinceEpoch * SOL_TO_EARTH_DAY_RATIO;
        $msSinceEpoch = $earthDaysSinceEpoch * MS_IN_A_DAY;
        
        $earthDateUTC = new DateTime('@' . intval($REFERENCE_EARTH_DATE->getTimestamp() + $msSinceEpoch / 1000));
        $earthDateUTC->setTimezone(new DateTimeZone('UTC'));

        return [
            'earthDate' => $earthDateUTC->format('Y-m-d'),
            'earthTime' => $earthDateUTC->format('H:i:s'),
        ];
    }
}

// --- LÓGICA DE COINCIDENCIA ---
if (!defined('COINCIDENCE_PERIOD_DAYS')) {
    define('COINCIDENCE_PERIOD_DAYS', 37.37479);
}
if (!defined('EPSILON')) {
    define('EPSILON', 1e-9);
}

if (!function_exists('getCoincidenceTime')) {
    function getCoincidenceTime($earthDateAtSolStart) {
        global $REFERENCE_EARTH_DATE;
        if (!$earthDateAtSolStart) return null;

        $elapsedDaysStart = ($earthDateAtSolStart->getTimestamp() * 1000 - $REFERENCE_EARTH_DATE->getTimestamp() * 1000) / MS_IN_A_DAY;
        $elapsedDaysEnd = $elapsedDaysStart + SOL_TO_EARTH_DAY_RATIO;
        $p = COINCIDENCE_PERIOD_DAYS;

        $nextCoincidencePointDays = ceil($elapsedDaysStart / $p) * $p;

        if ($nextCoincidencePointDays <= $elapsedDaysEnd + EPSILON) {
            $coincidenceDate = new DateTime('@' . ($REFERENCE_EARTH_DATE->getTimestamp() + $nextCoincidencePointDays * MS_IN_A_DAY / 1000));
            $coincidenceDate->setTimezone(new DateTimeZone('UTC'));
            return $coincidenceDate;
        }

        return null;
    }
}

if (!function_exists('isCoincidenceDay')) {
    function isCoincidenceDay($earthDateAtSolStart) {
        return getCoincidenceTime($earthDateAtSolStart) !== null;
    }
}
