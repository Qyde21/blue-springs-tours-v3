'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { type Tour, formatDisplayDate } from '@/lib/tours';
import { fetchTours } from '@/lib/tourStore';

function readBookingParams(): { tourId: string | null; date: string | null } {
  if (typeof window === 'undefined') return { tourId: null, date: null };
  const params = new URLSearchParams(window.location.search);
  return {
    tourId: params.get('tour'),
    date: params.get('date'),
  };
}

export default function BookingForm() {
  const [tours, setTours] = useState<Tour[]>([]);
  const [step, setStep] = useState<'form' | 'payment' | 'success'>('form');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bookingId, setBookingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    tourId: 0,
    date: '',
    tickets: '1',
    paymentMethod: 'mpesa',
    mpesaPhone: '',
  });

  const applyParamsToForm = useCallback((list: Tour[]) => {
    const { tourId: tourParam, date: dateParam } = readBookingParams();
    if (!list.length) return;

    let tourId = list[0]?.id ?? 0;
    let date = list[0]?.availableDates?.[0] ?? '';

    if (tourParam) {
      const match = list.find(
        (t) =>
          String(t.id) === tourParam ||
          t.slug === tourParam ||
          t.title.toLowerCase() === tourParam.toLowerCase() ||
          `${t.title} - ${t.price}` === tourParam
      );
      if (match) {
        tourId = match.id;
        date = match.availableDates?.[0] ?? '';
      }
    }
    if (dateParam) {
      const t = list.find((x) => x.id === tourId);
      if (t?.availableDates.includes(dateParam)) date = dateParam;
      else date = dateParam;
    }

    setFormData((prev) => ({
      ...prev,
      tourId,
      date,
    }));
  }, []);

  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const list = await fetchTours();
      if (cancelled) return;
      setTours(list);
      applyParamsToForm(list);

      // Scroll to booking if deep-linked
      if (typeof window !== 'undefined') {
        const { tourId } = readBookingParams();
        if (tourId || window.location.hash === '#booking') {
          requestAnimationFrame(() => {
            document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          });
        }
      }
    };

    init();

    const onUpdate = () => {
      fetchTours().then((list) => {
        if (!cancelled) {
          setTours(list);
          applyParamsToForm(list);
        }
      });
    };

    // Re-apply when user clicks another "Book" link (same page navigation)
    const onPathChange = () => {
      if (cancelled) return;
      fetchTours().then((list) => {
        if (cancelled) return;
        setTours(list);
        applyParamsToForm(list);
        setStep('form');
        setErrorMsg(null);
        if (window.location.hash === '#booking' || readBookingParams().tourId) {
          document.getElementById('booking')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    };

    window.addEventListener('bst-tours-updated', onUpdate);
    window.addEventListener('popstate', onPathChange);
    // Capture same-document link clicks that change search/hash
    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement)?.closest?.('a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (href.includes('tour=') || href.includes('#booking')) {
        // Let browser update URL, then re-read
        setTimeout(onPathChange, 0);
      }
    };
    document.addEventListener('click', onClick);

    return () => {
      cancelled = true;
      window.removeEventListener('bst-tours-updated', onUpdate);
      window.removeEventListener('popstate', onPathChange);
      document.removeEventListener('click', onClick);
    };
  }, [applyParamsToForm]);

  const selectedTour = useMemo(
    () => tours.find((t) => t.id === formData.tourId),
    [tours, formData.tourId]
  );

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'tourId') {
      const id = Number(value);
      const t = tours.find((x) => x.id === id);
      setFormData({
        ...formData,
        tourId: id,
        date: t?.availableDates[0] ?? '',
      });
    } else {
      setFormData({ ...formData, [name]: value });
    }
    setErrorMsg(null);
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      setErrorMsg('Please enter your full name.');
      return;
    }
    if (!formData.email.trim()) {
      setErrorMsg('Please enter your email address.');
      return;
    }
    if (!formData.tourId) {
      setErrorMsg('Please select an expedition.');
      return;
    }
    if (!formData.date) {
      setErrorMsg('Please select an available date.');
      return;
    }
    const tickets = Number(formData.tickets);
    if (!tickets || tickets < 1) {
      setErrorMsg('Please enter at least 1 ticket.');
      return;
    }
    if (selectedTour?.seatsLeft != null && tickets > selectedTour.seatsLeft) {
      setErrorMsg(`Only ${selectedTour.seatsLeft} seats left for this departure.`);
      return;
    }
    setErrorMsg(null);
    setStep('payment');
  };

  const handleCompletePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    const tickets = Number(formData.tickets) || 1;
    const totalUsd = selectedTour ? selectedTour.priceNum * tickets : 0;
    const kesRate = Number(process.env.NEXT_PUBLIC_USD_TO_KES) || 130;
    const amountKes = Math.max(1, Math.round(totalUsd * kesRate));

    if (formData.paymentMethod === 'mpesa') {
      const phone = formData.mpesaPhone.replace(/\s+/g, '');
      if (!phone || phone.length < 9) {
        setErrorMsg('Enter a valid M-Pesa phone number (e.g. 0712345678).');
        return;
      }
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      // Card → Pesapal hosted checkout (supports Visa/Mastercard + M-Pesa/mobile money,
      // and works for Kenya-registered merchants, unlike Stripe)
      if (formData.paymentMethod === 'card') {
        const pesapalRes = await fetch('/api/payments/pesapal/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            amount: amountKes,
            description: (selectedTour?.title || 'Tour booking').slice(0, 100),
            email: formData.email,
            name: formData.name,
            merchantReference: `BST-${formData.tourId}-${Date.now()}`,
          }),
        });
        const pesapalJson = await pesapalRes.json().catch(() => ({}));
        if (!pesapalRes.ok || !pesapalJson.ok) {
          setErrorMsg(pesapalJson.error || 'Could not start card payment.');
          return;
        }
        if (pesapalJson.redirectUrl && !pesapalJson.demo) {
          window.location.href = pesapalJson.redirectUrl;
          return;
        }
        // demo mode falls through to booking save
      }

      // M-Pesa STK Push
      if (formData.paymentMethod === 'mpesa') {
        const stkRes = await fetch('/api/payments/mpesa/stk', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: formData.mpesaPhone,
            amount: amountKes,
            accountReference: `BST${formData.tourId}`,
            description: (selectedTour?.title || 'Tour').slice(0, 13),
          }),
        });
        const stkJson = await stkRes.json().catch(() => ({}));
        if (!stkRes.ok || !stkJson.ok) {
          setErrorMsg(stkJson.error || 'STK Push failed. Try again.');
          return;
        }
      }

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          tourId: formData.tourId,
          date: formData.date,
          tickets,
          paymentMethod: formData.paymentMethod,
          mpesaPhone: formData.mpesaPhone || undefined,
          tourTitle: selectedTour?.title,
          total: totalUsd || undefined,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.ok) {
        setErrorMsg(json.error || 'Payment could not be completed. Try again.');
        return;
      }
      setBookingId(json.booking?.id || null);
      setStep('success');
    } catch {
      setErrorMsg('Network error. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  const tourLabel = selectedTour ? `${selectedTour.title} — ${selectedTour.price}` : '';
  const totalEstimate =
    selectedTour && formData.tickets
      ? `$${(selectedTour.priceNum * Number(formData.tickets || 1)).toLocaleString()}`
      : null;

  const steps = [
    { id: 'form', label: 'Details' },
    { id: 'payment', label: 'Payment' },
    { id: 'success', label: 'Confirmed' },
  ] as const;

  return (
    <div id="booking-form" className="organic-card p-7 sm:p-11 relative overflow-hidden shadow-card">
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-safari-leaf/8 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-safari-amber/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-8">
          {steps.map((s, i) => {
            const done =
              (step === 'payment' && s.id === 'form') ||
              (step === 'success' && s.id !== 'success');
            const current = step === s.id;
            return (
              <div key={s.id} className="flex items-center gap-2">
                {i > 0 && (
                  <div className={`w-6 h-px ${done || current ? 'bg-safari-leaf' : 'bg-safari-sand'}`} />
                )}
                <span
                  className={`text-[11px] font-semibold tracking-wide uppercase ${
                    current ? 'text-safari-leaf' : done ? 'text-safari-olive' : 'text-safari-clay'
                  }`}
                >
                  {s.label}
                </span>
              </div>
            );
          })}
        </div>

        <span className="section-label block mb-2">Secure reservation</span>
        <h3 className="font-display text-2xl sm:text-3xl text-safari-forest mb-2 tracking-tight">
          {step === 'form' && 'Book your expedition'}
          {step === 'payment' && 'Checkout & payment'}
          {step === 'success' && 'Reservation confirmed'}
        </h3>
        <p className="text-safari-olive mb-8 text-sm leading-relaxed max-w-lg">
          {step === 'form' &&
            'Choose a live departure. Zero booking fees. Instant digital passes on completion.'}
          {step === 'payment' && 'Pay securely via M-Pesa STK Push, card, or crypto.'}
          {step === 'success' && 'Your payment was authorized and digital passes have been sent.'}
        </p>

        {step === 'form' && (
          <form onSubmit={handleProceedToPayment} className="space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-safari-olive mb-2">Full name</label>
                <input
                  required
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Alex Mercer"
                  className="input-field"
                  autoComplete="name"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-safari-olive mb-2">Email address</label>
                <input
                  required
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="alex@example.com"
                  className="input-field"
                  autoComplete="email"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-safari-olive mb-2">
                Select expedition
              </label>
              <select
                name="tourId"
                value={formData.tourId || ''}
                onChange={handleInputChange}
                className="input-field"
                required
              >
                {tours.length === 0 && <option value="">Loading expeditions…</option>}
                {tours.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} — {t.price}
                    {t.seatsLeft != null ? ` (${t.seatsLeft} seats left)` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-medium text-safari-olive mb-2">
                  Departure date
                </label>
                <select
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  className="input-field"
                  required
                >
                  <option value="" disabled>
                    Select available date
                  </option>
                  {(selectedTour?.availableDates ?? []).map((d) => (
                    <option key={d} value={d}>
                      {formatDisplayDate(d)}
                    </option>
                  ))}
                </select>
                {selectedTour && selectedTour.availableDates.length === 0 && (
                  <p className="text-xs text-red-600 mt-1.5">No dates open — contact us on WhatsApp.</p>
                )}
              </div>
              <div>
                <label className="block text-xs font-medium text-safari-olive mb-2">Tickets</label>
                <input
                  required
                  type="number"
                  min="1"
                  max={selectedTour?.seatsLeft ?? 20}
                  name="tickets"
                  value={formData.tickets}
                  onChange={handleInputChange}
                  className="input-field"
                />
              </div>
            </div>

            {selectedTour && selectedTour.availableDates.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {selectedTour.availableDates.slice(0, 6).map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setFormData({ ...formData, date: d })}
                    className={`text-[11px] px-3.5 py-1.5 rounded-full border transition-all font-medium ${
                      formData.date === d
                        ? 'bg-safari-forest text-safari-ivory border-safari-forest'
                        : 'bg-white border-safari-sand text-safari-olive hover:border-safari-leaf'
                    }`}
                  >
                    {formatDisplayDate(d)}
                  </button>
                ))}
              </div>
            )}

            {selectedTour && totalEstimate && (
              <div className="flex items-center justify-between text-sm bg-safari-cream/80 border border-safari-sand rounded-xl px-4 py-3">
                <span className="text-safari-olive">Estimated total</span>
                <span className="font-semibold text-safari-forest">
                  {totalEstimate}
                  <span className="text-xs font-normal text-safari-clay ml-1">
                    ({formData.tickets} × {selectedTour.price})
                  </span>
                </span>
              </div>
            )}

            <p className="text-xs text-safari-moss bg-safari-mist border border-safari-leaf/20 rounded-xl px-3.5 py-2.5">
              Free cancellation up to 48 hours before departure
            </p>

            {errorMsg && step === 'form' && (
              <p className="text-xs text-red-600 bg-red-50 border border-red-100 rounded-xl px-3 py-2">
                {errorMsg}
              </p>
            )}

            <button type="submit" className="w-full mt-1 btn-primary" disabled={tours.length === 0}>
              Proceed to payment
            </button>
          </form>
        )}

        {step === 'payment' && (
          <form onSubmit={handleCompletePayment} className="space-y-6">
            <div className="bg-safari-cream/90 p-5 rounded-2xl border border-safari-sand space-y-3">
              <div className="flex justify-between text-xs text-safari-olive">
                <span>Expedition</span>
                <span className="text-safari-forest font-medium text-right max-w-[60%]">
                  {tourLabel}
                </span>
              </div>
              <div className="flex justify-between text-xs text-safari-olive">
                <span>Date</span>
                <span className="text-safari-forest font-medium">
                  {formatDisplayDate(formData.date)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-safari-olive">
                <span>Tickets</span>
                <span className="text-safari-forest font-medium">
                  {formData.tickets} pass(es)
                </span>
              </div>
              {totalEstimate && (
                <div className="flex justify-between text-xs text-safari-olive">
                  <span>Total</span>
                  <span className="text-safari-forest font-semibold">{totalEstimate}</span>
                </div>
              )}
              <div className="flex justify-between text-xs text-safari-olive pt-2.5 border-t border-safari-sand">
                <span>Attendee</span>
                <span className="text-safari-forest font-medium">{formData.name}</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-safari-olive mb-3">
                Payment method
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  { value: 'mpesa', label: 'M-Pesa', sub: 'Lipa Na M-Pesa' },
                  { value: 'card', label: 'Card', sub: 'Visa / Mastercard via Pesapal' },
                  { value: 'crypto', label: 'Crypto', sub: 'USDT / Web3' },
                ].map((m) => (
                  <label
                    key={m.value}
                    className={`flex flex-col items-center justify-center p-4 rounded-2xl border cursor-pointer transition-all ${
                      formData.paymentMethod === m.value
                        ? 'border-safari-leaf bg-safari-mist text-safari-forest shadow-soft'
                        : 'border-safari-sand bg-white text-safari-olive hover:border-safari-clay'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.value}
                      checked={formData.paymentMethod === m.value}
                      onChange={handleInputChange}
                      className="hidden"
                    />
                    <span className="font-semibold text-sm">{m.label}</span>
                    <span className="text-[11px] text-safari-clay mt-0.5">{m.sub}</span>
                  </label>
                ))}
              </div>
            </div>

            {formData.paymentMethod === 'mpesa' && (
              <div className="space-y-3">
                <div className="bg-safari-mist border border-safari-leaf/25 p-4 rounded-2xl text-xs text-safari-moss space-y-1">
                  <p className="font-semibold text-safari-forest">M-Pesa STK Push</p>
                  <p>Enter your number and keep your phone unlocked to enter your PIN when prompted.</p>
                  <p className="text-safari-clay pt-1">Demo tip: use a number that does not end in 0 to succeed.</p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-safari-olive mb-2">
                    M-Pesa phone number
                  </label>
                  <input
                    required
                    type="tel"
                    name="mpesaPhone"
                    value={formData.mpesaPhone}
                    onChange={handleInputChange}
                    placeholder="0712345678 or +254712345678"
                    className="input-field"
                    autoComplete="tel"
                  />
                </div>
              </div>
            )}

            {errorMsg && (
              <div className="bg-red-50 border border-red-200 p-4 rounded-2xl text-xs text-red-700 space-y-2">
                <p className="font-semibold">Payment issue</p>
                <p>{errorMsg}</p>
                {formData.paymentMethod === 'mpesa' && (
                  <button
                    type="button"
                    onClick={() => {
                      setErrorMsg(null);
                      handleCompletePayment({ preventDefault: () => {} } as React.FormEvent);
                    }}
                    className="mt-1 px-4 py-2 bg-red-600 hover:bg-red-500 text-white font-medium rounded-xl text-[11px] transition-all"
                  >
                    Resend STK Push
                  </button>
                )}
              </div>
            )}

            {formData.paymentMethod === 'card' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-safari-olive mb-2">Card number</label>
                  <input required type="text" placeholder="4532 •••• •••• 8921" className="input-field" inputMode="numeric" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <input required type="text" placeholder="MM / YY" className="input-field" />
                  <input required type="text" placeholder="CVV" className="input-field" inputMode="numeric" />
                </div>
                <p className="text-[11px] text-safari-clay">Demo mode — any card details will authorize.</p>
              </div>
            )}

            {formData.paymentMethod === 'crypto' && (
              <div className="bg-safari-cream p-4 rounded-2xl border border-safari-sand text-center space-y-2">
                <p className="text-xs text-safari-olive">Scan QR or send USDT (TRC20) to:</p>
                <p className="font-mono text-safari-leaf text-xs bg-white p-3 rounded-xl border border-safari-sand select-all">
                  0x71C...39aB289eF
                </p>
                <p className="text-[11px] text-safari-clay">Demo mode — click Authorize to confirm.</p>
              </div>
            )}

            <div className="flex gap-3">
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  setStep('form');
                  setErrorMsg(null);
                }}
                className="w-1/3 btn-secondary"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={loading}
                className="w-2/3 btn-primary flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-safari-ivory border-t-transparent rounded-full animate-spin" />
                    <span>
                      {formData.paymentMethod === 'mpesa' ? 'Waiting for PIN…' : 'Processing…'}
                    </span>
                  </>
                ) : (
                  <span>Authorize payment{totalEstimate ? ` · ${totalEstimate}` : ''}</span>
                )}
              </button>
            </div>
          </form>
        )}

        {step === 'success' && (
          <div className="bg-safari-mist border border-safari-leaf/25 text-safari-moss p-8 rounded-2xl text-center space-y-4">
            <div className="w-14 h-14 bg-safari-leaf/20 text-safari-leaf rounded-full flex items-center justify-center mx-auto text-2xl font-semibold">
              ✓
            </div>
            <h4 className="font-display text-xl text-safari-forest">Payment successful</h4>
            <p className="text-sm text-safari-olive leading-relaxed max-w-md mx-auto">
              Digital passes for <span className="text-safari-forest font-medium">{tourLabel}</span> on{' '}
              <span className="text-safari-forest font-medium">
                {formatDisplayDate(formData.date)}
              </span>{' '}
              have been sent to{' '}
              <span className="text-safari-forest font-medium">{formData.email}</span>.
            </p>
            {totalEstimate && (
              <p className="text-sm text-safari-forest font-medium">Total paid: {totalEstimate}</p>
            )}
            {bookingId && (
              <p className="text-xs text-safari-clay font-mono">Ref: {bookingId}</p>
            )}
            <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
              <button
                type="button"
                onClick={() => {
                  setStep('form');
                  setErrorMsg(null);
                  setFormData((prev) => ({
                    ...prev,
                    name: '',
                    email: '',
                    tickets: '1',
                    mpesaPhone: '',
                    paymentMethod: 'mpesa',
                  }));
                }}
                className="btn-primary"
              >
                Book another expedition
              </button>
              <a
                href={`https://wa.me/254114525941?text=${encodeURIComponent(
                  `Hi — I just booked ${tourLabel} for ${formData.date}. Name: ${formData.name}.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary"
              >
                Confirm on WhatsApp
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
