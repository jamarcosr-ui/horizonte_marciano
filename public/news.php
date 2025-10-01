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
    'allNews' => $lang === "es" ? "Todas las Noticias" : "All News",
    'newsFromMars' => $lang === "es" ? "Noticias desde el Planeta Rojo" : "News from the Red Planet",
    'readMore' => $lang === "es" ? "Leer más" : "Read more",
];

// --- LÓGICA DE NOTICIAS ---
$news = [];
if ($conn && $conn->connect_error === null) {
    $sql = "SELECT * FROM news WHERE status = 'published' AND published_at <= NOW() ORDER BY published_at DESC";
    $result = $conn->query($sql);
    if ($result && $result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $news[] = $row;
        }
    }
}

// Función para obtener la URL de la imagen
function getImage($file) {
    return '/images/' . $file;
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= $T['brand'] ?> - <?= $T['allNews'] ?></title>
    <link rel="icon" type="image/png" href="images/mars-sunset.png">
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        'sans': ['"Exo"', 'sans-serif'],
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
                <h1 class="text-4xl font-extrabold tracking-tight mb-2"><?= $T['allNews'] ?></h1>
                <p class="text-lg text-white/60"><?= $T['newsFromMars'] ?></p>
            </div>

            <div class="grid sm:grid-cols-2 md:grid-cols-3 gap-6 pb-12">
                <?php if (empty($news)):
                    ?>
                    <div class="p-6 border border-white/10 rounded-2xl bg-white/5 text-sm text-white/70 sm:col-span-2 md:col-span-3">
                      No hay noticias disponibles.
                    </div>
                <?php else: ?>
                    <?php foreach ($news as $n): ?>
                        <article class="card card-hover bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/30 hover:-translate-y-1">
                          <div class="relative h-40 w-full overflow-hidden">
                            <img src="<?= htmlspecialchars(getImage($n['image_file'])) ?>" alt="<?= htmlspecialchars($lang === 'es' ? $n['title_es'] : $n['title_en']) ?>" class="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                          </div>
                          <div class="p-4">
                            <div class="text-xs font-semibold mb-2">
                                <?php $martianDate = formatMartianDate($n['sol'], $n['martian_month'], $n['martian_year'], $lang); ?>
                                <?php if ($martianDate): ?>
                                    <p class="text-brand-light"><?= $martianDate ?></p>
                                    <p class="text-white/70"><?= formatEarthDate($n['date'], $lang) ?></p>
                                <?php else: ?>
                                    <p class="text-brand-light"><?= formatEarthDate($n['date'], $lang) ?></p>
                                <?php endif; ?>
                            </div>
                            <p class="text-sm font-semibold"><?= htmlspecialchars($lang === 'es' ? $n['title_es'] : $n['title_en']) ?></p>
                            <a href="news_detail.php?id=<?= $n['id'] ?>&lang=<?= $lang ?>" class="mt-2 inline-block text-xs font-medium text-brand hover:underline"><?= $T['readMore'] ?> &rarr;</a>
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