<?php
require_once __DIR__ . '/martian_functions.php';

// Obtenemos la hora MTC actual para la carga inicial de la página
$currentMartianDate = getMartianDate(new DateTime('now', new DateTimeZone('UTC')));
$initialMtc = $currentMartianDate['martianTime'];

date_default_timezone_set('UTC');
$initialUtc = date('H:i:s');

// Mapa de iconos SVG
$icons = [
    'IconBolt'   => '<svg viewBox="0 0 24 24" class="h-6 w-6 text-brand" fill="currentColor"><path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z"/></svg>',
    'IconWind'   => '<svg viewBox="0 0 24 24" class="h-6 w-6 text-brand" stroke="currentColor" stroke-width="1.5" fill="none" stroke-linecap="round"><path d="M4 10h10a2 2 0 1 0-2-2H9a2 2 0 1 1 0-4h1M3 14h12a2 2 0 0 1 0 4H9"/></svg>',
    'IconThermo' => '<svg viewBox="0 0 24 24" class="h-6 w-6 text-brand" fill="currentColor"><path d="M9 5a3 3 0 1 1 6 0v7.1a4.5 4.5 0 1 1-6 0V5Zm6 7.3V5a3 3 0 1 0-6 0v7.3a3.5 3.5 0 1 0 6 0Z"/></svg>',
];

// Datos de los retos recuperados del proyecto React
$challengesData = [
  [ 'id' => 1, 'title_es' => "Radiación Cósmica", 'title_en' => "Cosmic Radiation", 'icon' => 'IconBolt' ],
  [ 'id' => 2, 'title_es' => "Atmósfera Delgada", 'title_en' => "Thin Atmosphere", 'icon' => 'IconWind' ],
  [ 'id' => 3, 'title_es' => "Temperaturas Extremas", 'title_en' => "Extreme Temperatures", 'icon' => 'IconThermo' ],
  [ 'id' => 4, 'title_es' => "Recursos Hídricos", 'title_en' => "Water Resources", 'icon' => 'IconBolt' ],
  [ 'id' => 5, 'title_es' => "Comunicaciones", 'title_en' => "Communications Lag", 'icon' => 'IconWind' ],
  [ 'id' => 6, 'title_es' => "Producción de Alimentos", 'title_en' => "Food Production", 'icon' => 'IconThermo' ],
  [ 'id' => 7, 'title_es' => "Gravedad Reducida", 'title_en' => "Reduced Gravity", 'icon' => 'IconBolt' ],
  [ 'id' => 8, 'title_es' => "Polvo Marciano", 'title_en' => "Martian Dust", 'icon' => 'IconWind' ],
  [ 'id' => 9, 'title_es' => "Aislamiento Psicológico", 'title_en' => "Psychological Isolation", 'icon' => 'IconThermo' ],
  [ 'id' => 10, 'title_es' => "Fallas Mecánicas", 'title_en' => "Mechanical Failures", 'icon' => 'IconBolt' ],
];

?>

<aside class="space-y-8">
    <div class="p-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl space-y-8">

        <!-- Subsección de Relojes -->
        <div>
            <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20 mb-4">Relojes de Sincronización</p>
            <div class="grid grid-cols-2 gap-4">
                <div>
                    <p class="text-center text-sm font-semibold mb-2">MTC</p>
                    <div id="mtc-clock" class="text-3xl font-digital font-bold text-center py-3 bg-background rounded-lg">
                        <?= $initialMtc ?>
                    </div>
                </div>
                <div>
                    <p class="text-center text-sm font-semibold mb-2">UTC</p>
                    <div id="utc-clock" class="text-3xl font-digital font-bold text-center py-3 bg-background rounded-lg">
                        <?= $initialUtc ?>
                    </div>
                </div>
            </div>
        </div>

    <!-- Calendario Marciano en el Aside -->
    <div class="p-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl">
        <div id="calendar-wrapper">
            <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20 mb-4">Calendario</p>
            <?php include __DIR__ . '/martian_calendar.php'; ?>
        </div>
        <div id="calendar-details" class="mt-4"></div>
        <div class="mt-4 text-center">
            <a href="calendar.php?lang=<?= $lang ?>" class="text-sm font-semibold text-brand hover:underline">Ver calendario completo &rarr;</a>
        </div>
    </div>

        <!-- Subsección de Retos -->
        <div>
            <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20 mb-4"><?= $T['retos'] ?? 'Retos' ?></p>
            <div class="mt-4 grid grid-cols-1 gap-3">
                <?php foreach ($challengesData as $challenge): ?>
                    <div class="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                        <?php 
                            if (isset($challenge['icon']) && isset($icons[$challenge['icon']])) {
                                echo $icons[$challenge['icon']];
                            }
                        ?>
                        <span class="text-sm font-medium"><?= htmlspecialchars($lang === 'es' ? $challenge['title_es'] : $challenge['title_en']) ?></span>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>

    </div>
</aside>

<script>
document.addEventListener('DOMContentLoaded', function() {
    const mtcClockElement = document.getElementById('mtc-clock');
    const utcClockElement = document.getElementById('utc-clock');

    if (mtcClockElement) {
        // Constantes para el cálculo en JS
        const SOL_TO_EARTH_DAY_RATIO = 1.0274912527;
        const MS_IN_A_DAY = 86400000;
        const REFERENCE_EARTH_TIMESTAMP_MS = 947116800000; // new Date(Date.UTC(2000, 0, 6, 0, 0, 0)).getTime()
        const REFERENCE_MARS_SOLS_AT_EPOCH = 15803;

        function updateMtcClock() {
            const now = new Date();
            const msSinceEpoch = now.getTime() - REFERENCE_EARTH_TIMESTAMP_MS;
            const earthDaysSinceEpoch = msSinceEpoch / MS_IN_A_DAY;
            const solsSinceEpoch = earthDaysSinceEpoch / SOL_TO_EARTH_DAY_RATIO;
            const solTotal = REFERENCE_MARS_SOLS_AT_EPOCH + solsSinceEpoch;
            const solFraction = solTotal - Math.floor(solTotal);
            const totalSecondsMTC = Math.round(solFraction * 24 * 3600);
            const hoursMTC = Math.floor(totalSecondsMTC / 3600);
            const remainingSecondsAfterHours = totalSecondsMTC % 3600;
            const minutesMTC = Math.floor(remainingSecondsAfterHours / 60);
            const secondsMTC = remainingSecondsAfterHours % 60;

            mtcClockElement.textContent =
                String(hoursMTC).padStart(2, '0') + ':' +
                String(minutesMTC).padStart(2, '0') + ':' +
                String(secondsMTC).padStart(2, '0');
        }

        setInterval(updateMtcClock, 1000);
    }

    if (utcClockElement) {
        function updateUtcClock() {
            const now = new Date();
            const hours = String(now.getUTCHours()).padStart(2, '0');
            const minutes = String(now.getUTCMinutes()).padStart(2, '0');
            const seconds = String(now.getUTCSeconds()).padStart(2, '0');
            utcClockElement.textContent = `${hours}:${minutes}:${seconds}`;
        }

        setInterval(updateUtcClock, 1000);
    }
});
</script>