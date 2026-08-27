/** Payment provider configuration and helpers */

export function isMpesaConfigured(): boolean {
  return Boolean(
    process.env.MPESA_CONSUMER_KEY &&
      process.env.MPESA_CONSUMER_SECRET &&
      process.env.MPESA_SHORTCODE &&
      process.env.MPESA_PASSKEY
  );
}

export function isStripeConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
}

export function mpesaEnv() {
  const isSandbox = (process.env.MPESA_ENV || 'sandbox') !== 'production';
  return {
    isSandbox,
    consumerKey: process.env.MPESA_CONSUMER_KEY || '',
    consumerSecret: process.env.MPESA_CONSUMER_SECRET || '',
    shortcode: process.env.MPESA_SHORTCODE || '',
    passkey: process.env.MPESA_PASSKEY || '',
    callbackUrl: process.env.MPESA_CALLBACK_URL || '',
    baseUrl: isSandbox
      ? 'https://sandbox.safaricom.co.ke'
      : 'https://api.safaricom.co.ke',
  };
}

/** Normalize Kenyan phone to 2547XXXXXXXX */
export function normalizeMpesaPhone(input: string): string | null {
  let p = input.replace(/[\s\-\+]/g, '');
  if (p.startsWith('0') && p.length === 10) p = '254' + p.slice(1);
  if (p.startsWith('7') && p.length === 9) p = '254' + p;
  if (p.startsWith('254') && p.length === 12) return p;
  return null;
}

export async function getMpesaAccessToken(): Promise<string> {
  const { baseUrl, consumerKey, consumerSecret } = mpesaEnv();
  const auth = Buffer.from(`${consumerKey}:${consumerSecret}`).toString('base64');
  const res = await fetch(
    `${baseUrl}/oauth/v1/generate?grant_type=client_credentials`,
    { headers: { Authorization: `Basic ${auth}` }, cache: 'no-store' }
  );
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`M-Pesa auth failed: ${res.status} ${text}`);
  }
  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) throw new Error('M-Pesa auth: no access_token');
  return json.access_token;
}

export function mpesaTimestamp(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    d.getFullYear().toString() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

export function mpesaPassword(timestamp: string): string {
  const { shortcode, passkey } = mpesaEnv();
  return Buffer.from(`${shortcode}${passkey}${timestamp}`).toString('base64');
}

/** Pesapal (API 3.0) config and helpers */

export function isPesapalConfigured(): boolean {
  return Boolean(process.env.PESAPAL_CONSUMER_KEY && process.env.PESAPAL_CONSUMER_SECRET);
}

export function pesapalEnv() {
  const isSandbox = (process.env.PESAPAL_ENV || 'sandbox') !== 'production';
  return {
    isSandbox,
    consumerKey: process.env.PESAPAL_CONSUMER_KEY || '',
    consumerSecret: process.env.PESAPAL_CONSUMER_SECRET || '',
    ipnUrl: process.env.PESAPAL_IPN_URL || '',
    // Cached IPN id can be set once registered, to avoid re-registering on every request.
    ipnId: process.env.PESAPAL_IPN_ID || '',
    baseUrl: isSandbox
      ? 'https://cybqa.pesapal.com/pesapalv3/api'
      : 'https://pay.pesapal.com/v3/api',
  };
}

/** Get a Pesapal bearer token (valid ~5 minutes). Not cached across invocations
 *  since serverless functions are short-lived; a fresh token is requested per request. */
export async function getPesapalToken(): Promise<string> {
  const { baseUrl, consumerKey, consumerSecret } = pesapalEnv();
  const res = await fetch(`${baseUrl}/Auth/RequestToken`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify({ consumer_key: consumerKey, consumer_secret: consumerSecret }),
    cache: 'no-store',
  });
  const json = (await res.json()) as { token?: string; error?: unknown; message?: string };
  if (!res.ok || !json.token) {
    throw new Error(`Pesapal auth failed: ${res.status} ${json.message || JSON.stringify(json.error)}`);
  }
  return json.token;
}

/** Registers the IPN URL with Pesapal and returns the ipn_id (notification_id).
 *  If PESAPAL_IPN_ID is already set in env, that is used instead to avoid re-registering. */
export async function getOrRegisterPesapalIpnId(token: string): Promise<string> {
  const { baseUrl, ipnUrl, ipnId } = pesapalEnv();
  if (ipnId) return ipnId;
  if (!ipnUrl) throw new Error('PESAPAL_IPN_URL is not configured');

  const res = await fetch(`${baseUrl}/URLSetup/RegisterIPN`, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({ url: ipnUrl, ipn_notification_type: 'GET' }),
    cache: 'no-store',
  });
  const json = (await res.json()) as { ipn_id?: string; message?: string; error?: unknown };
  if (!res.ok || !json.ipn_id) {
    throw new Error(`Pesapal IPN registration failed: ${res.status} ${json.message || JSON.stringify(json.error)}`);
  }
  return json.ipn_id;
}
