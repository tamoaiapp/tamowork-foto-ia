import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

// Extrai current_period_end do top-level (formato antigo) ou dos items (novo).
function extractPeriodEnd(sub: Stripe.Subscription): number {
  const top = (sub as unknown as { current_period_end?: number }).current_period_end;
  if (top && top > 0) return top;
  const item = sub.items?.data?.[0] as unknown as { current_period_end?: number } | undefined;
  return item?.current_period_end ?? 0;
}

// Status em que faz sentido agendar o cancelamento.
const CANCELABLE = new Set(["active", "trialing", "past_due", "unpaid", "paused"]);

export async function POST(req: NextRequest) {
  if (!process.env.STRIPE_SECRET_KEY) {
    return NextResponse.json({ error: "Stripe não configurado" }, { status: 503 });
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2026-03-25.dahlia" });

  const body = await req.json().catch(() => ({} as Record<string, unknown>));
  const email = typeof body.email === "string" ? body.email.trim() : "";
  if (!email || !/^[^\s@'"]+@[^\s@'"]+\.[^\s@'"]+$/.test(email)) {
    return NextResponse.json({ error: "E-mail inválido" }, { status: 400 });
  }

  try {
    // Busca o cliente pelo e-mail (case-insensitive). Search tem consistência
    // eventual, mas os clientes aqui já existem há tempo — ok.
    const found = await stripe.customers.search({ query: `email:'${email}'`, limit: 100 });

    for (const customer of found.data) {
      const subs = await stripe.subscriptions.list({ customer: customer.id, limit: 100 });
      for (const sub of subs.data) {
        if (!CANCELABLE.has(sub.status)) continue;
        if (sub.cancel_at_period_end) continue; // já agendado
        await stripe.subscriptions.update(sub.id, { cancel_at_period_end: true });
      }
    }

    // Resposta genérica: NÃO revela se o e-mail tinha assinatura (anti-enumeração).
    return NextResponse.json({ ok: true });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`[cancel-by-email] ${msg}`);
    return NextResponse.json({ error: "Falha ao processar o cancelamento" }, { status: 500 });
  }
}
