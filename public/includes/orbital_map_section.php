<!-- Orbital Map Section -->
<section id="orbital-map-section" class="py-16 bg-gray-900 text-white">
    <div class="container mx-auto px-4">
        <h2 class="text-3xl font-bold text-center mb-8">Mapa Orbital</h2>
        <div class="relative w-full max-w-2xl mx-auto aspect-square">
            <svg id="orbital-map-svg" viewBox="0 0 500 500" class="w-full h-full">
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
                    <path id="earth-orbit" d="" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
                    <path id="mars-orbit" d="" fill="none" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
                </defs>
                <use href="#earth-orbit" />
                <use href="#mars-orbit" />
                <circle cx="250" cy="250" r="30" fill="#FFD700" class="sun-pulse" filter="url(#planetGlow)" />
                
                <!-- Earth -->
                <g id="earth-group">
                    <image href="images/earth.svg" x="0" y="0" height="32" width="32" class="planet-earth" filter="url(#planetGlow)" />
                    <g transform="translate(25, -20)">
                        <rect x="0" y="0" width="90" height="45" rx="10" ry="10" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" filter="url(#infoBubbleGlow)" />
                        <path d="M10 45 L20 45 L15 55 Z" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
                        <text x="10" y="20" fill="white" fontSize="14" fontFamily="monospace">Tierra</text>
                        <text x="10" y="38" fill="white" fontSize="12" fontFamily="monospace">(29.78 km/s)</text>
                    </g>
                </g>

                <!-- Mars -->
                <g id="mars-group">
                    <image href="images/mars.svg" x="0" y="0" height="32" width="32" class="planet-mars" filter="url(#planetGlow)" />
                    <g transform="translate(25, -20)">
                        <rect x="0" y="0" width="90" height="45" rx="10" ry="10" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" filter="url(#infoBubbleGlow)" />
                        <path d="M10 45 L20 45 L15 55 Z" fill="#333333" stroke="rgba(255, 255, 255, 0.2)" strokeWidth="1" />
                        <text x="10" y="20" fill="white" fontSize="14" fontFamily="monospace">Marte</text>
                        <text x="10" y="38" fill="white" fontSize="12" fontFamily="monospace">(24.08 km/s)</text>
                    </g>
                </g>
            </svg>
            <div id="distance-info" class="absolute top-4 left-1/2 -translate-x-1/2 p-3 rounded-lg text-white text-sm z-10" style="background-color: rgba(0, 0, 0, 0.7); border: 1px solid #888888; box-shadow: 0 0 8px rgba(255, 255, 255, 0.3); font-family: monospace;">
                <p>Distancia entre Tierra y Marte: <span id="distance-km">...</span> km (<span id="distance-millions-km">...</span> millones de km)</p>
            </div>
        </div>
    </div>
</section>
