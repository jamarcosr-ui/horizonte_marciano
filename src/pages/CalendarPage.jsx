import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SectionPill from '../components/SectionPill';
import {
  MONTH_NAMES,
  getMonthLength,
  getSolsSinceMartianEpoch,
  getEarthDate,
  getEarthDateObject,
  getMartianDate
} from '../hooks/useMarsConverter';
import { isCoincidenceDay, getCoincidenceTime } from '../hooks/useCoincidence';
import { useMartianCalendar } from '../hooks/useMartianCalendar';

// Helper to format a date object to 'YYYY-MM-DD' string
const toYYYYMMDD = (date) => date.toISOString().split('T')[0];

const Calendar = ({ year, month, day, currentMartianYear, currentMartianMonth, goToNextMonth, goToPreviousMonth, goToNextYear, goToPreviousYear, onSolClick, selectedMartianDate, eventsByDate }) => {
  const solsInMonth = getMonthLength(year, month);
  const firstSolOfMonthTotal = getSolsSinceMartianEpoch(year, month, 1);
  const startOffset = firstSolOfMonthTotal % 7;
  const sols = Array.from({ length: solsInMonth }, (_, i) => i + 1);

  const renderSols = () => {
    const emptySols = Array.from({ length: startOffset }, (_, i) => (
      <div key={`empty-${i}`} className={`h-24 p-1 border-t border-l border-white/10`}></div>
    ));
    const solElements = sols.map((sol) => {
      const earthDate = getEarthDateObject(year, month, sol);
      const earthDateString = toYYYYMMDD(earthDate);
      const isCoincidence = isCoincidenceDay(earthDate);
      const hasEvents = eventsByDate.has(earthDateString);

      return (
        <div
          key={sol}
          className={`h-24 p-1 border-t border-l border-white/10 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 relative
            ${sol === day && year === currentMartianYear && month === currentMartianMonth ? 'bg-brand text-white' : 'hover:bg-white/10'}
            ${selectedMartianDate && selectedMartianDate.year === year && selectedMartianDate.month === month && selectedMartianDate.sol === sol ? 'ring-2 ring-brand-light' : ''}
            ${isCoincidence ? 'bg-green-500/20' : ''}
            ${hasEvents ? 'bg-orange-500/20' : ''}
          `}
          onClick={() => onSolClick(year, month, sol)}
          title={isCoincidence ? "Día de coincidencia horaria" : ""}
        >
          <span className={`text-2xl font-bold`}>{sol}</span>
        </div>
      );
    });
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
        <h3 className="text-4xl font-bold text-center">{MONTH_NAMES[month] ? MONTH_NAMES[month].es : ''}<br/>Año {year}</h3>
        <div className="flex items-center gap-1">
          <button onClick={goToNextMonth} className="p-1 rounded-full hover:bg-white/10" title="Mes siguiente"><svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg></button>
          <button onClick={goToNextYear} className="p-1 rounded-full hover:bg-white/10" title="Año siguiente"><svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg></button>
        </div>
      </div>
      <div className={`grid grid-cols-7 text-center text-xs sm:text-sm text-white/70`}>
        {dayNames.map((name) => (<div key={name} className="p-1 border-t border-l border-white/10">{name}</div>))}
      </div>
      <div className="grid grid-cols-7">{renderSols()}</div>
    </div>
  );
};

