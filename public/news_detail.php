<?php
// --- CONFIGURACIÓN Y CONEXIÓN ---
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Conexión a la base de datos
$servername = "localhost";
$username = "u488581551_marciano";
$password = "Salamanca.6953";
$dbname = "u488581551_horizonte_marc";
$conn = new mysqli($servername, $username, $password, $dbname);

// --- LÓGICA DE NOTICIA INDIVIDUAL ---
$news_item = null;
if (isset($_GET['id']) && !empty($_GET['id'])) {
    $news_id = $_GET['id'];
    if ($conn && $conn->connect_error === null) {
        $stmt = $conn->prepare("SELECT * FROM news WHERE id = ?");
        $stmt->bind_param("s", $news_id); // "s" para string
        $stmt->execute();
        $result = $stmt->get_result();
        if ($result && $result->num_rows > 0) {
            $news_item = $result->fetch_assoc();
        }
        $stmt->close();
    }
} else {
    // Si no hay ID, redirigir a la lista de noticias
    header("Location: news.php");
    exit();
}

// Si no se encuentra la noticia, mostrar un 404 simple
if ($news_item === null) {
    http_response_code(404);
    // Se podría incluir una página 404 más elaborada aquí
    die("Error 404: Noticia no encontrada.");
}

// Textos
$lang = isset($_GET['lang']) && ($_GET['lang'] === 'en') ? 'en' : 'es';
$T = [
    'brand' => $lang === "es" ? "Horizonte Marciano" : "Martian Horizon",
    'backToNews' => $lang === "es" ? "Volver a todas las noticias" : "Back to all news",
];

// Función para formatear la fecha
function formatEarthDate($dateString, $lang = 'es') {
    $date = new DateTime($dateString);
    $formatter = new IntlDateFormatter($lang === 'es' ? 'es_ES' : 'en_US', IntlDateFormatter::LONG, IntlDateFormatter::NONE);
    return $formatter->format($date);
}

// Función para obtener la URL de la imagen
function getImage($file) {
    // Comprobar si el archivo existe, si no, devolver placeholder
    if (file_exists(__DIR__ . '/images/' . $file)) {
        return '/images/' . $file;
    }
    return '/images/mars-sunset.png'; // Placeholder
}

$title = $lang === 'es' ? $news_item['title_es'] : $news_item['title_en'];
$content = $lang === 'es' ? ($news_item['content_es'] ?? 'Contenido no disponible.') : ($news_item['content_en'] ?? 'Content not available.');

?>
<!DOCTYPE html>
<html lang="<?= $lang ?>">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><?= htmlspecialchars($title) ?> - <?= $T['brand'] ?></title>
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

    <header class="fixed top-0 left-0 right-0 z-[999] bg-transparent shadow-none transition-all duration-300 p-4">
        <nav class="container mx-auto flex justify-between items-center">
            <a href="index.php" class="text-2xl font-bold text-brand">Horizonte Marciano</a>
            <ul class="flex space-x-4">
                <li><a href="index.php" class="hover:text-brand">Inicio</a></li>
                <li><a href="news.php" class="hover:text-brand">Noticias</a></li>
                <li><a href="missions.php" class="hover:text-brand">Misiones</a></li>
            </ul>
            <div class="flex space-x-2">
                <a href="?id=<?= $news_item['id'] ?>&lang=es" class="px-3 py-1 rounded-full text-sm font-semibold <?php if ($lang === 'es') echo 'bg-brand text-white'; else echo 'bg-white/10 text-white/70 hover:bg-white/20'; ?>">ES</a>
                <a href="?id=<?= $news_item['id'] ?>&lang=en" class="px-3 py-1 rounded-full text-sm font-semibold <?php if ($lang === 'en') echo 'bg-brand text-white'; else echo 'bg-white/10 text-white/70 hover:bg-white/20'; ?>">EN</a>
            </div>
        </nav>
    </header>

        <main class="container mx-auto px-6 pt-24">
        <div class="max-w-4xl mx-auto">
            <div class="py-4">
                <a href="news.php?lang=<?= $lang ?>" class="text-brand hover:underline">&larr; <?= $T['backToNews'] ?></a>
            </div>

            <article class="py-8">
                <h1 class="text-4xl md:text-5xl font-extrabold tracking-tight mb-4"><?= htmlspecialchars($title) ?></h1>
                <p class="text-white/60 mb-4">
                    Publicado el <time datetime="<?= $news_item['date'] ?>"><?= formatEarthDate($news_item['date'], $lang) ?></time>
                </p>
                
                <img src="<?= htmlspecialchars(getImage($news_item['image_file'])) ?>" alt="<?= htmlspecialchars($title) ?>" class="w-full h-auto max-h-[500px] object-cover rounded-2xl mb-8"/>

                <div class="prose prose-invert max-w-none text-white/90 text-lg">
                    <?= nl2br($content) // Usar directamente el contenido ya escapado y procesado ?>
                </div>
            </article>
        </div>
    </main>

    <footer class="bg-surface p-4 shadow-md mt-8">
        <div class="container mx-auto text-center text-white/60">
            <p>&copy; 2025 Horizonte Marciano. Todos los derechos reservados.</p>
        </div>
    </footer>
</body>
</html>