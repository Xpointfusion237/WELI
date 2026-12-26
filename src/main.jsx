import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import AuthModal from "./AuthModal";
import { supabase } from "./supabase";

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

const sectors = [
  {icon:"🚗",name:"Automobile",desc:"Commerce, mobilité et services automobiles."},
  {icon:"🏢",name:"Immobilier",desc:"Projets immobiliers et activités connexes."},
  {icon:"＋",name:"Santé",desc:"Services, équipements et solutions de santé."},
  {icon:"🛍️",name:"Commerce",desc:"Boutiques, distribution et approvisionnement."},
  {icon:"💡",name:"Technologie",desc:"Startups et solutions numériques innovantes."},
  {icon:"🌱",name:"Agriculture",desc:"Production, transformation et valorisation."},
  {icon:"🏭",name:"Industrie",desc:"Production et transformation de biens."},
  {icon:"🍽️",name:"Restauration",desc:"Restauration, alimentation et services."}
];


async function uploadPendingAvatarForUser(userId){
 const dataUrl=localStorage.getItem("weli_pending_avatar");
 if(!dataUrl)return;
 const blob=await (await fetch(dataUrl)).blob();
 const ext=blob.type==="image/png"?"png":blob.type==="image/webp"?"webp":"jpg";
 const path=userId+"/avatar."+ext;
 const {error}=await supabase.storage.from("weli-profiles").upload(path,blob,{contentType:blob.type,upsert:true});
 if(error)throw error;
 const {error:profileError}=await supabase.from("profiles").update({avatar_path:path}).eq("id",userId);
 if(profileError)throw profileError;
 localStorage.removeItem("weli_pending_avatar");
}

function Logo(){return <img className="logo" src={LOGO} alt="WELI"/>}
function ProjectCard({p}){return <article className="project-card"><div className="project-image"><img src={p.image} alt={p.name} loading="lazy" decoding="async"/><span className="image-status">Illustration</span></div><div className="project-body"><h3>{p.name}</h3><p className="project-desc">{p.desc}</p><div className="tags"><span className="tag tag-primary">{p.sector}</span><span className="tag tag-green">Exemple d’opération</span><span className="country">{p.flag} {p.country}</span></div><div className="raised-line"><strong>Statut</strong><b>Non ouvert</b></div><div className="progress"><span></span></div><div className="project-stats"><div><small>Budget indicatif</small><strong>{p.budget}</strong></div><div><small>Durée estimée</small><strong>{p.duration}</strong></div><div><small>Participants</small><strong>À définir</strong></div></div></div></article>}

