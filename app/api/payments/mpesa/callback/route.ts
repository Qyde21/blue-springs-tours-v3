import { NextRequest, NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    console.log('[mpesa callback]', JSON.stringify(body));

    const result = body?.Body?.stkCallback;
    if (result) {
      const meta = result.CallbackMetadata?.Item || [];
      const get = (name: string) => meta.find((i: { Name: string }) => i.Name === name)?.Value;
      console.log('[mpesa callback] result', {
        resultCode: result.ResultCode,
        resultDesc: result.ResultDesc,
        checkoutRequestId: result.CheckoutRequestID,
        amount: get('Amount'),
        mpesaReceipt: get('MpesaReceiptNumber'),
        phone: get('PhoneNumber'),
      });
    }

    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  } catch (e) {
    console.error('[mpesa callback]', e);
    return NextResponse.json({ ResultCode: 0, ResultDesc: 'Accepted' });
  }
}
