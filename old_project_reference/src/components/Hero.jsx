import React from 'react';
import { IconArrow } from './Icons';

const Hero = ({ T, lang, scrollTo, refCalendar }) => (
  <section className="relative overflow-hidden min-h-[620px] hero-bg">
    <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-[#151515] z-10 pointer-events-none" />
    <div className="absolute -bottom-24 right-0 h-[28rem] w-[28rem] rounded-full bg-orange-500/15 blur-3xl z-10 pointer-events-none" />
    <div className="container-page px-6 py-28 relative z-20">
      <div className="max-w-3xl">
        <p className="inline-block px-3 py-1 text-sm font-semibold rounded-full bg-brand/10 text-brand-light border border-brand/20">{T.brand}</p>
        <h1 className="mt-4 text-5xl md:text-6xl font-extrabold tracking-tight">{T.heroTitle}</h1>
        <p className="mt-4 text-lg text-white/80 max-w-prose">{T.heroLead}</p>
        <div className="mt-7 flex gap-3">
          <button onClick={() => scrollTo(refCalendar)} className="bg-brand hover:bg-brand-dark text-white font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg">
            {T.ctaHero}
            <IconArrow className="h-5 w-5" />
          </button>
          <a href="#" className="border-2 border-secondary text-secondary font-bold py-3 px-6 rounded-full flex items-center gap-2 transition-all duration-300 transform hover:scale-105 hover:bg-secondary hover:text-background">{lang === "es" ? "Misiones" : "Missions"}</a>
        </div>
      </div>
    </div>
  </section>
);

export default Hero;
