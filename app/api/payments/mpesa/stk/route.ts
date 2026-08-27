import { NextRequest, NextResponse } from 'next/server';
import {
  getMpesaAccessToken,
  isMpesaConfigured,
  mpesaEnv,
  mpesaPassword,
  mpesaTimestamp,
  normalizeMpesaPhone,
} from '@/lib/payments';

export const dynamic = 'force-dynamic';

/**
 * POST { phone, amount, accountReference, description }
 * Initiates Daraja STK Push when M-Pesa env is configured.
 * Without keys, returns demo mode response.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const phone = normalizeMpesaPhone(String(body.phone || ''));
    const amount = Math.round(Number(body.amount) || 0);
    const accountReference = String(body.accountReference || 'BlueSprings').slice(0, 12);
    const description = String(body.description || 'Tour booking').slice(0, 13);

    if (!phone) {
      return NextResponse.json({ ok: false, error: 'Invalid M-Pesa phone number' }, { status: 400 });
    }
    if (amount < 1) {
      return NextResponse.json({ ok: false, error: 'Invalid amount' }, { status: 400 });
    }

    if (!isMpesaConfigured()) {
      if (phone.endsWith('0')) {
        return NextResponse.json(
          {
            ok: false,
            demo: true,
            error:
              'STK Push request timed out or was cancelled. Please check your phone and try again.',
          },
          { status: 402 }
        );
      }
      await new Promise((r) => setTimeout(r, 1500));
      return NextResponse.json({
        ok: true,
        demo: true,
        checkoutRequestId: `DEMO_${Date.now()}`,
        merchantRequestId: `DEMO_M_${Date.now()}`,
        message: 'Demo STK success — configure MPESA_* env vars for live payments',
      });
    }

    const env = mpesaEnv();
    const token = await getMpesaAccessToken();
    const timestamp = mpesaTimestamp();
    const password = mpesaPassword(timestamp);

    const callbackUrl =
      env.callbackUrl ||
      `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/api/payments/mpesa/callback`;

    const payload = {
      BusinessShortCode: env.shortcode,
      Password: password,
      Timestamp: timestamp,
      TransactionType: 'CustomerPayBillOnline',
      Amount: amount,
      PartyA: phone,
      PartyB: env.shortcode,
      PhoneNumber: phone,
      CallBackURL: callbackUrl,
      AccountReference: accountReference,
      TransactionDesc: description,
    };

    const res = await fetch(`${env.baseUrl}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    const json = await res.json();
    if (!res.ok || json.ResponseCode !== '0') {
      console.error('[mpesa stk]', json);
      return NextResponse.json(
        {
          ok: false,
          error: json.errorMessage || json.ResponseDescription || 'STK Push failed',
          details: json,
        },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      demo: false,
      checkoutRequestId: json.CheckoutRequestID,
      merchantRequestId: json.MerchantRequestID,
      message: json.CustomerMessage || 'Check your phone for the M-Pesa prompt',
    });
  } catch (e) {
    console.error('[mpesa stk]', e);
    return NextResponse.json(
      { ok: false, error: e instanceof Error ? e.message : 'M-Pesa error' },
      { status: 500 }
    );
  }
}
