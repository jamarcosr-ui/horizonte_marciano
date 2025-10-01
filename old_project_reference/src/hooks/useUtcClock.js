import { useState, useEffect } from 'react';

/**
 * A React hook to get the current UTC time, updated every second.
 * @returns {string} The current UTC time in HH:MM:SS format.
 */
export function useUtcClock() {
  const [time, setTime] = useState(getUtcTime());

  function getUtcTime() {
    const now = new Date();
    const hours = now.getUTCHours();
    const minutes = now.getUTCMinutes();
    const seconds = now.getUTCSeconds();
    const pad = (num) => String(num).padStart(2, '0');
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  useEffect(() => {
    const timerId = setInterval(() => {
      setTime(getUtcTime());
    }, 1000);

    return () => {
      clearInterval(timerId);
    };
  }, []);

  return time;
}