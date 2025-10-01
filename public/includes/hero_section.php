<?php global $T, $lang; // Acceder a las variables globales $T y $lang ?>

<section class="hero-bg absolute top-0 left-0 w-full h-[350px] overflow-hidden z-0 flex items-center justify-start text-left pl-16 py-8">
  <div class="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#151515] z-10 pointer-events-none"></div>
  <div class="absolute -bottom-24 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/15 blur-3xl z-10 pointer-events-none"></div>
  <div class="container mx-auto px-6 py-28 relative z-20">
    <div class="max-w-3xl">
      <p class="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20"><?= $T['brand'] ?></p>
      <h1 class="mt-4 text-5xl md:text-6xl font-extrabold tracking-tight"><?= $T['heroTitle'] ?></h1>
      <p class="mt-4 text-lg text-white/80 max-w-prose"><?= $T['heroLead'] ?></p>
      <div class="mt-7 flex gap-3">
        <button class="bg-brand hover:bg-brand-dark text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg">
          <?= $T['ctaHero'] ?>
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="h-5 w-5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.25 8.25L21 12m0 0l-3.75 3.75M21 12H3" />
          </svg>
        </button>
        <a href="#" class="border-2 border-secondary text-secondary font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:text-background"><?= $T['missions'] ?></a>
      </div>
    </div>
  </div>
</section>
