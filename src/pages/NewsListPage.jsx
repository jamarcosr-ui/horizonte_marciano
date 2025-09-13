import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

// Helper function to format Earth date
const formatEarthDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('es-ES', options);
};

const NewsListPage = ({ T, lang }) => {
  const [news, setNews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 9;

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const response = await fetch(`http://localhost:3001/news?page=${page}&limit=${limit}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setNews(data.news || []); // Ensure news is always an array
        setTotalPages(Math.ceil(data.total / limit));
      } catch (error) {
        setError(error.message);
        console.error("Error fetching news:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [page]);

  if (loading) {
    return <div className="container-page px-6 py-8 pt-32 text-center">Cargando noticias...</div>;
  }

  if (error) {
    return <div className="container-page px-6 py-8 pt-32 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container-page px-6 py-8 pt-32">
      <h1 className="text-4xl font-bold mb-8">{T.news}</h1>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news.map((item) => (
          <article key={item.id} className="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden flex flex-col">
            <div className="relative w-full h-48 overflow-hidden">
              <img 
                src={`/images/${item.image_file}`} 
                alt={lang === 'es' ? item.title_es : item.title_en} 
                className="w-full h-full object-cover"
              />
              <div className="chip absolute top-2 left-2 text-center text-xs" style={{ textShadow: '0 0 4px rgba(0,0,0,0.7)' }}>
                <p>{formatEarthDate(item.date)}</p>
                <p>Sol {item.sol}, {item.martian_month}, Año {item.martian_year}</p>
              </div>
            </div>
            <div className="p-6 flex flex-col flex-grow">
              <h2 className="text-xl font-bold mb-2">{lang === 'es' ? item.title_es : item.title_en}</h2>
              <p className="text-white/70 mb-4 flex-grow">{lang === 'es' ? item.excerpt_es : item.excerpt_en}</p>
              <Link to={`/news/${item.id}`} className="text-brand hover:underline self-start">
                {T.readMore} &rarr;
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

export default NewsListPage;