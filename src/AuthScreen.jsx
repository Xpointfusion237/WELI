import React, { useState } from "react";
import { supabase } from "./lib/supabase.js";

export default function AuthScreen({ recovery = false, onRecoveryDone }) {
  const [mode, setMode] = useState(recovery ? "recovery" : "login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const submit = async event => {
    event.preventDefault();
    setError("");
    setMessage("");
    if (mode !== "forgot" && password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (mode === "register" && password !== confirmPassword) {
      setError("Les deux mots de passe ne correspondent pas.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        if (!data.session) {
          setMessage("Compte créé. Consultez votre boîte email pour confirmer votre adresse, puis connectez-vous.");
        }
      } else if (mode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim().toLowerCase(),
          password,
        });
        if (error) throw error;
      } else if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
          redirectTo: window.location.origin,
        });
        if (error) throw error;
        setMessage("Si cette adresse possède un compte, un lien de réinitialisation vient d’être envoyé.");
      } else if (mode === "recovery") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        setMessage("Votre mot de passe a été modifié.");
        window.setTimeout(() => onRecoveryDone?.(), 900);
      }
    } catch (err) {
      setError(err?.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setBusy(false);
    }
  };

  const title = mode === "register" ? "Créer mon compte" : mode === "forgot" ? "Mot de passe oublié" : mode === "recovery" ? "Nouveau mot de passe" : "Connexion à WELI";

  return (
    <main className="auth-shell">
      <section className="auth-card">
        <div className="auth-brand"><span className="brand-mark">W</span><span>WELI</span></div>
        <span className="auth-eyebrow">VOTRE ACTIVITÉ, MIEUX ORGANISÉE</span>
        <h1>{title}</h1>
        <p className="auth-intro">
          {mode === "register" ? "Créez votre espace professionnel et retrouvez vos informations sur vos appareils." :
           mode === "forgot" ? "Indiquez votre adresse email pour recevoir un lien sécurisé." :
           mode === "recovery" ? "Choisissez un mot de passe sécurisé pour votre compte." :
           "Connectez-vous pour retrouver vos ventes, vos clients et vos rendez-vous."}
        </p>

        {mode !== "recovery" && mode !== "forgot" && (
          <div className="auth-tabs">
            <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setError(""); setMessage(""); }}>Connexion</button>
            <button type="button" className={mode === "register" ? "active" : ""} onClick={() => { setMode("register"); setError(""); setMessage(""); }}>Créer un compte</button>
          </div>
        )}

        <form className="auth-form" onSubmit={submit}>
          {mode !== "recovery" && (
            <label>Adresse email
              <input type="email" required autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="nom@exemple.com"/>
            </label>
          )}
          {mode !== "forgot" && (
            <label>{mode === "recovery" ? "Nouveau mot de passe" : "Mot de passe"}
              <input type="password" required minLength={8} autoComplete={mode === "register" || mode === "recovery" ? "new-password" : "current-password"} value={password} onChange={e => setPassword(e.target.value)} placeholder="8 caractères minimum"/>
            </label>
          )}
          {mode === "register" && (
            <label>Confirmer le mot de passe
              <input type="password" required minLength={8} autoComplete="new-password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Répétez le mot de passe"/>
            </label>
          )}
          {error && <div className="auth-feedback error" role="alert">{error}</div>}
          {message && <div className="auth-feedback success" role="status">{message}</div>}
          <button className="primary-button full auth-submit" type="submit" disabled={busy}>
            {busy ? "Veuillez patienter…" : mode === "register" ? "Créer mon compte" : mode === "forgot" ? "Envoyer le lien" : mode === "recovery" ? "Enregistrer le mot de passe" : "Se connecter"}
          </button>
        </form>

        {mode === "login" && <button className="auth-link" type="button" onClick={() => { setMode("forgot"); setError(""); setMessage(""); }}>Mot de passe oublié ?</button>}
        {(mode === "forgot" || mode === "recovery") && <button className="auth-link" type="button" onClick={() => { setMode("login"); setError(""); setMessage(""); }}>Retour à la connexion</button>}
        <p className="auth-security">Connexion sécurisée · Données privées par compte</p>
      </section>
    </main>
  );
}
