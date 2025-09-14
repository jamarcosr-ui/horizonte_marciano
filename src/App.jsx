// src/App.jsx
import { useEffect, useRef, useState } from "react";
import { Routes, Route } from "react-router-dom";
import { IconLogo } from './components/Icons';
import Footer from "./components/Footer";
import Header from "./components/Header";
import Hero from "./components/Hero";
import KpiSection from "./components/KpiSection";
import ScrollToTopButton from "./components/ScrollToTopButton";

// Import pages
import HomePage from "./pages/HomePage";
import NewsListPage from "./pages/NewsListPage";
import NewsDetailPage from "./pages/NewsDetailPage";
import MissionsListPage from "./pages/MissionsListPage";
import MissionDetailPage from "./pages/MissionDetailPage";
import ConverterPage from "./pages/ConverterPage";
import CalendarPage from "./pages/CalendarPage"; // New: Import CalendarPage
import AdminLoginPage from "./pages/AdminLoginPage"; // Import AdminLoginPage
import AdminDashboardPage from "./pages/AdminDashboardPage"; // Import AdminDashboardPage
import AdminNewsPage from "./pages/AdminNewsPage"; // Import AdminNewsPage
import AdminMissionsPage from "./pages/AdminMissionsPage"; // Import AdminMissionsPage
import ProtectedRoute from "./components/ProtectedRoute"; // Import ProtectedRoute

// Import hooks
import { useMartianCalendar } from "./hooks/useMartianCalendar";

import "./index.css";



export default function App() {
  const [lang, setLang] = useState("es");
  const T = {
    brand:         lang === "es" ? "Horizonte Marciano" : "Martian Horizon",
    heroTitle:     lang === "es" ? "DESCUBRE MARTE Y SU TIEMPO" : "DISCOVER MARTIAN TIME",
    heroLead:      lang === "es" ? "Calendario, misiones, mapa y futuro. Una puerta clara y didáctica al tiempo marciano." : "Calendar, missions, map and future. A clear, educational gateway to Martian time.",
    ctaHero:       lang === "es" ? "Explorar calendario" : "Open calendar",
    news:          lang === "es" ? "Noticias destacadas" : "Featured news",
    readMore:      lang === "es" ? "Leer más" : "Read more",
    timelineTitle: lang === "es" ? "Cronograma interactivo" : "Interactive timeline",
    calendarTitle: lang === "es" ? "Calendario marciano" : "Martian calendar",
    retos:         lang === "es" ? "Retos" : "Challenges",
    missions:      lang === "es" ? "Misiones a Marte" : "Missions to Mars",
    contact:       lang === "es" ? "Contacto" : "Contact",
    home:          lang === "es" ? "Inicio" : "Home",
    converter:     lang === "es" ? "Conversor" : "Converter",
  };

  const [active, setActive] = useState("Inicio");
  const [showTop, setShowTop] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => {
      setShowTop(window.scrollY > 300);
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const refs = {
    refNews:       useRef(null),
    refTimeline:   useRef(null),
    refChallenges: useRef(null),
    refMissions:   useRef(null),
    refFooter:     useRef(null),
  };

  const sections = [
    { id: T.timelineTitle, ref: refs.refTimeline },
    { id: T.retos,         ref: refs.refChallenges },
    { id: T.contact,       ref: refs.refFooter },
  ];

  const scrollTo = (ref) => ref?.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const { martianInfo } = useMartianCalendar();

  const getImage = (file) => `/images/${file}`;

  return (
    <div className="min-h-screen w-full text-white bg-background selection:bg-orange-500/30">
      <Header
        T={T}
        lang={lang}
        setLang={setLang}
        active={active}
        scrolled={scrolled}
        sections={sections}
      />

      <Routes>
        <Route path="/" element={
          <>
            <Hero T={T} lang={lang} scrollTo={scrollTo} />
            <KpiSection martianSol={martianInfo ? Math.floor(martianInfo.solTotal) : 0} />
            <HomePage 
              T={T} 
              lang={lang} 
              getImage={getImage} 
              martianInfo={martianInfo} 
              refs={refs} 
            />
          </>
        } />
        <Route path="/news" element={<NewsListPage T={T} lang={lang} />} />
        <Route path="/news/:id" element={<NewsDetailPage T={T} lang={lang} />} />
        <Route path="/missions" element={<MissionsListPage T={T} lang={lang} />} />
        <Route path="/missions/:id" element={<MissionDetailPage T={T} lang={lang} />} />
        <Route path="/converter" element={<ConverterPage T={T} />} />
        <Route path="/calendar" element={<CalendarPage T={T} />} /> {/* New: CalendarPage Route */}
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route path="/admin/dashboard" element={<ProtectedRoute><AdminDashboardPage /></ProtectedRoute>} /> {/* Admin Dashboard */}
        <Route path="/admin/news" element={<ProtectedRoute><AdminNewsPage /></ProtectedRoute>} /> {/* Admin News Management */}
        <Route path="/admin/missions" element={<ProtectedRoute><AdminMissionsPage /></ProtectedRoute>} /> {/* Admin Missions Management */}
      </Routes>

      <Footer ref={refs.refFooter} T={T} />
      <ScrollToTopButton showTop={showTop} />
    </div>
  );
}