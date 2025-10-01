import React from 'react';
import { usePlanetaryPositions } from '../hooks/usePlanetaryPositions';

const SVG_WIDTH = 500;
const SVG_HEIGHT = 500;
const SUN_RADIUS = 30;

const MAX_ORBIT_KM = 250 * 1e6;
const MAX_DISPLAY_RADIUS_PX = (SVG_WIDTH / 2) - SUN_RADIUS - 20;
const KM_TO_PIXELS_SCALE = MAX_DISPLAY_RADIUS_PX / MAX_ORBIT_KM;

// Helper function to generate SVG path data from orbital points
const generateOrbitPath = (data, scaleFactor, svgWidth, svgHeight) => {
  if (!data || data.length === 0) return "";

  const pathData = data.map((point, index) => {
    const x = point.x * scaleFactor + svgWidth / 2;
    const y = point.y * scaleFactor + svgHeight / 2;
    return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  return pathData; // Do not close the path automatically
};

const OrbitalMap = () => {
  const { currentPositions, planetData, loading } = usePlanetaryPositions();

  if (loading) {
    return <div>Loading celestial map...</div>;
  }

  if (!currentPositions || !planetData || !currentPositions.tierra || !currentPositions.marte || !planetData.tierra || !planetData.marte) {
    return <div>Error loading planetary positions.</div>;
  }

  const tierraPath = generateOrbitPath(planetData.tierra, KM_TO_PIXELS_SCALE, SVG_WIDTH, SVG_HEIGHT);
  const martePath = generateOrbitPath(planetData.marte, KM_TO_PIXELS_SCALE, SVG_WIDTH, SVG_HEIGHT);

  const tierraX = currentPositions.tierra.x * KM_TO_PIXELS_SCALE + SVG_WIDTH / 2;
  const tierraY = currentPositions.tierra.y * KM_TO_PIXELS_SCALE + SVG_HEIGHT / 2;
  const marteX = currentPositions.marte.x * KM_TO_PIXELS_SCALE + SVG_WIDTH / 2;
  const marteY = currentPositions.marte.y * KM_TO_PIXELS_SCALE + SVG_HEIGHT / 2;

  const dx = currentPositions.tierra.x - currentPositions.marte.x;
  const dy = currentPositions.tierra.y - currentPositions.marte.y;
  const dz = currentPositions.tierra.z - currentPositions.marte.z;
  const distanceKm = Math.sqrt(dx * dx + dy * dy + dz * dz);
  const distanceMillionsKm = distanceKm / 1e6;

  return (
    <div className="relative w-full max-w-2xl mx-auto aspect-square">
      <svg viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`} className="w-full h-full">
        <defs>
          <filter id="planetGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="blur" />
            <feFlood floodColor="white" floodOpacity="0.8" result="color" />
            <feComposite in="color" in2="blur" operator="in" result="glow" />
            <feMerge>
              <feMergeNode in="glow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="infoBubbleGlow" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="shadowBlurOuter" />
            <feOffset dx="0" dy="0" in="shadowBlurOuter" result="shadowOffsetOuter" />
            <feFlood floodColor="white" floodOpacity="0.3" result="shadowColor" />
            <feComposite in="shadowColor" in2="shadowOffsetOuter" operator="in" result="shadow" />
            <feMerge>
              <feMergeNode in="shadow" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <path id="tierra-orbit" d={tierraPath} fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
          <path id="marte-orbit" d={martePath} fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
        </defs>
        <use href="#tierra-orbit" />
        <use href="#marte-orbit" />
        <circle cx={SVG_WIDTH / 2} cy={SVG_HEIGHT / 2} r={SUN_RADIUS} fill="#FFD700" className="sun-pulse" filter="url(#planetGlow)" />
        <g>
          <image href="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4NCiAgPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiM0QTkwRTIiLz4gPCEtLSAgT2NlYW4gLS0+DQogIDxwYXRoIGQ9Ik0gMTggOCBMIDE1IDUgTCAxMCA3IEwgOCAxMiBMIDEwIDE1IEwgMTUgMTggTCAyMCAxNiBMIDIyIDEyIEwgMTggOCBaIiBmaWxsPSIjMjhBNzQ1Ii8+IDwhLS0gR3JlZW4gY29udGluZW50IChFdXJvcGgpIC0tPg0KICA8cGF0aCBkPSJNIDI1IDIwIEMgMjggMTggMzAgMjIgMjggMjUgQyAyNiAyOCAyMiAyNiAyNSAyMCBaIiBmaWxsPSIjOEI0NTEzIi8+IDwhLS0gQW5vdGhlciBsYW5kbWFzcyAtLT4NCjwvc3ZnPg==" x={tierraX - 16} y={tierraY - 16} height="32" width="32" className="planet-earth" filter="url(#planetGlow)" />
          <g transform={`translate(${tierraX + 25}, ${tierraY - 20})`}>
            <rect x="0" y="0" width="90" height="45" rx="10" ry="10" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" filter="url(#infoBubbleGlow)" />
            <path d="M10 45 L20 45 L15 55 Z" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
            <text x="10" y="20" fill="white" fontSize="14" fontFamily="monospace">Tierra</text>
            <text x="10" y="38" fill="white" fontSize="12" fontFamily="monospace">({29.78} km/s)</text>
          </g>
        </g>
        <g>
          <image href="data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMzIiIGhlaWdodD0iMzIiIHZpZXdCb3g9IjAgMCAzMiAzMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj4NCiAgPGNpcmNsZSBjeD0iMTYiIGN5PSIxNiIgcj0iMTYiIGZpbGw9IiNGRjQ1MDAiLz4gPCEtLSAgQnJpZ2h0ZXIgTWFycyBiYXNlIGNvbG9yIC0tPg0KICA8cGF0aCBkPSJNIDggOCBDIDEwIDUgMTUgNSAxOCA4IEMgMjAgMTEgMTggMTUgMTUgMTggQyAxMiAyMSA4IDE4IDggOCBaIiBmaWxsPSIjNEEwNDAwIi8+DQogIDxwYXRoIGQ9Ik0gMjAgMTAgQyAyMiAxMiAyNSAxNSAyMiAxOCBDIDE5IDIxIDE2IDE4IDIwIDEwIFoiIGZpbGw9IiM0QTE0MDAiLz4NCjwvc3ZnPg==" x={marteX - 16} y={marteY - 16} height="32" width="32" className="planet-mars" filter="url(#planetGlow)" />
          <g transform={`translate(${marteX + 25}, ${marteY - 20})`}>
            <rect x="0" y="0" width="90" height="45" rx="10" ry="10" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" filter="url(#infoBubbleGlow)" />
            <path d="M10 45 L20 45 L15 55 Z" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
            <text x="10" y="20" fill="white" fontSize="14" fontFamily="monospace">Marte</text>
            <text x="10" y="38" fill="white" fontSize="12" fontFamily="monospace">({24.08} km/s)</text>
          </g>
        </g>
      </svg>
      <div className="absolute top-4 left-1/2 -translate-x-1/2 p-3 rounded-lg text-white text-sm z-10" style={{ backgroundColor: 'rgba(0, 0, 0, 0.7)', border: '1px solid #888888', boxShadow: '0 0 8px rgba(255, 255, 255, 0.3)', fontFamily: 'monospace' }}>
        <p>Distancia entre Tierra y Marte: {distanceKm.toFixed(3)} km ({distanceMillionsKm.toFixed(2)} millones de km)</p>
      </div>
    </div>
  );
};

export default OrbitalMap;
