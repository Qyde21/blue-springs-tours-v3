import { NextRequest, NextResponse } from 'next/server';
import { getPesapalToken, isPesapalConfigured, pesapalEnv } from '@/lib/payments';

export const dynamic = 'force-dynamic';

/**
 * GET /api/payments/pesapal/status?orderTrackingId=xxxx
 * Looks up the real payment status for a Pesapal order.
 * Pesapal's callback/IPN calls never carry the payment status directly (by design,
 * for security) — you must call GetTransactionStatus yourself with the tracking ID.
 */
export async function GET(req: NextRequest) {
  try {
    const orderTrackingId = req.nextUrl.searchParams.get('orderTrackingId');
    if (!orderTrackingId) {
      return NextResponse.json({ ok: false, error: 'Missing orderTrackingId' }, { status: 400 });
    }

    if (orderTrackingId.startsWith('DEMO_') || !isPesapalConfigured()) {
      return NextResponse.json({
        ok: true,
        demo: true,
        statusCode: 1,
        statusDescription: 'COMPLETED',
        message: 'Demo transaction — configure PESAPAL_* env vars for live payments',
      });
    }

    const token = await getPesapalToken();
    const { baseUrl } = pesapalEnv();

    const res = await fetch(
      `${baseUrl}/Transactions/GetTransactionStatus?orderTrackingId=${encodeURIComponent(orderTrackingId)}`,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
      }
    );

    const json = await res.json();
    if (!res.ok) {
      console.error('[pesapal status]', json);
      return NextResponse.json(
        { ok: false, error: json.message || 'Could not fetch transaction status', details: json },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      demo: false,
      statusCode: json.status_code,
      statusDescription: json.payment_status_description,
      paymentMethod: json.payment_method,
      amount: json.amount,
      currency: json.currency,
      confirmationCode: json.confirmation_code,
      merchantReference: json.merchant_reference,
      message: json.message,
    });
  } catch (e) {
    console.error('[pesapal status]', e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'Pesapal error' },
      { status: 500 }
    );
  }
}
