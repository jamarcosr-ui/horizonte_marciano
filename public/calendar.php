<?php
require_once 'includes/martian_data.php';
require_once 'includes/martian_functions.php';

// --- CONFIGURACIÓN Y CONEXIÓN ---
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

$conn = new mysqli("localhost", "u488581551_marciano", "Salamanca.6953", "u488581551_horizonte_marc");

// Textos y idioma
$lang = isset($_GET['lang']) && ($_GET['lang'] === 'en') ? 'en' : 'es';
$T = [
    'brand' => $lang === "es" ? "Horizonte Marciano" : "Martian Horizon",
    'calendarTitle' => $lang === "es" ? "Calendario Marciano Interactivo" : "Interactive Martian Calendar",
    'calendarLead' => $lang === "es" ? "Explora los días, meses y años marcianos y descubre los eventos clave." : "Explore Martian days, months, and years and discover key events.",
];

?>
<!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= $T['brand'] ?> - <?= $T['calendarTitle'] ?></title>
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
    <?php include 'includes/header_nav.php'; ?>

    <main class="container mx-auto px-6">
        <div class="pt-28">
            <div class="py-8">
                <h1 class="text-4xl font-extrabold tracking-tight mb-2"><?= $T['calendarTitle'] ?></h1>
                <p class="text-lg text-white/60"><?= $T['calendarLead'] ?></p>
            </div>

            <div class="grid lg:grid-cols-3 gap-8 pb-12">
                <!-- Columna del Calendario -->
                <div id="calendar-page-wrapper" class="lg:col-span-2">
                    <?php 
                        require_once 'includes/page_calendar_functions.php';
                        $currentDate = getMartianDate(new DateTime('now', new DateTimeZone('UTC')));
                        $year = isset($_GET['year']) ? (int)$_GET['year'] : $currentDate['martianYear'];
                        $month = isset($_GET['month']) ? (int)$_GET['month'] : $currentDate['martianMonth'] + 1;
                        $events_by_sol = getEventSolsForMonth($year, $month - 1);
                        include 'includes/page_calendar_template.php'; 
                    ?>
                </div>

                <!-- Columna de Detalles -->
                <div class="lg:col-span-1">
                    <div id="calendar-details" class="sticky top-28 space-y-4">
                        <div class="p-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl text-center">
                            <p class="text-white/70">Selecciona un día en el calendario para ver sus detalles y eventos asociados.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>

    <?php include 'includes/footer.php'; ?>
    <script src="js/main.js"></script>
</body>
</html>
