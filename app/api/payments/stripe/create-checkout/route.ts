import { NextRequest, NextResponse } from 'next/server';
import { isStripeConfigured } from '@/lib/payments';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      amountCents,
      currency = 'usd',
      tourTitle,
      customerEmail,
      successUrl,
      cancelUrl,
      metadata = {},
    } = body;

    if (!amountCents || amountCents < 50) {
      return NextResponse.json({ ok: false, error: 'Invalid amount' }, { status: 400 });
    }

    if (!isStripeConfigured()) {
      return NextResponse.json({
        ok: true,
        demo: true,
        message: 'Stripe not configured — demo mode',
        sessionId: `demo_cs_${Date.now()}`,
      });
    }

    const secret = process.env.STRIPE_SECRET_KEY!;
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';

    const params = new URLSearchParams();
    params.append('mode', 'payment');
    params.append('success_url', successUrl || `${siteUrl}/?booking=success#booking`);
    params.append('cancel_url', cancelUrl || `${siteUrl}/?booking=cancel#booking`);
    params.append('line_items[0][price_data][currency]', currency);
    params.append('line_items[0][price_data][product_data][name]', tourTitle || 'Expedition booking');
    params.append('line_items[0][price_data][unit_amount]', String(Math.round(amountCents)));
    params.append('line_items[0][quantity]', '1');
    if (customerEmail) params.append('customer_email', customerEmail);
    Object.entries(metadata as Record<string, string>).forEach(([k, v]) => {
      params.append(`metadata[${k}]`, String(v));
    });

    const res = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secret}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const json = await res.json();
    if (!res.ok) {
      console.error('[stripe]', json);
      return NextResponse.json(
        { ok: false, error: json.error?.message || 'Stripe error' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      demo: false,
      sessionId: json.id,
      url: json.url,
    });
  } catch (e) {
    console.error('[stripe]', e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Stripe error' },
      { status: 500 }
    );
  }
}
