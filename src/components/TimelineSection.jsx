import React, { useState, useRef, useEffect } from 'react'; // Add imports
import SectionPill from './SectionPill';
import Timeline from '../Timeline';

const TimelineSection = React.forwardRef(({ T, timelineEvents }, ref) => {
  // Fade-in logic
  const [isVisible, setVisible] = useState(false);
  const internalRef = useRef();
  const domRef = ref || internalRef; // Use the passed ref or internal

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

  return (
    <section
      ref={domRef} // Use domRef here
      className={`section scroll-offset-header fade-in-section ${isVisible ? 'is-visible' : ''}`}
    >
      <SectionPill>{T.timelineTitle}</SectionPill>
      <Timeline events={timelineEvents} />
    </section>
  );
});

export default TimelineSection;
