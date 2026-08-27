'use client';

import Link from 'next/link';
import { type Tour, formatDisplayDate } from '@/lib/tours';

type Props = {
  tour: Tour;
  featured?: boolean;
};

export default function TourCard({ tour, featured = false }: Props) {
  return (
    <article
      className={`group organic-card overflow-hidden flex flex-col
        hover:shadow-elevated hover:-translate-y-1 transition-all duration-500
        ${featured ? 'sm:col-span-2 lg:col-span-1' : ''}`}
    >
      <Link
        href={`/tours/${tour.id}`}
        className="relative h-56 sm:h-64 w-full overflow-hidden bg-safari-sand block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={tour.image}
          alt={tour.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-safari-deep/60 via-safari-deep/10 to-transparent" />

        <div className="absolute top-3.5 left-3.5 flex flex-wrap gap-2">
          <span className="chip bg-white/95 text-safari-forest border-white/50">
            {tour.availableDates[0]
              ? formatDisplayDate(tour.availableDates[0])
              : tour.date}
          </span>
        </div>
        <div className="absolute top-3.5 right-3.5">
          <span className="chip bg-white/95 text-safari-forest border-white/50">
            ★ {tour.rating}
          </span>
        </div>
        {tour.seatsLeft != null && tour.seatsLeft <= 4 && (
          <div className="absolute bottom-3.5 left-3.5">
            <span className="chip bg-safari-terracotta/95 text-white border-transparent">
              Only {tour.seatsLeft} seats left
            </span>
          </div>
        )}
      </Link>

      <div className="p-5 sm:p-6 flex flex-col flex-grow justify-between">
        <div>
          <span className="text-safari-clay text-xs font-medium tracking-wide">
            {tour.location} · {tour.duration}
          </span>
          <Link href={`/tours/${tour.id}`}>
            <h3 className="text-lg font-semibold text-safari-forest mt-1.5 mb-2 group-hover:text-safari-leaf transition-colors leading-snug">
              {tour.title}
            </h3>
          </Link>
          <p className="text-sm text-safari-olive line-clamp-2 leading-relaxed">{tour.summary}</p>
          <p className="text-[11px] text-safari-moss mt-2.5 font-medium">
            {tour.availableDates.length} departure
            {tour.availableDates.length === 1 ? '' : 's'} open
          </p>
        </div>

        <div className="flex items-center justify-between pt-5 border-t border-safari-sand/60 mt-5">
          <div>
            <span className="text-[10px] text-safari-clay uppercase tracking-wider block">From</span>
            <span className="text-lg font-semibold text-safari-forest">{tour.price}</span>
          </div>
          <div className="flex gap-2">
            <Link
              href={`/tours/${tour.id}`}
              className="px-3.5 py-2.5 text-xs font-semibold text-safari-forest border border-safari-sand rounded-full hover:bg-safari-cream transition-all"
            >
              Details
            </Link>
            <a
              href={`/?tour=${tour.id}#booking`}
              className="px-4 py-2.5 bg-safari-forest hover:bg-safari-moss text-safari-ivory text-xs font-semibold rounded-full transition-all"
            >
              Book
            </a>
          </div>
        </div>
      </div>
    </article>
  );
}
