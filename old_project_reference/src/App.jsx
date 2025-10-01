// src/App.jsx
import { useEffect, useRef, useState } from "react";
import { Routes, Route, Outlet } from "react-router-dom"; // Import Outlet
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
import CalendarPage from "./pages/CalendarPage";
import AdminLoginPage from "./pages/AdminLoginPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminNewsPage from "./pages/AdminNewsPage";
import AdminMissionsPage from "./pages/AdminMissionsPage";
import AdminEventsPage from "./pages/AdminEventsPage"; // Import AdminEventsPage
import ProtectedRoute from "./components/ProtectedRoute";
import AdminLayout from "./components/AdminLayout"; // Import AdminLayout

// Import hooks
import { useMartianCalendar } from "./hooks/useMartianCalendar";

import "./index.css";

// Layout for public-facing pages
const PublicLayout = ({ T, lang, setLang, active, scrolled, sections, refs, showTop }) => (
  <div className="min-h-screen w-full text-white bg-background selection:bg-orange-500/30">
    <Header
      T={T}
      lang={lang}
      setLang={setLang}
      active={active}
      scrolled={scrolled}
      sections={sections}
    />
    <Outlet /> {/* Child routes will render here */}
    <Footer ref={refs.refFooter} T={T} />
    <ScrollToTopButton showTop={showTop} />
  </div>
);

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

  const getImage = (file) => `${import.meta.env.VITE_API_URL}/public/${file}`;

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout {...{ T, lang, setLang, active, scrolled, sections, refs, showTop }} />}>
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
        <Route path="/calendar" element={<CalendarPage T={T} />} />
      </Route>

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route path="/admin" element={<ProtectedRoute><AdminLayout /></ProtectedRoute>}>
        <Route index element={<AdminDashboardPage />} />
        <Route path="news" element={<AdminNewsPage />} />
        <Route path="missions" element={<AdminMissionsPage />} />
        <Route path="events" element={<AdminEventsPage />} />
      </Route>
    </Routes>
  );
}