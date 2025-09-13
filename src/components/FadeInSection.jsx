import React, { useState, useRef, useEffect } from 'react';

const FadeInSection = React.forwardRef(({ children, className }, ref) => {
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

  return (
    <div
      className={`fade-in-section ${isVisible ? 'is-visible' : ''} ${className || ''}`}
      ref={domRef}
    >
      {children}
    </div>
  );
});

FadeInSection.displayName = 'FadeInSection';

export default FadeInSection;
