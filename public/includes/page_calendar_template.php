<?php
// Plantilla para el calendario de página completa.

require_once __DIR__ . '/martian_data.php';

// --- Variables (se asume que vienen definidas desde el contexto que lo llama) ---
// $year, $month, $lang, $events_by_sol

$month_name = ($lang === 'es') ? $martian_months_es[$month - 1] : $martian_months_en[$month - 1];
$sols_in_month = getMonthLength($year, $month - 1);
$first_sol_weekday = getDayOfWeek($year, $month - 1, 1);

// --- Navegación ---
$prev_month_nav = $month - 1;
$prev_year_nav = $year;
if ($prev_month_nav < 1) {
    $prev_month_nav = 18;
    $prev_year_nav = $year - 1;
}

$next_month_nav = $month + 1;
$next_year_nav = $year;
if ($next_month_nav > 18) {
    $next_month_nav = 1;
    $next_year_nav = $year + 1;
}
?>

<div id="page-calendar-container" class="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-4 transition-opacity duration-300">
    <!-- Controles de Navegación -->
    <div class="flex justify-between items-center mb-4">
        <div class="flex items-center gap-1">
            <button data-year="<?= $year - 1 ?>" data-month="<?= $month ?>" class="p-1 rounded-full hover:bg-white/10 disabled:opacity-50" title="Año anterior" <?= $year <= 1 ? 'disabled' : '' ?>><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg></button>
            <button data-year="<?= $prev_year_nav ?>" data-month="<?= $prev_month_nav ?>" class="p-1 rounded-full hover:bg-white/10 disabled:opacity-50" title="Mes anterior" <?= ($year <= 1 && $month <= 1) ? 'disabled' : '' ?>><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7" /></svg></button>
        </div>
        <div class="text-center">
            <h3 class="text-4xl font-bold"><?= $month_name ?></h3>
            <p class="text-xl font-semibold text-white/70">Año <?= $year ?></p>
        </div>
        <div class="flex items-center gap-1">
            <button data-year="<?= $next_year_nav ?>" data-month="<?= $next_month_nav ?>" class="p-1 rounded-full hover:bg-white/10" title="Mes siguiente"><svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" /></svg></button>
            <button data-year="<?= $year + 1 ?>" data-month="<?= $month ?>" class="p-1 rounded-full hover:bg-white/10" title="Año siguiente"><svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg></button>
        </div>
    </div>

    <!-- Nombres de los días -->
    <div class="grid grid-cols-7 text-center text-sm font-bold text-white/60">
        <?php $dayNames = ['L', 'M', 'X', 'J', 'V', 'S', 'D']; ?>
        <?php foreach ($dayNames as $day): ?>
            <div class="py-2 border-t border-l border-white/10"><?= $day ?></div>
        <?php endforeach; ?>
    </div>

    <!-- Cuadrícula de Sols -->
    <div class="grid grid-cols-7">
        <?php for ($i = 0; $i < $first_sol_weekday; $i++): ?>
            <div class="h-24 border-t border-l border-white/10"></div>
        <?php endfor; ?>
        <?php for ($sol = 1; $sol <= $sols_in_month; $sol++): ?>
            <?php
                $currentDate = getMartianDate(new DateTime('now', new DateTimeZone('UTC')));
                $isCurrentDay = ($year == $currentDate['martianYear'] && $month == ($currentDate['martianMonth'] + 1) && $sol == $currentDate['martianDay']);
                $earthDateForSol = getEarthDateObject($year, $month - 1, $sol);
                $isCoincidence = isCoincidenceDay($earthDateForSol);

                $dayClasses = 'h-24 p-2 border-t border-l border-white/10 flex flex-col items-start justify-start cursor-pointer transition-all duration-200 relative hover:bg-white/10';
                if ($isCurrentDay) {
                    $dayClasses .= ' bg-brand text-white';
                } elseif ($isCoincidence) {
                    $dayClasses .= ' bg-green-500/20';
                }
            ?>
            <div data-sol="<?= $sol ?>" data-year="<?= $year ?>" data-month="<?= $month ?>" class="<?= $dayClasses ?>">
                <span class="text-lg font-bold"><?= $sol ?></span>
                <?php if (isset($events_by_sol[$sol])): ?>
                    <div class="absolute bottom-2 right-2 h-2.5 w-2.5 rounded-full bg-brand"></div>
                <?php endif; ?>
            </div>
        <?php endfor; ?>
    </div>
</div>
