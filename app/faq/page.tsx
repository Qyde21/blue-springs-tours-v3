import Link from 'next/link';
import type { Metadata } from 'next';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ChatWidget from '@/components/ChatWidget';
import { packing, faqs } from '@/lib/faq';

export const metadata: Metadata = {
  title: 'FAQ & Packing Lists',
  description:
    'Practical answers and packing lists for Kenya safaris, Mount Kenya treks, and coastal escapes with Blue Springs Tours.',
};

export default function FAQPage() {
  return (
    <div className="min-h-screen flex flex-col bg-safari-ivory text-safari-forest">
      <Navbar />
      <WhatsAppButton />
      <ChatWidget />

      <main className="flex-1 max-w-3xl mx-auto px-5 sm:px-6 py-14 sm:py-16 w-full">
        <Link
          href="/"
          className="text-sm text-safari-olive hover:text-safari-forest transition-colors inline-flex items-center gap-1"
        >
          ← Home
        </Link>
        <h1 className="font-display text-3xl sm:text-4xl text-safari-forest mt-4 mb-3 tracking-tight">
          FAQ & packing lists
        </h1>
        <p className="text-safari-olive mb-12 leading-relaxed max-w-xl">
          Practical answers and gear lists so you arrive ready for safari, summit, or the coast.
        </p>

        <section className="mb-16">
          <h2 className="font-display text-2xl text-safari-forest mb-6 tracking-tight">
            Packing lists
          </h2>
          <div className="space-y-5">
            {(
              [
                {
                  key: 'safari' as const,
                  title: 'Safari',
                  color: 'bg-safari-mist border-safari-leaf/20',
                },
                {
                  key: 'mountain' as const,
                  title: 'Mountain trekking',
                  color: 'bg-safari-cream/80 border-safari-sand',
                },
                {
                  key: 'coastal' as const,
                  title: 'Coastal & beach',
                  color: 'bg-sky-50/80 border-sky-100',
                },
              ]
            ).map((cat) => (
              <div key={cat.key} className={`rounded-2xl border p-6 ${cat.color}`}>
                <h3 className="font-semibold text-safari-forest mb-3.5">{cat.title}</h3>
                <ul className="space-y-2">
                  {packing[cat.key].map((item) => (
                    <li key={item} className="flex gap-2.5 text-sm text-safari-olive">
                      <span className="text-safari-leaf shrink-0 font-medium">✓</span>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="font-display text-2xl text-safari-forest mb-6 tracking-tight">
            Frequently asked questions
          </h2>
          <div className="space-y-3">
            {faqs.map((item) => (
              <details
                key={item.q}
                className="group bg-white/90 border border-safari-sand/70 rounded-2xl overflow-hidden shadow-soft"
              >
                <summary className="cursor-pointer list-none px-5 py-4 font-medium text-safari-forest flex justify-between items-center gap-4">
                  {item.q}
                  <span className="text-safari-clay group-open:rotate-45 transition-transform text-lg leading-none shrink-0">
                    +
                  </span>
                </summary>
                <div className="px-5 pb-4 text-sm text-safari-olive leading-relaxed border-t border-safari-sand/50 pt-3">
                  {item.a}
                </div>
              </details>
            ))}
          </div>
        </section>

        <div className="mt-14 p-7 sm:p-8 rounded-[1.75rem] bg-safari-deep text-safari-cream text-center">
          <p className="font-medium text-lg mb-2">Still have a question?</p>
          <p className="text-sm text-safari-sand mb-5">
            We usually reply within a few hours on WhatsApp.
          </p>
          <a
            href="https://wa.me/254114525941?text=Hi%20—%20I%20have%20a%20question%20about%20an%20expedition."
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex btn-primary bg-safari-leaf hover:bg-safari-moss"
          >
            Message us on WhatsApp
          </a>
        </div>
      </main>

      <Footer />
    </div>
  );
}
