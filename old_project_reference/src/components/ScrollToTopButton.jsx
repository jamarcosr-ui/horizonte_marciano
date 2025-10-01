import React from 'react';
import { IconUp } from './Icons';

const ScrollToTopButton = ({ showTop }) => (
  showTop && (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      className="fixed bottom-6 right-6 h-11 w-11 rounded-full grid place-items-center bg-surface/70 backdrop-blur-lg border border-white/10 hover:bg-surface/90 transition-all duration-300 hover:scale-110 z-10"
    >
      <IconUp className="h-5 w-5"/>
    </button>
  )
);

export default ScrollToTopButton;
