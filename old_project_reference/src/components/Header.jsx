import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { IconLogo } from './Icons';

const Header = ({ T, lang, setLang, active, scrolled, sections }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === '/';

  const handleNavClick = (section) => {
    if (isHomePage) {
      section.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    } else {
      navigate('/');
      setTimeout(() => {
        section.ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    }
  };

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'bg-surface/70 backdrop-blur-lg border-b border-white/10' : 'bg-transparent'}`}>
      <div className="container-page px-6 h-24 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <IconLogo className="h-14 w-14" />
          <span className="logo-text text-lg">{T.brand}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-6 text-sm">
          <Link to="/" className={`nav-link uppercase ${isHomePage && active === T.home ? "text-orange-300" : ""}`}>
            {T.home}
            <span className={`nav-underline ${isHomePage && active === T.home ? "w-full" : "w-0"}`} />
          </Link>
          <Link to="/news" className={`nav-link uppercase ${location.pathname.startsWith('/news') ? "text-orange-300" : ""}`}>
            {T.news}
            <span className={`nav-underline ${location.pathname.startsWith('/news') ? "w-full" : "w-0"}`} />
          </Link>
          <Link to="/missions" className={`nav-link uppercase ${location.pathname.startsWith('/missions') ? "text-orange-300" : ""}`}>
            {T.missions}
            <span className={`nav-underline ${location.pathname.startsWith('/missions') ? "w-full" : "w-0"}`} />
          </Link>
          <Link to="/converter" className={`nav-link uppercase ${location.pathname.startsWith('/converter') ? "text-orange-300" : ""}`}>
            {T.converter}
            <span className={`nav-underline ${location.pathname.startsWith('/converter') ? "w-full" : "w-0"}`} />
          </Link>
          {/* New: Calendar Link */}
          <Link to="/calendar" className={`nav-link uppercase ${location.pathname.startsWith('/calendar') ? "text-orange-300" : ""}`}>
            {T.calendarTitle}
            <span className={`nav-underline ${location.pathname.startsWith('/calendar') ? "w-full" : "w-0"}`} />
          </Link>

          {isHomePage && sections.filter(s => s.id !== T.news && s.id !== T.home && s.id !== T.missions).map(s => (
            <button
              key={s.id}
              onClick={() => handleNavClick(s)}
              className={`nav-link uppercase ${isHomePage && active === s.id ? "text-orange-300" : ""}`}
            >
              {s.id}
              <span className={`nav-underline ${isHomePage && active === s.id ? "w-full" : "w-0"}`} />
            </button>
          ))}

          <span className="mx-3 h-5 w-px bg-white/20" />
          <button
            onClick={() => setLang(lang === "es" ? "en" : "es")}
            className="px-3 py-1 rounded-full border border-white/10 bg-white/5 text-xs hover:bg-white/10"
          >
            {lang.toUpperCase()}
          </button>
        </nav>
      </div>
    </header>
  );
};

export default Header;