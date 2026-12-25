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

const projects = [
  {
    id: "boutique",
    category: "COMMERCE DE PROXIMITÉ",
    title: "Approvisionnement boutique",
    description: "Constitution d'un stock de produits de consommation courante pour une activité commerciale.",
    image: "https://images.unsplash.com/photo-1604718529738-6b7c4f2c9c8b?auto=format&fit=crop&w=1000&q=85",
    tag: "Boutique",
    tone: "green"
  },
  {
    id: "hygiene",
    category: "PRODUITS ESSENTIELS",
    title: "Produits d'hygiène",
    description: "Achat groupé de références d'hygiène destinées à la revente dans les commerces locaux.",
    image: "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85",
    tag: "Hygiène",
    tone: "blue"
  },
  {
    id: "boissons",
    category: "DISTRIBUTION LOCALE",
    title: "Boissons & maquis",
    description: "Approvisionnement en boissons pour répondre aux besoins des points de vente de proximité.",
    image: "https://images.unsplash.com/photo- bebida?auto=format&fit=crop&w=1000&q=85",
    tag: "Boissons",
    tone: "orange"
  }
];

const steps = [
  ["01", "Découvrir", "Consulter l'objectif, le budget, la durée et les conditions de l'opération."],
  ["02", "Choisir", "Décider librement après lecture des informations et des risques."],
  ["03", "Suivre", "Retrouver les étapes, les justificatifs et les mises à jour publiées."],
  ["04", "Voir le bilan", "Consulter les résultats réels et le relevé final de l'opération."]
];

