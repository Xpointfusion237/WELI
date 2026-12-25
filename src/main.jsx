import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const WELI_LOGO = "/images/logo/Logo%20WELI%20_%20investir%20et%20grandir%20ensemble1.png";

function WeliLogo({ className = "" }) {
  return <img className={className} src={WELI_LOGO} alt="WELI — Investir et grandir ensemble" />;
}

function SplashScreen() {
  return (
    <section className="splash" aria-label="Ouverture de WELI">
      <WeliLogo className="splash-logo" />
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
        <header className="brand"><WeliLogo className="header-logo" /></header>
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
