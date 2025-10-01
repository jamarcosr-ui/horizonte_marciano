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
    'heroTitle' => $lang === "es" ? "Descubre Marte y su tiempo" : "Discover Martian Time",
    'heroLead' => $lang === "es" ? "Calendario, misiones, mapa y futuro. Una puerta clara y didáctica al tiempo marciano." : "Calendar, missions, map and future. A clear, educational gateway to Martian time.",
    'ctaHero' => $lang === "es" ? "Explorar calendario" : "Open calendar",
    'news' => $lang === "es" ? "Noticias destacadas" : "Featured news",
    'readMore' => $lang === "es" ? "Leer más" : "Read more",
    'missions' => $lang === "es" ? "Misiones a Marte" : "Missions to Mars",
    'retos' => $lang === "es" ? "Retos" : "Challenges",
];

// --- LÓGICA DE NOTICIAS ---
$news = [];
$heroItem = null;
$latestNews = [];

if ($conn && $conn->connect_error === null) {
    $sql = "SELECT * FROM news WHERE status = 'published' AND published_at <= NOW() ORDER BY published_at DESC";
    $result = $conn->query($sql);
    if ($result && $result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $news[] = $row;
        }
    }

    $filteredNews = $news;
    $heroIdx = -1;
    foreach ($filteredNews as $key => $item) {
        if (isset($item['hero']) && $item['hero'] == 1) {
            $heroIdx = $key;
            $heroItem = $item;
            break;
        }
    }

    if ($heroIdx >= 0) {
        unset($filteredNews[$heroIdx]);
        $filteredNews = array_values($filteredNews);
    }
    $latestNews = array_slice($filteredNews, 0, 2);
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
    <title>Horizonte Marciano - PHP</title>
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

    <section class="relative overflow-hidden min-h-[350px] hero-bg">
      <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#151515] z-10 pointer-events-none"></div>
      <div class="absolute -bottom-24 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/15 blur-3xl z-10 pointer-events-none"></div>
      <div class="container mx-auto px-6 py-28 relative z-20">
        <div class="max-w-3xl">
          <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20"><?= $T['brand'] ?></p>
          <h1 class="mt-4 text-5xl md:text-6xl font-extrabold tracking-tight"><?= $T['heroTitle'] ?></h1>
          <p class="mt-4 text-lg text-white/80 max-w-prose"><?= $T['heroLead'] ?></p>
          <div class="mt-7 flex gap-3">
            <a href="#" class="bg-brand hover:bg-brand-dark text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg">
              <?= $T['ctaHero'] ?>
            </a>
            <a href="#" class="border-2 border-secondary text-secondary font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:text-background"><?= $T['missions'] ?></a>
          </div>
        </div>
      </div>
    </section>

    <main class="container mx-auto px-6 grid lg:grid-cols-3 gap-x-12">
        <div class="lg:col-span-2 space-y-12 py-8">
            <!-- SECCIÓN DE NOTICIAS -->
            <div class="section lg:col-span-2 scroll-offset-header fade-in-section">
              <div class="flex items-center justify-between mb-4">
                <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20"><?= $T['news'] ?></p>
              </div>

              <?php if (empty($news)):
              ?>
                <div class="p-6 border border-white/10 rounded-2xl bg-white/5 text-sm text-white/70">
                  No hay noticias disponibles.
                </div>
              <?php endif; ?>

              <?php if ($heroItem): ?>
                <article class="card-hero mb-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden">
                  <div class="relative w-full h-64 overflow-hidden">
                    <img src="<?= htmlspecialchars(getImage($heroItem['image_file'])) ?>" alt="<?= htmlspecialchars($lang === 'es' ? $heroItem['title_es'] : $heroItem['title_en']) ?>" class="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                  </div>
                  <div class="p-6">
                    <div class="font-semibold mb-2">
                        <?php $martianDate = formatMartianDate($heroItem['sol'], $heroItem['martian_month'], $heroItem['martian_year'], $lang); ?>
                        <?php if ($martianDate): ?>
                            <p class="text-brand-light text-sm"><?= $martianDate ?></p>
                            <p class="text-white/70 text-xs"><?= formatEarthDate($heroItem['date'], $lang) ?></p>
                        <?php else: ?>
                            <p class="text-brand-light text-sm"><?= formatEarthDate($heroItem['date'], $lang) ?></p>
                        <?php endif; ?>
                    </div>
                    <p class="text-lg font-semibold"><?= htmlspecialchars($lang === 'es' ? $heroItem['title_es'] : $heroItem['title_en']) ?></p>
                    <a href="news_detail.php?id=<?= $heroItem['id'] ?>&lang=<?= $lang ?>" class="mt-3 inline-block text-sm font-medium text-brand hover:underline"><?= $T['readMore'] ?> &rarr;</a>
                  </div>
                </article>
              <?php endif; ?>

              <div class="grid sm:grid-cols-2 gap-6">
                <?php foreach ($latestNews as $n): ?>
                    <article class="card card-hover bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/30 hover:-translate-y-1">
                      <div class="relative h-40 w-full overflow-hidden">
                        <img src="<?= htmlspecialchars(getImage($n['image_file'])) ?>" alt="<?= htmlspecialchars($lang === 'es' ? $n['title_es'] : $n['title_en']) ?>" class="absolute inset-0 h-full w-full object-cover" loading="lazy" />
                      </div>
                      <div class="p-4">
                                              <div class="text-xs font-semibold mb-1">
                                                  <?php $martianDate = formatMartianDate($n['sol'], $n['martian_month'], $n['martian_year'], $lang); ?>
                                                  <?php if ($martianDate): ?>
                                                      <p class="text-brand-light text-sm"><?= $martianDate ?></p>
                                                      <p class="text-white/70 text-xs"><?= formatEarthDate($n['date'], $lang) ?></p>
                                                  <?php else: ?>
                                                      <p class="text-brand-light text-sm"><?= formatEarthDate($n['date'], $lang) ?></p>
                                                  <?php endif; ?>
                                              </div>                        <p class="text-sm font-semibold"><?= htmlspecialchars($lang === 'es' ? $n['title_es'] : $n['title_en']) ?></p>
                        <a href="news_detail.php?id=<?= $n['id'] ?>&lang=<?= $lang ?>" class="mt-2 inline-block text-xs font-medium text-brand hover:underline"><?= $T['readMore'] ?> &rarr;</a>
                      </div>
                    </article>
                  <?php endforeach; ?>
              </div>

              <div class="mt-8 text-center">
                <a href="news.php?lang=<?= $lang ?>" class="border-2 border-secondary text-secondary font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:text-background inline-flex">
                    Ver todas las noticias
                </a>
              </div>
            </div>

            <?php include 'includes/missions_section.php'; ?>

            <?php include 'includes/missions_section.php'; ?>

            <?php include 'includes/orbital_map_section.php'; ?>

            <?php include 'includes/timeline_section.php'; ?>
        </div>
        <div class="hidden lg:block lg:col-span-1 py-8">
            <?php include 'includes/aside.php'; ?>
        </div>
    </main>

    <?php include 'includes/footer.php'; ?>
    <script src="js/orbital_map.js"></script>
</body>
</html>