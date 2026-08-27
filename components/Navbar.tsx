'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const links = [
    { href: '/', label: 'Discover' },
    { href: '/#tours', label: 'Expeditions' },
    { href: '/#about', label: 'About' },
    { href: '/faq', label: 'FAQ' },
    { href: '/#contact', label: 'Support' },
  ];

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-300 border-b
        ${scrolled
          ? 'glass-nav border-safari-sand/50 shadow-soft'
          : 'bg-transparent border-transparent'
        }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 h-[4.5rem] flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <Image
            src="/logo.png"
            alt="Blue Springs Tours"
            width={40}
            height={40}
            priority
            className="w-9 h-9 object-contain group-hover:scale-105 transition-transform"
          />
          <span className="text-[17px] font-semibold tracking-tight text-safari-forest">
            Blue Springs <span className="text-safari-leaf font-normal">Tours</span>
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-safari-olive">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="relative hover:text-safari-forest transition-colors after:absolute after:left-0 after:-bottom-1 after:h-px after:w-0 after:bg-safari-leaf hover:after:w-full after:transition-all after:duration-300"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="hidden md:flex items-center">
          <a href="/#booking" className="btn-primary text-xs !py-3 !px-6">
            Book a trip
          </a>
        </div>

        <button
          onClick={() => setIsOpen(!isOpen)}
          className="md:hidden p-2.5 rounded-xl bg-white/90 border border-safari-sand text-safari-forest hover:bg-safari-cream transition-colors"
          aria-label="Toggle menu"
          aria-expanded={isOpen}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {isOpen ? (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
            )}
          </svg>
        </button>
      </div>

      {isOpen && (
        <div className="md:hidden glass-nav border-t border-safari-sand/50 px-5 py-6 space-y-1 animate-fade-in">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setIsOpen(false)}
              className="block py-3 text-sm font-medium text-safari-olive hover:text-safari-forest border-b border-safari-sand/40 last:border-0"
            >
              {l.label}
            </Link>
          ))}
          <div className="pt-4">
            <a
              href="/#booking"
              onClick={() => setIsOpen(false)}
              className="w-full btn-primary text-xs"
            >
              Book a trip
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