const CalendarPage = ({ T }) => {
  const { martianInfo } = useMartianCalendar(); // For live current day highlight
  const [initialMartianInfo] = useState(() => getMartianDate(new Date()));
  
  const [calendarYear, setCalendarYear] = useState(initialMartianInfo.martianYear);
  const [calendarMonth, setCalendarMonth] = useState(initialMartianInfo.martianMonth);
  const [selectedMartianDate, setSelectedMartianDate] = useState(null);
  const [convertedEarthDateRange, setConvertedEarthDateRange] = useState(null);
  const [coincidenceTime, setCoincidenceTime] = useState(null);
  
  const isInitialized = useRef(false);

  // State for events
  const [eventsByDate, setEventsByDate] = useState(new Map());
  const [selectedDayEvents, setSelectedDayEvents] = useState([]);
  const [isLoadingEvents, setIsLoadingEvents] = useState(false);

  useEffect(() => {
    // Set the flag once the component has mounted and states are initialized
    isInitialized.current = true;
  }, []);

  // Fetch events when calendar month/year changes
  useEffect(() => {
    if (!isInitialized.current) return;

    const fetchEventsForMonth = async () => {
      setIsLoadingEvents(true);
      const firstDay = getEarthDateObject(calendarYear, calendarMonth, 1);
      const lastSol = getMonthLength(calendarYear, calendarMonth);
      const lastDay = getEarthDateObject(calendarYear, calendarMonth, lastSol);

      const startDate = toYYYYMMDD(firstDay);
      const endDate = toYYYYMMDD(lastDay);

      try {
        const response = await axios.get(`${import.meta.env.VITE_API_URL}/api/events?startDate=${startDate}&endDate=${endDate}`);
        const events = response.data;
        const eventsMap = new Map();
        events.forEach(event => {
          const eventDate = event.event_date.split('T')[0]; // Ensure we only use the date part
          if (!eventsMap.has(eventDate)) {
            eventsMap.set(eventDate, []);
          }
          eventsMap.get(eventDate).push(event);
        });
        setEventsByDate(eventsMap);
      } catch (error) {
        console.error("Error fetching events:", error);
        setEventsByDate(new Map()); // Clear on error
      } finally {
        setIsLoadingEvents(false);
      }
    };

    fetchEventsForMonth();
  }, [calendarYear, calendarMonth]);

  const goToNextMonth = () => {
    if (calendarMonth === 17) {
      setCalendarYear(prevYear => prevYear + 1);
      setCalendarMonth(0);
    } else {
      setCalendarMonth(prevMonth => prevMonth + 1);
    }
  };
  const goToPreviousMonth = () => {
    if (calendarMonth === 0) {
      setCalendarYear(prevYear => prevYear - 1);
      setCalendarMonth(17);
    } else {
      setCalendarMonth(prevMonth => prevMonth - 1);
    }
  };
  const goToNextYear = () => setCalendarYear(y => y + 1);
  const goToPreviousYear = () => setCalendarYear(y => (y > 1 ? y - 1 : 1));

  const handleSolClick = (year, month, sol) => {
    setSelectedMartianDate({ year, month, sol });
    setCoincidenceTime(null);
    setSelectedDayEvents([]); // Clear previous day's events

    const earthDate = getEarthDateObject(year, month, sol);
    const earthDateString = toYYYYMMDD(earthDate);

    if (eventsByDate.has(earthDateString)) {
      setSelectedDayEvents(eventsByDate.get(earthDateString));
    }

    const earthInfoStart = getEarthDate(year, month, sol, "00:00:00");
    const earthInfoEnd = getEarthDate(year, month, sol, "23:59:59");
    setConvertedEarthDateRange({ start: `${earthInfoStart.earthDate} ${earthInfoStart.earthTime}`, end: `${earthInfoEnd.earthDate} ${earthInfoEnd.earthTime}` });

    const coincidenceDate = getCoincidenceTime(earthDate);
    if (coincidenceDate) {
      const timeString = coincidenceDate.toUTCString().match(/(\d{2}:\d{2}:\d{2})/)[0];
      setCoincidenceTime(timeString);
    }
  };

  if (!martianInfo || !initialMartianInfo) return null;

  return (
    <section className={`section scroll-offset-header pt-20`}>
      <SectionPill>{T.calendarTitle}</SectionPill>
      <div className="mt-4">
        <Calendar
          year={calendarYear}
          month={calendarMonth}
          day={martianInfo.martianDay}
          currentMartianYear={martianInfo.martianYear}
          currentMartianMonth={martianInfo.martianMonth}
          goToNextMonth={goToNextMonth}
          goToPreviousMonth={goToPreviousMonth}
          goToNextYear={goToNextYear}
          goToPreviousYear={goToPreviousYear}
          onSolClick={handleSolClick}
          selectedMartianDate={selectedMartianDate}
          eventsByDate={eventsByDate}
        />
        {selectedMartianDate && (
          <div className="mt-4 p-4 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl space-y-4">
            {/* Date Conversion Info */}
            <div>
              <p className="text-lg font-bold">Sol {selectedMartianDate.sol} de {MONTH_NAMES[selectedMartianDate.month].es}, Año {selectedMartianDate.year}</p>
              <p className="text-md text-white/70">Corresponde a (UTC):</p>
              <p className="text-sm text-white/70">{convertedEarthDateRange.start} - {convertedEarthDateRange.end}</p>
            </div>

            {/* Events Info */}
            {selectedDayEvents.length > 0 && (
              <div className="pt-4 border-t border-orange-500/30">
                <h4 className="text-md font-bold text-orange-400 mb-2">Eventos de este día:</h4>
                <ul className="space-y-2">
                  {selectedDayEvents.map(event => (
                    <li key={event.id} className="text-left">
                      <p className="font-semibold">{event.titulo}</p>
                      <p className="text-sm text-white/70">Tipo: {event.tipo_evento}</p>
                      {event.mission_id && event.mission_name_es && (
                        <p className="text-sm text-white/70 mt-1">
                          Misión: <a href={`/missions/${event.mission_id}`} className="text-blue-400 hover:underline">{event.mission_name_es}</a>
                        </p>
                      )}
                      {event.news_id && event.news_title_es && (
                        <p className="text-sm text-white/70 mt-1">
                          Noticia: <a href={`/news/${event.news_id}`} className="text-blue-400 hover:underline">{event.news_title_es}</a>
                        </p>
                      )}
                      {event.descripcion && <p className="mt-2 text-sm text-white/80">{event.descripcion}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Coincidence Info */}
            {coincidenceTime && (
              <div className="pt-4 border-t border-green-500/30">
                <p className="text-md font-bold text-green-400">¡Día de Coincidencia Horaria!</p>
                <p className="text-sm text-white/80">La hora coincide exactamente a las:</p>
                <p className="text-xl font-mono text-green-300">{coincidenceTime}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};

CalendarPage.displayName = 'CalendarPage';
export default CalendarPage;