function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const timeout = window.setTimeout(() => setShowSplash(false), 1600);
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
            <a href="#projets" onClick={closeMenu}>Les projets</a>
            <a href="#concept" onClick={closeMenu}>Le concept</a>
            <a href="#fonctionnement" onClick={closeMenu}>Comment ça marche</a>
            <a className="nav-login" href="#acces" onClick={closeMenu}>Connexion</a>
            <a className="nav-cta" href="#acces" onClick={closeMenu}>Créer un compte <span>→</span></a>
          </nav>
        </header>

        <section className="home-hero" id="accueil">
          <div className="hero-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> LA FORCE DU COLLECTIF</span>
            <h1>Vos contributions font grandir <em>des projets concrets.</em></h1>
            <p className="hero-lead">Avec WELI, découvrez des opérations commerciales collectives, comprenez leurs conditions et suivez chaque étape en toute transparence.</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#projets">Découvrir les projets <span aria-hidden="true">→</span></a>
              <a className="button button-secondary" href="#concept">Comprendre WELI</a>
            </div>
            <div className="hero-note"><span className="note-check">✓</span> Vous consultez les informations avant toute décision.</div>
          </div>

          <div className="hero-showcase" aria-label="Aperçu de la participation collective">
            <div className="showcase-glow" />
            <div className="showcase-card showcase-main">
              <div className="showcase-photo">
                <img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1100&q=85" alt="Produits frais présentés dans un commerce" />
                <span className="photo-label">PROJET COMMERCIAL</span>
              </div>
              <div className="showcase-info">
                <span className="tiny-label">L'ESPRIT WELI</span>
                <strong>Un objectif partagé.</strong>
                <p>Des étapes visibles, des informations accessibles.</p>
              </div>
            </div>
            <div className="floating-note note-top"><span className="floating-icon green">✓</span><span><strong>Suivi clair</strong><small>Étape par étape</small></span></div>
            <div className="floating-note note-bottom"><span className="floating-icon orange">↗</span><span><strong>Action collective</strong><small>Chacun comprend le projet</small></span></div>
            <div className="showcase-orbit orbit-a" />
            <div className="showcase-orbit orbit-b" />
          </div>
        </section>

        <section className="quick-values" aria-label="Engagements WELI">
          <div><span className="value-mark">01</span><span><strong>Informations claires</strong><small>Conditions présentées à l'avance</small></span></div>
          <div><span className="value-mark">02</span><span><strong>Suivi documenté</strong><small>Étapes et justificatifs publiés</small></span></div>
          <div><span className="value-mark">03</span><span><strong>Bilan réel</strong><small>Résultats constatés, sans promesse</small></span></div>
        </section>

        <section className="content-section projects-section" id="projets">
          <div className="section-topline">
            <div><span className="eyebrow">DÉCOUVRIR LES UNIVERS WELI</span><h2>Des projets ancrés dans <em>le commerce local.</em></h2></div>
            <p>Voici les domaines d'activité envisagés. Les fiches ne constituent pas des offres ouvertes à la participation.</p>
          </div>
          <div className="project-grid">
            <article className="project-card">
              <div className="project-image"><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85" alt="Étal de produits alimentaires et de consommation" /><span className="project-tag">Boutique</span></div>
              <div className="project-body"><span className="project-category">COMMERCE DE PROXIMITÉ</span><h3>Approvisionnement boutique</h3><p>Constitution d'un stock de produits courants destiné à une activité de revente.</p><a href="#concept" className="text-link">Comprendre le principe <span>→</span></a></div>
            </article>
            <article className="project-card">
              <div className="project-image"><img src="https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=1000&q=85" alt="Produits de soin et d'hygiène" /><span className="project-tag">Hygiène</span></div>
              <div className="project-body"><span className="project-category">PRODUITS ESSENTIELS</span><h3>Produits d'hygiène</h3><p>Achat groupé de références d'hygiène destinées aux commerces de proximité.</p><a href="#concept" className="text-link">Comprendre le principe <span>→</span></a></div>
            </article>
            <article className="project-card">
              <div className="project-image"><img src="https://images.unsplash.com/photo-1532634896-26909d0d4b8b?auto=format&fit=crop&w=1000&q=85" alt="Bouteilles de boissons présentées sur un comptoir" /><span className="project-tag">Boissons</span></div>
              <div className="project-body"><span className="project-category">DISTRIBUTION LOCALE</span><h3>Boissons & restauration</h3><p>Approvisionnement de points de vente et activités de restauration de proximité.</p><a href="#concept" className="text-link">Comprendre le principe <span>→</span></a></div>
            </article>
          </div>
          <p className="projects-disclaimer">Les images sont illustratives. Une opération ne pourra être présentée comme disponible qu'après publication de sa fiche complète, de ses conditions et de ses risques.</p>
        </section>

        <section className="concept-band" id="concept">
          <div className="concept-copy"><span className="eyebrow">LE CONCEPT WELI</span><h2>Comprendre avant de participer.</h2><p>WELI organise la participation collective autour d'opérations commerciales identifiées. Chaque fiche doit permettre de comprendre l'activité, le montant recherché, la durée prévue, les frais éventuels et les risques associés.</p><a className="button button-primary" href="#fonctionnement">Voir les étapes <span>→</span></a></div>
          <div className="concept-points">
            <div><span className="point-icon">⌕</span><span><strong>Une fiche détaillée</strong><small>Objectif, budget, durée et conditions.</small></span></div>
            <div><span className="point-icon">▤</span><span><strong>Des preuves consultables</strong><small>Documents et mises à jour de l'opération.</small></span></div>
            <div><span className="point-icon">◷</span><span><strong>Un bilan transparent</strong><small>Résultats réels, gains éventuels et frais.</small></span></div>
          </div>
        </section>

        <section className="content-section process-section" id="fonctionnement">
          <div className="section-heading"><span className="eyebrow">COMMENT ÇA MARCHE</span><h2>Un parcours simple, <em>sans zone d'ombre.</em></h2><p>Chaque étape doit être compréhensible et vérifiable avant, pendant et après l'opération.</p></div>
          <div className="steps-grid">
            {steps.map(([number, title, text]) => <article className="step-card" key={number}><span className="step-number">{number}</span><h3>{title}</h3><p>{text}</p></article>)}
          </div>
        </section>

        <section className="risk-note"><span className="risk-symbol">i</span><div><strong>La participation comporte des risques.</strong><p>Les résultats commerciaux ne sont pas garantis. Un gain éventuel dépend des résultats réels de l'opération ; une perte ou un retard reste possible. Les conditions complètes devront être consultées avant toute participation.</p></div></section>

        <section className="closing-cta" id="acces"><div><span className="eyebrow">BIENTÔT SUR WELI</span><h2>Le collectif commence par une bonne information.</h2><p>L'espace membre et les opérations seront accessibles après leur mise en service.</p></div><a className="button button-light" href="#projets">Explorer les projets <span>→</span></a></section>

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
