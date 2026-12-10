import { FormEvent, useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Minus, Plane, Plus, X } from 'lucide-react';
import { DepartureCity, Destination, Season } from '../types/travel';
import { formatPKR, formatUSD, getSeasonalContent, MONTH_FULL } from '../utils/season';

interface BookingModalProps {
  destination: Destination;
  season: Season;
  defaultDeparture?: DepartureCity;
  onClose: () => void;
}

const TIERS = [
  { id: 'Boutique', label: 'Boutique', mult: 1.0 },
  { id: 'Heritage', label: 'Heritage', mult: 1.25 },
  { id: 'Luxury', label: 'Luxury 5★', mult: 1.55 },
] as const;

export function BookingModal({
  destination,
  season,
  defaultDeparture = 'Islamabad',
  onClose,
}: BookingModalProps) {
  const { content } = getSeasonalContent(destination, season);
  const [departureCity, setDepartureCity] = useState<DepartureCity>(defaultDeparture);
  const [travelers, setTravelers] = useState(2);
  const [tier, setTier] = useState<'Boutique' | 'Heritage' | 'Luxury'>('Boutique');
  const [currency, setCurrency] = useState<'PKR' | 'USD'>('PKR');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredMonth, setPreferredMonth] = useState(() => {
    const firstOpen = destination.monthlyStatus.findIndex((s) => s === 'peak' || s === 'good');
    return MONTH_FULL[firstOpen >= 0 ? firstOpen : 5];
  });
  const [notes, setNotes] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', onKey);
    };
  }, [onClose]);

  const tierObj = TIERS.find((t) => t.id === tier) ?? TIERS[0];
  const estPKR = Math.round(destination.startingPricePKR * tierObj.mult * travelers);
  const estUSD = Math.round(destination.startingPriceUSD * tierObj.mult * travelers);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim()) return;
    setSubmitted(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Book your journey to ${destination.name}`}
      onClick={onClose}
      className="fixed inset-0 z-[95] flex justify-end bg-[#050f19]/75 backdrop-blur-md"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-lg flex-col overflow-y-auto border-l border-[#8198A8]/25 bg-[#0f1821] text-white shadow-2xl"
      >
        {/* Header image */}
        <div className="relative h-44 w-full shrink-0 overflow-hidden">
          <img
            src={content.heroPoster}
            alt={destination.name}
            className="h-full w-full object-cover"
          />
          <div className="cinema-card-overlay absolute inset-0" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking drawer"
            className="circle-nav-btn absolute top-4 right-4 h-10 w-10"
          >
            <X className="h-4 w-4" />
          </button>
          <div className="absolute right-6 bottom-4 left-6">
            <p className="font-mono text-[10px] tracking-[0.22em] text-[#B5EF75] uppercase">
              {content.label} Experience · {destination.tourDuration}
            </p>
            <h2 className="mt-0.5 text-2xl font-light text-white">
              Book {destination.name}
            </h2>
          </div>
        </div>

        <div className="flex-1 p-6">
          {submitted ? (
            <div className="flex h-full flex-col justify-between py-6">
              <div>
                <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[#B5EF75]/40 bg-[#B5EF75]/12 text-[#B5EF75]">
                  <CheckCircle2 className="h-7 w-7" />
                </div>
                <h3 className="mt-5 text-2xl font-light text-white">
                  Journey Inquiry Ready
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#8198A8]">
                  Thank you, <span className="text-white">{fullName}</span>. Your tailored{' '}
                  {content.label.toLowerCase()} itinerary request for{' '}
                  <span className="text-white">{destination.name}</span> departing from{' '}
                  <span className="text-white">{departureCity}</span> has been recorded locally as
                  a preview inquiry.
                </p>

                <div className="mt-6 space-y-2.5 rounded-2xl border border-[#8198A8]/20 bg-[#14202b] p-4 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#8198A8]">Destination</span>
                    <span className="text-white">{destination.name} ({content.label})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8198A8]">Departure City</span>
                    <span className="text-white">{departureCity}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8198A8]">Preferred Month</span>
                    <span className="text-white">{preferredMonth}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#8198A8]">Travelers &amp; Stay</span>
                    <span className="text-white">
                      {travelers} {travelers === 1 ? 'Guest' : 'Guests'} · {tierObj.label}
                    </span>
                  </div>
                  <div className="flex justify-between border-t border-white/10 pt-2.5">
                    <span className="text-[#8198A8]">Estimated Package</span>
                    <span className="font-mono text-sm font-medium text-[#B5EF75]">
                      {currency === 'PKR' ? formatPKR(estPKR) : formatUSD(estUSD)}
                    </span>
                  </div>
                </div>
              </div>

              <button type="button" onClick={onClose} className="btn-lime mt-8 w-full py-3.5 text-sm">
                Continue Exploring
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Departure City */}
              <div>
                <label className="mb-2 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                  <Plane className="h-3.5 w-3.5 text-[#B5EF75]" />
                  Departure City
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['Karachi', 'Lahore', 'Islamabad'] as DepartureCity[]).map((city) => (
                    <button
                      key={city}
                      type="button"
                      onClick={() => setDepartureCity(city)}
                      className={`cursor-pointer rounded-xl border py-2.5 text-xs font-medium transition-all ${
                        departureCity === city
                          ? 'border-[#B5EF75] bg-[#B5EF75]/15 text-[#B5EF75]'
                          : 'border-[#8198A8]/25 bg-[#14202b] text-white/75 hover:border-white/40'
                      }`}
                    >
                      {city}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preferred Month & Travelers */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-2 flex items-center gap-1.5 font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                    <Calendar className="h-3.5 w-3.5 text-[#B5EF75]" />
                    Month
                  </label>
                  <select
                    value={preferredMonth}
                    onChange={(e) => setPreferredMonth(e.target.value)}
                    className="w-full rounded-xl border border-[#8198A8]/25 bg-[#14202b] px-3 py-2.5 text-xs text-white focus:border-[#B5EF75] focus:outline-none"
                  >
                    {MONTH_FULL.map((m, idx) => {
                      const status = destination.monthlyStatus[idx];
                      return (
                        <option key={m} value={m} disabled={status === 'closed'}>
                          {m} {status === 'peak' ? '(Peak)' : status === 'closed' ? '(Closed)' : ''}
                        </option>
                      );
                    })}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                    Travelers
                  </label>
                  <div className="flex items-center justify-between rounded-xl border border-[#8198A8]/25 bg-[#14202b] px-2 py-1.5">
                    <button
                      type="button"
                      onClick={() => setTravelers((n) => Math.max(1, n - 1))}
                      aria-label="Decrease travelers"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="font-mono text-sm font-medium">{travelers}</span>
                    <button
                      type="button"
                      onClick={() => setTravelers((n) => Math.min(16, n + 1))}
                      aria-label="Increase travelers"
                      className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-lg text-white/80 hover:bg-white/10"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Stay Tier */}
              <div>
                <label className="mb-2 block font-mono text-[10px] tracking-[0.2em] text-[#8198A8] uppercase">
                  Accommodation Tier
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIERS.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setTier(t.id)}
                      className={`cursor-pointer rounded-xl border py-2 text-xs transition-all ${
                        tier === t.id
                          ? 'border-[#B5EF75] bg-[#B5EF75]/15 font-medium text-[#B5EF75]'
                          : 'border-[#8198A8]/25 bg-[#14202b] text-white/75 hover:border-white/40'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Contact fields */}
              <div className="space-y-3 pt-1">
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Full Name *"
                  className="w-full rounded-xl border border-[#8198A8]/25 bg-[#14202b] px-4 py-2.5 text-sm text-white placeholder-[#8198A8]/70 focus:border-[#B5EF75] focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Email Address *"
                  className="w-full rounded-xl border border-[#8198A8]/25 bg-[#14202b] px-4 py-2.5 text-sm text-white placeholder-[#8198A8]/70 focus:border-[#B5EF75] focus:outline-none"
                />
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="WhatsApp / Phone (+92 ...)"
                  className="w-full rounded-xl border border-[#8198A8]/25 bg-[#14202b] px-4 py-2.5 text-sm text-white placeholder-[#8198A8]/70 focus:border-[#B5EF75] focus:outline-none"
                />
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Custom requests (honeymoon setup, private 4x4, photography guide)..."
                  className="w-full rounded-xl border border-[#8198A8]/25 bg-[#14202b] px-4 py-2.5 text-sm text-white placeholder-[#8198A8]/70 focus:border-[#B5EF75] focus:outline-none"
                />
              </div>

              {/* Price Estimate Box */}
              <div className="flex items-center justify-between rounded-2xl border border-[#8198A8]/25 bg-[#14202b]/90 px-4 py-3.5">
                <div>
                  <p className="font-mono text-[10px] tracking-wider text-[#8198A8] uppercase">
                    Estimated Total ({travelers} {travelers === 1 ? 'Traveler' : 'Travelers'})
                  </p>
                  <p className="mt-0.5 font-mono text-xl font-medium text-[#B5EF75]">
                    {currency === 'PKR' ? formatPKR(estPKR) : formatUSD(estUSD)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrency((c) => (c === 'PKR' ? 'USD' : 'PKR'))}
                  className="cursor-pointer rounded-full border border-white/20 px-3 py-1 font-mono text-[11px] text-white/80 hover:border-[#B5EF75] hover:text-[#B5EF75]"
                >
                  Show {currency === 'PKR' ? 'USD' : 'PKR'}
                </button>
              </div>

              <button type="submit" className="btn-lime w-full py-3.5 text-sm">
                Request Custom Itinerary
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
