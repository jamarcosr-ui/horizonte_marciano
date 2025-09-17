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
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTag, setSelectedTag] = useState('todas'); // Default to 'todas' for all tags
  const [availableTags, setAvailableTags] = useState([]);

  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      setError(null); // Clear previous errors
      try {
        let url = `${import.meta.env.VITE_API_URL}/news?page=${page}&limit=${limit}`;
        if (searchTerm) {
          url += `&search=${searchTerm}`;
        }
        if (selectedTag && selectedTag !== 'todas') {
          url += `&tag=${selectedTag}`;
        }

        const response = await fetch(url);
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
  }, [page, searchTerm, selectedTag]); // Add searchTerm and selectedTag to dependencies

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/news/tags`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setAvailableTags(Array.from(new Set(['todas', ...data.map(tag => tag.toLowerCase())]))); // Ensure 'todas' is first and tags are unique and lowercase
      } catch (error) {
        console.error("Error fetching tags:", error);
      }
    };
    fetchTags();
  }, []);

  if (loading) {
    return <div className="container-page px-6 py-8 pt-32 text-center">Cargando noticias...</div>;
  }

  if (error) {
    return <div className="container-page px-6 py-8 pt-32 text-center text-red-500">Error: {error}</div>;
  }

  return (
    <div className="container-page px-6 py-8 pt-32">
      <h1 className="text-4xl font-bold mb-8">{T.news}</h1>

      <div className="mb-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Buscar noticias..."
          className="w-full sm:w-1/2 p-2 rounded-md bg-surface/70 backdrop-blur-lg border border-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-brand"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className="w-full sm:w-1/2 flex justify-end">
          <select
            className="p-2 rounded-md bg-surface/70 backdrop-blur-lg border border-white/10 text-white focus:outline-none focus:ring-2 focus:ring-brand"
            value={selectedTag}
            onChange={(e) => setSelectedTag(e.target.value)}
          >
            {availableTags.map(tag => (
              <option key={tag} value={tag}>{tag.charAt(0).toUpperCase() + tag.slice(1)}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {news.map((item) => (
          <article key={item.id} className="bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden flex flex-col">
            <div className="relative w-full h-48 overflow-hidden">
              <img 
                src={`${import.meta.env.VITE_API_URL}/public/${item.image_file}`} 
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