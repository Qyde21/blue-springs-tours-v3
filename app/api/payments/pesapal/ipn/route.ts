import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * Pesapal calls this URL (GET or POST, depending on how it was registered) whenever
 * a transaction's status changes. The call itself never carries the payment status —
 * only OrderTrackingId / OrderMerchantReference — so real status must be fetched
 * separately via /api/payments/pesapal/status.
 *
 * Pesapal requires a specific JSON confirmation string back, including the same
 * orderTrackingId/orderMerchantReference it sent, plus a status of 200 (received/processed)
 * or 500 (received but something went wrong on our side).
 */
async function handleIpn(params: URLSearchParams) {
  const orderTrackingId = params.get('OrderTrackingId') || '';
  const orderMerchantReference = params.get('OrderMerchantReference') || '';
  const orderNotificationType = params.get('OrderNotificationType') || 'IPNCHANGE';

  // TODO: look up the booking by orderMerchantReference, call
  // /api/payments/pesapal/status internally (or the same logic) to get the real
  // status, then mark the booking paid/failed in your DB before responding.
  console.log('[pesapal ipn]', { orderTrackingId, orderMerchantReference, orderNotificationType });

  return NextResponse.json({
    orderNotificationType,
    orderTrackingId,
    orderMerchantReference,
    status: 200,
  });
}

export async function GET(req: NextRequest) {
  return handleIpn(req.nextUrl.searchParams);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const params = new URLSearchParams({
      OrderTrackingId: body.OrderTrackingId || '',
      OrderMerchantReference: body.OrderMerchantReference || '',
      OrderNotificationType: body.OrderNotificationType || 'IPNCHANGE',
    });
    return handleIpn(params);
  } catch {
    return handleIpn(req.nextUrl.searchParams);
  }
}
