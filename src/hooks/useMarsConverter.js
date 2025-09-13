// Este hook se encarga exclusivamente de la lógica del conversor de fechas.
import { useState, useEffect } from 'react';

// --- Lógica Central Duplicada ---
const EARTH_EPOCH = new Date('1955-04-11T19:21:30Z');
const SOL_TO_EARTH_DAY_RATIO = 1.0274912527;

export const MONTH_NAMES = [
  { es: 'Acidalo', en: 'Acidalia', abbr: 'ACI' },
  { es: 'Curioso', en: 'Curiosity', abbr: 'CUR' },
  { es: 'Deimo', en: 'Deimos', abbr: 'DEI' },
  { es: 'Elyso', en: 'Elysium', abbr: 'ELY' },
  { es: 'Galo', en: 'Galle', abbr: 'GAL' },
  { es: 'Hespero', en: 'Hesperia', abbr: 'HES' },
  { es: 'Isido', en: 'Isidis', abbr: 'ISI' },
  { es: 'Korolo', en: 'Korolev', abbr: 'KOR' },
  { es: 'Luno', en: 'Lunae', abbr: 'LUN' },
  { es: 'Marinero', en: 'Mariner', abbr: 'MAR' },
  { es: 'Nilo', en: 'Nili', abbr: 'NIL' },
  { es: 'Oppo', en: 'Opportunity', abbr: 'OPP' },
  { es: 'Phobo', en: 'Phobos', abbr: 'PHO' },
  { es: 'Ravo', en: 'Ravi', abbr: 'RAV' },
  { es: 'Schiapo', en: 'Schiaparelli', abbr: 'SCH' },
  { es: 'Tharso', en: 'Tharsis', abbr: 'THA' },
  { es: 'Utopo', en: 'Utopia', abbr: 'UTO' },
  { es: 'Vikingo', en: 'Viking', abbr: 'VIK' },
];

export const getYearLength = (year) => {
  let length = 668;
  if (year % 2 !== 0) length += 1;
  if (year % 11 === 0) length += 1;
  if (year % 800 === 0) length += 1;
  return length;
};

export const getMonthLength = (year, monthIndex) => {
  let length = 37;
  if (monthIndex === 4 || monthIndex === 13) length += 1;
  if (year % 2 !== 0 && monthIndex === 9) length += 1;
  if (year % 11 === 0 && monthIndex === 0) length += 1;
  return length;
};

export const getMartianDate = (earthDateUTC) => {
  const msSinceEpoch = earthDateUTC.getTime() - EARTH_EPOCH.getTime();
  const earthDaysSinceEpoch = msSinceEpoch / (1000 * 60 * 60 * 24);
  const solTotal = earthDaysSinceEpoch / SOL_TO_EARTH_DAY_RATIO;
  let currentSol = solTotal;
  let martianYear = 1;
  while (currentSol >= getYearLength(martianYear)) {
    currentSol -= getYearLength(martianYear);
    martianYear++;
  }
  if (solTotal < 0) {
    currentSol = 0;
    martianYear = 1;
  }
  const solOfYear = Math.floor(currentSol) + 1;
  let martianMonthIndex = 0;
  let solsInPreviousMonths = 0;
  while (solOfYear > solsInPreviousMonths + getMonthLength(martianYear, martianMonthIndex)) {
    solsInPreviousMonths += getMonthLength(martianYear, martianMonthIndex);
    martianMonthIndex++;
  }
  const martianDay = solOfYear - solsInPreviousMonths;
  const solFraction = solTotal - Math.floor(solTotal);
  const totalSecondsMTC = Math.round(solFraction * 24 * 3600);
  const hoursMTC = Math.floor(totalSecondsMTC / 3600);
  const minutesMTC = Math.floor((totalSecondsMTC % 3600) / 60);
  const secondsMTC = Math.round((solFraction * 24 * 3600) % 60);
  const martianTime = `${String(hoursMTC).padStart(2, '0')}:${String(minutesMTC).padStart(2, '0')}:${String(secondsMTC).padStart(2, '0')}`;
  return {
    solTotal,
    martianTime,
    martianYear,
    martianMonth: martianMonthIndex,
    martianDay,
  };
};

export const getSolsSinceMartianEpoch = (year, monthIndex, day) => {
  let totalSols = 0;
  for (let y = 1; y < year; y++) {
    totalSols += getYearLength(y);
  }
  for (let m = 0; m < monthIndex; m++) {
    totalSols += getMonthLength(year, m);
  }
  totalSols += day - 1;
  return totalSols;
};

export const getEarthDate = (martianYear, martianMonthIndex, martianDay, martianTime) => {
  let solsInPreviousYears = 0;
  for (let y = 1; y < martianYear; y++) {
    solsInPreviousYears += getYearLength(y);
  }
  let solsInPreviousMonths = 0;
  for (let m = 0; m < martianMonthIndex; m++) {
    solsInPreviousMonths += getMonthLength(martianYear, m);
  }
  const solOfYear = solsInPreviousMonths + martianDay - 1;
  const solTotal = solsInPreviousYears + solOfYear;
  const [hours, minutes, seconds] = martianTime.split(':').map(Number);
  const solFraction = (hours * 3600 + minutes * 60 + seconds) / (24 * 3600);
  const totalSolsSinceEpoch = solTotal + solFraction;
  const earthDaysSinceEpoch = totalSolsSinceEpoch * SOL_TO_EARTH_DAY_RATIO;
  const earthDateUTC = new Date(EARTH_EPOCH.getTime() + earthDaysSinceEpoch * 24 * 60 * 60 * 1000);
  return {
    earthDate: earthDateUTC.toISOString().slice(0, 10),
    earthTime: earthDateUTC.toISOString().slice(11, 19),
  };
};

export const useMarsConverter = () => {
  const today = new Date();
  const [earthYear, setEarthYear] = useState(today.getFullYear());
  const [earthMonth, setEarthMonth] = useState(today.getMonth() + 1);
  const [earthDay, setEarthDay] = useState(today.getDate());
  const [earthTime, setEarthTime] = useState('12:00:00');
  const [convertedMartianDate, setConvertedMartianDate] = useState(null);
  const [martianYear, setMartianYear] = useState(1);
  const [martianMonth, setMartianMonth] = useState(0);
  const [martianDay, setMartianDay] = useState(1);
  const [martianTime, setMartianTime] = useState('12:00:00');
  const [convertedEarthDate, setConvertedEarthDate] = useState(null);
  const [conversionMode, setConversionMode] = useState('earthToMars');

  const handleConvert = () => {
    if (conversionMode === 'earthToMars') {
      const d = new Date(Date.UTC(earthYear, earthMonth - 1, earthDay, ...earthTime.split(':').map(Number)));
      if (isNaN(d.getTime())) {
        setConvertedMartianDate({ error: "Invalid Date" });
        return;
      }
      setConvertedMartianDate(getMartianDate(d));
    } else {
      const earthInfo = getEarthDate(martianYear, martianMonth, martianDay, martianTime);
      setConvertedEarthDate(earthInfo);
    }
  };

  useEffect(() => {
    const maxDays = getMonthLength(martianYear, martianMonth);
    if (martianDay > maxDays) {
      setMartianDay(maxDays);
    }
  }, [martianYear, martianMonth, martianDay]);

  return {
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
    getMonthLength,
  };
};