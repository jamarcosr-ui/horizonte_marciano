import React from 'react';
import { IconLogo } from './Icons'; // Import IconLogo

const Footer = React.forwardRef(({ T }, ref) => (
  <footer ref={ref} className="bg-gradient-to-t from-surface/80 to-surface/70 backdrop-blur-lg border-t border-white/10 py-20 text-sm">
    <div className="container-page px-6 grid grid-cols-1 md:grid-cols-4 gap-8">
      {/* Column 1: Logo and Tagline */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left">
        <div className="flex items-center gap-2 mb-2">
          <IconLogo className="h-10 w-10 text-brand" />
          <span className="logo-text text-xl font-bold text-white">{T.brand}</span>
        </div>
        <p className="text-white/60 text-sm">Explorando el horizonte marciano.</p>
      </div>

      {/* Column 2: Enlaces Rápidos */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-2">
        <h4 className="font-semibold text-white mb-2">Enlaces Rápidos</h4>
        <a href="#news" className="text-white/70 hover:text-brand transition-colors duration-200">Noticias</a>
        <a href="#timeline" className="text-white/70 hover:text-brand transition-colors duration-200">Cronograma</a>
        <a href="#calendar" className="text-white/70 hover:text-brand transition-colors duration-200">Calendario</a>
        <a href="#missions" className="text-white/70 hover:text-brand transition-colors duration-200">Misiones</a>
        <a href="#map" className="text-white/70 hover:text-brand transition-colors duration-200">Mapa</a>
      </div>

      {/* Column 3: Contacto y Legal */}
      <div className="flex flex-col items-center md:items-start text-center md:text-left space-y-2">
        <h4 className="font-semibold text-white mb-2">Contacto</h4>
        <p className="text-white/70">info@horizontemarciano.com</p>
        <p className="text-white/50 text-xs mt-4">© {new Date().getFullYear()} Jaime — {T.brand}</p>
        <a href="#" className="text-white/70 hover:text-brand transition-colors duration-200">Política de uso</a>
        <a href="#" className="text-white/70 hover:text-brand transition-colors duration-200">Créditos visuales</a>
      </div>

      {/* Column 4: Social Media and Back to Top */}
      <div className="flex flex-col items-center md:items-end text-center md:text-right space-y-4">
        <div className="flex items-center gap-4">
          <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-brand transition-colors duration-200">
            <svg fill="currentColor" viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.21-6.966L4.938 21.75H1.62l7.73-8.825L1.254 2.25H8.08l4.714 6.293L18.244 2.25Zm-1.153 17.55h2.953L7.938 4.062H4.985l12.106 15.738Z" /></svg>
          </a>
          <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-brand transition-colors duration-200">
            <svg fill="currentColor" viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path fillRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.499.09.679-.217.679-.481 0-.237-.008-.865-.013-1.7C7.293 19.51 6.723 18.32 6.538 17.71c-.195-.412-.453-.523-.745-.602-.292-.079-.67-.16-.045-.16.556 0 .959.503 1.223.807.67 1.088 1.745.777 2.17.59.06-.458.26-.807.4-1.002-1.658-.18-3.396-.8-3.396-3.62 0-.807.288-1.468.761-1.988-.07-.18-.33-.94.07-1.96c0 0 .62-.197 2.035.753a7.077 7.077 0 0 1 4 0c1.415-.95 2.035-.753 2.035-.753.4 1.02.14 1.78.07 1.96.473.52.76 1.18.76 1.988 0 2.828-1.742 3.44-3.41-3.61.27.232.538.687.538 1.385 0 1-.009 1.83-.014 2.075 0 .267.179.577.684.48C19.137 20.195 22 16.44 22 12.017 22 6.484 17.522 2 12 2Z" clipRule="evenodd" /></svg>
          </a>
          <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-brand transition-colors duration-200">
            <svg fill="currentColor" viewBox="0 0 24 24" className="h-6 w-6" aria-hidden="true"><path fillRule="evenodd" d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" clipRule="evenodd" /></svg>
          </a>
        </div>
        <a href="#top" className="text-white/70 hover:text-brand transition-colors duration-200 flex items-center gap-1">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-4 h-4">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 10.5 12 3m0 0 7.5 7.5M12 3v18" />
          </svg>
          Volver arriba
        </a>
      </div>
    </div>
  </footer>
));

export default Footer;
