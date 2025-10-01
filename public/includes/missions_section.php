<?php
// Este script se conecta a la BD y obtiene las misiones. 
// Se asume que una conexión $conn ya existe si este fichero es incluido en un scope donde $conn está definida.
// Si no, se crea una nueva conexión.

if (!isset($conn) || $conn->connect_error) {
    // Datos de conexión si el script se usa de forma aislada
    $servername = "localhost";
    $username = "u488581551_marciano";
    $password = "Salamanca.6953";
    $dbname = "u488581551_horizonte_marc";
    $conn_missions = new mysqli($servername, $username, $password, $dbname);
} else {
    $conn_missions = $conn;
}

$missions = [];
if ($conn_missions && $conn_missions->connect_error === null) {
    // Consulta para obtener 3 misiones: prioritariamente Activas, luego Planeadas.
    $sql_missions = "(SELECT * FROM missions WHERE status = 'Active' ORDER BY launch_date DESC LIMIT 3)
                     UNION
                     (SELECT * FROM missions WHERE status = 'Planned' ORDER BY launch_date ASC LIMIT 3)
                     LIMIT 3";
    $result_missions = $conn_missions->query($sql_missions);
    if ($result_missions && $result_missions->num_rows > 0) {
        while($row = $result_missions->fetch_assoc()) {
            $missions[] = $row;
        }
    }
}

// Variable de idioma, asumiendo que $lang está disponible en el scope global.
$lang = $lang ?? 'es';

?>

<div class="section scroll-offset-header fade-in-section">
    <div class="flex items-center justify-between mb-6">
        <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20"><?= $T['missions'] ?? 'Misiones' ?></p>
        <a href="missions.php?lang=<?= $lang ?>" class="text-sm font-semibold text-brand hover:underline">Ver todas &rarr;</a>
    </div>

    <div class="space-y-6">
        <?php if (empty($missions)): ?>
            <div class="p-6 border border-white/10 rounded-2xl bg-white/5 text-sm text-white/70">
              No hay misiones para mostrar.
            </div>
        <?php else: ?>
            <?php foreach ($missions as $mission): ?>
                <article class="card card-hover-row flex flex-col md:flex-row gap-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/30 hover:-translate-y-1">
                    <div class="md:w-1/3 h-48 md:h-auto overflow-hidden">
                        <img src="/images/<?= htmlspecialchars($mission['image_file']) ?>" 
                             alt="<?= htmlspecialchars($lang === 'es' ? $mission['name_es'] : $mission['name_en']) ?>" 
                             class="w-full h-full object-cover" loading="lazy" />
                    </div>
                    <div class="md:w-2/3 p-6 pt-0 md:pt-6 flex flex-col">
                        <h3 class="text-lg font-bold mb-1"><?= htmlspecialchars($lang === 'es' ? $mission['name_es'] : $mission['name_en']) ?></h3>
                        <div class="font-semibold mb-2">
                            <?php $martianDate = formatMartianDate($mission['sol'], $mission['martian_month'], $mission['martian_year'], $lang); ?>
                            <?php if ($martianDate): ?>
                                <p class="text-brand-light text-sm">Lanzamiento: <?= $martianDate ?></p>
                                <p class="text-white/70 text-xs">(<?= formatEarthDate($mission['launch_date'], $lang) ?>)</p>
                            <?php else: ?>
                                <p class="text-brand-light text-sm">Lanzamiento: <?= formatEarthDate($mission['launch_date'], $lang) ?></p>
                            <?php endif; ?>
                        </div>
                        <p class="text-sm text-white/70 flex-grow"><?= htmlspecialchars($lang === 'es' ? $mission['summary_es'] : $mission['summary_en']) ?></p>
                        <div class="mt-4 flex items-center justify-between">
                            <span class="px-2 py-1 text-xs font-bold rounded-full 
                                <?php 
                                    switch ($mission['status']) {
                                        case 'Active': echo 'bg-green-500/20 text-green-300'; break;
                                        case 'Planned': echo 'bg-yellow-500/20 text-yellow-300'; break;
                                        case 'Completed': echo 'bg-blue-500/20 text-blue-300'; break;
                                        default: echo 'bg-gray-500/20 text-gray-300';
                                    }
                                ?>">
                                <?= htmlspecialchars($mission['status']) ?>
                            </span>
                            <a href="mission_detail.php?id=<?= $mission['id'] ?>&lang=<?= $lang ?>" class="text-sm font-medium text-brand hover:underline">Descubrir más &rarr;</a>
                        </div>
                    </div>
                </article>
            <?php endforeach; ?>
        <?php endif; ?>
    </div>
</div>
