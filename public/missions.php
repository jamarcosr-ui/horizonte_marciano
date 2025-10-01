<?php
// --- CONFIGURACIÓN Y CONEXIÓN ---
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

require_once 'includes/martian_data.php';

// Conexión a la base de datos
$servername = "localhost";
$username = "u488581551_marciano";
$password = "Salamanca.6953";
$dbname = "u488581551_horizonte_marc";
$conn = new mysqli($servername, $username, $password, $dbname);

// Textos
$lang = isset($_GET['lang']) && ($_GET['lang'] === 'en') ? 'en' : 'es';
$T = [
    'brand' => $lang === "es" ? "Horizonte Marciano" : "Martian Horizon",
    'allMissions' => $lang === "es" ? "Todas las Misiones" : "All Missions",
    'missionsToMars' => $lang === "es" ? "Explorando el Planeta Rojo" : "Exploring the Red Planet",
    'discoverMore' => $lang === "es" ? "Descubrir más" : "Discover more",
];

// --- LÓGICA DE MISIONES ---
$missions = [];
if ($conn && $conn->connect_error === null) {
    // Seleccionamos todas las misiones excepto las que fallaron, ordenadas por fecha de lanzamiento
    $sql = "SELECT * FROM missions WHERE status != 'Failed' ORDER BY launch_date DESC";
    $result = $conn->query($sql);
    if ($result && $result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $missions[] = $row;
        }
    }
}

// Función para obtener la URL de la imagen
function getImage($file) {
    return '/images/' . $file;
}
?>
<!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= $T['brand'] ?> - <?= $T['allMissions'] ?></title>
    <link rel="icon" type="image/png" href="images/mars-sunset.png">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Exo:ital,wght@0,100..900;1,100..900&family=Orbitron:wght@400..900&display=swap" rel="stylesheet">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        'sans': ['"Exo"', 'sans-serif'],
                        'digital': ['"Orbitron"', 'monospace'],
                    },
                    colors: {
                        'brand': {
                            'light': '#ffad6b',
                            'DEFAULT': '#ea6612',
                            'dark': '#c05600',
                        },
                        'background': '#0D0C1D',
                        'surface': '#1E1B33',
                        'primary': '#FFFFFF',
                        'secondary': '#a9a4d4',
                        panel: "#0b0f19",
                    },
                },
            },
        }
    </script>
    <link rel="stylesheet" href="custom.css">
</head>
<body class="min-h-screen w-full text-white bg-background selection:bg-orange-500/30">
    <script src="js/main.js"></script>

    <?php include 'includes/header_nav.php'; ?>

    <main class="container mx-auto px-6">
        <div class="pt-28">
            <div class="py-8">
                <h1 class="text-4xl font-extrabold tracking-tight mb-2"><?= $T['allMissions'] ?></h1>
                <p class="text-lg text-white/60"><?= $T['missionsToMars'] ?></p>
            </div>

            <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-6 pb-12">
                <?php if (empty($missions)):
                    ?>
                    <div class="p-6 border border-white/10 rounded-2xl bg-white/5 text-sm text-white/70 sm:col-span-2 md:col-span-3">
                      No hay misiones disponibles.
                    </div>
                <?php else: ?>
                    <?php foreach ($missions as $mission): ?>
                        <article class="card card-hover bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/30 hover:-translate-y-1">
                          <div class="relative h-48 w-full overflow-hidden">
                            <img src="<?= htmlspecialchars(getImage($mission['image_file'])) ?>" alt="<?= htmlspecialchars($lang === 'es' ? $mission['name_es'] : $mission['name_en']) ?>" class="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                          </div>
                          <div class="p-4 flex flex-col flex-grow">
                            <h3 class="text-md font-bold"><?= htmlspecialchars($lang === 'es' ? $mission['name_es'] : $mission['name_en']) ?></h3>
                            <div class="text-xs font-semibold my-2 flex-grow">
                                <?php $martianDate = formatMartianDate($mission['sol'], $mission['martian_month'], $mission['martian_year'], $lang); ?>
                                <?php if ($martianDate): ?>
                                    <p class="text-brand-light">Lanzamiento: <?= $martianDate ?></p>
                                    <p class="text-white/70">(<?= formatEarthDate($mission['launch_date'], $lang) ?>)</p>
                                <?php else: ?>
                                    <p class="text-brand-light">Lanzamiento: <?= formatEarthDate($mission['launch_date'], $lang) ?></p>
                                <?php endif; ?>
                            </div>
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
                                <a href="mission_detail.php?id=<?= $mission['id'] ?>&lang=<?= $lang ?>" class="text-xs font-medium text-brand hover:underline"><?= $T['discoverMore'] ?> &rarr;</a>
                            </div>
                          </div>
                        </article>
                    <?php endforeach; ?>
                <?php endif; ?>
            </div>
        </div>
    </main>

    <?php include 'includes/footer.php'; ?>
</body>
</html>
