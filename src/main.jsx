import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "./style.css";
import AuthScreen from "./AuthScreen.jsx";
import { supabase } from "./lib/supabase.js";

const STORAGE_KEY = "weli-pro-data-v1"; // Conservé pour retrouver les données déjà enregistrées.
const ONBOARDING_VERSION = "2";
const LOCAL_OWNER_KEY = "weli-local-data-owner-v1";
const CLOUD_TABLE = "weli_business_data";
const TODAY = new Date().toISOString().slice(0, 10);
const money = value => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 0 }).format(Number(value || 0)) + " FCFA";
const shortDate = value => value ? new Date(value + "T12:00:00").toLocaleDateString("fr-FR", { day: "2-digit", month: "short" }) : "—";
const fullDate = value => value ? new Date(value + "T12:00:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "—";
const makeId = () => crypto.randomUUID ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(16).slice(2);
const phoneForWhatsApp = value => {
  let phone = String(value || "").replace(/\D/g, "");
  if (phone.startsWith("00")) phone = phone.slice(2);
  if (phone.startsWith("0")) phone = "225" + phone.slice(1);
  if (phone.length === 10) phone = "225" + phone;
  return phone;
};
const whatsappLink = (phone, message) => "https://wa.me/" + phoneForWhatsApp(phone) + "?text=" + encodeURIComponent(message);

// Données de démonstration ivoiriennes chargées lors de la première utilisation.
function makeDemoData(mode = "boutique") {
  const day = new Date();
  const date = offset => { const d = new Date(day); d.setDate(d.getDate() + offset); return d.toISOString().slice(0, 10); };
  return {
    mode,
    businessName: "Ma petite activité",
    createdAt: new Date().toISOString(),
    customers: [
      { id: "c1", name: "Aminata Koné", phone: "0708123456", createdAt: new Date().toISOString() },
      { id: "c2", name: "Moussa Traoré", phone: "0509234567", createdAt: new Date().toISOString() },
      { id: "c3", name: "Fatou Bamba", phone: "0106345678", createdAt: new Date().toISOString() },
      { id: "c4", name: "Koffi Yao", phone: "0707456789", createdAt: new Date().toISOString() }
    ],
    products: [
      { id: "p1", name: "Huile de palme 1 L", quantity: 8, threshold: 5, price: 1800 },
      { id: "p2", name: "Savon de toilette", quantity: 4, threshold: 6, price: 500 },
      { id: "p3", name: "Riz parfumé 5 kg", quantity: 14, threshold: 4, price: 4500 },
      { id: "p4", name: "Lait en poudre", quantity: 9, threshold: 3, price: 3200 },
      { id: "p5", name: "Sucre 1 kg", quantity: 2, threshold: 5, price: 900 }
    ],
    debts: [
      { id: "d1", customerId: "c1", customerName: "Aminata Koné", phone: "0708123456", amount: 6500, paid: 2000, product: "Riz parfumé 5 kg", dueDate: date(-2), createdAt: new Date().toISOString() },
      { id: "d2", customerId: "c2", customerName: "Moussa Traoré", phone: "0509234567", amount: 4200, paid: 0, product: "Huile + sucre", dueDate: date(0), createdAt: new Date().toISOString() },
      { id: "d3", customerId: "c3", customerName: "Fatou Bamba", phone: "0106345678", amount: 3000, paid: 1000, product: "Lait en poudre", dueDate: date(4), createdAt: new Date().toISOString() }
    ],
    sales: [
      { id: "s1", productId: "p3", productName: "Riz parfumé 5 kg", quantity: 1, unitPrice: 4500, total: 4500, paymentType: "cash", customerName: "", date: TODAY, createdAt: new Date().toISOString() },
      { id: "s2", productId: "p1", productName: "Huile de palme 1 L", quantity: 2, unitPrice: 1800, total: 3600, paymentType: "cash", customerName: "", date: TODAY, createdAt: new Date().toISOString() }
    ],
    appointments: [
      { id: "a1", customerId: "c1", customerName: "Aminata Koné", phone: "0708123456", service: "Tresses collées", date: TODAY, time: "10:00", price: 12000, deposit: 5000, status: "confirmed", createdAt: new Date().toISOString() },
      { id: "a2", customerId: "c2", customerName: "Moussa Traoré", phone: "0509234567", service: "Coupe homme", date: TODAY, time: "14:30", price: 3000, deposit: 1000, status: "confirmed", createdAt: new Date().toISOString() },
      { id: "a3", customerId: "c4", customerName: "Koffi Yao", phone: "0707456789", service: "Soins capillaires", date: date(1), time: "09:00", price: 8000, deposit: 3000, status: "confirmed", createdAt: new Date().toISOString() }
    ],
    payments: []
  };
}

// Les informations sont conservées dans le navigateur pour survivre aux rechargements.
function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && Array.isArray(parsed.products) && Array.isArray(parsed.debts) && Array.isArray(parsed.appointments)) return parsed;
    }
  } catch (error) { console.error("Lecture des données WELI impossible", error); }
  return null;
}

function Icon({ name, size = 20 }) {
  const paths = {
    home: <><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></>,
    debt: <><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h5M16 16h1"/></>,
    stock: <><path d="m3 7 9-4 9 4-9 4-9-4Z"/><path d="M3 7v10l9 4 9-4V7M12 11v10"/></>,
    more: <><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4M17 3v4M3 10h18M8 14h3M8 17h2"/></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></>,
    plus: <><path d="M12 5v14M5 12h14"/></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    back: <><path d="m15 18-6-6 6-6"/></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.7 1l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.7-1l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-2l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.7-1l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.7 1l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 2Z"/></>,
    cash: <><rect x="2.5" y="5" width="19" height="14" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6 9h.01M18 15h.01"/></>,
    check: <path d="m5 12 4 4L19 6"/>,
    clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
    whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8 8.5c.5 3 2.5 5 5.5 5.5l1.2-1.2 2 .8c-.2 1.4-1.2 2.2-2.7 2.2-3.4-.3-6.7-3.6-7-7 0-1.5.8-2.5 2.2-2.7l.8 2L8 8.5Z"/></>,
    close: <><path d="m6 6 12 12M18 6 6 18"/></>,
    trend: <><path d="m3 17 6-6 4 4 8-9"/><path d="M15 6h6v6"/></>,
    receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z"/><path d="M8 8h8M8 12h8M8 16h4"/></>
  };
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths.home}</svg>;
}

