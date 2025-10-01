import React, { useState, useRef, useEffect } from 'react';
import SectionPill from './SectionPill';
import Timeline from '../Timeline';

const TimelineSection = React.forwardRef(({ T }, ref) => { // Removed timelineEvents prop
  const [isVisible, setVisible] = useState(false);
  const internalRef = useRef();
  const domRef = ref || internalRef;

  const [timelineData, setTimelineData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

  useEffect(() => {
    const fetchTimelineData = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/api/events`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setTimelineData(data);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchTimelineData();
  }, []); // Empty dependency array to fetch data once on mount

  if (loading) return <section ref={domRef} className="section scroll-offset-header"><SectionPill>{T.timelineTitle}</SectionPill><p>Cargando cronología...</p></section>;
  if (error) return <section ref={domRef} className="section scroll-offset-header"><SectionPill>{T.timelineTitle}</SectionPill><p>Error al cargar la cronología: {error.message}</p></section>;

  return (
    <section
      ref={domRef}
      className={`section scroll-offset-header fade-in-section ${isVisible ? 'is-visible' : ''}`}
    >
      <SectionPill>{T.timelineTitle}</SectionPill>
      <Timeline events={timelineData} T={T} /> {/* Pass fetched data and T prop */}
    </section>
  );
});

export default TimelineSection;