
import { useMtcClock } from '../hooks/useMtcClock';
import { useUtcClock } from '../hooks/useUtcClock';

const MtcClock = () => {
  const mtcTime = useMtcClock();
  const utcTime = useUtcClock();

  return (
    <div className="text-center space-y-4">
      <div>
        <p className="text-lg font-medium text-white/80">Tiempo Coordinado de Marte (MTC)</p>
        <p className="text-5xl font-mono tracking-widest text-brand-light">{mtcTime}</p>
      </div>
      <div>
        <p className="text-lg font-medium text-white/80">Tiempo Universal Coordinado (UTC)</p>
        <p className="text-5xl font-mono tracking-widest text-brand-light">{utcTime}</p>
      </div>
    </div>
  );
};

export default MtcClock;
