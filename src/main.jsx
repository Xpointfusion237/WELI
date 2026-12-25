import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const LOGO = "/images/logo/Logo%20WELI%20_%20investir%20et%20grandir%20ensemble1.png";

function Logo({ className = "" }) {
  return <img className={className} src={LOGO} alt="WELI — Investir et grandir ensemble" />;
}

function Splash() {
  return <div className="splash"><Logo className="splash-logo" /><span className="splash-line" /></div>;
}

const sectors = [
  {
    id: "commerce",
    category: "COMMERCE DE PROXIMITÉ",
    title: "Approvisionnement boutique",
    description: "Des produits de consommation courante destinés aux commerces de proximité.",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1100&q=85",
    label: "Boutique",
    icon: "↗"
  },
  {
    id: "hygiene",
    category: "PRODUITS ESSENTIELS",
    title: "Produits d'hygiène",
    description: "Des achats groupés de références utiles au quotidien.",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1100&q=85",
    label: "Hygiène",
    icon: "✳"
  },
  {
    id: "boissons",
    category: "DISTRIBUTION LOCALE",
    title: "Boissons & restauration",
    description: "L'approvisionnement de points de vente et d'activités de restauration.",
    image: "https://images.unsplash.com/photo-1532634896-26909d0d4b8b?auto=format&fit=crop&w=1100&q=85",
    label: "Boissons",
    icon: "◒"
  }
];

const steps = [
  ["01", "Explorez", "Découvrez les projets et lisez leurs informations essentielles."],
  ["02", "Comprenez", "Examinez le budget, la durée, les conditions et les risques."],
  ["03", "Participez", "Choisissez librement si une opération vous convient."],
  ["04", "Suivez", "Consultez les preuves, les étapes et le bilan final."]
];

