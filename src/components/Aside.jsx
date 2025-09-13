import React from 'react';
import SectionPill from './SectionPill';
import { IconBolt, IconWind, IconThermo } from './Icons';
import CalendarSection from './CalendarSection';

const Aside = ({ T, challengesRef, martianInfo }) => {
  return (
    <aside className="space-y-6">
      <CalendarSection 
        T={T} 
        currentMartianDate={martianInfo} 
        isAside={true} // Prop para la versión pequeña
      />
      <div ref={challengesRef} className="aside-card bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
        <SectionPill>{T.retos}</SectionPill>
        <div className="mt-4 grid grid-cols-1 gap-4">
          {/* ... Retos ... */}
        </div>
      </div>
    </aside>
  );
};

export default Aside;