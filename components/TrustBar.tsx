export default function TrustBar() {
  const items = [
    { label: 'Local expert guides', icon: '◉' },
    { label: 'Groups of 10 or fewer', icon: '◎' },
    { label: 'Transparent pricing', icon: '◈' },
    { label: '48h free cancellation', icon: '◇' },
  ];

  return (
    <section className="border-y border-safari-sand/70 bg-white/60">
      <div className="max-w-7xl mx-auto px-5 sm:px-6 py-5 sm:py-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 text-sm text-safari-olive"
            >
              <span className="text-safari-leaf text-base shrink-0" aria-hidden>
                {item.icon}
              </span>
              <span className="font-medium text-safari-forest/90">{item.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
