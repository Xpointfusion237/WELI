import React from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

function App() {
  return (
    <main className="page">
      <header className="brand"><span className="mark">W</span><strong>WELI</strong></header>
      <section className="hero">
        <span className="eyebrow">LA PARTICIPATION COLLECTIVE</span>
        <h1>Investir ensemble.<br /><em>Grandir ensemble.</em></h1>
        <p>Une communauté. Des projets. Une croissance partagée.</p>
        <div className="status">La plateforme WELI est en préparation.</div>
      </section>
      <footer>© {new Date().getFullYear()} WELI</footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<App />);