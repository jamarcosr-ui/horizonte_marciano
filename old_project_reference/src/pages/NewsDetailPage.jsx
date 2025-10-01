import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

// Helper function to format Earth date
const formatEarthDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('es-ES', options);
};

const NewsDetailPage = ({ T, lang }) => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchArticle = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/news/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setArticle(data);
      } catch (error) {
        setError(error.message);
        console.error("Error fetching news article:", error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchArticle();
    }
  }, [id]);

  if (loading) {
    return <div className="container-page px-6 py-8 pt-32 text-center">Cargando noticia...</div>;
  }

  if (error) {
    return <div className="container-page px-6 py-8 pt-32 text-center text-red-500">Error: {error}</div>;
  }

  if (!article) {
    return <div className="container-page px-6 py-8 pt-32 text-center">No se encontró la noticia.</div>;
  }

  const title = lang === 'es' ? article.title_es : article.title_en;
  const content = lang === 'es' ? article.content_es : article.content_en;

  return (
    <div className="container-page px-6 py-8 pt-32">
      <article>
        <Link to="/news" className="text-brand hover:underline mb-8 inline-block">
          &larr; Volver a todas las noticias
        </Link>
        <h1 className="text-4xl font-bold mb-2">{title}</h1>
        <div className="text-white/70 mb-4">
          <p>{formatEarthDate(article.date)}</p>
          <p>Sol {article.sol}, {article.martian_month}, Año {article.martian_year}</p>
        </div>
        <img 
          src={`${import.meta.env.VITE_API_URL}/public/${article.image_file}`} 
          alt={title} 
          className="w-full h-96 object-cover rounded-2xl mb-8"
        />
        <div className="prose prose-invert max-w-none">
          <p>{content}</p>
        </div>
      </article>
    </div>
  );
};

export default NewsDetailPage;