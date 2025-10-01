
// hooks/useMartianCalendar.js
import { useState, useEffect } from 'react';
import { getMartianDate } from './useMarsConverter'; // Importar la lógica centralizada

// Hook para el reloj principal que se muestra en la UI
export const useMartianCalendar = () => {
  const [martianInfo, setMartianInfo] = useState(getMartianDate(new Date()));

  useEffect(() => {
    const intervalId = setInterval(() => {
      setMartianInfo(getMartianDate(new Date()));
    }, 1000);

    return () => clearInterval(intervalId);
  }, []);

  return { martianInfo };
};

// Re-exportar funciones comunes para no romper otras importaciones
export { MONTH_NAMES, getMonthLength, getSolsSinceMartianEpoch } from './useMarsConverter';
