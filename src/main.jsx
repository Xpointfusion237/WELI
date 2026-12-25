import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function WeliSymbol() {
  return (
    <svg className="weli-symbol" viewBox="0 0 100 100" role="img" aria-label="Symbole WELI">
      <path d="M50 50 L25 24 M50 50 L75 24 M50 50 L50 82" fill="none" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
      <circle cx="25" cy="24" r="13" fill="#35B84A" />
      <circle cx="75" cy="24" r="13" fill="#F29123" />
      <circle cx="50" cy="82" r="13" fill="#102B50" />
      <circle cx="50" cy="50" r="13" fill="#102B50" />
    </svg>
  );
}

function SplashScreen() {
  return (
    <section className="splash" aria-label="Ouverture de WELI">
      <div className="splash-brand">
        <WeliSymbol />
        <span>WELI</span>
      </div>
      <p className="splash-tagline">Investir ensemble.<br /><strong>Grandir ensemble.</strong></p>
      <div className="splash-loader" aria-hidden="true"><span /></div>
    </section>
  );
}

function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const timeout = window.setTimeout(() => setShowSplash(false), 2300);
    return () => window.clearTimeout(timeout);
  }, []);

  return (
    <>
      {showSplash && <SplashScreen />}
      <main className="page">
        <header className="brand"><WeliSymbol /><strong>WELI</strong></header>
        <section className="hero">
          <span className="eyebrow">LA PARTICIPATION COLLECTIVE</span>
          <h1>Investir ensemble.<br /><em>Grandir ensemble.</em></h1>
          <p>Une communauté. Des projets. Une croissance partagée.</p>
          <div className="status">La plateforme WELI est en préparation.</div>
        </section>
        <footer>© {new Date().getFullYear()} WELI</footer>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
