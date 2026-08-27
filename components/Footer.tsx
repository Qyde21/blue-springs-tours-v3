'use client';

import Link from 'next/link';
import Image from 'next/image';
import FooterModal from './FooterModal';

export default function Footer() {
  return (
    <footer id="contact" className="relative bg-safari-deep text-safari-cream overflow-hidden">
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />
      <div className="relative max-w-7xl mx-auto px-5 sm:px-6 py-14 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8 items-start">
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Image
                src="/logo.png"
                alt="Blue Springs Tours"
                width={44}
                height={44}
                className="w-10 h-10 object-contain group-hover:scale-105 transition-transform"
              />
              <span className="text-lg font-semibold tracking-tight">
                Blue Springs <span className="font-normal text-safari-sand">Tours</span>
              </span>
            </Link>
            <p className="mt-4 text-sm text-safari-sand/80 leading-relaxed max-w-xs">
              Local guides. Small groups. Honest pricing. Expeditions across Kenya&apos;s wildest places.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row md:justify-center gap-6 sm:gap-10 text-sm">
            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-widest text-safari-clay font-semibold">Explore</p>
              <Link href="/#tours" className="block text-safari-sand hover:text-white transition-colors">Expeditions</Link>
              <Link href="/#about" className="block text-safari-sand hover:text-white transition-colors">Our story</Link>
              <Link href="/faq" className="block text-safari-sand hover:text-white transition-colors">FAQ & packing</Link>
              <Link href="/#booking" className="block text-safari-sand hover:text-white transition-colors">Book a trip</Link>
            </div>
            <div className="space-y-2.5">
              <p className="text-[11px] uppercase tracking-widest text-safari-clay font-semibold">Contact</p>
              <a href="mailto:kiruigyde@gmail.com" className="block text-safari-sand hover:text-white transition-colors">kiruigyde@gmail.com</a>
              <a href="tel:+254114525941" className="block text-safari-sand hover:text-white transition-colors">+254 114 525 941</a>
              <p className="text-safari-sand/70">Nairobi, Kenya</p>
            </div>
          </div>

          <div className="md:text-right space-y-4">
            <FooterModal />
            <p className="text-xs text-safari-clay">
              &copy; {new Date().getFullYear()} Blue Springs Tours. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
