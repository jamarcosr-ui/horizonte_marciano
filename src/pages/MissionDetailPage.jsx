import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

const MissionDetailPage = ({ T, lang }) => {
  const { id } = useParams();
  const [mission, setMission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchMission = async () => {
      try {
        const response = await fetch(`http://localhost:3001/missions/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setMission(data);
      } catch (error) {
        setError(error.message);
        console.error("Error fetching mission:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchMission();
    }
  }, [id]);

  if (loading) {
    return <div className="container-page px-6 py-8 pt-32 text-center">Cargando misión...</div>;
  }

  if (error) {
    return <div className="container-page px-6 py-8 pt-32 text-center text-red-500">Error: {error}</div>;
  }

  if (!mission) {
    return <div className="container-page px-6 py-8 pt-32 text-center">No se encontró la misión.</div>;
  }

  const name = lang === 'es' ? mission.name_es : mission.name_en;
  const content = lang === 'es' ? mission.content_es : mission.content_en;

  return (
    <div className="container-page px-6 py-8 pt-32">
      <article>
        <Link to="/missions" className="text-brand hover:underline mb-8 inline-block">
          &larr; Volver a todas las misiones
        </Link>
        <h1 className="text-4xl font-bold mb-2">{name}</h1>
        <div className="text-white/70 mb-4 space-x-4">
          <span>Tipo: {mission.type}</span>
          <span>Estado: {mission.status}</span>
        </div>
        <img 
          src={`/images/${mission.image_file}`} 
          alt={name} 
          className="w-full h-96 object-cover rounded-2xl mb-8"
        />
        <div className="prose prose-invert max-w-none">
          <p>{content}</p>
        </div>
      </article>
    </div>
  );
};

export default MissionDetailPage;