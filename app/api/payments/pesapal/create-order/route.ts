import { NextRequest, NextResponse } from 'next/server';
import {
  getOrRegisterPesapalIpnId,
  getPesapalToken,
  isPesapalConfigured,
  pesapalEnv,
} from '@/lib/payments';

export const dynamic = 'force-dynamic';

/**
 * POST { amount, description, email, phone, name, merchantReference, callbackUrl }
 * Creates a Pesapal order (API 3.0) and returns a redirect_url for the customer
 * to complete card / mobile money payment on Pesapal's hosted page.
 * Without keys configured, returns a demo-mode response so the UI can be tested.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const amount = Number(body.amount) || 0;
    const description = String(body.description || 'Tour booking').slice(0, 100);
    const email = body.email ? String(body.email) : undefined;
    const phone = body.phone ? String(body.phone) : undefined;
    const name = String(body.name || '').trim();
    const [firstName, ...rest] = name.split(' ');
    const lastName = rest.join(' ') || undefined;
    const merchantReference =
      String(body.merchantReference || `BST-${Date.now()}`)
        .replace(/[^a-zA-Z0-9\-_.:]/g, '')
        .slice(0, 50);

    if (amount < 1) {
      return NextResponse.json({ ok: false, error: 'Invalid amount' }, { status: 400 });
    }
    if (!email && !phone) {
      return NextResponse.json(
        { ok: false, error: 'Provide an email address or phone number' },
        { status: 400 }
      );
    }

    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
    const callbackUrl = body.callbackUrl || `${siteUrl}/?booking=success#booking`;

    if (!isPesapalConfigured()) {
      return NextResponse.json({
        ok: true,
        demo: true,
        orderTrackingId: `DEMO_${Date.now()}`,
        merchantReference,
        redirectUrl: callbackUrl,
        message: 'Demo order created — configure PESAPAL_* env vars for live payments',
      });
    }

    const token = await getPesapalToken();
    const notificationId = await getOrRegisterPesapalIpnId(token);
    const { baseUrl } = pesapalEnv();

    const payload = {
      id: merchantReference,
      currency: 'KES',
      amount,
      description,
      callback_url: callbackUrl,
      notification_id: notificationId,
      billing_address: {
        email_address: email,
        phone_number: phone,
        country_code: 'KE',
        first_name: firstName || undefined,
        last_name: lastName,
      },
    };

    const res = await fetch(`${baseUrl}/Transactions/SubmitOrderRequest`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || json.error) {
      console.error('[pesapal create-order]', json);
      return NextResponse.json(
        {
          ok: false,
          error: json.error?.message || json.message || 'Pesapal order creation failed',
          details: json,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      demo: false,
      orderTrackingId: json.order_tracking_id,
      merchantReference: json.merchant_reference,
      redirectUrl: json.redirect_url,
    });
  } catch (e) {
    console.error('[pesapal create-order]', e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Pesapal error' },
      { status: 500 }
    );
  }
}
