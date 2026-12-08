"use client";
export const dynamic = "force-dynamic";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useI18n, LangSelector } from "@/lib/i18n";

type Phase = "form" | "confirm" | "sending" | "done";

export default function CancelarPage() {
  const router = useRouter();
  const { lang } = useI18n();
  const [email, setEmail] = useState("");
  const [phase, setPhase] = useState<Phase>("form");
  const [error, setError] = useState("");

  function handleStart(e: React.FormEvent) {
    e.preventDefault();
    const addr = email.trim();
    setError("");
    if (!/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(addr)) {
      setError(
        lang === "en" ? "Invalid e-mail format."
        : lang === "es" ? "Formato de correo inválido."
        : "Formato de e-mail inválido."
      );
      return;
    }
    setPhase("confirm");
  }

  async function handleConfirm() {
    setPhase("sending");
    setError("");
    try {
      const res = await fetch("/api/cancel-by-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });
      if (res.ok) {
        setPhase("done");
      } else {
        setError(
          lang === "en" ? "Couldn't process it now. Please try again in a moment."
          : lang === "es" ? "No se pudo procesar ahora. Inténtalo de nuevo en un momento."
          : "Não deu para processar agora. Tente de novo em instantes."
        );
        setPhase("confirm");
      }
    } catch {
      setError(
        lang === "en" ? "Connection error. Check your internet and try again."
        : lang === "es" ? "Error de conexión. Revisa tu internet e inténtalo de nuevo."
        : "Erro de conexão. Verifique sua internet e tente de novo."
      );
      setPhase("confirm");
    }
  }

  const T = {
    title: lang === "en" ? "Cancel subscription" : lang === "es" ? "Cancelar suscripción" : "Cancelar assinatura",
    intro: lang === "en"
      ? "Enter the e-mail used on your subscription and confirm. We'll stop all future charges on it."
      : lang === "es"
      ? "Ingresa el correo usado en tu suscripción y confirma. Detendremos todos los cobros futuros."
      : "Digite o e-mail usado na sua assinatura e confirme. Vamos parar todas as cobranças futuras.",
    emailPlaceholder: lang === "en" ? "Your e-mail" : lang === "es" ? "Tu correo" : "Seu e-mail",
    cancelBtn: lang === "en" ? "Cancel subscription" : lang === "es" ? "Cancelar suscripción" : "Cancelar assinatura",
    note: lang === "en"
      ? "Cancelling stops future charges. You keep access until the end of the period you already paid for."
      : lang === "es"
      ? "Al cancelar, no se harán más cobros. Mantienes el acceso hasta el final del período ya pagado."
      : "Ao cancelar, não haverá novas cobranças. Você mantém o acesso até o fim do período que já pagou.",

    confirmTitle: lang === "en" ? "Confirm cancellation?" : lang === "es" ? "¿Confirmar cancelación?" : "Confirmar cancelamento?",
    confirmBody: lang === "en"
      ? `We'll cancel the active subscription linked to ${email} and stop future charges.`
      : lang === "es"
      ? `Cancelaremos la suscripción activa vinculada a ${email} y detendremos los cobros futuros.`
      : `Vamos cancelar a assinatura ativa ligada a ${email} e parar as cobranças futuras.`,
    yes: lang === "en" ? "Yes, cancel" : lang === "es" ? "Sí, cancelar" : "Sim, cancelar",
    sending: lang === "en" ? "Cancelling..." : lang === "es" ? "Cancelando..." : "Cancelando...",
    backToForm: lang === "en" ? "Use another e-mail" : lang === "es" ? "Usar otro correo" : "Usar outro e-mail",

    doneTitle: lang === "en" ? "Done" : lang === "es" ? "Listo" : "Pronto",
    doneBody: lang === "en"
      ? "If there was an active subscription on this e-mail, it has been cancelled and there will be no further charges. You keep access until the end of the current period."
      : lang === "es"
      ? "Si había una suscripción activa en este correo, fue cancelada y no habrá más cobros. Mantienes el acceso hasta el final del período actual."
      : "Se havia uma assinatura ativa nesse e-mail, ela foi cancelada e não haverá novas cobranças. Você mantém o acesso até o fim do período atual.",
    backToApp: lang === "en" ? "Back to app" : lang === "es" ? "Volver a la app" : "Voltar ao app",
    back: lang === "en" ? "← Back" : lang === "es" ? "← Volver" : "← Voltar",
  };

  return (
    <div style={s.page}>
      <div style={{ position: "fixed", top: 16, right: 16, zIndex: 20 }}>
        <LangSelector />
      </div>

      <header style={s.header}>
        <button onClick={() => router.push("/")} style={s.backBtn}>{T.back}</button>
        <div style={s.logo}>TamoWork <span style={{ fontSize: 13, fontWeight: 400 }}>Foto IA</span></div>
        <div style={{ width: 60 }} />
      </header>

      <main style={s.main}>
        <div style={s.card}>
          <h1 style={s.title}>{T.title}</h1>

          {phase === "done" ? (
            <>
              <div style={s.bigIcon}>✅</div>
              <h2 style={s.centerTitle}>{T.doneTitle}</h2>
              <p style={s.centerBody}>{T.doneBody}</p>
              <button onClick={() => router.push("/")} style={s.primaryBtn}>{T.backToApp}</button>
            </>
          ) : phase === "confirm" || phase === "sending" ? (
            <>
              <div style={s.confirmBox}>
                <div style={s.confirmTitle}>{T.confirmTitle}</div>
                <div style={s.confirmBody}>{T.confirmBody}</div>
                {error && <div style={s.errorBox}>{error}</div>}
                <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
                  <button
                    onClick={handleConfirm}
                    disabled={phase === "sending"}
                    style={{ ...s.dangerBtn, flex: 1, opacity: phase === "sending" ? 0.7 : 1 }}
                  >
                    {phase === "sending" ? T.sending : T.yes}
                  </button>
                  <button
                    onClick={() => { setPhase("form"); setError(""); }}
                    disabled={phase === "sending"}
                    style={s.keepBtn}
                  >
                    {T.backToForm}
                  </button>
                </div>
              </div>
              <div style={s.noteBox}>{T.note}</div>
            </>
          ) : (
            <>
              <p style={s.intro}>{T.intro}</p>
              <form onSubmit={handleStart} style={s.form}>
                <input
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder={T.emailPlaceholder}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  style={s.input}
                />
                {error && <div style={s.errorBox}>{error}</div>}
                <button type="submit" style={s.dangerBtn}>{T.cancelBtn}</button>
              </form>
              <div style={s.noteBox}>{T.note}</div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

const s: Record<string, React.CSSProperties> = {
  page: { minHeight: "100vh", background: "#07080b" },
  header: {
    display: "flex", alignItems: "center", justifyContent: "space-between",
    padding: "16px 24px", borderBottom: "1px solid rgba(255,255,255,0.07)",
    background: "#0c1018", position: "sticky", top: 0, zIndex: 10,
  },
  backBtn: { background: "transparent", border: "none", color: "#8394b0", fontSize: 14, cursor: "pointer", padding: 0 },
  logo: {
    fontSize: 18, fontWeight: 700,
    background: "linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)",
    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
  },
  main: { maxWidth: 480, margin: "0 auto", padding: "40px 20px" },
  card: {
    background: "#111820", border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 18, padding: "28px 24px",
    display: "flex", flexDirection: "column", gap: 14,
  },
  title: { fontSize: 22, fontWeight: 800, color: "#eef2f9", margin: 0, letterSpacing: "-0.02em" },
  intro: { fontSize: 14, color: "#8394b0", lineHeight: 1.6, margin: 0 },
  form: { display: "flex", flexDirection: "column", gap: 10, marginTop: 4 },
  input: {
    background: "#07080b", border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 12, padding: "13px 16px", color: "#eef2f9", fontSize: 15,
    outline: "none", width: "100%", boxSizing: "border-box",
  },
  primaryBtn: {
    background: "linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)", border: "none",
    borderRadius: 14, padding: "14px 0", color: "#fff", fontSize: 15, fontWeight: 700,
    cursor: "pointer", width: "100%", marginTop: 4,
  },
  dangerBtn: {
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.4)",
    borderRadius: 14, padding: "14px 0", color: "#f87171", fontSize: 15, fontWeight: 700,
    cursor: "pointer", width: "100%",
  },
  keepBtn: {
    background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)",
    borderRadius: 12, padding: "12px 16px", color: "#8394b0", fontSize: 14, fontWeight: 600,
    cursor: "pointer", whiteSpace: "nowrap",
  },
  noteBox: {
    background: "rgba(99,102,241,0.08)", border: "1px solid rgba(99,102,241,0.2)",
    borderRadius: 12, padding: "12px 14px", color: "#a9b6cc", fontSize: 12.5, lineHeight: 1.5,
  },
  errorBox: {
    background: "rgba(239,68,68,0.08)", border: "1px solid rgba(239,68,68,0.25)",
    borderRadius: 10, padding: "10px 14px", color: "#f87171", fontSize: 13,
  },
  confirmBox: {
    background: "rgba(239,68,68,0.06)", border: "1px solid rgba(239,68,68,0.2)",
    borderRadius: 14, padding: "16px", display: "flex", flexDirection: "column", gap: 10,
  },
  confirmTitle: { fontSize: 15, fontWeight: 700, color: "#eef2f9" },
  confirmBody: { fontSize: 13, color: "#8394b0", lineHeight: 1.5, wordBreak: "break-word" },
  bigIcon: { fontSize: 44, textAlign: "center", margin: "4px 0 -2px" },
  centerTitle: { fontSize: 18, fontWeight: 800, color: "#eef2f9", margin: 0, textAlign: "center" },
  centerBody: { fontSize: 14, color: "#8394b0", lineHeight: 1.6, margin: 0, textAlign: "center" },
};
