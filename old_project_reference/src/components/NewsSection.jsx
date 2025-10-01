import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import SectionPill from './SectionPill';

// Helper function to format Earth date
const formatEarthDate = (dateString) => {
  const options = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('es-ES', options);
};

const NewsSection = React.forwardRef(({ T, lang, getImage }, ref) => {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todas");
  const [news, setNews] = useState([]);
  const [tags, setTags] = useState([]);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('http://localhost:3001/news');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setNews(data.news || []); // Ensure news is always an array
      } catch (error) {
        console.error("Error fetching news:", error);
      }
    };
    const fetchTags = async () => {
      try {
        const response = await fetch('http://localhost:3001/news/tags');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setTags(data);
      } catch (error) {
        console.error("Error fetching tags:", error);
      }
    };
    fetchNews();
    fetchTags();
  }, []);

  const [isVisible, setVisible] = useState(false);
  const internalRef = useRef();
  const domRef = ref || internalRef;

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const { current } = domRef;
    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) {
        observer.unobserve(current);
      }
    };
  }, [domRef]);

  const filtered = news.filter((n) => {
    const title = lang === 'es' ? n.title_es : n.title_en;
    return (filter === "Todas" || n.tag === filter) && title.toLowerCase().includes(query.toLowerCase());
  });

  const heroIdx = filtered.findIndex((n) => n.hero);
  const heroItem = heroIdx >= 0 ? filtered[heroIdx] : null;

  const latestNews = filtered.filter((_, idx) => idx !== heroIdx).slice(0, 2);

  return (
    <div
      ref={domRef}
      className={`section lg:col-span-2 scroll-offset-header fade-in-section ${isVisible ? 'is-visible' : ''}`}
    >
      <div className="flex items-center justify-between mb-4">
        <SectionPill>{T.news}</SectionPill>
        <div className="flex items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={lang === "es" ? "Buscar..." : "Search..."}
            className="hidden sm:block text-xs px-3 py-1.5 rounded-full bg-white/5 border border-white/10 focus:outline-none focus:ring-2 focus:ring-orange-500/40"
          />
          {tags.map((cat) => ( // Use tags here
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`btn-chip px-3 py-1 text-xs rounded-full transition-colors duration-300 ${filter===cat ? "bg-brand text-white border-brand-dark" : "bg-surface/70 border border-white/10 hover:bg-surface/90"}`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <div className="p-6 border border-white/10 rounded-2xl bg-white/5 text-sm text-white/70">
          No hay noticias para ese filtro/búsqueda.
        </div>
      )}

      {heroItem && (
        <article className="card-hero mb-6 bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden">
          <div className="relative w-full h-64 overflow-hidden">
            <img
              src={getImage(heroItem.image_file)}
              alt={lang === 'es' ? heroItem.title_es : heroItem.title_en}
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div className="chip absolute top-3 left-3 text-center text-xs">
              <p>{formatEarthDate(heroItem.date)}</p>
              <p>Sol {heroItem.sol}, {heroItem.martian_month}, Año {heroItem.martian_year}</p>
            </div>
          </div>
          <div className="p-6">
            <p className="text-lg font-semibold">{lang === 'es' ? heroItem.title_es : heroItem.title_en}</p>
            <p className="mt-2 text-sm text-white/70">{lang === 'es' ? heroItem.excerpt_es : heroItem.excerpt_en}</p>
            <Link to={`/news/${heroItem.id}`} className="mt-3 inline-block text-sm font-medium text-brand hover:underline">
              {T.readMore} &rarr;
            </Link>
          </div>
        </article>
      )}

      <div className="grid sm:grid-cols-2 gap-6">
        {latestNews.map((n) => (
            <article key={n.id} className="card card-hover bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/30 hover:-translate-y-1">
              <div className="relative h-40 w-full overflow-hidden">
                <img
                  src={getImage(n.image_file)}
                  alt={lang === 'es' ? n.title_es : n.title_en}
                  className="absolute inset-0 h-full w-full object-cover"
                  loading="lazy"
                />
                <div className="chip absolute top-2 left-2 text-center text-xs">
                  <p>{formatEarthDate(n.date)}</p>
                  <p>Sol {n.sol}, {n.martian_month}, Año {n.martian_year}</p>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold">{lang === 'es' ? n.title_es : n.title_en}</p>
                <Link to={`/news/${n.id}`} className="mt-2 inline-block text-xs font-medium text-brand hover:underline">
                  {T.readMore} &rarr;
                </Link>
              </div>
            </article>
          ))}
      </div>

      {news.length > 2 && (
        <div className="text-center mt-8">
          <Link to="/news" className="btn bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-full">
            Ver todas las noticias
          </Link>
        </div>
      )}
    </div>
  );
});

export default NewsSection;