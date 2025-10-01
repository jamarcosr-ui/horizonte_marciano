<?php
// Conexión y obtención de datos (similar a la versión anterior)
if (!isset($conn) || $conn->connect_error) {
    $servername = "localhost";
    $username = "u488581551_marciano";
    $password = "Salamanca.6953";
    $dbname = "u488581551_horizonte_marc";
    $conn_events = new mysqli($servername, $username, $password, $dbname);
} else {
    $conn_events = $conn;
}

$events = [];
if ($conn_events && $conn_events->connect_error === null) {
    // Obtenemos TODOS los eventos futuros y pasados, ordenados por fecha
    $sql_events = "SELECT e.*, m.name_es as mission_name_es, m.name_en as mission_name_en, n.title_es as news_title_es, n.title_en as news_title_en
                   FROM eventos e
                   LEFT JOIN missions m ON e.mission_id = m.id
                   LEFT JOIN news n ON e.news_id = n.id
                   ORDER BY e.event_datetime ASC";
    $result_events = $conn_events->query($sql_events);
    if ($result_events && $result_events->num_rows > 0) {
        while($row = $result_events->fetch_assoc()) {
            $events[] = $row;
        }
    }
}

$lang = $lang ?? 'es';

function formatTimelineDate($dateString, $lang = 'es') {
    if (!$dateString) return null;
    $date = new DateTime($dateString);
    // Formato corto: "01 Ene 2025"
    $formatter = new IntlDateFormatter($lang === 'es' ? 'es_ES' : 'en_US', IntlDateFormatter::MEDIUM, IntlDateFormatter::NONE);
    return $formatter->format($date);
}

?>

<div class="section scroll-offset-header fade-in-section">
    <div class="flex items-center justify-between mb-4">
        <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20">Línea de Tiempo</p>
    </div>

    <div id="timeline-component-wrapper">
        <!-- Contenedor de la línea de tiempo horizontal con scroll -->
        <div id="timeline-container" class="timeline-container overflow-x-auto whitespace-nowrap py-8">
            <div class="timeline-rail relative inline-block h-1 bg-white/10" style="width: <?= count($events) * 12 ?>rem;">
                <?php foreach ($events as $index => $event): ?>
                    <div class="timeline-event-node absolute top-1/2 -translate-y-1/2 cursor-pointer" 
                         style="left: <?= $index * 12 ?>rem;" 
                         data-event-id="<?= $event['id'] ?>">
                        <div class="timeline-node h-4 w-4 rounded-full bg-white/30 border-2 border-white/50 transition-all duration-300 hover:bg-brand"></div>
                        <div class="timeline-event-card absolute bottom-full mb-3 w-48 text-center whitespace-normal p-2 bg-surface rounded-lg shadow-lg opacity-0 transition-opacity duration-300 pointer-events-none">
                            <p class="font-bold text-sm"><?= htmlspecialchars($lang === 'es' ? $event['titulo'] : $event['titulo_en']) ?></p>
                            <p class="text-xs text-white/60"><?= formatTimelineDate($event['event_datetime'], $lang) ?></p>
                        </div>
                    </div>
                <?php endforeach; ?>
            </div>
        </div>

        <!-- Contenedor para mostrar el detalle del evento activo -->
        <div id="timeline-detail-container" class="mt-4 min-h-[150px]">
            <!-- El detalle del evento activo se insertará aquí con JavaScript -->
        </div>

        <!-- Plantillas para el detalle de cada evento (ocultas por defecto) -->
        <div id="timeline-event-templates" class="hidden">
            <?php foreach ($events as $event): ?>
                <div id="event-detail-<?= $event['id'] ?>">
                    <div class="p-4 rounded-2xl border border-white/10 bg-white/5">
                        <div class="flex items-start gap-4">
                            <div class="min-w-0">
                                <p class="text-xs uppercase tracking-widest text-brand-light/90"><?= htmlspecialchars($event['tipo_evento']) ?></p>
                                <h3 class="text-lg font-semibold"><?= htmlspecialchars($lang === 'es' ? $event['titulo'] : $event['titulo_en']) ?></h3>
                                <div class="mt-1">
                                    <?php $martianDate = formatMartianDate($event['sol'], $event['martian_month'], $event['martian_year'], $lang); ?>
                                    <?php if ($martianDate): ?>
                                        <p class="font-semibold text-brand-light text-sm"><?= $martianDate ?></p>
                                        <p class="text-white/60 text-xs">(<?= formatTimelineDate($event['event_datetime'], $lang) ?>)</p>
                                    <?php else: ?>
                                        <p class="font-semibold text-brand-light text-sm"><?= formatTimelineDate($event['event_datetime'], $lang) ?></p>
                                    <?php endif; ?>
                                </div>
                                
                                <?php if ($event['descripcion']): ?>
                                    <p class="mt-2 text-sm text-white/80"><?= htmlspecialchars($lang === 'es' ? $event['descripcion'] : $event['descripcion_en']) ?></p>
                                <?php endif; ?>

                                <?php if ($event['mission_id']): ?>
                                    <a href="mission_detail.php?id=<?= $event['mission_id'] ?>&lang=<?= $lang ?>" class="mt-3 inline-block text-sm font-medium text-secondary hover:underline">
                                        Ver misión: <?= htmlspecialchars($lang === 'es' ? $event['mission_name_es'] : $event['mission_name_en']) ?> &rarr;
                                    </a>
                                <?php elseif ($event['news_id']): ?>
                                    <a href="news_detail.php?id=<?= $event['news_id'] ?>&lang=<?= $lang ?>" class="mt-3 inline-block text-sm font-medium text-secondary hover:underline">
                                        Ver noticia: <?= htmlspecialchars($lang === 'es' ? $event['news_title_es'] : $event['news_title_en']) ?> &rarr;
                                    </a>
                                <?php endif; ?>
                            </div>
                            <button class="timeline-close-button ml-auto bg-white/5 border border-white/10 hover:bg-white/10 text-white/80 rounded-full h-8 w-8 flex items-center justify-center">&times;</button>
                        </div>
                    </div>
                </div>
            <?php endforeach; ?>
        </div>
    </div>
</div>