function App() {
  const [data, setData] = useState(() => loadData());
  const [setupMode, setSetupMode] = useState(() => localStorage.getItem("weli-onboarding-version") !== ONBOARDING_VERSION);
  const [activeTab, setActiveTab] = useState("today");
  const [page, setPage] = useState("");
  const [modal, setModal] = useState("");
  const [editingId, setEditingId] = useState("");
  const [toast, setToast] = useState("");
  const [search, setSearch] = useState("");
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [dateFilter, setDateFilter] = useState(TODAY);
  const [form, setForm] = useState({});
  const [busy, setBusy] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [authSession, setAuthSession] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cloudReady, setCloudReady] = useState(false);
  const [cloudError, setCloudError] = useState("");
  const [syncState, setSyncState] = useState("saved");
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [syncAttempt, setSyncAttempt] = useState(0);

  useEffect(() => { if (data) localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }, [data]);

  // Session persistante : l’utilisateur reste connecté après fermeture du navigateur.
  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data: sessionData, error }) => {
      if (!active) return;
      if (error) setCloudError(error.message);
      setAuthSession(sessionData?.session || null);
      setAuthLoading(false);
    });
    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      setAuthSession(session || null);
      if (event === "PASSWORD_RECOVERY") setRecoveryMode(true);
      if (event === "SIGNED_OUT") setRecoveryMode(false);
      setAuthLoading(false);
    });
    return () => { active = false; authListener.subscription.unsubscribe(); };
  }, []);

  // Chargement des données privées du compte. Les anciennes données locales ne sont
  // importées qu’une seule fois et jamais transférées vers le compte d’une autre personne.
  useEffect(() => {
    if (!authSession?.user?.id) {
      setCloudReady(false);
      setCloudError("");
      setData(loadData());
      return;
    }
    let cancelled = false;
    const userId = authSession.user.id;
    setCloudReady(false);
    setCloudError("");
    (async () => {
      const { data: remote, error } = await supabase.from(CLOUD_TABLE)
        .select("payload").eq("user_id", userId).maybeSingle();
      if (error) throw error;
      let nextData = remote?.payload || null;
      if (!nextData) {
        const localOwner = localStorage.getItem(LOCAL_OWNER_KEY);
        const localData = (!localOwner || localOwner === userId) ? loadData() : null;
        nextData = localData;
        if (nextData) {
          const { error: importError } = await supabase.from(CLOUD_TABLE).upsert({
            user_id: userId, payload: nextData, updated_at: new Date().toISOString()
          }, { onConflict: "user_id" });
          if (importError) throw importError;
        }
      }
      if (cancelled) return;
      if (nextData) localStorage.setItem(STORAGE_KEY, JSON.stringify(nextData));
      else localStorage.removeItem(STORAGE_KEY);
      localStorage.setItem(LOCAL_OWNER_KEY, userId);
      setData(nextData);
      setCloudReady(true);
      setSyncState("saved");
    })().catch(error => {
      if (cancelled) return;
      setCloudError(error?.message || "Impossible de charger les données du compte.");
      setCloudReady(false);
    });
    return () => { cancelled = true; };
  }, [authSession?.user?.id, syncAttempt]);

  // Synchronisation en direct : les changements faits sur un autre appareil
  // apparaissent automatiquement sans recharger la page.
  useEffect(() => {
    const userId = authSession?.user?.id;
    if (!userId || !cloudReady) return;
    const applyRemoteChange = payload => {
      const incoming = payload?.new?.payload;
      if (!incoming || typeof incoming !== "object") return;
      const current = loadData();
      if (JSON.stringify(current) === JSON.stringify(incoming)) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
      setData(incoming);
      setSyncState("saved");
    };
    const channel = supabase.channel("weli-business-sync-" + userId)
      .on("postgres_changes", {
        event: "*",
        schema: "public",
        table: CLOUD_TABLE,
        filter: "user_id=eq." + userId
      }, applyRemoteChange)
      .subscribe(status => {
        if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") setSyncState("error");
      });
    return () => { supabase.removeChannel(channel); };
  }, [authSession?.user?.id, cloudReady]);

  // Chaque modification est enregistrée sur Supabase avec un court délai anti-rafale.
  useEffect(() => {
    if (!authSession?.user?.id || !cloudReady || !data) return;
    let cancelled = false;
    setSyncState("saving");
    const timer = window.setTimeout(async () => {
      const { error } = await supabase.from(CLOUD_TABLE).upsert({
        user_id: authSession.user.id, payload: data, updated_at: new Date().toISOString()
      }, { onConflict: "user_id" });
      if (cancelled) return;
      if (error) setSyncState("error");
      else setSyncState("saved");
    }, 650);
    return () => { cancelled = true; window.clearTimeout(timer); };
  }, [data, authSession?.user?.id, cloudReady]);
  useEffect(() => { const timer = window.setTimeout(() => setShowSplash(false), 1700); return () => window.clearTimeout(timer); }, []);
  useEffect(() => { if (toast) { const timer = setTimeout(() => setToast(""), 2800); return () => clearTimeout(timer); } }, [toast]);

  const patch = (key, value) => setData(current => ({ ...current, [key]: value }));
  const customerFor = id => data?.customers.find(customer => customer.id === id);
  const balanceDebt = debt => Math.max(0, Number(debt.amount) - Number(debt.paid || 0));
  const remainingAppointment = appointment => Math.max(0, Number(appointment.price) - Number(appointment.deposit || 0));
  const openModal = (name, values = {}, id = "") => { setForm(values); setEditingId(id); setModal(name); };
  const closeModal = () => { setModal(""); setForm({}); setEditingId(""); };
  const addCustomer = (name, phone) => {
    const cleanName = String(name || "").trim();
    if (!cleanName) return null;
    const existing = data.customers.find(c => c.name.toLowerCase() === cleanName.toLowerCase() && (!phone || c.phone === phone));
    if (existing) return existing.id;
    const customer = { id: makeId(), name: cleanName, phone: String(phone || "").trim(), createdAt: new Date().toISOString() };
    patch("customers", [...data.customers, customer]);
    return customer.id;
  };
  const notify = message => setToast(message);

  const todaySales = useMemo(() => data ? data.sales.filter(s => s.date === TODAY).reduce((sum, s) => sum + Number(s.total), 0) : 0, [data]);
  const debtTotal = useMemo(() => data ? data.debts.reduce((sum, d) => sum + balanceDebt(d), 0) : 0, [data]);
  const dueToday = useMemo(() => data ? data.debts.filter(d => d.dueDate === TODAY && balanceDebt(d) > 0).reduce((sum, d) => sum + balanceDebt(d), 0) : 0, [data]);
  const lowStock = useMemo(() => data ? data.products.filter(p => Number(p.quantity) <= Number(p.threshold)) : [], [data]);
  const todaysAppointments = useMemo(() => data ? data.appointments.filter(a => a.date === TODAY).sort((a,b) => a.time.localeCompare(b.time)) : [], [data]);
  const upcomingAppointments = useMemo(() => data ? data.appointments.filter(a => a.date >= TODAY && a.status === "confirmed").sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time)) : [], [data]);

  // Gestion des dettes et des règlements reçus.
  const saveDebt = event => {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!form.name?.trim() || !Number.isFinite(amount) || amount <= 0) return notify("Vérifiez le nom et le montant.");
    const customerId = addCustomer(form.name, form.phone);
    const debt = { id: makeId(), customerId, customerName: form.name.trim(), phone: form.phone || "", amount, paid: 0, product: form.product?.trim() || "", dueDate: form.dueDate || TODAY, createdAt: new Date().toISOString() };
    patch("debts", [debt, ...data.debts]);
    closeModal(); notify("Dette ajoutée.");
  };

  const payDebt = (debt, amount) => {
    const value = Number(amount);
    const remaining = balanceDebt(debt);
    if (!Number.isFinite(value) || value <= 0 || value > remaining) return notify("Montant de paiement invalide.");
    patch("debts", data.debts.map(d => d.id === debt.id ? { ...d, paid: Number(d.paid || 0) + value } : d));
    patch("payments", [...data.payments, { id: makeId(), kind: "debt", referenceId: debt.id, customerName: debt.customerName, amount: value, date: TODAY, createdAt: new Date().toISOString() }]);
    closeModal(); notify(value === remaining ? "Dette réglée." : "Paiement enregistré.");
  };

  const saveProduct = event => {
    event.preventDefault();
    const quantity = Number(form.quantity);
    const price = Number(form.price);
    const threshold = Number(form.threshold);
    if (!form.name?.trim() || quantity < 0 || price <= 0 || threshold < 0) return notify("Vérifiez les informations du produit.");
    const product = { id: editingId || makeId(), name: form.name.trim(), quantity, price, threshold };
    patch("products", editingId ? data.products.map(p => p.id === editingId ? product : p) : [...data.products, product]);
    closeModal(); notify(editingId ? "Produit modifié." : "Produit ajouté.");
  };

  const adjustStock = (product, amount) => {
    const next = Math.max(0, Number(product.quantity) + amount);
    patch("products", data.products.map(p => p.id === product.id ? { ...p, quantity: next } : p));
  };

  // Une vente diminue le stock ; une vente à crédit crée automatiquement une dette.
  const saveSale = event => {
    event.preventDefault();
    const product = data.products.find(p => p.id === form.productId);
    const quantity = Math.floor(Number(form.quantity));
    const price = Number(form.unitPrice);
    if (!product || quantity < 1 || price <= 0) return notify("Vérifiez le produit, la quantité et le prix.");
    if (quantity > product.quantity) return notify("Stock insuffisant pour cette vente.");
    if (form.paymentType === "credit" && !form.customerName?.trim()) return notify("Indiquez le nom du client pour une vente à crédit.");
    const total = quantity * price;
    let customerId = null;
    if (form.paymentType === "credit") customerId = addCustomer(form.customerName, form.phone);
    const sale = { id: makeId(), productId: product.id, productName: product.name, quantity, unitPrice: price, total, paymentType: form.paymentType || "cash", customerId, customerName: form.customerName || "", phone: form.phone || "", date: TODAY, createdAt: new Date().toISOString() };
    patch("sales", [sale, ...data.sales]);
    patch("products", data.products.map(p => p.id === product.id ? { ...p, quantity: p.quantity - quantity } : p));
    if (form.paymentType === "credit") patch("debts", [{ id: makeId(), customerId, customerName: form.customerName.trim(), phone: form.phone || "", amount: total, paid: 0, product: product.name, dueDate: form.dueDate || TODAY, createdAt: new Date().toISOString() }, ...data.debts]);
    closeModal(); notify(form.paymentType === "credit" ? "Vente à crédit enregistrée et dette créée." : "Vente enregistrée. Stock mis à jour.");
  };

  // Gestion des rendez-vous, des acomptes et des statuts.
  const saveAppointment = event => {
    event.preventDefault();
    const price = Number(form.price);
    const deposit = Number(form.deposit || 0);
    if (!form.name?.trim() || !form.service?.trim() || !form.date || !form.time || price <= 0 || deposit < 0 || deposit > price) return notify("Vérifiez les informations du rendez-vous.");
    const customerId = addCustomer(form.name, form.phone);
    const appointment = { id: editingId || makeId(), customerId, customerName: form.name.trim(), phone: form.phone || "", service: form.service.trim(), date: form.date, time: form.time, price, deposit, status: form.status || "confirmed", createdAt: new Date().toISOString() };
    patch("appointments", editingId ? data.appointments.map(a => a.id === editingId ? appointment : a) : [...data.appointments, appointment]);
    closeModal(); notify(editingId ? "Rendez-vous modifié." : "Rendez-vous ajouté.");
  };

  const addDeposit = (appointment, amount) => {
    const value = Number(amount);
    const remaining = remainingAppointment(appointment);
    if (!Number.isFinite(value) || value <= 0 || value > remaining) return notify("Montant d’acompte invalide.");
    patch("appointments", data.appointments.map(a => a.id === appointment.id ? { ...a, deposit: Number(a.deposit || 0) + value } : a));
    patch("payments", [...data.payments, { id: makeId(), kind: "appointment", referenceId: appointment.id, customerName: appointment.customerName, amount: value, date: TODAY, createdAt: new Date().toISOString() }]);
    closeModal(); notify("Acompte enregistré.");
  };

  const setAppointmentStatus = (appointment, status) => {
    patch("appointments", data.appointments.map(a => a.id === appointment.id ? { ...a, status } : a));
    notify("Statut mis à jour.");
  };

  const openDebtPayment = (debt, partial = false) => openModal("payment", { amount: partial ? "" : String(balanceDebt(debt)), max: balanceDebt(debt), name: debt.customerName }, debt.id);
  const markDebtPaid = debt => { const amount = balanceDebt(debt); if (amount <= 0) return; patch("debts", data.debts.map(d => d.id === debt.id ? { ...d, paid: Number(d.paid || 0) + amount } : d)); patch("payments", [...data.payments, { id: makeId(), kind: "debt", referenceId: debt.id, customerName: debt.customerName, amount, date: TODAY, createdAt: new Date().toISOString() }]); notify("Dette réglée."); };
  const activeDebt = data?.debts.find(d => d.id === editingId);
  const activeAppointment = data?.appointments.find(a => a.id === editingId);

  if (showSplash) return <div className="splash-screen" role="status" aria-label="Ouverture de WELI"><div className="splash-content"><img src="/images/logo/Logo WELI _ investir ensemble2.png" alt="Logo WELI" className="splash-logo"/><span>Votre activité, mieux organisée.</span><div className="splash-loader"><i/></div></div><small className="splash-footer">GESTION SIMPLE · AU QUOTIDIEN</small></div>;
  if (authLoading) return <div className="auth-shell"><div className="auth-loading">Ouverture de votre espace WELI…</div></div>;
  if (!authSession) return <AuthScreen />;
  if (recoveryMode) return <AuthScreen recovery onRecoveryDone={() => setRecoveryMode(false)} />;
  if (!cloudReady) return <main className="auth-shell"><section className="auth-card"><div className="auth-brand"><span className="brand-mark">W</span><span>WELI</span></div><h1>{cloudError ? "Synchronisation impossible" : "Chargement de votre espace"}</h1><p className="auth-intro">{cloudError || "Récupération sécurisée de vos données…"}</p>{cloudError && <button className="primary-button full" type="button" onClick={() => setSyncAttempt(value => value + 1)}>Réessayer</button>}</section></main>;
  if (setupMode) return <ModeSetup onChoose={(mode, businessName, managerName, phone) => { const initial = data ? { ...data, mode, businessName: businessName || data.businessName || "Mon activité", managerName: managerName || data.managerName || "", businessPhone: phone || data.businessPhone || "" } : { ...makeDemoData(mode), businessName: businessName || "Mon activité", managerName: managerName || "", businessPhone: phone || "" }; setData(initial); localStorage.setItem(STORAGE_KEY, JSON.stringify(initial)); localStorage.setItem("weli-onboarding-version", ONBOARDING_VERSION); setSetupMode(false); }} />;
  if (!data) return null;

  const mode = data.mode || "boutique";
  const navItems = mode === "boutique"
    ? [{ id: "today", label: "Aujourd’hui", icon: "home" }, { id: "debts", label: "Dettes", icon: "debt" }, { id: "stock", label: "Stock", icon: "stock" }, { id: "more", label: "Plus", icon: "more" }]
    : [{ id: "today", label: "Aujourd’hui", icon: "home" }, { id: "agenda", label: "Agenda", icon: "calendar" }, { id: "clients", label: "Clients", icon: "users" }, { id: "more", label: "Plus", icon: "more" }];

  const switchPage = name => { setPage(name); setSearch(""); };
  const topTitle = page ? ({ sale: "Vente rapide", sales: "Historique des ventes", appointments: "Rendez-vous à venir", clients: "Mes clients", settings: "Réglages", payments: "Paiements reçus" }[page] || page) : ({ today: "Aujourd’hui", debts: "Qui me doit ?", stock: "Mon stock", agenda: "Mon agenda", clients: "Mes clients", more: "Plus" }[activeTab] || "Aujourd’hui");

  const openWhatsAppDebt = debt => {
    const remaining = balanceDebt(debt);
    const message = "Bonjour " + debt.customerName + ", petit rappel concernant le montant de " + money(remaining) + " qui reste à régler pour " + (debt.product || "votre achat") + ". Merci.";
    window.open(whatsappLink(debt.phone, message), "_blank", "noopener,noreferrer");
  };
  const openWhatsAppAppointment = appointment => {
    const message = "Bonjour " + appointment.customerName + ", rappel de votre rendez-vous du " + fullDate(appointment.date) + " à " + appointment.time + " pour " + appointment.service + ". Reste à payer : " + money(remainingAppointment(appointment)) + ". À bientôt.";
    window.open(whatsappLink(appointment.phone, message), "_blank", "noopener,noreferrer");
  };

  return <div className="app-shell">
    <header className="topbar">
      <button className="brand-button" type="button" onClick={() => { setPage(""); setActiveTab("today"); }} aria-label="Accueil WELI">
        <span className="brand-initials" aria-label={data.managerName || authSession?.user?.email || "Utilisateur"}>{(data.managerName || authSession?.user?.email?.split("@")[0] || "Utilisateur").trim().split(/[\\s._-]+/).filter(Boolean).slice(0,2).map(part => part[0].toUpperCase()).join("")}</span><span className="brand-copy"><img className="brand-logo" src="/images/logo/Logo WELI _ investir ensemble2.png" alt="WELI"/><small>{data.businessName || "Mon activité"}</small></span>
      </button>
      <div className="topbar-right"><span className="sync-indicator">{syncState === "saving" ? "Sauvegarde…" : syncState === "error" ? "Non synchronisé" : "Synchronisé"}</span><span className="mode-pill">{mode === "boutique" ? "Mode Boutique" : "Mode Rendez-vous"}</span><button className="icon-button" type="button" onClick={() => switchPage("settings")} aria-label="Réglages"><Icon name="settings"/></button><button className="logout-button" type="button" onClick={async () => { const { error } = await supabase.auth.signOut(); if (error) notify("Déconnexion impossible : " + error.message); }}>Déconnexion</button></div>
    </header>

    <main className="main-content">
      {page === "" && activeTab === "today" && (mode === "boutique"
        ? <BoutiqueToday data={data} todaySales={todaySales} debtTotal={debtTotal} dueToday={dueToday} lowStock={lowStock} debts={data.debts} onAddDebt={() => openModal("debt", { dueDate: TODAY })} onSale={() => openModal("sale", { quantity: 1, paymentType: "cash", dueDate: TODAY, unitPrice: "" })} onDebts={() => setActiveTab("debts")} onStock={() => setActiveTab("stock")} onPay={openDebtPayment}/>
        : <AppointmentToday appointments={todaysAppointments} upcoming={upcomingAppointments} onAdd={() => openModal("appointment", { date: TODAY, time: "09:00", deposit: 0, status: "confirmed" })} onAgenda={() => setActiveTab("agenda")} onStatus={setAppointmentStatus} onDeposit={a => openModal("deposit", { amount: "" }, a.id)} onReminder={openWhatsAppAppointment} remaining={remainingAppointment}/>)}

      {page === "" && activeTab === "debts" && <DebtsView debts={data.debts} search={search} setSearch={setSearch} remaining={balanceDebt} onAdd={() => openModal("debt", { dueDate: TODAY })} onPay={markDebtPaid} onPartial={openDebtPayment} onWhatsApp={openWhatsAppDebt}/>}
      {page === "" && activeTab === "stock" && <StockView products={data.products} onAdjust={adjustStock} onAdd={() => openModal("product", { quantity: 0, threshold: 3, price: "" })} onEdit={p => openModal("product", p, p.id)} onSale={() => openModal("sale", { quantity: 1, paymentType: "cash", dueDate: TODAY, unitPrice: "" })}/>}
      {page === "" && activeTab === "agenda" && <AgendaView appointments={data.appointments} upcoming={upcomingAppointments} onAdd={() => openModal("appointment", { date: TODAY, time: "09:00", deposit: 0, status: "confirmed" })} onStatus={setAppointmentStatus} onDeposit={a => openModal("deposit", { amount: "" }, a.id)} onReminder={openWhatsAppAppointment} remaining={remainingAppointment}/>}
      {page === "" && activeTab === "clients" && <ClientsView customers={data.customers} debts={data.debts} appointments={data.appointments} search={search} setSearch={setSearch} onAdd={() => openModal("customer", {})}/>}
      {page === "" && activeTab === "more" && <MoreView mode={mode} onPage={switchPage} onSale={() => openModal("sale", { quantity: 1, paymentType: "cash", dueDate: TODAY, unitPrice: "" })} onAppointment={() => openModal("appointment", { date: TODAY, time: "09:00", deposit: 0, status: "confirmed" })}/>}
      {page === "sale" && <SalePage products={data.products} onSave={saveSale} onBack={() => switchPage("")}/>}
      {page === "sales" && <SalesView sales={data.sales} onBack={() => switchPage("")}/>}
      {page === "appointments" && <AgendaView appointments={data.appointments} upcoming={upcomingAppointments} onAdd={() => openModal("appointment", { date: TODAY, time: "09:00", deposit: 0, status: "confirmed" })} onStatus={setAppointmentStatus} onDeposit={a => openModal("deposit", { amount: "" }, a.id)} onReminder={openWhatsAppAppointment} remaining={remainingAppointment} onBack={() => switchPage("")}/>}
      {page === "clients" && <ClientsView customers={data.customers} debts={data.debts} appointments={data.appointments} search={search} setSearch={setSearch} onAdd={() => openModal("customer", {})} onSelect={id => { setSelectedCustomerId(id); switchPage("customer-detail"); }} onBack={() => switchPage("")}/>}
      {page === "customer-detail" && <CustomerDetailView customer={data.customers.find(c => c.id === selectedCustomerId)} debts={data.debts.filter(d => d.customerId === selectedCustomerId)} appointments={data.appointments.filter(a => a.customerId === selectedCustomerId)} sales={data.sales.filter(item => item.customerName === data.customers.find(c => c.id === selectedCustomerId)?.name)} onSave={values => { const c = data.customers.find(item => item.id === selectedCustomerId); if (!c) return; patch("customers", data.customers.map(item => item.id === selectedCustomerId ? { ...item, ...values } : item)); patch("debts", data.debts.map(item => item.customerId === selectedCustomerId ? { ...item, customerName: values.name, phone: values.phone } : item)); patch("appointments", data.appointments.map(item => item.customerId === selectedCustomerId ? { ...item, customerName: values.name, phone: values.phone } : item)); notify("Fiche client mise à jour."); }} onBack={() => switchPage("clients")}/>}
      {page === "payments" && <PaymentsView payments={data.payments} onBack={() => switchPage("more")}/>}
      {page === "settings" && <SettingsView data={data} accountEmail={authSession?.user?.email || ""} onSaveProfile={profile => { setData(current => ({ ...current, ...profile })); notify("Profil et activité enregistrés."); }} onMode={value => { patch("mode", value); setPage(""); setActiveTab("today"); notify(value === "boutique" ? "Mode Boutique activé." : "Mode Rendez-vous activé."); }} onReset={() => { const clean = { ...makeDemoData(mode), businessName: data.businessName, managerName: data.managerName, businessPhone: data.businessPhone, city: data.city, businessType: data.businessType, mode: data.mode }; setData(clean); localStorage.setItem(STORAGE_KEY, JSON.stringify(clean)); notify("Les exemples ont été réinitialisés. Votre profil est conservé."); }} onBack={() => switchPage("")}/>}
    </main>

    {!page && <nav className="bottom-nav" aria-label="Navigation principale">{navItems.map(item => <button type="button" key={item.id} className={activeTab === item.id ? "active" : ""} onClick={() => setActiveTab(item.id)}><Icon name={item.icon}/><span>{item.label}</span></button>)}</nav>}

    {modal && <Modal title={({ debt: "Nouvelle dette", payment: "Enregistrer un paiement", product: editingId ? "Modifier le produit" : "Ajouter un produit", sale: "Vente rapide", appointment: editingId ? "Modifier le rendez-vous" : "Nouveau rendez-vous", deposit: "Ajouter un acompte", customer: "Nouveau client" })[modal] || "WELI"} onClose={closeModal}>
      {modal === "debt" && <form className="form-stack" onSubmit={saveDebt}>
        <Field label="Nom du client"><input autoFocus required value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex. Awa Koné"/></Field>
        <Field label="Téléphone WhatsApp"><input inputMode="tel" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="07 00 00 00 00"/></Field>
        <Field label="Montant à payer (FCFA)"><input required type="number" min="1" inputMode="numeric" value={form.amount || ""} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="5 000"/></Field>
        <Field label="Produit (facultatif)"><input value={form.product || ""} onChange={e => setForm({ ...form, product: e.target.value })} placeholder="Ex. Sac de riz"/></Field>
        <Field label="Date prévue pour le paiement"><input required type="date" value={form.dueDate || TODAY} onChange={e => setForm({ ...form, dueDate: e.target.value })}/></Field>
        <button className="primary-button full" type="submit">Enregistrer la dette</button>
      </form>}
      {modal === "payment" && activeDebt && <form className="form-stack" onSubmit={e => { e.preventDefault(); payDebt(activeDebt, form.amount); }}>
        <div className="payment-context"><strong>{activeDebt.customerName}</strong><span>Reste à payer : <b>{money(balanceDebt(activeDebt))}</b></span></div>
        <Field label="Montant reçu (FCFA)"><input autoFocus required type="number" min="1" max={balanceDebt(activeDebt)} inputMode="numeric" value={form.amount || ""} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="Montant reçu"/></Field>
        <button className="primary-button full" type="submit">Confirmer le paiement</button>
      </form>}
      {modal === "product" && <form className="form-stack" onSubmit={saveProduct}>
        <Field label="Nom du produit"><input autoFocus required value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex. Savon de toilette"/></Field>
        <div className="form-row"><Field label="Quantité actuelle"><input required type="number" min="0" value={form.quantity ?? ""} onChange={e => setForm({ ...form, quantity: e.target.value })}/></Field><Field label="Alerte à partir de"><input required type="number" min="0" value={form.threshold ?? 3} onChange={e => setForm({ ...form, threshold: e.target.value })}/></Field></div>
        <Field label="Prix de vente (FCFA)"><input required type="number" min="1" value={form.price || ""} onChange={e => setForm({ ...form, price: e.target.value })}/></Field>
        <button className="primary-button full" type="submit">Enregistrer</button>
      </form>}
      {modal === "sale" && <form className="form-stack" onSubmit={saveSale}>
        <Field label="Produit"><select required value={form.productId || ""} onChange={e => { const p = data.products.find(x => x.id === e.target.value); setForm({ ...form, productId: e.target.value, unitPrice: p?.price || "" }); }}><option value="">Choisir un produit</option>{data.products.map(p => <option key={p.id} value={p.id}>{p.name} · {p.quantity} en stock</option>)}</select></Field>
        <div className="form-row"><Field label="Quantité"><input required type="number" min="1" step="1" value={form.quantity || 1} onChange={e => setForm({ ...form, quantity: e.target.value })}/></Field><Field label="Prix unitaire (FCFA)"><input required type="number" min="1" value={form.unitPrice || ""} onChange={e => setForm({ ...form, unitPrice: e.target.value })}/></Field></div>
        <div className="sale-total">Total de la vente <strong>{money(Number(form.quantity || 0) * Number(form.unitPrice || 0))}</strong></div>
        <Field label="Paiement"><select value={form.paymentType || "cash"} onChange={e => setForm({ ...form, paymentType: e.target.value })}><option value="cash">Payé maintenant</option><option value="credit">À crédit</option></select></Field>
        {form.paymentType === "credit" && <><Field label="Nom du client"><input required value={form.customerName || ""} onChange={e => setForm({ ...form, customerName: e.target.value })} placeholder="Nom du client"/></Field><Field label="Téléphone WhatsApp"><input inputMode="tel" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="07 00 00 00 00"/></Field><Field label="Date prévue pour le paiement"><input type="date" value={form.dueDate || TODAY} onChange={e => setForm({ ...form, dueDate: e.target.value })}/></Field></>}
        <button className="primary-button full" type="submit">Valider la vente</button>
      </form>}
      {modal === "appointment" && <form className="form-stack" onSubmit={saveAppointment}>
        <Field label="Nom du client"><input autoFocus required value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ex. Mariam Koné"/></Field>
        <Field label="Téléphone WhatsApp"><input inputMode="tel" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="07 00 00 00 00"/></Field>
        <Field label="Prestation"><input required value={form.service || ""} onChange={e => setForm({ ...form, service: e.target.value })} placeholder="Ex. Tresses, coupe, soin…"/></Field>
        <div className="form-row"><Field label="Date"><input required type="date" value={form.date || TODAY} onChange={e => setForm({ ...form, date: e.target.value })}/></Field><Field label="Heure"><input required type="time" value={form.time || "09:00"} onChange={e => setForm({ ...form, time: e.target.value })}/></Field></div>
        <div className="form-row"><Field label="Prix total (FCFA)"><input required type="number" min="1" value={form.price || ""} onChange={e => setForm({ ...form, price: e.target.value })}/></Field><Field label="Acompte déjà payé"><input type="number" min="0" value={form.deposit ?? 0} onChange={e => setForm({ ...form, deposit: e.target.value })}/></Field></div>
        <button className="primary-button full" type="submit">Enregistrer le rendez-vous</button>
      </form>}
      {modal === "deposit" && activeAppointment && <form className="form-stack" onSubmit={e => { e.preventDefault(); addDeposit(activeAppointment, form.amount); }}>
        <div className="payment-context"><strong>{activeAppointment.customerName}</strong><span>Reste à payer : <b>{money(remainingAppointment(activeAppointment))}</b></span></div>
        <Field label="Nouvel acompte (FCFA)"><input autoFocus required type="number" min="1" max={remainingAppointment(activeAppointment)} value={form.amount || ""} onChange={e => setForm({ ...form, amount: e.target.value })} placeholder="Montant reçu"/></Field>
        <button className="primary-button full" type="submit">Enregistrer l’acompte</button>
      </form>}
      {modal === "customer" && <form className="form-stack" onSubmit={e => { e.preventDefault(); if (!form.name?.trim()) return; addCustomer(form.name, form.phone); closeModal(); notify("Client ajouté."); }}>
        <Field label="Nom du client"><input autoFocus required value={form.name || ""} onChange={e => setForm({ ...form, name: e.target.value })}/></Field>
        <Field label="Téléphone WhatsApp"><input inputMode="tel" value={form.phone || ""} onChange={e => setForm({ ...form, phone: e.target.value })}/></Field>
        <button className="primary-button full" type="submit">Ajouter le client</button>
      </form>}
    </Modal>}
    {toast && <div className="toast-message" role="status">{toast}</div>}
  </div>;
}

