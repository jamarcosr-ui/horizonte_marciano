import React from 'react';
import { useMarsConverter } from '../hooks/useMarsConverter';
import SectionPill from '../components/SectionPill';
import { IconArrow } from '../components/Icons';
import { MONTH_NAMES } from '../hooks/useMarsConverter';

const ConverterPage = ({ T }) => {
  const {
    conversionMode,
    setConversionMode,
    handleConvert,
    earthYear,
    setEarthYear,
    earthMonth,
    setEarthMonth,
    earthDay,
    setEarthDay,
    earthTime,
    setEarthTime,
    convertedMartianDate,
    martianYear,
    setMartianYear,
    martianMonth,
    setMartianMonth,
    martianDay,
    setMartianDay,
    martianTime,
    setMartianTime,
    convertedEarthDate,
    getMonthLength
  } = useMarsConverter();

  return (
    <div className="container-page px-6 py-8 pt-32">
      <h1 className="text-4xl font-bold mb-8">{T.converter}</h1>
      <div className="">
        <div className="aside-card bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
          <SectionPill>{T.converter}</SectionPill>
          <button onClick={() => setConversionMode(conversionMode === 'earthToMars' ? 'marsToEarth' : 'earthToMars')} className="text-xs text-white/70 hover:text-white">
            Cambiar a {conversionMode === 'earthToMars' ? 'Marte a Tierra' : 'Tierra a Marte'}
          </button>
          <div className="mt-4 space-y-3">
            {conversionMode === 'marsToEarth' ? (
              <>
                <div>
                  <label htmlFor="martian-year" className="block text-xs text-white/70 mb-1">Año Marciano</label>
                  <input
                    type="number"
                    id="martian-year"
                    value={martianYear}
                    onChange={(e) => setMartianYear(parseInt(e.target.value, 10))}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="martian-month" className="block text-xs text-white/70 mb-1">Mes Marciano</label>
                  <select
                    id="martian-month"
                    value={martianMonth}
                    onChange={(e) => setMartianMonth(parseInt(e.target.value, 10))}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm appearance-none"
                  >
                    {MONTH_NAMES.map((month, index) => (
                      <option key={index} value={index}>{month.es}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="martian-day" className="block text-xs text-white/70 mb-1">Día Marciano (Sol)</label>
                  <input
                    type="number"
                    id="martian-day"
                    key={`martian-day-input-${martianYear}-${martianMonth}`}
                    max={getMonthLength(martianYear, martianMonth)}
                    value={martianDay}
                    onChange={(e) => setMartianDay(parseInt(e.target.value, 10))}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="martian-time" className="block text-xs text-white/70 mb-1">Hora Marciana (MTC)</label>
                  <input
                    type="time"
                    id="martian-time"
                    step="1"
                    value={martianTime}
                    onChange={(e) => setMartianTime(e.target.value)}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  onClick={handleConvert}
                  className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-full flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg">
                  Convertir a Terrestre <IconArrow className="h-4 w-4" />
                </button>
                {convertedEarthDate && (
                  <div className="pt-4 border-t border-white/10 text-center space-y-2">
                    <p className="text-xs text-white/70">Fecha Terrestre (UTC):</p>
                    <p className="text-xl font-bold text-orange-300">{convertedEarthDate.earthDate}</p>
                    <p className="text-xs text-white/70">Hora Terrestre (UTC):</p>
                    <p className="text-xl font-bold text-orange-300">{convertedEarthDate.earthTime}</p>
                  </div>
                )}
              </>
            ) : (
              <>
                <div>
                  <label htmlFor="earth-year" className="block text-xs text-white/70 mb-1">Año Terrestre</label>
                  <input
                    type="number"
                    id="earth-year"
                    value={earthYear}
                    onChange={(e) => setEarthYear(parseInt(e.target.value, 10))}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="earth-month" className="block text-xs text-white/70 mb-1">Mes Terrestre</label>
                  <input
                    type="number"
                    id="earth-month"
                    value={earthMonth}
                    onChange={(e) => setEarthMonth(parseInt(e.target.value, 10))}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="earth-day" className="block text-xs text-white/70 mb-1">Día Terrestre</label>
                  <input
                    type="number"
                    id="earth-day"
                    value={earthDay}
                    onChange={(e) => setEarthDay(parseInt(e.target.value, 10))}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="earth-time" className="block text-xs text-white/70 mb-1">Hora Terrestre (UTC, con segundos)</label>
                  <input
                    type="time"
                    id="earth-time"
                    step="1"
                    value={earthTime}
                    onChange={(e) => setEarthTime(e.target.value)}
                    className="w-full rounded-xl bg-black/40 border border-white/10 px-3 py-2 text-sm"
                  />
                </div>
                <button
                  onClick={handleConvert}
                  className="w-full bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-full flex items-center justify-center gap-2 transition-all duration-300 transform hover:scale-105 shadow-lg">
                  Convertir a Marciano <IconArrow className="h-4 w-4" />
                </button>
                {convertedMartianDate && (
                  <div className="pt-4 border-t border-white/10 text-center space-y-2">
                    <p className="text-xs text-white/70">Soles transcurridos desde el origen:</p>
                    <p className="text-xl font-bold text-orange-300">{convertedMartianDate.solTotal.toFixed(6)}</p>
                    <p className="text-xs text-white/70">Hora marciana: {convertedMartianDate.martianTime}</p>
                    <p className="text-xs text-white/70">Fecha marciana: Año {convertedMartianDate.martianYear}, Mes {convertedMartianDate.martianMonth + 1}, Día {convertedMartianDate.martianDay}</p>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConverterPage;