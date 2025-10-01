
import { useState, useEffect } from 'react';

/**
 * Calculates the current Mars Coordinated Time (MTC).
 * @returns {Date} The current MTC as a Date object.
 */
function getCoordinatedMarsTime() {
  const now = new Date();
  
  // Julian Date calculation
  const jd_ut = 2440587.5 + (now.getTime() / 86400000);
  const jd_tt = jd_ut + (37 + 32.184) / 86400;
  const j2000 = jd_tt - 2451545.0;
  
  // Mars Sol Date (MSD)
  const msd = (((j2000 - 4.5) / 1.027491252) + 44796.0 - 0.00096);
  
  // Coordinated Mars Time (MTC)
  const mtc_hours = (msd * 24) % 24;
  
  const hours = Math.floor(mtc_hours);
  const minutes = Math.floor((mtc_hours * 60) % 60);
  const seconds = Math.floor((mtc_hours * 3600) % 60);

  // Return as a string, easier to format on the component
  const pad = (num) => String(num).padStart(2, '0');
  return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
}

/**
 * A React hook to get the current Mars Coordinated Time (MTC), updated every second.
 * @returns {string} The current MTC time in HH:MM:SS format.
 */
export function useMtcClock() {
  const [time, setTime] = useState(getCoordinatedMarsTime());

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(getCoordinatedMarsTime());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []);

  return time;
}
