import React, { useState, useRef, useEffect } from 'react';
import SectionPill from './SectionPill';
import { MONTH_NAMES, getMonthLength, getSolsSinceMartianEpoch, getEarthDate } from '../hooks/useMartianCalendar';

const Calendar = ({ year, month, day, currentMartianYear, currentMartianMonth, goToNextMonth, goToPreviousMonth, goToNextYear, goToPreviousYear, onSolClick, selectedMartianDate, isAside }) => {
  const solsInMonth = getMonthLength(year, month);
  const firstSolOfMonthTotal = getSolsSinceMartianEpoch(year, month, 1);
  const startOffset = firstSolOfMonthTotal % 7;
  const sols = Array.from({ length: solsInMonth }, (_, i) => i + 1);

  const renderSols = () => {
    const emptySols = Array.from({ length: startOffset }, (_, i) => (
      <div key={`empty-${i}`} className={`${isAside ? 'h-10' : 'h-24'} p-1 border-t border-l border-white/10`}></div>
    ));
    const solElements = sols.map((sol) => (
      <div
        key={sol}
        className={`${isAside ? 'h-10 text-xs' : 'h-24'} p-1 border-t border-l border-white/10 flex flex-col items-center justify-center cursor-pointer transition-all duration-200
          ${sol === day && year === currentMartianYear && month === currentMartianMonth ? 'bg-brand text-white' : 'hover:bg-white/10'}
          ${selectedMartianDate && selectedMartianDate.year === year && selectedMartianDate.month === month && selectedMartianDate.sol === sol ? 'ring-2 ring-brand-light' : ''}
        `}
        onClick={() => onSolClick(year, month, sol)}
      >
        <span className={`${isAside ? 'text-sm' : 'text-2xl'} font-bold`}>{sol}</span>
      </div>
    ));
    return [...emptySols, ...solElements];
  };

  const dayNames = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

  return (
    <div className="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-4">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-1">
          <button onClick={goToPreviousYear} disabled={year === 1} className="p-1 rounded-full hover:bg-white/10 disabled:opacity-50" title="Año anterior"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" /></svg></button>
          <button onClick={goToPreviousMonth} disabled={year === 1 && month === 0} className="p-1 rounded-full hover:bg-white/10 disabled:opacity-50" title="Mes anterior"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg></button>
        </div>
        <h3 className="text-md font-bold text-center">{MONTH_NAMES[month] ? MONTH_NAMES[month].es : ''}<br/>Año {year}</h3>
        <div className="flex items-center gap-1">
          <button onClick={goToNextMonth} className="p-1 rounded-full hover:bg-white/10" title="Mes siguiente"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
          <button onClick={goToNextYear} className="p-1 rounded-full hover:bg-white/10" title="Año siguiente"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg></button>
        </div>
      </div>
      <div className={`grid grid-cols-7 text-center text-xs ${isAside ? '' : 'sm:text-sm'} text-white/70`}>
        {dayNames.map((name) => (<div key={name} className="p-1 border-t border-l border-white/10">{name}</div>))}
      </div>
      <div className="grid grid-cols-7">{renderSols()}</div>
    </div>
  );
};

const CalendarSection = React.forwardRef(({ T, currentMartianDate, isAside = false }, ref) => {
  const [calendarYear, setCalendarYear] = useState(currentMartianDate ? currentMartianDate.martianYear : 1);
  const [calendarMonth, setCalendarMonth] = useState(currentMartianDate ? currentMartianDate.martianMonth : 0);
  const [selectedMartianDate, setSelectedMartianDate] = useState(null);
  const [convertedEarthDateRange, setConvertedEarthDateRange] = useState(null);

  useEffect(() => {
    if (currentMartianDate) {
      setCalendarYear(currentMartianDate.martianYear);
      setCalendarMonth(currentMartianDate.martianMonth);
    }
  }, [currentMartianDate]);

  const goToNextMonth = () => setCalendarMonth(prev => prev === 17 ? (setCalendarYear(y => y + 1), 0) : prev + 1);
  const goToPreviousMonth = () => setCalendarMonth(prev => prev === 0 ? (setCalendarYear(y => y - 1), 17) : prev - 1);
  const goToNextYear = () => setCalendarYear(y => y + 1);
  const goToPreviousYear = () => setCalendarYear(y => (y > 1 ? y - 1 : 1));

  const handleSolClick = (year, month, sol) => {
    setSelectedMartianDate({ year, month, sol });
    const earthInfoStart = getEarthDate(year, month, sol, "00:00:00");
    const earthInfoEnd = getEarthDate(year, month, sol, "23:59:59");
    setConvertedEarthDateRange({ start: `${earthInfoStart.earthDate} ${earthInfoStart.earthTime}`, end: `${earthInfoEnd.earthDate} ${earthInfoEnd.earthTime}` });
  };

  if (!currentMartianDate) return null;

  return (
    <section ref={ref} className={`section ${isAside ? '' : 'scroll-offset-header'}`}>
      <SectionPill>{T.calendarTitle}</SectionPill>
      <div className="mt-4">
        <Calendar
          year={calendarYear}
          month={calendarMonth}
          day={currentMartianDate.martianDay}
          currentMartianYear={currentMartianDate.martianYear}
          currentMartianMonth={currentMartianDate.martianMonth}
          goToNextMonth={goToNextMonth}
          goToPreviousMonth={goToPreviousMonth}
          goToNextYear={goToNextYear}
          goToPreviousYear={goToPreviousYear}
          onSolClick={handleSolClick}
          selectedMartianDate={selectedMartianDate}
          isAside={isAside}
        />
        {selectedMartianDate && !isAside && (
          <div className="mt-4 p-4 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl text-center">
            <p className="text-lg font-bold">Sol {selectedMartianDate.sol} de {MONTH_NAMES[selectedMartianDate.month].es}, Año {selectedMartianDate.year}</p>
            <p className="text-md text-white/70">Corresponde a (UTC):</p>
            <p className="text-md text-white/70">{convertedEarthDateRange.start} - {convertedEarthDateRange.end}</p>
          </div>
        )}
      </div>
    </section>
  );
});

CalendarSection.displayName = 'CalendarSection';
export default CalendarSection;