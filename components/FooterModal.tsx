'use client';

import { useState } from 'react';

type ModalType = 'privacy' | 'terms' | 'support' | null;

export default function FooterModal() {
  const [modalType, setModalType] = useState<ModalType>(null);

  return (
    <>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-safari-sand/90">
        <button
          type="button"
          onClick={() => setModalType('privacy')}
          className="hover:text-white transition-colors"
        >
          Privacy
        </button>
        <button
          type="button"
          onClick={() => setModalType('terms')}
          className="hover:text-white transition-colors"
        >
          Terms
        </button>
        <button
          type="button"
          onClick={() => setModalType('support')}
          className="hover:text-white transition-colors"
        >
          Support
        </button>
      </div>

      {modalType && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-safari-deep/50 backdrop-blur-sm animate-fade-in"
          onClick={() => setModalType(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="organic-card max-w-lg w-full p-7 sm:p-9 shadow-elevated max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {modalType === 'privacy' && (
              <div>
                <span className="section-label block mb-2">Legal</span>
                <h3 className="font-display text-2xl text-safari-forest mb-4">Privacy Policy</h3>
                <div className="space-y-4 text-safari-olive text-sm leading-relaxed">
                  <p>
                    We collect only what we need to process your booking: name, email, phone, and
                    expedition details. Payment data is handled by our providers and never stored on
                    our servers.
                  </p>
                  <p>
                    We do not sell personal data. We may use anonymised analytics to improve the
                    site. You can request deletion of your booking records by emailing us.
                  </p>
                  <p>
                    By using Blue Springs Tours you agree to this policy. Questions: reach us via
                    Support or WhatsApp.
                  </p>
                </div>
              </div>
            )}

            {modalType === 'terms' && (
              <div>
                <span className="section-label block mb-2">Legal</span>
                <h3 className="font-display text-2xl text-safari-forest mb-4">Terms of Service</h3>
                <div className="space-y-4 text-safari-olive text-sm leading-relaxed">
                  <p>
                    By booking an expedition you agree to these terms. Digital passes are issued on
                    successful payment.
                  </p>
                  <h4 className="font-semibold text-safari-forest text-sm pt-1">Cancellations</h4>
                  <p>
                    Full refund if you cancel at least 48 hours before departure. Within 48 hours,
                    bookings are non-refundable. Travel insurance is strongly recommended.
                  </p>
                  <h4 className="font-semibold text-safari-forest text-sm pt-1">Conduct</h4>
                  <p>
                    Follow guide instructions at all times for safety and wildlife conservation.
                    We reserve the right to refuse service if conduct endangers others or wildlife.
                  </p>
                </div>
              </div>
            )}

            {modalType === 'support' && (
              <div>
                <span className="section-label block mb-2">Help centre</span>
                <h3 className="font-display text-2xl text-safari-forest mb-4">Support</h3>
                <div className="space-y-4 text-safari-olive text-sm leading-relaxed">
                  <p>
                    Need help with an upcoming trip or your digital tickets? We usually reply within
                    a few hours.
                  </p>
                  <div className="bg-safari-cream/80 p-4 rounded-2xl border border-safari-sand space-y-2">
                    <p className="text-safari-forest font-semibold text-[11px] uppercase tracking-wider">
                      Contact
                    </p>
                    <p>Email: kiruigyde@gmail.com</p>
                    <p>Hotline: +254 114 525 941</p>
                    <p>Location: Nairobi, Kenya</p>
                  </div>
                </div>
              </div>
            )}

            <div className="mt-8 pt-5 border-t border-safari-sand flex justify-end">
              <button type="button" onClick={() => setModalType(null)} className="btn-primary text-xs">
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
