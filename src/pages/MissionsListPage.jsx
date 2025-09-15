import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

const MissionsListPage = ({ T, lang }) => {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 9;
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchMissions = async () => {
      setLoading(true);
      setError(null); // Clear previous errors
      try {
        let url = `${import.meta.env.VITE_API_URL}/missions?page=${page}&limit=${limit}`;
        if (searchTerm) {
          url += `&search=${searchTerm}`;
        }

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setMissions(data.missions || []);
        setTotalPages(Math.ceil(data.total / limit));
      } catch (error) {
        setError(error.message);
        console.error("Error fetching missions:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMissions();
  }, [page, searchTerm]); // Add searchTerm to dependencies

  if (loading) {
    return <div className="container-page px-6 py-8 pt-32 text-center">Cargando misiones...</div>;
  }

  if (error) {
    return <div className="container-page px-6 py-8 pt-32 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container-page px-6 py-8 pt-32">
      <h1 className="text-4xl font-bold mb-8">{T.missions}</h1>

      <div className="mb-8 flex justify-center">
        <input
          type="text"
          placeholder="Buscar misiones..."
          className="w-full sm:w-1/2 p-2 rounded-md bg-surface/70 backdrop-blur-lg border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {missions.map((mission) => (
          <article key={mission.id} className="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden flex flex-col">
            <img src={`${import.meta.env.VITE_API_URL}/public/${mission.image_file}`} alt={lang === 'es' ? mission.name_es : mission.name_en} className="w-full h-48 object-cover" />
            <div className="p-6 flex flex-col flex-grow">
              <h2 className="text-xl font-bold mb-2">{lang === 'es' ? mission.name_es : mission.name_en}</h2>
              <p className="text-white/70 mb-4 flex-grow">{lang === 'es' ? mission.summary_es : mission.summary_en}</p>
              <div className="text-xs text-white/50 space-y-1 mt-auto">
                <p>Tipo: {mission.type}</p>
                <p>Estado: {mission.status}</p>
                {mission.date_start && <p>Inicio: {new Date(mission.date_start).toLocaleDateString()}</p>}
                {mission.date_end && <p>Fin: {new Date(mission.date_end).toLocaleDateString()}</p>}
              </div>
              <Link to={`/missions/${mission.id}`} className="text-brand hover:underline self-start mt-4">
                Ver detalles &rarr;
              </Link>
            </div>
          </article>
        ))}
      </div>
      <div className="flex justify-center items-center gap-4 mt-8">
        <button 
          onClick={() => setPage(p => p - 1)} 
          disabled={page === 1}
          className="btn bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Anterior
        </button>
        <span className="text-white/70">Página {page} de {totalPages}</span>
        <button 
          onClick={() => setPage(p => p + 1)} 
          disabled={page === totalPages}
          className="btn bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-full disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Siguiente
        </button>
      </div>
    </div>
  );
};

export default MissionsListPage;