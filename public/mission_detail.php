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

// Textos y idioma
$lang = isset($_GET['lang']) && ($_GET['lang'] === 'en') ? 'en' : 'es';
$T = [
    'brand' => $lang === "es" ? "Horizonte Marciano" : "Martian Horizon",
    'missionDetails' => $lang === "es" ? "Detalles de la Misión" : "Mission Details",
    'status' => $lang === "es" ? "Estado" : "Status",
    'launchDate' => $lang === "es" ? "Fecha de Lanzamiento" : "Launch Date",
    'arrivalDate' => $lang === "es" ? "Llegada a Marte" : "Mars Arrival",
    'endDate' => $lang === "es" ? "Fin de Misión" : "End of Mission",
];

// --- LÓGICA DE LA MISIÓN ---
$mission = null;
$mission_id = $_GET['id'] ?? null;

if ($mission_id && $conn && $conn->connect_error === null) {
    $stmt = $conn->prepare("SELECT * FROM missions WHERE id = ?");
    $stmt->bind_param("s", $mission_id);
    $stmt->execute();
    $result = $stmt->get_result();
    if ($result && $result->num_rows > 0) {
        $mission = $result->fetch_assoc();
    }
    $stmt->close();
}

// Función para formatear fechas
function formatMissionDate($dateString, $lang = 'es') {
    if (!$dateString) return null;
    $date = new DateTime($dateString);
    $formatter = new IntlDateFormatter($lang === 'es' ? 'es_ES' : 'en_US', IntlDateFormatter::LONG, IntlDateFormatter::NONE);
    return $formatter->format($date);
}

?>
<!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= $T['brand'] ?> - <?= htmlspecialchars($lang === 'es' ? ($mission['name_es'] ?? 'Misión') : ($mission['name_en'] ?? 'Mission')) ?></title>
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
            <?php if ($mission): ?>
                <div class="max-w-4xl mx-auto">
                    <!-- Encabezado con imagen de fondo -->
                    <div class="relative rounded-2xl overflow-hidden h-80 mb-8 bg-surface/70">
                        <img src="/images/<?= htmlspecialchars($mission['image_file']) ?>" alt="" class="absolute inset-0 w-full h-full object-cover opacity-40">
                        <div class="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent"></div>
                        <div class="absolute bottom-0 left-0 p-8">
                            <h1 class="text-4xl font-extrabold tracking-tight"><?= htmlspecialchars($lang === 'es' ? $mission['name_es'] : $mission['name_en']) ?></h1>
                            <p class="text-lg text-white/70 mt-2"><?= htmlspecialchars($lang === 'es' ? $mission['summary_es'] : $mission['summary_en']) ?></p>
                        </div>
                    </div>

                    <div class="grid md:grid-cols-3 gap-8">
                        <!-- Columna de contenido principal -->
                        <div class="md:col-span-2 prose prose-invert max-w-none prose-p:text-white/80 prose-headings:text-brand">
                            <?= nl2br(htmlspecialchars($lang === 'es' ? $mission['content_es'] : $mission['content_en'])) ?>
                        </div>

                        <!-- Columna de metadatos -->
                        <div class="md:col-span-1">
                            <div class="p-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl space-y-4">
                                <h3 class="text-lg font-bold text-brand-light"><?= $T['missionDetails'] ?></h3>
                                <div class="text-sm space-y-4">
                                    <div>
                                        <p class="font-bold"><?= $T['status'] ?></p>
                                        <span class="px-2 py-1 text-xs font-bold rounded-full mt-1 inline-block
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
                                    </div>
                                    <div>
                                        <p class="font-bold"><?= $T['launchDate'] ?></p>
                                        <?php $martianDate = formatMartianDate($mission['sol'], $mission['martian_month'], $mission['martian_year'], $lang); ?>
                                        <?php if ($martianDate): ?>
                                            <p class="text-brand-light"><?= $martianDate ?></p>
                                            <p class="text-white/70">(<?= formatMissionDate($mission['launch_date'], $lang) ?>)</p>
                                        <?php else: ?>
                                            <p class="text-brand-light"><?= formatMissionDate($mission['launch_date'], $lang) ?></p>
                                        <?php endif; ?>
                                    </div>
                                    <div>
                                        <p class="font-bold"><?= $T['arrivalDate'] ?></p>
                                        <p class="text-brand-light"><?= formatMissionDate($mission['mars_arrival_date'], $lang) ?></p>
                                    </div>
                                    <?php if ($mission['mission_end_date']): ?>
                                    <div>
                                        <p class="font-bold"><?= $T['endDate'] ?></p>
                                        <p class="text-brand-light"><?= formatMissionDate($mission['mission_end_date'], $lang) ?></p>
                                    </div>
                                    <?php endif; ?>
                                </div>
                        </div>
                    </div>
                </div>
            <?php else: ?>
                <div class="text-center py-20">
                    <h1 class="text-2xl font-bold text-brand">Misión no encontrada</h1>
                    <p class="text-white/70 mt-4">No se pudo encontrar la misión que estás buscando.</p>
                    <a href="missions.php?lang=<?= $lang ?>" class="mt-8 inline-block bg-brand hover:bg-brand-dark text-white font-bold py-3 px-6 rounded-full">Ver todas las misiones</a>
                </div>
            <?php endif; ?>
        </div>
    </main>

    <?php include 'includes/footer.php'; ?>
</body>
</html>
