'use client';

import Navbar from '@/components/Navbar';
import BookingForm from '@/components/BookingForm';
import Footer from '@/components/Footer';
import WhatsAppButton from '@/components/WhatsAppButton';
import ChatWidget from '@/components/ChatWidget';
import TrustBar from '@/components/TrustBar';
import TourCard from '@/components/TourCard';
import { type Tour } from '@/lib/tours';
import { fetchTours } from '@/lib/tourStore';
import { useEffect, useState } from 'react';

export default function Home() {
  const [activeTab, setActiveTab] = useState('all');
  const [tours, setTours] = useState<Tour[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchTours().then((list) => {
      if (!cancelled) {
        setTours(list);
        setLoading(false);
      }
    });
    const onUpdate = () => {
      fetchTours().then((list) => {
        if (!cancelled) setTours(list);
      });
    };
    window.addEventListener('bst-tours-updated', onUpdate);
    return () => {
      cancelled = true;
      window.removeEventListener('bst-tours-updated', onUpdate);
    };
  }, []);

  const filteredTours =
    activeTab === 'all' ? tours : tours.filter((t) => t.category === activeTab);

  return (
    <div className="min-h-screen flex flex-col bg-safari-ivory text-safari-forest">
      <Navbar />
      <WhatsAppButton />
      <ChatWidget />

      {/* Hero */}
      <section className="relative min-h-[88vh] sm:min-h-[92vh] flex items-end sm:items-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://images.unsplash.com/photo-1516426122078-c23e76319801?auto=format&fit=crop&w=2000&q=85"
            alt="Maasai Mara golden hour"
            className="w-full h-full object-cover"
            fetchPriority="high"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-safari-ivory via-safari-ivory/50 to-safari-deep/45" />
          <div className="absolute inset-0 bg-gradient-to-r from-safari-deep/30 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 w-full max-w-7xl mx-auto px-5 sm:px-6 pb-16 sm:pb-24 pt-32">
          <div className="max-w-2xl animate-fade-up">
            <div className="inline-flex items-center gap-2.5 py-1.5 px-3.5 rounded-full bg-white/90 text-safari-moss border border-white/60 text-xs font-medium mb-7 shadow-soft backdrop-blur-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-safari-leaf opacity-60" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-safari-leaf" />
              </span>
              Live expeditions · Kenya 2026
            </div>

            <h1 className="font-display text-[2.75rem] sm:text-5xl lg:text-[3.5rem] text-safari-forest leading-[1.12] tracking-tight text-balance">
              The wild, guided by people who call it home
            </h1>

            <p className="mt-6 text-base sm:text-lg text-safari-olive/95 max-w-xl leading-relaxed">
              Small-group safaris, alpine treks, and coastal escapes — with clear pricing,
              local guides, and instant digital passes.
            </p>

            <div className="mt-9 flex flex-col sm:flex-row gap-3">
              <a href="#tours" className="btn-primary text-center">
                Explore expeditions
              </a>
              <a href="#booking" className="btn-secondary text-center bg-white/90">
                Book a trip
              </a>
            </div>
          </div>
        </div>
      </section>

      <TrustBar />

      {/* Tours */}
      <section id="tours" className="pt-16 sm:pt-24 pb-8 max-w-7xl mx-auto px-5 sm:px-6 w-full">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-safari-sand pb-8">
          <div>
            <span className="section-label block mb-2.5">Curated lineup</span>
            <h2 className="font-display text-3xl sm:text-4xl text-safari-forest tracking-tight">
              Upcoming expeditions
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1 bg-white/90 p-1.5 rounded-2xl border border-safari-sand shadow-soft">
            {[
              { key: 'all', label: 'All' },
              { key: 'safari', label: 'Safaris' },
              { key: 'mountain', label: 'Mountains' },
              { key: 'coastal', label: 'Coastal' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-4 sm:px-5 py-2.5 text-xs font-semibold rounded-xl transition-all duration-200 ${
                  activeTab === tab.key
                    ? 'bg-safari-forest text-safari-ivory shadow-soft'
                    : 'text-safari-olive hover:text-safari-forest hover:bg-safari-cream'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 pt-10">
            {[1, 2, 3].map((i) => (
              <div key={i} className="organic-card h-[420px] animate-pulse bg-safari-cream/80" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-7 pt-10">
            {filteredTours.map((tour) => (
              <TourCard key={tour.id} tour={tour} />
            ))}
            {filteredTours.length === 0 && (
              <p className="col-span-full text-center text-safari-olive py-16">
                No expeditions in this category right now.
              </p>
            )}
          </div>
        )}
      </section>

      {/* About */}
      <section id="about" className="py-20 sm:py-28 max-w-7xl mx-auto px-5 sm:px-6 w-full">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          <div className="relative order-2 lg:order-1">
            <div className="aspect-[4/3] rounded-[2rem] overflow-hidden shadow-elevated">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="https://images.unsplash.com/photo-1523805009345-7448845a9e53?auto=format&fit=crop&w=1000&q=85"
                alt="Safari guide with guests at golden hour"
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-5 -right-2 sm:bottom-8 sm:right-8 bg-white rounded-2xl p-5 shadow-card border border-safari-sand/80 hidden sm:block">
              <p className="text-3xl font-display text-safari-forest leading-none">12+</p>
              <p className="text-xs text-safari-olive mt-1">Years guiding</p>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <span className="section-label block mb-3">Our story</span>
            <h2 className="font-display text-3xl sm:text-4xl text-safari-forest mb-6 leading-snug tracking-tight text-balance">
              Rooted in the land, guided by people who know it
            </h2>
            <p className="text-safari-olive leading-relaxed mb-4">
              Blue Springs Tours was born from a simple idea: the best way to experience Kenya is
              with local guides who grew up on these plains, mountains, and shores.
            </p>
            <p className="text-safari-olive leading-relaxed mb-9">
              We keep groups small, pricing clear, and every itinerary designed around wildlife,
              culture, and conservation. No hidden fees — just honest adventures.
            </p>
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              {[
                { value: '50+', label: 'Expeditions' },
                { value: '4.9', label: 'Avg rating' },
                { value: '1k+', label: 'Travellers' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="bg-white/90 rounded-2xl p-4 sm:p-5 border border-safari-sand/70 text-center shadow-soft"
                >
                  <p className="text-xl sm:text-2xl font-semibold text-safari-forest">{stat.value}</p>
                  <p className="text-[11px] text-safari-olive mt-1">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Booking */}
      <section id="booking" className="py-16 sm:py-24 max-w-3xl mx-auto px-5 sm:px-6 w-full">
        <BookingForm />
      </section>

      <Footer />
    </div>
  );
}
