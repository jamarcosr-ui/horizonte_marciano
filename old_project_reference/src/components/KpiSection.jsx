import React from 'react';

const KpiSection = ({ martianSol }) => (
  <section aria-label="Indicadores" className="divider-top">
    <div className="container-page px-6 grid grid-cols-1 sm:grid-cols-3 gap-3 py-4" aria-live="polite">
      <div className="kpi bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center">
        <p className="kpi-title">Sol calculado</p>
        <p className="kpi-value text-orange-300">{martianSol}</p>
      </div>
      <div className="kpi bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center">
        <p className="kpi-title">Temp. media (sim.)</p>
        <p className="kpi-value">-60ºC</p>
      </div>
      <div className="kpi bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-4 flex flex-col items-center justify-center">
        <p className="kpi-title">Viento (sim.)</p>
        <p className="kpi-value">20 m/s</p>
      </div>
    </div>
  </section>
);

export default KpiSection;