function ModeSetup({ onChoose }) {
  const [step, setStep] = useState("welcome");
  const [mode, setMode] = useState(() => loadData()?.mode || "boutique");
  const [businessName, setBusinessName] = useState(() => loadData()?.businessName || "");
  const [managerName, setManagerName] = useState(() => loadData()?.managerName || "");
  const [phone, setPhone] = useState(() => loadData()?.businessPhone || "");

  const continueToDetails = () => setStep("details");
  const finish = event => {
    event.preventDefault();
    if (!businessName.trim()) return;
    onChoose(mode, businessName.trim(), managerName.trim(), phone.trim());
  };

  return <div className="setup-screen">
    <div className="setup-card setup-wizard">
      {step === "welcome" && <>
        <div className="setup-welcome-mark"><span className="brand-mark large">W</span></div>
        <div className="setup-kicker">VOTRE ACTIVITÉ, MIEUX ORGANISÉE</div>
        <h1>Bienvenue dans <span>WELI</span></h1>
        <p>Vos ventes, vos clients et vos rendez-vous au même endroit. Configurez votre espace en quelques instants.</p>
        <div className="setup-benefits">
          <div><span className="mode-icon green"><Icon name="receipt" size={21}/></span><strong>Gardez le contrôle</strong><small>Retrouvez facilement les informations importantes de votre activité.</small></div>
          <div><span className="mode-icon orange"><Icon name="clock" size={21}/></span><strong>Gagnez du temps</strong><small>Enregistrez une vente ou un rendez-vous en quelques gestes.</small></div>
        </div>
        <button type="button" className="primary-button setup-continue full" onClick={() => setStep("mode")}>Commencer <Icon name="arrow" size={17}/></button>
      </>}

      {step === "mode" && <>
        <button type="button" className="setup-back" onClick={() => setStep("welcome")}><Icon name="back" size={16}/> Retour</button>
        <div className="setup-kicker">ÉTAPE 1 SUR 2</div>
        <h1>Comment travaillez-vous ?</h1>
        <p>Choisissez votre espace principal. Vous pourrez changer de mode plus tard dans les réglages.</p>
        <div className="mode-choices">
          <button type="button" className={`mode-choice ${mode === "boutique" ? "mode-choice-selected" : ""}`} onClick={() => setMode("boutique")}><span className="mode-icon green"><Icon name="stock" size={25}/></span><strong>Ma boutique</strong><small>Ventes, dettes des clients et produits en stock.</small><span className="choice-link">{mode === "boutique" ? "Mode sélectionné" : "Choisir ce mode"} <Icon name={mode === "boutique" ? "check" : "arrow"} size={16}/></span></button>
          <button type="button" className={`mode-choice ${mode === "rendezvous" ? "mode-choice-selected" : ""}`} onClick={() => setMode("rendezvous")}><span className="mode-icon orange"><Icon name="calendar" size={25}/></span><strong>Mes rendez-vous</strong><small>Agenda, prestations, acomptes et rappels clients.</small><span className="choice-link">{mode === "rendezvous" ? "Mode sélectionné" : "Choisir ce mode"} <Icon name={mode === "rendezvous" ? "check" : "arrow"} size={16}/></span></button>
        </div>
        <button type="button" className="primary-button setup-continue full" onClick={continueToDetails}>Continuer <Icon name="arrow" size={17}/></button>
      </>}

      {step === "details" && <>
        <button type="button" className="setup-back" onClick={() => setStep("mode")}><Icon name="back" size={16}/> Retour</button>
        <div className="setup-kicker">ÉTAPE 2 SUR 2</div>
        <h1>Votre activité</h1>
        <p>Ces informations serviront à personnaliser votre espace WELI. Le téléphone est facultatif.</p>
        <form className="setup-details-form" onSubmit={finish}>
          <label className="setup-name">Nom de l’activité<input autoFocus value={businessName} onChange={e => setBusinessName(e.target.value)} placeholder="Ex. Boutique Awa" required/></label>
          <label className="setup-name">Votre nom <small>(facultatif)</small><input value={managerName} onChange={e => setManagerName(e.target.value)} placeholder="Ex. Awa Koné"/></label>
          <label className="setup-name">Téléphone <small>(facultatif)</small><input type="tel" inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="Ex. 0700000000"/></label>
          <button type="submit" className="primary-button setup-continue full" disabled={!businessName.trim()}>Accéder à mon espace <Icon name="arrow" size={17}/></button>
        </form>
      </>}
      <small className="setup-note">Vos exemples de démonstration seront disponibles pour découvrir WELI. Vos données restent enregistrées sur cet appareil.</small>
    </div>
  </div>;
}

