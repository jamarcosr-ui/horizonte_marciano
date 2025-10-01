import { useState, useEffect } from 'react';
import { getMartianDate } from './useMartianCalendar'; // We can still use the core conversion function

export const useMarsClock = () => {
  const [martianInfo, setMartianInfo] = useState(getMartianDate(new Date()));
  const [currentMTC, setCurrentMTC] = useState("");

  useEffect(() => {
    const updateClocks = () => {
      const now = new Date();
      const martianNow = getMartianDate(now);
      setMartianInfo(martianNow);
      setCurrentMTC(martianNow.martianTime);
    };

    const intervalId = setInterval(updateClocks, 1000);
    updateClocks(); // Initial call

    return () => clearInterval(intervalId);
  }, []);

  return { martianInfo, currentMTC };
};