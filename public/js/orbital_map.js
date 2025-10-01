document.addEventListener('DOMContentLoaded', () => {
    const SVG_WIDTH = 500;
    const SVG_HEIGHT = 500;
    const SUN_RADIUS = 30;

    const MAX_ORBIT_AU = 1.7;
    const MAX_DISPLAY_RADIUS_PX = (SVG_WIDTH / 2) - SUN_RADIUS - 20;
    const AU_TO_PIXELS_SCALE = MAX_DISPLAY_RADIUS_PX / MAX_ORBIT_AU;

    const svg = document.getElementById('orbital-map-svg');
    const earthGroup = document.getElementById('earth-group');
    const marsGroup = document.getElementById('mars-group');
    const distanceKmEl = document.getElementById('distance-km');
    const distanceMillionsKmEl = document.getElementById('distance-millions-km');
    const earthOrbit = document.getElementById('earth-orbit');
    const marsOrbit = document.getElementById('mars-orbit');

    function generateOrbitPath(data, scaleFactor, svgWidth, svgHeight) {
        if (!data || data.length === 0) return "";
        const pathData = data.map((point, index) => {
            const x = point.x * scaleFactor + svgWidth / 2;
            const y = point.y * scaleFactor + svgHeight / 2;
            return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
        }).join(' ');
        return pathData;
    }

    async function fetchPlanetaryPositions() {
        try {
            const response = await fetch('api_get_planetary_positions.php');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const data = await response.json();
            updateMap(data);
        } catch (error) {
            console.error("Error fetching planetary positions:", error);
        }
    }
    
    async function fetchAllPositions() {
        try {
            const response = await fetch('earth_positions.json');
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            const earthData = await response.json();

            const response2 = await fetch('mars_positions.json');
            if (!response2.ok) {
                throw new Error(`HTTP error! status: ${response2.status}`);
            }
            const marsData = await response2.json();

            const earthPath = generateOrbitPath(earthData, AU_TO_PIXELS_SCALE, SVG_WIDTH, SVG_HEIGHT);
            const marsPath = generateOrbitPath(marsData, AU_TO_PIXELS_SCALE, SVG_WIDTH, SVG_HEIGHT);
            earthOrbit.setAttribute('d', earthPath);
            marsOrbit.setAttribute('d', marsPath);

        } catch (error) {
            console.error("Error fetching all positions:", error);
        }
    }

    function updateMap(data) {
        const { earth, mars, distance_au } = data;

        const earthX = earth.x * AU_TO_PIXELS_SCALE + SVG_WIDTH / 2;
        const earthY = earth.y * AU_TO_PIXELS_SCALE + SVG_HEIGHT / 2;
        const marsX = mars.x * AU_TO_PIXELS_SCALE + SVG_WIDTH / 2;
        const marsY = mars.y * AU_TO_PIXELS_SCALE + SVG_HEIGHT / 2;

        earthGroup.setAttribute('transform', `translate(${earthX - 16}, ${earthY - 16})`);
        marsGroup.setAttribute('transform', `translate(${marsX - 16}, ${marsY - 16})`);

        const distanceKm = distance_au * 149597870.7;
        const distanceMillionsKm = distanceKm / 1e6;
        distanceKmEl.textContent = distanceKm.toFixed(0);
        distanceMillionsKmEl.textContent = distanceMillionsKm.toFixed(2);
    }

    fetchPlanetaryPositions();
    fetchAllPositions();
});