function PageHeading({ eyebrow, title, description, action, actionLabel }) {
  return <div className="page-heading"><div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1>{description && <p>{description}</p>}</div>{action && <button className="primary-button heading-action" type="button" onClick={action}><Icon name="plus" size={18}/>{actionLabel}</button>}</div>;
}
function MetricCard({ label, value, tone = "navy", detail, icon }) {
  return <article className={"metric-card " + tone}><span className="metric-icon"><Icon name={icon || "trend"}/></span><small>{label}</small><strong>{value}</strong>{detail && <span className="metric-detail">{detail}</span>}</article>;
}
function Field({ label, children }) { return <label className="field"><span>{label}</span>{children}</label>; }
function Modal({ title, onClose, children }) {
  useEffect(() => { const onKey = event => { if (event.key === "Escape") onClose(); }; window.addEventListener("keydown", onKey); return () => window.removeEventListener("keydown", onKey); }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={e => { if (e.target === e.currentTarget) onClose(); }}><section className="modal-panel" role="dialog" aria-modal="true" aria-label={title}><div className="modal-header"><h2>{title}</h2><button type="button" className="icon-button" onClick={onClose} aria-label="Fermer"><Icon name="close"/></button></div>{children}</section></div>;
}

// Écrans du mode Boutique.
function BoutiqueToday({ data, todaySales, debtTotal, dueToday, lowStock, debts, onAddDebt, onSale, onDebts, onStock, onPay }) {
  const due = debts.filter(d => d.dueDate === TODAY && Number(d.amount) > Number(d.paid || 0));
  return <><div className="welcome-line"><div><span className="eyebrow">VOTRE JOURNÉE</span><h1>Bonjour, voici votre activité.</h1><p>{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p></div><span className="today-dot"><i/>En cours</span></div>
    <div className="metric-grid"><MetricCard label="J’ai vendu aujourd’hui" value={money(todaySales)} tone="green" icon="trend"/><MetricCard label="Qui me doit ?" value={money(debtTotal)} tone="orange" detail="Total restant à recevoir" icon="debt"/></div>
    <div className="quick-actions"><button type="button" className="quick-action primary" onClick={onSale}><span><Icon name="cash" size={22}/></span><b>Nouvelle vente</b><small>Enregistrer un paiement</small></button><button type="button" className="quick-action" onClick={onAddDebt}><span><Icon name="plus" size={22}/></span><b>Ajouter une dette</b><small>Un client paiera plus tard</small></button></div>
    <div className="section-block"><div className="section-title"><div><span className="eyebrow">À SURVEILLER</span><h2>À ne pas oublier</h2></div></div><div className="alert-grid"><button type="button" className="alert-card orange-alert" onClick={onDebts}><span className="alert-number">{money(dueToday)}</span><strong>À recevoir aujourd’hui</strong><small>{due.length} client{due.length > 1 ? "s" : ""} à relancer</small><Icon name="arrow" size={18}/></button><button type="button" className="alert-card" onClick={onStock}><span className="alert-number">{lowStock.length}</span><strong>Produits presque finis</strong><small>{lowStock.length ? lowStock.map(p => p.name).slice(0,2).join(", ") : "Votre stock est à jour"}</small><Icon name="arrow" size={18}/></button></div></div>
    <div className="section-block"><div className="section-title"><div><span className="eyebrow">EN ATTENTE</span><h2>Derniers clients à payer</h2></div><button type="button" className="text-button" onClick={onDebts}>Tout voir <Icon name="arrow" size={16}/></button></div>{debts.filter(d => Number(d.amount) > Number(d.paid || 0)).slice(0,3).map(debt => <DebtRow key={debt.id} debt={debt} remaining={debt.amount-debt.paid} onPay={() => onPay(debt, true)} compact/>)}{debts.every(d => Number(d.amount) <= Number(d.paid || 0)) && <EmptyState title="Aucune dette en cours" text="Les paiements à recevoir apparaîtront ici."/>}</div>
  </>;
}

function DebtRow({ debt, remaining, onPay, onPartial, onWhatsApp, compact = false }) {
  const days = debt.dueDate < TODAY ? Math.floor((new Date(TODAY) - new Date(debt.dueDate)) / 86400000) : 0;
  return <article className="debt-row"><div className="avatar">{(debt.customerName || "C").slice(0,1).toUpperCase()}</div><div className="debt-main"><strong>{debt.customerName}</strong><span>{debt.product || "Achat"} · échéance {shortDate(debt.dueDate)}</span>{!compact && <small>{days > 0 ? days + " jour" + (days > 1 ? "s" : "") + " de retard" : debt.dueDate === TODAY ? "À payer aujourd’hui" : "À venir"}</small>}</div><div className="debt-value"><strong>{money(remaining)}</strong><small>Ce qui reste</small></div><div className="row-actions">{onWhatsApp && debt.phone && <a className="round-action whatsapp" href={whatsappLink(debt.phone, "Bonjour " + debt.customerName + ", il reste " + money(remaining) + " à régler pour " + (debt.product || "votre achat") + ". Merci.")} target="_blank" rel="noreferrer" aria-label="Envoyer un rappel WhatsApp"><Icon name="whatsapp" size={18}/></a>}<button type="button" className="small-action" onClick={onPay}>Payé</button>{onPartial && <button type="button" className="small-action partial-action" onClick={onPartial}>En partie</button>}</div></article>;
}
function DebtsView({ debts, search, setSearch, remaining, onAdd, onPay, onPartial, onWhatsApp }) {
  const list = debts.filter(d => remaining(d) > 0 && [d.customerName, d.product, d.phone].join(" ").toLowerCase().includes(search.toLowerCase())).sort((a,b) => a.dueDate.localeCompare(b.dueDate));
  return <><PageHeading eyebrow="SUIVI DES PAIEMENTS" title="Qui me doit ?" description="Retrouvez les clients qui doivent encore payer." action={onAdd} actionLabel="Nouvelle dette"/><div className="search-box"><Icon name="search"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Rechercher un client ou un produit…"/></div><div className="summary-strip"><span>{list.length} dette{list.length > 1 ? "s" : ""} en cours</span><strong>{money(list.reduce((sum,d) => sum + remaining(d), 0))}</strong></div><div className="list-card">{list.map(debt => <DebtRow key={debt.id} debt={debt} remaining={remaining(debt)} onPay={() => onPay(debt)} onPartial={() => onPartial(debt, true)} onWhatsApp={() => onWhatsApp(debt)}/>)}{!list.length && <EmptyState title="Tout est à jour" text="Aucun client ne vous doit d’argent pour le moment." action={onAdd} actionLabel="Ajouter une dette"/>}</div></>;
}
function StockView({ products, onAdjust, onAdd, onEdit, onSale }) {
  return <><PageHeading eyebrow="MES PRODUITS" title="Mon stock" description="Voyez ce qu’il vous reste avant de vendre." action={onAdd} actionLabel="Ajouter un produit"/><div className="stock-summary"><strong>{products.length}</strong><span>produits suivis</span><b>{products.filter(p => p.quantity <= p.threshold).length} à recommander</b></div><div className="stock-list">{products.map(p => <article className={"stock-row " + (p.quantity <= p.threshold ? "low" : "")} key={p.id}><div className="stock-product-icon"><Icon name="stock"/></div><div className="stock-info"><strong>{p.name}</strong><small>{money(p.price)} · alerte à {p.threshold}</small><span className={p.quantity <= p.threshold ? "stock-warning" : "stock-ok"}>{p.quantity <= p.threshold ? "Stock faible" : "Disponible"}</span></div><div className="stock-counter"><button type="button" onClick={() => onAdjust(p,-1)} disabled={p.quantity <= 0} aria-label="Retirer une unité">−</button><strong>{p.quantity}</strong><button type="button" onClick={() => onAdjust(p,1)} aria-label="Ajouter une unité">+</button></div><button type="button" className="edit-product" onClick={() => onEdit(p)}>Modifier</button></article>) }{!products.length && <EmptyState title="Aucun produit enregistré" text="Ajoutez vos premiers produits pour suivre les quantités." action={onAdd} actionLabel="Ajouter un produit"/>}</div><button type="button" className="secondary-button full stock-sale-button" onClick={onSale}>Enregistrer une vente <Icon name="arrow" size={17}/></button></>;
}
// Écrans et éléments du mode Rendez-vous.
function AppointmentCard({ appointment, onStatus, onDeposit, onReminder, remaining }) {
  const statusLabels = { confirmed: "Confirmé", completed: "Terminé", absent: "Absent", cancelled: "Annulé" };
  return <article className="appointment-card"><div className="appointment-time"><strong>{appointment.time}</strong><small>{shortDate(appointment.date)}</small></div><div className="appointment-details"><strong>{appointment.customerName}</strong><span>{appointment.service}</span><small>{money(appointment.price)} · acompte {money(appointment.deposit)}</small><div className="appointment-balance">Reste à payer <b>{money(remaining(appointment))}</b></div></div><div className="appointment-controls"><span className={"status-chip " + appointment.status}>{statusLabels[appointment.status] || "Confirmé"}</span><div className="appointment-buttons">{appointment.phone && <button type="button" onClick={() => onReminder(appointment)} aria-label="Rappel WhatsApp"><Icon name="whatsapp" size={17}/></button>}<button type="button" onClick={() => onDeposit(appointment)} disabled={remaining(appointment) <= 0} aria-label="Ajouter un acompte">+ Acompte</button><select aria-label="Changer le statut" value={appointment.status} onChange={e => onStatus(appointment,e.target.value)}><option value="confirmed">Confirmé</option><option value="completed">Terminé</option><option value="absent">Absent</option><option value="cancelled">Annulé</option></select></div></div></article>;
}
function AppointmentToday({ appointments, upcoming, onAdd, onAgenda, onStatus, onDeposit, onReminder, remaining }) {
  const balance = appointments.reduce((sum,a) => sum + remaining(a), 0);
  return <><div className="welcome-line"><div><span className="eyebrow">VOTRE JOURNÉE</span><h1>Votre agenda du jour.</h1><p>{new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</p></div><span className="today-dot"><i/>En cours</span></div><div className="metric-grid"><MetricCard label="Rendez-vous aujourd’hui" value={appointments.length} tone="green" icon="calendar"/><MetricCard label="Reste à encaisser" value={money(balance)} tone="orange" icon="cash"/></div><button type="button" className="wide-action" onClick={onAdd}><span><Icon name="plus"/></span><div><strong>Nouveau rendez-vous</strong><small>Ajouter un client et son horaire</small></div><Icon name="arrow"/></button><div className="section-block"><div className="section-title"><div><span className="eyebrow">AUJOURD’HUI</span><h2>Votre programme</h2></div><button className="text-button" onClick={onAgenda}>Tout voir <Icon name="arrow" size={16}/></button></div>{appointments.length ? appointments.map(a => <AppointmentCard key={a.id} appointment={a} onStatus={onStatus} onDeposit={onDeposit} onReminder={onReminder} remaining={remaining}/>) : <EmptyState title="Aucun rendez-vous aujourd’hui" text="Ajoutez un rendez-vous pour organiser votre journée." action={onAdd} actionLabel="Nouveau rendez-vous"/>}</div><div className="section-block"><div className="section-title"><div><span className="eyebrow">PROCHAINS JOURS</span><h2>À venir</h2></div></div>{upcoming.filter(a => a.date > TODAY).slice(0,3).map(a => <AppointmentCard key={a.id} appointment={a} onStatus={onStatus} onDeposit={onDeposit} onReminder={onReminder} remaining={remaining}/>)}</div></>;
}
function AgendaView({ appointments, upcoming, onAdd, onStatus, onDeposit, onReminder, remaining, onBack }) {
  const [filter, setFilter] = useState("upcoming");
  const list = filter === "upcoming" ? upcoming : appointments.filter(a => a.status === filter).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
  return <><PageHeading eyebrow="ORGANISATION" title="Mon agenda" description="Tous vos rendez-vous, classés par date et par heure." action={onAdd} actionLabel="Nouveau rendez-vous"/><div className="filter-pills"><button className={filter === "upcoming" ? "selected" : ""} onClick={() => setFilter("upcoming")}>À venir</button>{["confirmed","completed","absent","cancelled"].map(s => <button key={s} className={filter === s ? "selected" : ""} onClick={() => setFilter(s)}>{{ confirmed: "Confirmés", completed: "Terminés", absent: "Absents", cancelled: "Annulés" }[s]}</button>)}</div><div className="agenda-list">{list.map(a => <AppointmentCard key={a.id} appointment={a} onStatus={onStatus} onDeposit={onDeposit} onReminder={onReminder} remaining={remaining}/>) }{!list.length && <EmptyState title="Aucun rendez-vous ici" text="Les rendez-vous ajoutés apparaîtront dans cette liste." action={onAdd} actionLabel="Ajouter un rendez-vous"/>}</div>{onBack && <button type="button" className="text-button back-link" onClick={onBack}><Icon name="back" size={16}/> Retour</button>}</>;
}
// Carnet commun aux deux modes.
function ClientsView({ customers, debts, appointments, search, setSearch, onAdd, onSelect, onBack }) {
  const list = customers.filter(c => [c.name,c.phone].join(" ").toLowerCase().includes(search.toLowerCase()));
  const debtFor = customer => debts.filter(d => d.customerId === customer.id && d.amount > d.paid).reduce((sum,d) => sum + d.amount - d.paid, 0);
  const appointmentsFor = customer => appointments.filter(a => a.customerId === customer.id).length;
  return <><PageHeading eyebrow="CARNET CLIENTS" title="Mes clients" description="Les coordonnées et les informations utiles au même endroit." action={onAdd} actionLabel="Ajouter un client"/><div className="search-box"><Icon name="search"/><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Nom ou téléphone…"/></div><div className="client-list">{list.map(c => <article className="client-card" key={c.id}><div className="avatar large-avatar">{c.name.slice(0,1).toUpperCase()}</div><div className="client-info"><strong>{c.name}</strong><small>{c.phone || "Pas de téléphone"}</small><span>{appointmentsFor(c)} rendez-vous</span></div><div className="client-balance"><strong>{money(debtFor(c))}</strong><small>À recevoir</small></div><button type="button" className="client-open" onClick={() => onSelect(c.id)} aria-label={"Ouvrir la fiche de "+c.name}>Voir la fiche</button></article>)}{!list.length && <EmptyState title="Votre carnet est vide" text="Ajoutez un client pour retrouver facilement ses coordonnées." action={onAdd} actionLabel="Ajouter un client"/>}</div>{onBack && <button type="button" className="text-button back-link" onClick={onBack}><Icon name="back" size={16}/> Retour</button>}</>;
}
function CustomerDetailView({ customer, debts, appointments, sales, onSave, onBack }) {
  const [name, setName] = useState(customer?.name || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  if (!customer) return <><EmptyState title="Client introuvable" text="Cette fiche n’est plus disponible."/><button type="button" className="text-button back-link" onClick={onBack}>Retour aux clients</button></>;
  const remaining = debts.reduce((sum, d) => sum + Math.max(0, Number(d.amount) - Number(d.paid || 0)), 0);
  const paid = debts.reduce((sum, d) => sum + Number(d.paid || 0), 0);
  return <>
    <PageHeading eyebrow="FICHE CLIENT" title={customer.name} description="Coordonnées et historique de la relation commerciale."/>
    <form className="settings-card form-stack" onSubmit={e => { e.preventDefault(); if (name.trim()) onSave({ name: name.trim(), phone: phone.trim() }); }}>
      <h2>Coordonnées</h2>
      <Field label="Nom du client"><input required value={name} onChange={e => setName(e.target.value)}/></Field>
      <Field label="Téléphone / WhatsApp"><input inputMode="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="07 00 00 00 00"/></Field>
      <button type="submit" className="primary-button full">Enregistrer les coordonnées</button>
      {phone.trim() && <a className="secondary-button full" href={whatsappLink(phone, "Bonjour " + name + ", comment allez-vous ?")} target="_blank" rel="noreferrer">Contacter sur WhatsApp</a>}
    </form>
    <div className="metric-grid"><MetricCard label="Reste à recevoir" value={money(remaining)} tone="orange" icon="cash"/><MetricCard label="Déjà réglé" value={money(paid)} tone="green" icon="check"/></div>
    <div className="section-block"><div className="section-title"><div><span className="eyebrow">SUIVI CLIENT</span><h2>Dettes et règlements</h2></div></div><div className="agenda-list">{debts.map(d => <article className="sale-row" key={d.id}><div><strong>{d.product || "Achat"}</strong><small>Échéance : {d.dueDate}</small></div><div className="sale-row-total"><strong>{money(Math.max(0, d.amount - d.paid))}</strong><small>Reste à payer</small></div></article>)}{!debts.length && <EmptyState title="Aucune dette" text="Aucune dette enregistrée pour ce client."/></div></div>
    <div className="section-block"><div className="section-title"><div><span className="eyebrow">HISTORIQUE</span><h2>Ventes</h2></div></div><div className="agenda-list">{sales.map(item => <article className="sale-row" key={item.id}><div><strong>{item.productName}</strong><small>{item.date} · {item.quantity} unité(s)</small></div><div className="sale-row-total"><strong>{money(item.total)}</strong><small>{item.paymentType === "credit" ? "À crédit" : "Payé"}</small></div></article>)}{!sales.length && <EmptyState title="Aucune vente associée" text="Les ventes enregistrées avec le nom de ce client apparaîtront ici."/></div></div>
    <div className="section-block"><div className="section-title"><div><span className="eyebrow">AGENDA</span><h2>Rendez-vous</h2></div></div><div className="agenda-list">{appointments.map(a => <article className="appointment-card" key={a.id}><div className="appointment-time"><strong>{a.time}</strong><small>{a.date}</small></div><div className="appointment-details"><strong>{a.service}</strong><span>{money(a.price)} · acompte {money(a.deposit)}</span><small>{a.status}</small></div></article>)}{!appointments.length && <EmptyState title="Aucun rendez-vous" text="Aucun rendez-vous enregistré pour ce client."/></div></div>
    <button type="button" className="text-button back-link" onClick={onBack}>Retour aux clients</button>
  </>;
}
function MoreView({ mode, onPage, onSale, onAppointment }) {
  const items = mode === "boutique" ? [{ id:"sale", title:"Vente rapide", desc:"Enregistrer une vente cash ou à crédit", icon:"cash" },{ id:"sales", title:"Historique des ventes", desc:"Retrouver les ventes déjà enregistrées", icon:"receipt" },{ id:"clients", title:"Mes clients", desc:"Coordonnées et paiements à recevoir", icon:"users" },{ id:"payments", title:"Paiements reçus", desc:"Voir les règlements et acomptes", icon:"trend" },{ id:"settings", title:"Réglages", desc:"Nom de l’activité et mode utilisé", icon:"settings" }] : [{ id:"appointments", title:"Tous les rendez-vous", desc:"Voir les rendez-vous à venir", icon:"calendar" },{ id:"clients", title:"Mes clients", desc:"Coordonnées et historique", icon:"users" },{ id:"payments", title:"Paiements reçus", desc:"Voir les acomptes enregistrés", icon:"cash" },{ id:"settings", title:"Réglages", desc:"Nom de l’activité et mode utilisé", icon:"settings" }];
  return <><PageHeading eyebrow="VOTRE ESPACE" title="Plus" description="Retrouvez les autres outils de votre activité."/><div className="more-list">{items.map(item => <button type="button" key={item.id} className="more-item" onClick={() => item.id === "sale" ? onSale() : item.id === "appointment" ? onAppointment() : onPage(item.id)}><span className="more-icon"><Icon name={item.icon}/></span><span><strong>{item.title}</strong><small>{item.desc}</small></span><Icon name="arrow" size={18}/></button>)}</div></>;
}
function SalePage({ products, onSave, onBack }) {
  return <div className="standalone-page"><PageHeading eyebrow="ENCAISSEMENT" title="Vente rapide" description="Enregistrez ce que votre client achète."/><div className="inline-note">Pour enregistrer une vente, ouvrez le bouton « Nouvelle vente » depuis l’accueil.</div><button type="button" className="secondary-button" onClick={onBack}>Retour à l’accueil</button></div>;
}
function SalesView({ sales, onBack }) {
  return <><PageHeading eyebrow="HISTORIQUE" title="Mes ventes" description="Toutes les ventes enregistrées, du plus récent au plus ancien."/><div className="list-card">{sales.slice().sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(s => <article className="sale-row" key={s.id}><div className="stock-product-icon"><Icon name="receipt"/></div><div><strong>{s.productName}</strong><small>{s.quantity} × {money(s.unitPrice)} · {shortDate(s.date)}</small></div><div className="sale-row-total"><strong>{money(s.total)}</strong><small className={s.paymentType === "credit" ? "text-orange" : "text-green"}>{s.paymentType === "credit" ? "À crédit" : "Payé"}</small></div></article>)}{!sales.length && <EmptyState title="Aucune vente enregistrée" text="Vos prochaines ventes apparaîtront ici."/>}</div><button type="button" className="text-button back-link" onClick={onBack}><Icon name="back" size={16}/> Retour</button></>;
}
// Historique commun des paiements réellement saisis.
function PaymentsView({ payments, onBack }) {
  return <><PageHeading eyebrow="ENCAISSEMENTS" title="Paiements reçus" description="Les règlements des dettes et les acomptes de rendez-vous."/><div className="list-card">{payments.slice().sort((a,b) => b.createdAt.localeCompare(a.createdAt)).map(p => <article className="sale-row" key={p.id}><div className="stock-product-icon"><Icon name="cash"/></div><div><strong>{p.customerName}</strong><small>{p.kind === "debt" ? "Règlement d’une dette" : "Acompte rendez-vous"} · {shortDate(p.date)}</small></div><div className="sale-row-total"><strong>{money(p.amount)}</strong><small className="text-green">Reçu</small></div></article>)}{!payments.length && <EmptyState title="Aucun paiement enregistré" text="Les paiements reçus seront conservés dans cette liste."/>}</div><button className="text-button back-link" onClick={onBack}><Icon name="back" size={16}/> Retour</button></>;
}
function SettingsView({ data, accountEmail, onSaveProfile, onMode, onReset, onBack }) {
  const [profile, setProfile] = useState({
    businessName: data.businessName || "",
    managerName: data.managerName || "",
    businessPhone: data.businessPhone || "",
    city: data.city || "",
    businessType: data.businessType || ""
  });
  const update = (key, value) => setProfile(current => ({ ...current, [key]: value }));
  return <><PageHeading eyebrow="PERSONNALISATION" title="Profil et activité" description="Les informations utiles pour identifier votre entreprise."/>
    <form className="settings-card form-stack" onSubmit={e => { e.preventDefault(); if (!profile.businessName.trim()) return; onSaveProfile({ ...profile, businessName: profile.businessName.trim(), managerName: profile.managerName.trim(), businessPhone: profile.businessPhone.trim(), city: profile.city.trim(), businessType: profile.businessType.trim() }); }}>
      <h2>Votre activité</h2>
      <Field label="Nom de l’activité"><input required value={profile.businessName} onChange={e => update("businessName", e.target.value)} placeholder="Ex. Boutique Awa"/></Field>
      <Field label="Votre nom"><input value={profile.managerName} onChange={e => update("managerName", e.target.value)} placeholder="Nom du responsable"/></Field>
      <Field label="Téléphone professionnel / WhatsApp"><input inputMode="tel" value={profile.businessPhone} onChange={e => update("businessPhone", e.target.value)} placeholder="07 00 00 00 00"/></Field>
      <div className="form-row"><Field label="Ville"><input value={profile.city} onChange={e => update("city", e.target.value)} placeholder="Ex. Bouaké"/></Field><Field label="Type d’activité"><input value={profile.businessType} onChange={e => update("businessType", e.target.value)} placeholder="Ex. Commerce"/></Field></div>
      <button type="submit" className="primary-button full">Enregistrer le profil</button>
    </form>
    <div className="settings-card"><h2>Compte WELI</h2><p>Adresse de connexion : <strong>{accountEmail || "Non renseignée"}</strong></p><p>La connexion et la sécurité du compte sont gérées séparément de votre profil professionnel.</p></div>
    <div className="settings-card"><h2>Mode de fonctionnement</h2><p>Vous pouvez changer de mode à tout moment. Vos données restent conservées.</p><div className="mode-switch"><button type="button" className={data.mode === "boutique" ? "selected" : ""} onClick={() => onMode("boutique")}><Icon name="stock"/> Boutique</button><button type="button" className={data.mode === "rendezvous" ? "selected" : ""} onClick={() => onMode("rendezvous")}><Icon name="calendar"/> Rendez-vous</button></div></div>
    <div className="settings-card"><h2>Sauvegarde des données</h2><p>Vos informations sont enregistrées sur votre compte WELI et synchronisées entre vos appareils connectés. La connexion Internet est nécessaire pour synchroniser les changements.</p><button type="button" className="secondary-button" onClick={() => { if (window.confirm("Remplacer les données de démonstration actuelles ? Votre profil professionnel sera conservé.")) onReset(); }}>Réinitialiser les exemples</button></div>
    <button type="button" className="text-button back-link" onClick={onBack}><Icon name="back" size={16}/> Retour</button></>;
}
function EmptyState({ title, text, action, actionLabel }) {
  return <div className="empty-state"><span className="empty-icon"><Icon name="receipt" size={23}/></span><strong>{title}</strong><p>{text}</p>{action && <button type="button" className="secondary-button" onClick={action}>{actionLabel || "Ajouter"}</button>}</div>;
}

createRoot(document.getElementById("root")).render(<App/>);
