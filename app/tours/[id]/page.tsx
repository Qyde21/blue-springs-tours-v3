'use client';

import { useParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ChatWidget from '@/components/ChatWidget';
import TourCard from '@/components/TourCard';
import { type Tour, formatDisplayDate } from '@/lib/tours';
import { fetchTours } from '@/lib/tourStore';
import { useEffect, useState } from 'react';

export default function TourDetailPage() {
  const params = useParams();
  const id = Number(params?.id);
  const [tour, setTour] = useState<Tour | null | undefined>(undefined);
  const [related, setRelated] = useState<Tour[]>([]);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchTours().then((list) => {
      if (cancelled) return;
      const found = list.find((t) => t.id === id) ?? null;
      setTour(found);
      if (found) {
        setRelated(
          list.filter((t) => t.category === found.category && t.id !== found.id).slice(0, 3)
        );
      }
    });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (tour === undefined) {
    return (
      <div className="min-h-screen bg-safari-ivory flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-safari-leaf border-t-transparent rounded-full animate-spin" />
          <p className="text-safari-olive text-sm">Loading expedition…</p>
        </div>
      </div>
    );
  }

  if (!tour) {
    return (
      <div className="min-h-screen bg-safari-ivory flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center px-5 text-center">
          <div>
            <h1 className="font-display text-2xl text-safari-forest mb-3">Expedition not found</h1>
            <Link href="/#tours" className="btn-primary text-sm">
              Back to expeditions
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const bookHref = `/?tour=${tour.id}#booking`;

  return (
    <div className="min-h-screen flex flex-col bg-safari-ivory text-safari-forest">
      <Navbar />
      <WhatsAppButton />
      <ChatWidget />

      {/* Gallery */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 pt-6 sm:pt-8 pb-6 w-full">
        <Link
          href="/#tours"
          className="inline-flex items-center gap-1.5 text-sm text-safari-olive hover:text-safari-forest mb-6 transition-colors"
        >
          ← All expeditions
        </Link>

        <div className="grid lg:grid-cols-5 gap-3 sm:gap-4">
          <div className="lg:col-span-4 aspect-[16/10] rounded-[1.75rem] overflow-hidden bg-safari-sand shadow-card">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={tour.gallery[activeImage] || tour.image}
              alt={tour.title}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
            {tour.gallery.map((src, i) => (
              <button
                key={src + i}
                type="button"
                onClick={() => setActiveImage(i)}
                className={`shrink-0 w-24 h-20 lg:w-full lg:flex-1 lg:min-h-[4.5rem] rounded-2xl overflow-hidden border-2 transition-all ${
                  activeImage === i
                    ? 'border-safari-leaf shadow-soft'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Content */}
      <section className="max-w-7xl mx-auto px-5 sm:px-6 pb-16 w-full grid lg:grid-cols-3 gap-10 lg:gap-14">
        <div className="lg:col-span-2 space-y-11">
          <div>
            <span className="section-label">{tour.location}</span>
            <h1 className="font-display text-3xl sm:text-4xl text-safari-forest mt-2 mb-3 tracking-tight">
              {tour.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-safari-olive">
              <span className="font-medium text-safari-forest">★ {tour.rating}</span>
              <span className="text-safari-sand">·</span>
              <span>{tour.reviewCount} reviews</span>
              <span className="text-safari-sand">·</span>
              <span>{tour.duration}</span>
              <span className="text-safari-sand">·</span>
              <span>{tour.difficulty}</span>
            </div>
            <p className="mt-5 text-safari-olive leading-relaxed text-[15px]">{tour.summary}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              { label: 'Duration', value: tour.duration },
              { label: 'Group size', value: tour.groupSize },
              { label: 'Difficulty', value: tour.difficulty },
              {
                label: 'Seats left',
                value: tour.seatsLeft != null ? String(tour.seatsLeft) : '—',
              },
            ].map((m) => (
              <div
                key={m.label}
                className="bg-white/90 border border-safari-sand/70 rounded-2xl p-4 shadow-soft"
              >
                <p className="text-[10px] text-safari-clay uppercase tracking-wider font-medium">
                  {m.label}
                </p>
                <p className="text-sm font-semibold text-safari-forest mt-1.5">{m.value}</p>
              </div>
            ))}
          </div>

          <div>
            <h2 className="font-display text-2xl text-safari-forest mb-4 tracking-tight">
              Available departures
            </h2>
            <div className="flex flex-wrap gap-2">
              {tour.availableDates.map((d) => (
                <a
                  key={d}
                  href={`/?tour=${tour.id}&date=${d}#booking`}
                  className="px-4 py-2.5 rounded-full bg-white border border-safari-sand text-sm text-safari-forest font-medium hover:border-safari-leaf hover:bg-safari-mist transition-all"
                >
                  {formatDisplayDate(d)}
                </a>
              ))}
              {tour.availableDates.length === 0 && (
                <p className="text-sm text-safari-olive">No open dates — message us on WhatsApp.</p>
              )}
            </div>
          </div>

          <div>
            <h2 className="font-display text-2xl text-safari-forest mb-5 tracking-tight">Itinerary</h2>
            <div className="space-y-3">
              {tour.itinerary.map((item, idx) => (
                <div
                  key={item.day}
                  className="flex gap-4 bg-white/90 border border-safari-sand/70 rounded-2xl p-5 shadow-soft"
                >
                  <div className="shrink-0 w-14 flex flex-col items-center">
                    <span className="text-[10px] font-semibold text-safari-leaf uppercase tracking-wide">
                      {item.day}
                    </span>
                    <span className="mt-1 w-1.5 h-1.5 rounded-full bg-safari-leaf/40" />
                    {idx < tour.itinerary.length - 1 && (
                      <span className="w-px flex-1 bg-safari-sand mt-1 min-h-[12px]" />
                    )}
                  </div>
                  <div className="pb-1">
                    <h3 className="font-semibold text-safari-forest">{item.title}</h3>
                    <p className="text-sm text-safari-olive mt-1.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            <div className="bg-white/90 border border-safari-sand/70 rounded-2xl p-6 shadow-soft">
              <h3 className="font-semibold text-safari-forest mb-4">What&apos;s included</h3>
              <ul className="space-y-2.5">
                {tour.includes.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm text-safari-olive">
                    <span className="text-safari-leaf shrink-0 font-medium">✓</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white/90 border border-safari-sand/70 rounded-2xl p-6 shadow-soft">
              <h3 className="font-semibold text-safari-forest mb-4">Not included</h3>
              <ul className="space-y-2.5">
                {tour.excludes.map((item) => (
                  <li key={item} className="flex gap-2.5 text-sm text-safari-olive">
                    <span className="text-safari-clay shrink-0">–</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {tour.bestTime && (
            <div className="bg-safari-mist/80 border border-safari-leaf/20 rounded-2xl p-5">
              <p className="text-[11px] font-semibold text-safari-leaf uppercase tracking-wider mb-1">
                Best time to go
              </p>
              <p className="text-sm text-safari-forest">{tour.bestTime}</p>
            </div>
          )}

          <div>
            <h2 className="font-display text-2xl text-safari-forest mb-5 tracking-tight">
              Guest reviews
            </h2>
            <div className="space-y-4">
              {tour.reviews.map((r) => (
                <div
                  key={r.id}
                  className="bg-white/90 border border-safari-sand/70 rounded-2xl p-5 shadow-soft"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div>
                      <span className="font-semibold text-safari-forest">{r.name}</span>
                      <span className="text-safari-clay text-sm ml-2">{r.country}</span>
                    </div>
                    <div className="text-sm text-safari-amber">
                      {'★'.repeat(r.rating)}
                      <span className="ml-2 text-safari-clay text-xs">{r.date}</span>
                    </div>
                  </div>
                  <p className="text-sm text-safari-olive leading-relaxed">{r.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky booking card */}
        <aside className="lg:col-span-1">
          <div className="organic-card p-6 sticky top-28 space-y-5 shadow-card">
            <div>
              <p className="text-[10px] text-safari-clay uppercase tracking-wider font-medium">From</p>
              <p className="text-3xl font-display text-safari-forest mt-0.5">{tour.price}</p>
              <p className="text-xs text-safari-olive mt-1.5">
                per person
                {tour.availableDates[0]
                  ? ` · next ${formatDisplayDate(tour.availableDates[0])}`
                  : ''}
              </p>
            </div>
            <div className="text-xs text-safari-moss bg-safari-mist border border-safari-leaf/20 rounded-xl px-3.5 py-2.5">
              Free cancellation up to 48 hours before departure
            </div>
            <a href={bookHref} className="btn-primary w-full text-center">
              Book this expedition
            </a>
            <a
              href={`https://wa.me/254114525941?text=${encodeURIComponent(
                `Hi — I’m interested in ${tour.title} (${tour.price}).`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary w-full text-center"
            >
              Ask on WhatsApp
            </a>
            <p className="text-[11px] text-center text-safari-clay">
              Instant digital passes · M-Pesa accepted
            </p>
          </div>
        </aside>
      </section>

      {related.length > 0 && (
        <section className="border-t border-safari-sand bg-white/50 py-14 sm:py-16">
          <div className="max-w-7xl mx-auto px-5 sm:px-6">
            <h2 className="font-display text-2xl text-safari-forest mb-8 tracking-tight">
              Similar expeditions
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {related.map((t) => (
                <TourCard key={t.id} tour={t} />
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
}
