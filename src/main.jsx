import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";

const LOGO = "/images/logo/Logo%20WELI%20_%20investir%20et%20grandir%20ensemble1.png";

const projects = [
  {name:"Approvisionnement boutique", sector:"Boutique", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"100 000 F", duration:"10 jours", image:"https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=900&q=85", desc:"Produits de consommation courante pour commerce de proximité."},
  {name:"Produits d’hygiène", sector:"Hygiène", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"50 000 F", duration:"7 jours", image:"https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=900&q=85", desc:"Approvisionnement groupé en produits d’hygiène essentiels."},
  {name:"Boissons pour maquis", sector:"Boissons", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"150 000 F", duration:"7 jours", image:"https://images.unsplash.com/photo-1532634896-26909d0d4b8b?auto=format&fit=crop&w=900&q=85", desc:"Constitution d’un stock de boissons destiné à la revente."},
  {name:"Approvisionnement restaurant", sector:"Restaurant", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"200 000 F", duration:"14 jours", image:"https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=85", desc:"Achat groupé de matières premières pour restauration."},
  {name:"Stock de gaz domestique", sector:"Gaz", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"300 000 F", duration:"14 jours", image:"https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=900&q=85", desc:"Opération d’approvisionnement en bouteilles de gaz."},
  {name:"Épicerie de quartier", sector:"Boutique", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"100 000 F", duration:"10 jours", image:"https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=900&q=85", desc:"Renouvellement d’un stock de produits alimentaires."},
  {name:"Produits d’entretien", sector:"Hygiène", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"50 000 F", duration:"7 jours", image:"https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=900&q=85", desc:"Produits d’entretien et d’usage quotidien."},
  {name:"Ravitaillement boissons", sector:"Boissons", country:"Côte d’Ivoire", flag:"🇨🇮", budget:"150 000 F", duration:"7 jours", image:"https://images.unsplash.com/photo-1544145945-f90425340c7e?auto=format&fit=crop&w=900&q=85", desc:"Préparation d’un stock de boissons pour point de vente."}
];

function Logo(){return <img className="logo" src={LOGO} alt="WELI"/>}

function HeroArt(){return <div className="money-art" aria-hidden="true"><div className="coin coin-a"></div><div className="coin coin-b"></div><div className="coin coin-c"></div><div className="coin coin-d"></div><div className="coin coin-e"></div><span className="arrow-up arrow-a">↑</span><span className="arrow-up arrow-b">↑</span><span className="arrow-up arrow-c">↑</span><i className="glow-dot dot-a"></i><i className="glow-dot dot-b"></i></div>}

function ProjectCard({p}){return <article className="project-card"><div className="project-image"><img src={p.image} alt={p.name}/><span className="image-status">En préparation</span></div><div className="project-body"><h3>{p.name}</h3><p className="project-desc">{p.desc}</p><div className="tags"><span className="tag tag-primary">{p.sector}</span><span className="tag tag-green">Participation collective</span><span className="country">{p.flag} {p.country}</span></div><div className="raised-line"><strong>Collecte</strong><b>Ouverture prochaine</b></div><div className="progress"><span></span></div><div className="project-stats"><div><small>Budget indicatif</small><strong>{p.budget}</strong></div><div><small>Durée estimée</small><strong>{p.duration}</strong></div><div><small>Participants</small><strong>À définir</strong></div></div></div></article>}

function App(){
 const [menu,setMenu]=useState(false),[query,setQuery]=useState(""),[sector,setSector]=useState("Tous");
 const filtered=projects.filter(p=>(sector==="Tous"||p.sector===sector)&& (p.name+" "+p.desc+" "+p.sector).toLowerCase().includes(query.toLowerCase()));
 return <div className="page">
  <header className="header"><a href="#" className="brand"><Logo/></a><button className="hamburger" onClick={()=>setMenu(!menu)} aria-label="Ouvrir le menu"><span></span><span></span><span></span></button><nav className={menu?"nav nav-open":"nav"}><a href="#accueil" onClick={()=>setMenu(false)}>Accueil</a><a className="active" href="#opportunites" onClick={()=>setMenu(false)}>Investir</a><a href="#fonctionnement" onClick={()=>setMenu(false)}>Comment ça marche</a><a href="#apropos" onClick={()=>setMenu(false)}>À propos</a><a href="#contact" onClick={()=>setMenu(false)}>Nous contacter</a><a className="login" href="#connexion" onClick={()=>setMenu(false)}>Connexion</a><a className="signup" href="#inscription" onClick={()=>setMenu(false)}>Créer un compte</a></nav></header>
  <main id="accueil">
   <section className="hero"><div className="hero-copy"><h1>Investir ensemble,<br/>faire grandir le commerce local.</h1><p>Découvrez les opérations commerciales proposées sur WELI. Participez collectivement à des achats destinés aux commerces de proximité et suivez chaque étape en toute transparence.</p></div><HeroArt/></section>
   <section className="listing" id="opportunites"><div className="listing-head"><h2>Opportunités de participation</h2><div className="tools"><select aria-label="Filtrer par secteur" value={sector} onChange={e=>setSector(e.target.value)}><option>Tous</option><option>Boutique</option><option>Hygiène</option><option>Boissons</option><option>Restaurant</option><option>Gaz</option></select><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher"/></label></div></div>
    <div className="mobile-filter"><select value={sector} onChange={e=>setSector(e.target.value)}><option>Tous les secteurs</option><option>Boutique</option><option>Hygiène</option><option>Boissons</option><option>Restaurant</option><option>Gaz</option></select><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une opération"/></div>
    <div className="project-grid">{filtered.map((p,i)=><ProjectCard p={p} key={p.name+i}/>)}</div>
    <p className="notice">Les opérations présentées sont des exemples de préparation. Aucune collecte n’est ouverte à ce stade. Les montants et durées sont indicatifs ; aucun gain n’est garanti.</p>
   </section>
   <section className="how" id="fonctionnement"><h2>Comment ça marche ?</h2><div className="how-grid"><div><b>01</b><strong>Choisissez une opération</strong><p>Consultez son objectif, son budget et ses conditions.</p></div><div><b>02</b><strong>Définissez votre participation</strong><p>Choisissez un montant dans les limites prévues.</p></div><div><b>03</b><strong>Suivez l’activité</strong><p>Retrouvez les étapes, justificatifs et résultats réels.</p></div></div></section>
  </main>
  <footer id="contact"><Logo/><span>Investir ensemble. Grandir ensemble.</span><small>© {new Date().getFullYear()} WELI · Côte d’Ivoire</small></footer>
 </div>
}
createRoot(document.getElementById("root")).render(<App/>);
