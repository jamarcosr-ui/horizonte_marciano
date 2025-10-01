import React from 'react';
import SectionPill from '../components/SectionPill';
import OrbitalMap from '../components/OrbitalMap';
import Header from '../components/Header'; // Import Header

const CelestialMapPage = ({ T, lang, setLang, active, scrolled, sections }) => {
  return (
    <>
      <Header T={T} lang={lang} setLang={setLang} active={active} scrolled={scrolled} sections={sections} />
      <section className="section scroll-offset-header pt-20">
        <SectionPill>{T.celestialMapTitle || "Mapa Celestial"}</SectionPill>
        <h2 className="text-3xl font-bold text-white mb-6">{T.celestialMapSubtitle || "Posición de la Tierra y Marte"}</h2>
        <div className="flex justify-center items-center">
          <OrbitalMap />
        </div>
        <p className="text-white/70 text-center mt-4">
          {T.celestialMapDescription || "Este mapa muestra la posición heliocéntrica aproximada de la Tierra y Marte en tiempo real, basada en datos de efemérides."}
        </p>
      </section>
    </>
  );
};

export default CelestialMapPage;