<?php
// Se asume que $lang está definido antes de incluir este archivo.
$lang = $lang ?? 'es';
?>
<header class="fixed top-0 left-0 right-0 z-[999] bg-transparent shadow-none transition-all duration-300 p-4">
    <nav class="container mx-auto flex justify-between items-center">
        <a href="index.php?lang=<?= $lang ?>" class="text-2xl font-bold text-brand">Horizonte Marciano</a>
        <ul class="flex space-x-4">
            <li><a href="index.php?lang=<?= $lang ?>" class="hover:text-brand">Inicio</a></li>
            <li><a href="news.php?lang=<?= $lang ?>" class="hover:text-brand">Noticias</a></li>
            <li><a href="missions.php?lang=<?= $lang ?>" class="hover:text-brand">Misiones</a></li>
            <li><a href="calendar.php?lang=<?= $lang ?>" class="hover:text-brand">Calendario</a></li>
            <li><a href="mapa_orbital.php?lang=<?= $lang ?>" class="hover:text-brand">Mapa Orbital</a></li>
        </ul>
        <div class="flex space-x-2">
            <a href="?lang=es" class="px-3 py-1 rounded-full text-sm font-semibold <?php if ($lang === 'es') echo 'bg-brand text-white'; else echo 'bg-white/10 text-white/70 hover:bg-white/20'; ?>">ES</a>
            <a href="?lang=en" class="px-3 py-1 rounded-full text-sm font-semibold <?php if ($lang === 'en') echo 'bg-brand text-white'; else echo 'bg-white/10 text-white/70 hover:bg-white/20'; ?>">EN</a>
        </div>
    </nav>
</header>
