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

const sectors = [
  { number: "01", title: "Boutique", text: "Des produits du quotidien, sélectionnés pour leur potentiel commercial." },
  { number: "02", title: "Hygiène", text: "Des articles essentiels qui répondent aux besoins réguliers des ménages." },
  { number: "03", title: "Boissons & restauration", text: "Des activités de proximité au cœur de la consommation locale." },
];

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setShowSplash(false), 1800);
    return () => window.clearTimeout(timeout);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <>
      {showSplash && <SplashScreen />}
      <main className="site-shell">
        <header className="site-header">
          <a className="brand-link" href="#accueil" aria-label="WELI, accueil" onClick={closeMenu}>
            <WeliLogo className="header-logo" />
          </a>
          <button className="menu-toggle" type="button" aria-label="Ouvrir le menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
            <span /><span /><span />
          </button>
          <nav className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Navigation principale">
            <a href="#accueil" onClick={closeMenu}>Accueil</a>
            <a href="#concept" onClick={closeMenu}>Le concept</a>
            <a href="#secteurs" onClick={closeMenu}>Secteurs</a>
            <a href="#fonctionnement" onClick={closeMenu}>Fonctionnement</a>
            <a className="nav-cta" href="#demarrer" onClick={closeMenu}>Rejoindre WELI</a>
          </nav>
        </header>

        <section className="home-hero" id="accueil">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> LA PARTICIPATION COLLECTIVE</span>
            <h1>Investir ensemble.<br /><em>Grandir ensemble.</em></h1>
            <p className="hero-lead">WELI rassemble les personnes autour de projets commerciaux concrets, avec une démarche collective, progressive et transparente.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#fonctionnement">Découvrir le concept <span aria-hidden="true">→</span></a>
              <a className="button button-secondary" href="#secteurs">Explorer les secteurs</a>
            </div>
            <div className="hero-note"><span className="note-check">✓</span> Une démarche collective fondée sur la transparence.</div>
          </div>
          <div className="hero-art" aria-label="Illustration de participation collective">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-center"><span className="art-mark">W</span><strong>Ensemble</strong><small>un objectif commun</small></div>
            <div className="art-node node-top"><span>＋</span><small>Participer</small></div>
            <div className="art-node node-left"><span>↗</span><small>Construire</small></div>
            <div className="art-node node-right"><span>◎</span><small>Progresser</small></div>
            <div className="art-caption">La force du collectif</div>
          </div>
        </section>

        <section className="trust-strip" aria-label="Principes WELI">
          <div><span className="trust-icon">01</span><p><strong>Collectif</strong><small>Avancer à plusieurs</small></p></div>
          <div><span className="trust-icon">02</span><p><strong>Concret</strong><small>Des activités réelles</small></p></div>
          <div><span className="trust-icon">03</span><p><strong>Transparent</strong><small>Suivre chaque étape</small></p></div>
        </section>

        <section className="content-section concept-section" id="concept">
          <div className="section-heading">
            <span className="eyebrow">LE CONCEPT WELI</span>
            <h2>Une idée simple : <em>réussir ensemble.</em></h2>
            <p>WELI propose un cadre pour participer collectivement à des opérations commerciales. Chaque projet doit présenter ses objectifs, ses étapes et ses résultats de manière compréhensible.</p>
          </div>
          <div className="concept-grid">
            <article className="concept-card concept-main">
              <span className="card-kicker">NOTRE APPROCHE</span>
              <div className="concept-symbol">W</div>
              <h3>La participation prend du sens quand chacun comprend le projet.</h3>
              <p>Avant toute participation, les informations essentielles doivent être accessibles : montant, durée prévue, activité concernée, risques et suivi.</p>
            </article>
            <article className="concept-card">
              <span className="mini-icon green">↗</span>
              <h3>Participer</h3>
              <p>Choisir un projet et consulter ses conditions avant de prendre une décision.</p>
            </article>
            <article className="concept-card">
              <span className="mini-icon orange">◷</span>
              <h3>Suivre</h3>
              <p>Consulter les étapes d'avancement et les justificatifs publiés pour le projet.</p>
            </article>
          </div>
        </section>

        <section className="content-section sectors-section" id="secteurs">
          <div className="section-topline">
            <div><span className="eyebrow">DOMAINES D'ACTIVITÉ</span><h2>Des secteurs proches du quotidien.</h2></div>
            <p>Les domaines envisagés pour les opérations commerciales WELI.</p>
          </div>
          <div className="sector-grid">
            {sectors.map((sector) => (
              <article className="sector-card" key={sector.number}>
                <span className="sector-number">{sector.number}</span>
                <div className="sector-arrow">↗</div>
                <h3>{sector.title}</h3>
                <p>{sector.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="process-section" id="fonctionnement">
          <div className="process-inner">
            <div className="process-intro">
              <span className="eyebrow">COMMENT ÇA MARCHE</span>
              <h2>Un parcours clair, <em>étape par étape.</em></h2>
              <p>Chaque opération doit être présentée avec ses conditions et son suivi, du lancement jusqu'au bilan.</p>
            </div>
            <div className="steps">
              <div className="step"><span>1</span><div><strong>Découvrir</strong><p>Lire la présentation et les conditions du projet.</p></div></div>
              <div className="step"><span>2</span><div><strong>Décider</strong><p>Évaluer les informations et choisir librement de participer.</p></div></div>
              <div className="step"><span>3</span><div><strong>Suivre</strong><p>Consulter les mises à jour et les preuves d'avancement.</p></div></div>
              <div className="step"><span>4</span><div><strong>Consulter le bilan</strong><p>Voir les résultats réels et le relevé de l'opération.</p></div></div>
            </div>
          </div>
        </section>

        <section className="closing-cta" id="demarrer">
          <div><span className="eyebrow">BIENVENUE CHEZ WELI</span><h2>La croissance se construit ensemble.</h2><p>Découvrez l'approche WELI et restez informé de l'ouverture de la plateforme.</p></div>
          <a className="button button-light" href="mailto:contact@weli.ci?subject=Informations%20sur%20WELI">Demander des informations <span aria-hidden="true">→</span></a>
        </section>

        <footer className="site-footer">
          <a className="footer-brand" href="#accueil"><WeliLogo className="footer-logo" /></a>
          <p>Investir ensemble. Grandir ensemble.</p>
          <small>© {new Date().getFullYear()} WELI. Tous droits réservés.</small>
        </footer>
      </main>
    </>
  );
}

createRoot(document.getElementById("root")).render(<App />);