function App() {
  const [splash, setSplash] = useState(true);
  const [menu, setMenu] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setSplash(false), 1450);
    return () => window.clearTimeout(timer);
  }, []);
  const close = () => setMenu(false);

  return <>
    {splash && <Splash />}
    <div className="page" id="top">
      <header className="header">
        <a href="#top" className="brand" onClick={close}><Logo className="logo" /></a>
        <button className="menu-button" aria-label="Ouvrir le menu" aria-expanded={menu} onClick={() => setMenu(!menu)}><i></i><i></i><i></i></button>
        <nav className={menu ? "nav nav-open" : "nav"}>
          <a href="#opportunites" onClick={close}>Opportunités</a>
          <a href="#fonctionnement" onClick={close}>Comment ça marche</a>
          <a href="#securite" onClick={close}>Transparence</a>
          <a className="login" href="#espace" onClick={close}>Se connecter</a>
          <a className="nav-cta" href="#espace" onClick={close}>Créer un compte <span>↗</span></a>
        </nav>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="kicker"><span></span> LE FINANCEMENT COLLECTIF, PLUS LISIBLE</div>
            <h1>Ensemble, donnons vie à des <em>projets concrets.</em></h1>
            <p>Découvrez des opérations commerciales, comprenez leurs objectifs et suivez leur évolution. Avec WELI, chaque décision commence par une information claire.</p>
            <div className="hero-buttons">
              <a className="btn btn-green" href="#opportunites">Découvrir les opportunités <b>↗</b></a>
              <a className="btn btn-outline" href="#fonctionnement">Comment fonctionne WELI</a>
            </div>
            <div className="hero-footnote"><span className="check">✓</span> Aucune promesse de rendement : les risques sont présentés avant toute participation.</div>
          </div>
          <div className="hero-art">
            <div className="art-backdrop"></div>
            <div className="art-topline"><span>WELI · PARTICIPATION COLLECTIVE</span><span className="live-dot">APERÇU</span></div>
            <div className="feature-project">
              <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1200&q=85" alt="Étal de produits dans un commerce" />
              <div className="feature-overlay"></div>
              <div className="feature-caption"><span>SECTEUR · COMMERCE</span><strong>Faire grandir les commerces locaux.</strong></div>
            </div>
            <div className="floating-stat stat-one"><span className="stat-icon">↗</span><div><small>OBJECTIF DU PROJET</small><strong>Défini et documenté</strong></div></div>
            <div className="floating-stat stat-two"><span className="stat-icon orange">◎</span><div><small>SUIVI DES ÉTAPES</small><strong>Du début au bilan</strong></div></div>
            <div className="art-bottom"><span>Une démarche collective</span><span className="art-bars"><i></i><i></i><i></i><i></i><i></i></span></div>
          </div>
        </section>

        <section className="trust-row">
          <div><span className="trust-number">01</span><p><strong>Des projets identifiés</strong><small>Une activité et un objectif expliqués</small></p></div>
          <div><span className="trust-number">02</span><p><strong>Des informations accessibles</strong><small>Budget, durée, frais et conditions</small></p></div>
          <div><span className="trust-number">03</span><p><strong>Un suivi consultable</strong><small>Étapes, justificatifs et bilan</small></p></div>
        </section>

        <section className="opportunities section" id="opportunites">
          <div className="section-head">
            <div><span className="section-kicker">LES UNIVERS WELI</span><h2>Des opportunités à découvrir.<br/><em>Des décisions à comprendre.</em></h2></div>
            <p>Explorez les secteurs envisagés par WELI. Les cartes ci-dessous présentent les domaines d'activité, pas des collectes actuellement ouvertes.</p>
          </div>
          <div className="sector-grid">
            {sectors.map((sector, index) => <article className="sector-card" key={sector.id}>
              <div className="sector-image"><img src={sector.image} alt={sector.title}/><span className="sector-label">{sector.label}</span><span className="sector-index">0{index + 1}</span></div>
              <div className="sector-content"><span className="sector-category">{sector.category}</span><h3>{sector.title}</h3><p>{sector.description}</p><a href="#fonctionnement">Découvrir le fonctionnement <b>↗</b></a></div>
            </article>)}
          </div>
          <div className="demo-note"><span>i</span><p><strong>À propos de ces exemples</strong> — Les visuels sont illustratifs. Aucun montant collecté, rendement ou disponibilité n'est affiché sans données réelles validées.</p></div>
        </section>

        <section className="how section" id="fonctionnement">
          <div className="how-intro"><span className="section-kicker">LE PARCOURS WELI</span><h2>Une démarche simple.<br/><em>Une information complète.</em></h2><p>Avant de prendre part à une opération, chacun doit pouvoir comprendre ce qui est financé, comment le suivi est effectué et quels risques existent.</p><a href="#securite" className="under-link">Nos engagements de transparence <b>↗</b></a></div>
          <div className="step-list">{steps.map(([n, title, desc]) => <div className="step" key={n}><span className="step-no">{n}</span><div><h3>{title}</h3><p>{desc}</p></div><span className="step-arrow">↗</span></div>)}</div>
        </section>

        <section className="transparency" id="securite">
          <div className="transparency-mark">W.</div>
          <div className="transparency-copy"><span className="section-kicker">LA TRANSPARENCE AVANT TOUT</span><h2>Vous devez savoir où vous mettez les pieds.</h2><p>Les opérations WELI devront présenter leurs objectifs, leurs conditions, les frais éventuels, les justificatifs disponibles et les risques. Les résultats commerciaux ne sont jamais garantis : un gain éventuel dépend des résultats réels et une perte ou un retard reste possible.</p></div>
          <div className="transparency-points"><div><b>✓</b> Conditions consultables</div><div><b>✓</b> Suivi des opérations</div><div><b>✓</b> Bilan et résultats réels</div></div>
        </section>

        <section className="join" id="espace"><div><span className="section-kicker">BIENTÔT DISPONIBLE</span><h2>Le collectif commence par une bonne décision.</h2><p>L'espace membre et les opérations seront accessibles après leur mise en service.</p></div><a href="#top" className="btn btn-white">Revenir à l'accueil <b>↑</b></a></section>
      </main>

      <footer className="footer"><a href="#top"><Logo className="footer-logo"/></a><span>Investir ensemble. Grandir ensemble.</span><small>© {new Date().getFullYear()} WELI · Tous droits réservés</small></footer>
    </div>
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
