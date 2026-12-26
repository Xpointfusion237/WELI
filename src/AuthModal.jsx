import React, { useEffect, useRef, useState } from "react";
import { supabase } from "./supabase";

const SITE_KEY = "0x4AAAAAAHCb8_q3iIB-pjeN";

function Captcha({ onToken }) {
  const node = useRef(null);
  const widget = useRef(null);
  useEffect(() => {
    let cancelled = false;
    const render = () => {
      if (cancelled || !node.current || !window.turnstile || widget.current !== null) return;
      widget.current = window.turnstile.render(node.current, {
        sitekey: SITE_KEY,
        callback: onToken,
        "expired-callback": () => onToken(""),
        "error-callback": () => onToken("")
      });
    };
    let script = document.querySelector('script[data-weli-turnstile="true"]');
    if (!script) {
      script = document.createElement("script");
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      script.dataset.weliTurnstile = "true";
      document.head.appendChild(script);
    }
    script.addEventListener("load", render);
    if (window.turnstile) render();
    return () => {
      cancelled = true;
      script.removeEventListener("load", render);
      if (widget.current !== null && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
    };
  }, [onToken]);
  return <div className="weli-captcha"><div ref={node}/></div>;
}

function adult(dob) {
  if (!dob) return false;
  const cutoff = new Date();
  cutoff.setFullYear(cutoff.getFullYear() - 18);
  return new Date(dob + "T00:00:00") <= cutoff;
}

async function uploadPendingPhoto(userId) {
  const dataUrl = localStorage.getItem("weli_pending_avatar");
  if (!dataUrl) return;
  const blob = await (await fetch(dataUrl)).blob();
  const ext = blob.type === "image/png" ? "png" : blob.type === "image/webp" ? "webp" : "jpg";
  const path = userId + "/avatar." + ext;
  const { error } = await supabase.storage.from("weli-profiles").upload(path, blob, { contentType: blob.type, upsert: true });
  if (error) throw error;
  const { error: profileError } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", userId);
  if (profileError) throw profileError;
  localStorage.removeItem("weli_pending_avatar");
}

export default function AuthModal({ mode, onClose, onAuthenticated }) {
  const [tab, setTab] = useState(mode || "login");
  const [form, setForm] = useState(() => ({ firstName:"", lastName:"", country:"Côte d’Ivoire", city:"", phone:"", dob:"", email:"", password:"", confirm:"", referralCode:new URLSearchParams(window.location.search).get("ref")||"" }));
  const [photo, setPhoto] = useState(null);
  const [captcha, setCaptcha] = useState("");
  const [acceptances, setAcceptances] = useState({ terms: false, risks: false, participation: false });
  const allAccepted = acceptances.terms && acceptances.risks && acceptances.participation;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => setTab(mode || "login"), [mode]);
  useEffect(() => {
    const esc = e => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", esc); document.body.style.overflow = ""; };
  }, [onClose]);

  const change = e => setForm(s => ({ ...s, [e.target.name]: e.target.value }));
  const switchTab = next => { setTab(next); setError(""); setNotice(""); setCaptcha(""); setAcceptances({ terms: false, risks: false, participation: false }); };

  async function startSocialLogin(provider) {
    setError(""); setNotice(""); setBusy(true);
    try {
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin }
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      setError(err.message || "Connexion sociale indisponible.");
      setBusy(false);
    }
  }

  async function startSocialRegistration(provider) {
    setError(""); setNotice("");
    if (!allAccepted) { setError("Coche les trois conditions obligatoires avant de continuer."); return; }
    if (!adult(form.dob)) { setError("L’inscription est réservée aux personnes âgées de 18 ans ou plus."); return; }
    if (!form.firstName.trim() || !form.lastName.trim() || !form.city.trim()) { setError("Renseigne ton nom, prénom et ta ville avant de continuer."); return; }
    if (!/^\+?[0-9]{8,15}$/.test(form.phone.replace(/[\s().-]/g, ""))) { setError("Numéro de téléphone invalide."); return; }
    setBusy(true);
    const pending = {
      firstName: form.firstName.trim(), lastName: form.lastName.trim(),
      country: form.country, city: form.city.trim(),
      phone: form.phone.replace(/[\s().-]/g, ""), dob: form.dob,
      termsAccepted: acceptances.terms, riskAccepted: acceptances.risks,
      participationAccepted: acceptances.participation, termsVersion: "v2", referralCode:form.referralCode.trim().toUpperCase()
    };
    try {
      localStorage.setItem("weli_oauth_registration_v2", JSON.stringify(pending));
      const { error: oauthError } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: window.location.origin }
      });
      if (oauthError) throw oauthError;
    } catch (err) {
      localStorage.removeItem("weli_oauth_registration_v2");
      setError(err.message || "Connexion sociale indisponible.");
      setBusy(false);
    }
  }

  async function submit(e) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    try {
      if ((tab === "login" || tab === "register" || tab === "forgot") && !captcha) throw new Error("Valide le contrôle anti-robot.");
      if (tab === "forgot") {
        if (!form.email.trim()) throw new Error("Saisis ton adresse e-mail.");
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(form.email.trim(), {
          redirectTo: window.location.origin,
          captchaToken: captcha
        });
        if (resetError) throw resetError;
        setNotice("Si un compte WELI correspond à cette adresse, un e-mail de récupération vient d’être envoyé. Vérifie aussi tes courriers indésirables.");
        return;
      }
      if (tab === "reset") {
        if (form.password.length < 8) throw new Error("Le nouveau mot de passe doit contenir au moins 8 caractères.");
        if (form.password !== form.confirm) throw new Error("Les deux mots de passe ne correspondent pas.");
        const { error: updateError } = await supabase.auth.updateUser({ password: form.password });
        if (updateError) throw updateError;
        setForm(s => ({ ...s, password: "", confirm: "" }));
        setNotice("Mot de passe modifié. Tu peux maintenant te connecter avec ton nouveau mot de passe.");
        setTab("login");
        return;
      }
      if (tab === "register" && !allAccepted) throw new Error("Tu dois accepter séparément les trois conditions avant de créer ton compte.");
      if (tab === "register") {
        if (!adult(form.dob)) throw new Error("L’inscription est réservée aux personnes âgées de 18 ans ou plus.");
        if (form.password.length < 8) throw new Error("Le mot de passe doit contenir au moins 8 caractères.");
        if (form.password !== form.confirm) throw new Error("Les mots de passe ne correspondent pas.");
        if (!/^\+?[0-9]{8,15}$/.test(form.phone.replace(/[\s().-]/g, ""))) throw new Error("Numéro de téléphone invalide.");
        if (!photo) throw new Error("Ajoute une photo de profil.");
        if (!["image/jpeg","image/png","image/webp"].includes(photo.type) || photo.size > 1200000) throw new Error("Photo JPG, PNG ou WebP de 1,2 Mo maximum.");
        const avatar = await new Promise((resolve,reject) => { const r=new FileReader(); r.onload=()=>resolve(r.result); r.onerror=()=>reject(new Error("Lecture de la photo impossible.")); r.readAsDataURL(photo); });
        const { data, error: err } = await supabase.auth.signUp({
          email: form.email.trim(), password: form.password,
          options: {
            captchaToken: captcha,
            emailRedirectTo: window.location.origin,
            data: {
              first_name: form.firstName.trim(), last_name: form.lastName.trim(),
              country: form.country, city: form.city.trim(),
              phone: form.phone.replace(/[\s().-]/g,""),
              date_of_birth: form.dob, terms_accepted: acceptances.terms, risk_accepted: acceptances.risks, participation_accepted: acceptances.participation, terms_version: "v2", referral_code: form.referralCode.trim().toUpperCase()
            }
          }
        });
        if (err) throw err;
        if (data.session && data.user) {
          localStorage.setItem("weli_pending_avatar", avatar);
          await uploadPendingPhoto(data.user.id);
          onAuthenticated?.(data.user);
          setNotice("Compte créé et connecté.");
        } else {
          localStorage.setItem("weli_pending_avatar", avatar);
          setNotice("Inscription enregistrée. Confirme ton adresse e-mail pour activer le compte. La photo sera enregistrée à ta première connexion sur cet appareil.");
        }
      } else {
        const { data, error: err } = await supabase.auth.signInWithPassword({
          email: form.email.trim(), password: form.password, options: { captchaToken: captcha }
        });
        if (err) throw err;
        if (data.user) {
          try { await uploadPendingPhoto(data.user.id); } catch (photoError) { console.warn(photoError); }
          onAuthenticated?.(data.user);
          setNotice("Connexion réussie.");
        }
      }
    } catch (err) {
      setError(err.message || "Une erreur est survenue.");
    } finally { setBusy(false); }
  }

  return <div className="weli-auth-backdrop" onMouseDown={e=>{if(e.target===e.currentTarget)onClose();}}>
    <section className="weli-auth-modal" role="dialog" aria-modal="true" aria-labelledby="weli-auth-title">
      <button className="weli-auth-close" type="button" onClick={onClose} aria-label="Fermer">×</button>
      <div className="weli-auth-brand">WELI</div>
      <p className="weli-auth-kicker">INVESTIR ENSEMBLE · GRANDIR ENSEMBLE</p>
      <h2 id="weli-auth-title">{tab==="register"?"Créer votre compte":tab==="forgot"?"Récupérer le mot de passe":tab==="reset"?"Nouveau mot de passe":"Accéder à votre espace"}</h2>
      <p className="weli-auth-intro">{tab==="register"?"Inscris-toi pour accéder aux services WELI.":tab==="forgot"?"Indique l’adresse e-mail associée à ton compte WELI.":tab==="reset"?"Choisis un nouveau mot de passe sécurisé.":"Connecte-toi avec ton adresse e-mail et ton mot de passe."}</p>
      {(tab==="login"||tab==="register")&&<div className="weli-auth-tabs">
        <button type="button" className={tab==="login"?"active":""} onClick={()=>switchTab("login")}>Connexion</button>
        <button type="button" className={tab==="register"?"active":""} onClick={()=>switchTab("register")}>Inscription</button>
      </div>}
      <form className="weli-auth-form" onSubmit={submit}>
        {tab==="register" && <>
          <div className="weli-auth-two">
            <label>Nom<input name="lastName" value={form.lastName} onChange={change} required maxLength="80"/></label>
            <label>Prénom<input name="firstName" value={form.firstName} onChange={change} required maxLength="80"/></label>
          </div>
          <div className="weli-auth-two">
            <label>Pays<select name="country" value={form.country} onChange={change}><option>Côte d’Ivoire</option><option>Burkina Faso</option><option>Mali</option><option>Sénégal</option><option>Guinée</option><option>Bénin</option><option>Togo</option><option>Niger</option><option>Cameroun</option><option>Gabon</option><option>Autre</option></select></label>
            <label>Ville<input name="city" value={form.city} onChange={change} required placeholder="Ex. Bouaké"/></label>
          </div>
          <label>Code de parrainage (facultatif)<input name="referralCode" value={form.referralCode} onChange={change} maxLength="20" placeholder="Ex. WI00000001"/><small>Si un membre vous a invité, indiquez son code.</small></label>
          <div className="weli-auth-two">
            <label>Téléphone<input name="phone" value={form.phone} onChange={change} required inputMode="tel" placeholder="0700000000"/></label>
            <label>Date de naissance<input name="dob" type="date" value={form.dob} onChange={change} required/></label>
          </div>
        </>}
        {tab!=="reset"&&<label>Adresse e-mail<input name="email" type="email" value={form.email} onChange={change} required autoComplete="email" placeholder="exemple@email.com"/></label>}
        {(tab==="login"||tab==="register"||tab==="reset")&&<label>{tab==="reset"?"Nouveau mot de passe":"Mot de passe"}<input name="password" type="password" value={form.password} onChange={change} required minLength="8" autoComplete={tab==="login"?"current-password":"new-password"}/></label>}
        {(tab==="register"||tab==="reset")&&<label>Confirmer le mot de passe<input name="confirm" type="password" value={form.confirm} onChange={change} required minLength="8" autoComplete="new-password"/></label>}
        {tab==="login"&&<button type="button" className="weli-forgot-link" onClick={()=>switchTab("forgot")}>Mot de passe oublié ?</button>}
        {tab==="login"&&<div className="weli-social-signup">
          <p>Ou se connecter avec</p>
          <div className="weli-social-buttons">
            <button type="button" onClick={()=>startSocialLogin("google")} disabled={busy}>Google</button>
            <button type="button" onClick={()=>startSocialLogin("facebook")} disabled={busy}>Facebook</button>
            <button type="button" onClick={()=>startSocialLogin("linkedin_oidc")} disabled={busy}>LinkedIn</button>
          </div>
        </div>}
        {tab==="register" && <>
          <label className="weli-photo-field">Photo de profil<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setPhoto(e.target.files?.[0]||null)} required/><small>JPG, PNG ou WebP · 1,2 Mo maximum.</small></label>
          <div className="weli-acceptance-group" aria-label="Conditions obligatoires à accepter">
            <p className="weli-acceptance-heading">Avant de créer ton compte, accepte les trois conditions :</p>
            <label className="weli-terms"><input type="checkbox" checked={acceptances.terms} onChange={e=>setAcceptances(s=>({...s,terms:e.target.checked}))} required/><span>1. J’accepte les <a href="/conditions-generales.html" target="_blank" rel="noreferrer">conditions générales d’utilisation (CGU)</a> de WELI.</span></label>
            <label className="weli-terms"><input type="checkbox" checked={acceptances.risks} onChange={e=>setAcceptances(s=>({...s,risks:e.target.checked}))} required/><span>2. Je reconnais qu’un investissement comporte un risque de perte partielle ou totale du capital et qu’aucun rendement n’est garanti.</span></label>
            <label className="weli-terms"><input type="checkbox" checked={acceptances.participation} onChange={e=>setAcceptances(s=>({...s,participation:e.target.checked}))} required/><span>3. Je confirme avoir lu et compris les informations et conditions de WELI et créer mon compte de manière libre et volontaire.</span></label>
          </div>
          <div className="weli-social-signup">
            <p>Ou continuer avec un compte social</p>
            <small>Renseigne d’abord les champs personnels et accepte les trois conditions. L’adresse e-mail sera récupérée auprès du fournisseur.</small>
            <div className="weli-social-buttons">
              <button type="button" onClick={()=>startSocialRegistration("google")} disabled={busy}>Continuer avec Google</button>
              <button type="button" onClick={()=>startSocialRegistration("facebook")} disabled={busy}>Continuer avec Facebook</button>
              <button type="button" onClick={()=>startSocialRegistration("linkedin_oidc")} disabled={busy}>Continuer avec LinkedIn</button>
            </div>
          </div>
        </>}
        {(tab==="login"||tab==="register"||tab==="forgot")&&<Captcha onToken={setCaptcha}/>}
        {error && <p className="weli-auth-error" role="alert">{error}</p>}
        {notice && <p className="weli-auth-success" role="status">{notice}</p>}
        <button className="weli-auth-submit" type="submit" disabled={busy}>{busy?"Traitement...":tab==="register"?"Créer mon compte":tab==="forgot"?"Envoyer le lien":tab==="reset"?"Enregistrer le nouveau mot de passe":"Se connecter"}</button>
        {(tab==="forgot"||tab==="reset")&&<button type="button" className="weli-forgot-link" onClick={()=>switchTab("login")}>Retour à la connexion</button>}
      </form>
      <p className="weli-auth-privacy">Les inscriptions par e-mail nécessitent une confirmation de l’adresse. Les inscriptions sociales passent par le fournisseur choisi. Le téléphone reste un contact à vérifier.</p>
    </section>
  </div>;
}