function App(){
 const [menu,setMenu]=useState(false),[query,setQuery]=useState(""),[sector,setSector]=useState("Tous"),[showBackToTop,setShowBackToTop]=useState(false),[authMode,setAuthMode]=useState("login"),[authOpen,setAuthOpen]=useState(false),[member,setMember]=useState(null);
 useEffect(()=>{
  const updateVisibility=()=>setShowBackToTop(window.scrollY>350);
  updateVisibility();
  window.addEventListener("scroll",updateVisibility,{passive:true});
  return ()=>window.removeEventListener("scroll",updateVisibility);
 },[]);
 const backToTop=()=>window.scrollTo({top:0,behavior:"smooth"});
 useEffect(()=>{let alive=true;supabase.auth.getUser().then(async({data})=>{if(!alive)return;setMember(data.user||null);if(data.user){try{await uploadPendingAvatarForUser(data.user.id)}catch(error){console.warn("WELI avatar upload:",error)}}});const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{setMember(session?.user||null);if(session?.user)window.setTimeout(()=>uploadPendingAvatarForUser(session.user.id).catch(error=>console.warn("WELI avatar upload:",error)),0)});return ()=>{alive=false;subscription.unsubscribe()};},[]);
 const openAuth=(mode)=>{setAuthMode(mode);setAuthOpen(true);setMenu(false)};
 const filtered=projects.filter(p=>(sector==="Tous"||p.sector===sector)&&(p.name+" "+p.desc+" "+p.sector).toLowerCase().includes(query.toLowerCase()));
 return <div className="page">
  <header className="header"><a href="#accueil" className="brand"><Logo/></a><button className="hamburger" onClick={()=>setMenu(!menu)} aria-label={menu?"Fermer le menu":"Ouvrir le menu"} aria-expanded={menu} aria-controls="site-navigation"><span></span><span></span><span></span></button><nav id="site-navigation" className={menu?"nav nav-open":"nav"}><a href="#accueil" onClick={()=>setMenu(false)}>Accueil</a><a href="#opportunites" onClick={()=>setMenu(false)}>Les projets</a><a href="#secteurs" onClick={()=>setMenu(false)}>Secteurs</a><a href="#fonctionnement" onClick={()=>setMenu(false)}>Comment ça marche</a><a href="#apropos" onClick={()=>setMenu(false)}>À propos</a>{member?<><span className="member-label">Mon espace</span><button className="login" type="button" onClick={async()=>{await supabase.auth.signOut();setMember(null)}}>Déconnexion</button></>:<><a className="login" href="#connexion" onClick={e=>{e.preventDefault();openAuth("login")}}>Connexion</a><a className="signup" href="#inscription" onClick={e=>{e.preventDefault();openAuth("register")}}>Rejoindre WELI</a></>}</nav></header>
  <main id="accueil">
   <section className="hero hero-weli"><div className="hero-copy"><span className="hero-eyebrow">FINANCEMENT PARTICIPATIF · INVESTISSEMENT ÉTHIQUE</span><h1>Investir ensemble.<br/><span className="hero-nowrap">Faire grandir l’économie réelle.</span></h1><p>Découvrez des entreprises et des projets qui placent l’éthique, la transparence et la création de valeur au cœur de leur développement. Analysez les opportunités et participez selon vos moyens.</p><div className="hero-actions"><a href="#opportunites" className="hero-primary">Découvrir les projets <span>→</span></a><a href="#fonctionnement" className="hero-secondary">Comprendre WELI</a></div><div className="hero-trust"><span>✓ Cadre éthique recherché</span><span>✓ Participation flexible</span><span>✓ Suivi transparent</span></div></div><div className="hero-visual" aria-hidden="true"><img className="hero-brand-mark" src={LOGO} alt=""/><div className="hero-orbit orbit-one"></div><div className="hero-orbit orbit-two"></div><span className="visual-dot dot-one"></span><span className="visual-dot dot-two"></span></div></section>
   <section className="intro-section" id="apropos"><div className="section-kicker">BIENVENUE CHEZ WELI</div><div className="intro-grid"><h2>Le financement participatif qui donne du sens à votre investissement.</h2><div><p>WELI a pour ambition de mettre en relation des porteurs de projets et des personnes qui souhaitent contribuer au développement d’activités économiques concrètes. La plateforme entend promouvoir une approche responsable, inspirée des principes de la finance halal, avec des informations claires sur l’activité financée et le partage éventuel des résultats.</p><p>Chaque opportunité doit pouvoir être comprise avant toute participation : activité financée, objectifs, risques, durée et modalités.</p></div></div></section>
   <section className="why-section"><div className="section-kicker">POURQUOI CHOISIR WELI ?</div><h2>Une approche fondée sur des valeurs fortes.</h2><div className="benefit-grid"><article><span className="benefit-icon">✧</span><h3>Une démarche éthique</h3><p>Des critères d’activité et de pratiques devront être définis, documentés et appliqués avant l’ouverture de chaque opportunité.</p></article><article><span className="benefit-icon">↗</span><h3>Des montants flexibles</h3><p>Les montants minimum et maximum seront indiqués clairement pour chaque opportunité publiée.</p></article><article><span className="benefit-icon">⌕</span><h3>De la transparence</h3><p>Des informations claires sur les objectifs, les étapes, les risques et l’utilisation des fonds.</p></article><article><span className="benefit-icon">◎</span><h3>Un suivi des projets</h3><p>Chaque projet devra présenter des étapes de suivi et rendre compte des résultats réellement constatés.</p></article></div><p className="benefit-footnote">Les critères de conformité, les modalités de sélection et les éventuels frais sont présentés dans les conditions propres à chaque projet avant toute participation.</p></section>
   <section className="sectors-section" id="secteurs"><div className="section-kicker">UN LARGE CHOIX DE DOMAINES</div><div className="section-heading-row"><div><h2>Explorez les secteurs qui font avancer l’économie.</h2><p>Des activités variées, des besoins concrets et des opportunités à découvrir.</p></div><a href="#opportunites">Voir les projets <span>→</span></a></div><div className="sector-grid">{sectors.map(s=><article className="sector-card" key={s.name}><span className="sector-icon">{s.icon}</span><div><h3>{s.name}</h3><p>{s.desc}</p></div><span className="sector-arrow">↗</span></article>)}</div></section>
   <section className="listing" id="opportunites"><div className="listing-head"><div><div className="section-kicker">À DÉCOUVRIR</div><h2>Les projets et opérations</h2><p className="listing-subtitle">Exemples de présentation uniquement : aucune de ces opérations n’est ouverte à la participation.</p></div><div className="tools"><select aria-label="Filtrer par secteur" value={sector} onChange={e=>setSector(e.target.value)}><option>Tous</option><option>Boutique</option><option>Hygiène</option><option>Boissons</option><option>Restaurant</option><option>Gaz</option></select><label className="search"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher"/></label></div></div>
    <div className="mobile-filter"><select aria-label="Filtrer les opérations par secteur" value={sector} onChange={e=>setSector(e.target.value)}><option value="Tous">Tous les secteurs</option><option>Boutique</option><option>Hygiène</option><option>Boissons</option><option>Restaurant</option><option>Gaz</option></select><input aria-label="Rechercher une opération" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Rechercher une opération"/></div>
    <div className="project-grid">{filtered.map((p,i)=><ProjectCard p={p} key={p.name+i}/>)}</div>{filtered.length===0&&<p className="empty-results">Aucune opération ne correspond à votre recherche. Essayez un autre terme ou secteur.</p>}
    <p className="notice">Ces fiches sont des exemples de présentation et ne constituent pas des offres ouvertes à l’investissement. Les projets, budgets et durées devront être confirmés et vérifiés avant publication. Un investissement comporte des risques de perte en capital et de retard ; aucun rendement n’est garanti.</p>
   </section>
   <section className="selection-section"><div className="selection-copy"><div className="section-kicker">EXIGENCE & RESPONSABILITÉ</div><h2>Un cadre d’étude clair pour chaque projet.</h2><p>Avant toute publication, chaque opportunité devra faire l’objet d’un examen de son activité, de ses besoins, des informations disponibles et des risques associés. Les critères et justificatifs devront être consultables par les participants.</p><p>La présentation d’un projet ne vaut ni certification halal ni garantie de réussite. Les participants devront pouvoir consulter les conditions, les frais éventuels et les risques avant toute décision.</p><a href="#fonctionnement" className="text-link">Découvrir notre démarche <span>→</span></a></div><div className="selection-panel"><div className="selection-panel-top"><span>LA MÉTHODE WELI</span><span className="selection-check">✓</span></div><div className="selection-step"><b>01</b><div><strong>Comprendre l’activité</strong><small>Nature du projet et secteur concerné</small></div></div><div className="selection-step"><b>02</b><div><strong>Étudier les informations</strong><small>Documents, besoins et viabilité présentés</small></div></div><div className="selection-step"><b>03</b><div><strong>Présenter les conditions</strong><small>Risques, durée et modalités de participation</small></div></div></div></section>
   <section className="how" id="fonctionnement"><div className="section-kicker">UN PARCOURS SIMPLE</div><h2>Comment fonctionne WELI ?</h2><p className="how-intro">Prenez le temps de comprendre chaque opportunité avant de décider.</p><div className="how-grid"><div><b>01</b><strong>Découvrez les projets</strong><p>Explorez les entreprises, leur activité, leurs objectifs et leurs besoins.</p></div><div><b>02</b><strong>Analysez les conditions</strong><p>Étudiez les documents, le montant, la durée et les risques associés.</p></div><div><b>03</b><strong>Participez et suivez</strong><p>Si vous décidez de participer, suivez les étapes et les résultats réels du projet.</p></div></div></section>
   <section className="final-cta"><div><span>WELI · INVESTIR ENSEMBLE</span><h2>Et si votre prochaine décision faisait grandir un projet ?</h2><p>Explorez les opportunités et découvrez une autre façon de soutenir l’économie réelle.</p></div><a href="#opportunites">Explorer les projets <span>→</span></a></section>
  </main>
  {showBackToTop&&<button className="back-to-top" type="button" onClick={backToTop} aria-label="Retour en haut de page" title="Retour en haut">↑</button>}
  {authOpen&&<AuthModal mode={authMode} onClose={()=>setAuthOpen(false)} onAuthenticated={user=>setMember(user)}/>}
  <footer id="contact"><Logo/><span>Investir ensemble. Grandir ensemble.</span><div className="footer-links"><a href="#apropos">À propos</a><a href="#fonctionnement">Fonctionnement</a><a href="#opportunites">Les projets</a></div><small>© {new Date().getFullYear()} WELI · Côte d’Ivoire</small></footer>
 </div>
}
createRoot(document.getElementById("root")).render(<App/>);
