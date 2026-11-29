import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldCheck,
  MapPin,
  ClipboardList,
  ArrowRight,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const heroRef = useRef<HTMLElement>(null);
  const [heroScrollProgress, setHeroScrollProgress] = useState(0);

  useEffect(() => {
    const updateScrollProgress = () => {
      if (!heroRef.current) return;
      const rect = heroRef.current.getBoundingClientRect();
      const viewportProgress = (window.innerHeight - rect.top) / (window.innerHeight + rect.height);
      setHeroScrollProgress(Math.max(0, Math.min(1, viewportProgress)));
    };

    updateScrollProgress();
    window.addEventListener('scroll', updateScrollProgress, { passive: true });
    window.addEventListener('resize', updateScrollProgress);
    return () => {
      window.removeEventListener('scroll', updateScrollProgress);
      window.removeEventListener('resize', updateScrollProgress);
    };
  }, []);

  const scrollToHowItWorks = () => {
    const el = document.getElementById('how');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#f7f7f7] text-[#222222] font-sans flex flex-col selection:bg-[#ff385c]/20 selection:text-[#ff385c]">
      {/* 1. TOP NAVBAR (public version, no sidebar, sticky on scroll) */}
      <header className="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-[#ebebeb] px-6 lg:px-12 py-4 transition-all">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          {/* Logo / Wordmark */}
          <div
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 cursor-pointer select-none group"
          >
            <div className="w-9 h-9 rounded-full bg-[#ff385c] flex items-center justify-center text-white shadow-xs group-hover:scale-105 transition-transform">
              <span className="font-heading font-bold text-lg">R</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-bold text-lg text-[#222222] tracking-tight">
                  RoomSync
                </span>
              </div>
            </div>
          </div>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/login')}
              className="px-4 py-2 text-xs font-semibold text-[#222222] hover:text-black hover:bg-[#f7f7f7] rounded-full transition-colors cursor-pointer"
            >
              Log In
            </button>
            <button
              onClick={() => onNavigate('/signup')}
              className="px-4 py-2 bg-[#222222] hover:bg-black text-white text-xs font-semibold rounded-full shadow-xs transition-all cursor-pointer"
            >
              Sign Up
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section
        ref={heroRef}
        className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32 px-6 lg:px-12 text-center"
      >
        {/* Ambient roommate matching animation in the hero background */}
        <div
          className="landing-roommate-background"
          style={{ transform: `translate3d(-50%, ${heroScrollProgress * 22}px, 0) scale(${1 + heroScrollProgress * 0.025})` }}
          aria-hidden="true"
        >
          <svg viewBox="0 0 900 420">
            <path d="M220 175 L450 55 L680 175" fill="none" stroke="currentColor" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M260 168 L450 69 L640 168 V340 H260Z" fill="white" stroke="currentColor" strokeWidth="3" />

            <g className="landing-roommate-left">
              <circle cx="354" cy="242" r="38" fill="currentColor" opacity=".14" />
              <path d="M354 204 C328 204 320 225 324 247 C338 238 347 226 351 216 C356 229 367 238 384 247 C388 224 379 204 354 204Z" fill="currentColor" opacity=".24" />
              <path d="M326 284 C326 265 382 265 382 284 L397 340 H311Z" fill="#ff385c" opacity=".22" />
              <path d="M382 294 C410 288 424 274 442 260" fill="none" stroke="#ff385c" strokeOpacity=".28" strokeWidth="12" strokeLinecap="round" />
              <circle cx="448" cy="256" r="16" fill="#fff" stroke="#ff385c" strokeOpacity=".24" strokeWidth="3" />
            </g>

            <g className="landing-roommate-right">
              <circle cx="546" cy="242" r="38" fill="currentColor" opacity=".14" />
              <path d="M546 204 C520 204 512 225 516 247 C530 238 539 226 543 216 C548 229 559 238 576 247 C580 224 571 204 546 204Z" fill="currentColor" opacity=".24" />
              <path d="M518 284 C518 265 574 265 574 284 L589 340 H503Z" fill="#222222" opacity=".18" />
              <path d="M518 294 C490 288 476 274 458 260" fill="none" stroke="#222222" strokeOpacity=".24" strokeWidth="12" strokeLinecap="round" />
              <circle cx="452" cy="256" r="16" fill="#fff" stroke="#222222" strokeOpacity=".18" strokeWidth="3" />
            </g>

            <g className="landing-roommate-tag landing-roommate-tag-left">
              <rect x="118" y="198" width="150" height="44" rx="22" fill="#fff" stroke="currentColor" strokeOpacity=".12" />
              <circle cx="144" cy="220" r="9" fill="#fef9c3" />
              <text x="161" y="225" fill="#222222" opacity=".5" fontSize="13" fontWeight="700">Early bird</text>
            </g>
            <g className="landing-roommate-tag landing-roommate-tag-right">
              <rect x="632" y="198" width="150" height="44" rx="22" fill="#fff" stroke="currentColor" strokeOpacity=".12" />
              <circle cx="658" cy="220" r="9" fill="#ecfdf5" />
              <text x="675" y="225" fill="#222222" opacity=".5" fontSize="13" fontWeight="700">Pet friendly</text>
            </g>

            <circle cx="450" cy="272" r="30" fill="#fff" stroke="#ff385c" strokeOpacity=".18" strokeWidth="3" />
            <path d="M450 258 V286 M436 272 H464" fill="none" stroke="#ff385c" strokeOpacity=".38" strokeWidth="5" strokeLinecap="round" />
          </svg>
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          {/* Gold Pilot Badge */}
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#fef9c3] border border-[#fde047] text-[#854d0e] rounded-full text-xs font-semibold shadow-subtle">
            <span>🎓 Verified College Student Housing Network</span>
          </div>

          {/* Large Bold Headline */}
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#222222] leading-[1.12]">
            Find a home that feels like yours.
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg text-[#6a6a6a] max-w-2xl mx-auto leading-relaxed">
            Explore roommate profiles and user-submitted housing information. RoomSync does not independently verify identities, listings, or safety reports.
          </p>

          {/* Main CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => onNavigate('/signup')}
              className="w-full sm:w-auto px-7 py-3.5 bg-[#ff385c] hover:bg-[#e00b41] text-white font-semibold text-sm rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Get Started — It's Free</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={scrollToHowItWorks}
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-[#f7f7f7] text-[#6a6a6a] hover:text-[#222222] border border-[#ebebeb] font-semibold text-sm rounded-full transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>See How It Works</span>
              <span className="text-xs">↓</span>
            </button>
          </div>

          {/* Trust-Stats Row */}
          <div className="pt-6 text-xs text-[#6a6a6a] font-medium tracking-wide">
            Safety first <span className="mx-1.5 opacity-60">·</span> Transparency <span className="mx-1.5 opacity-60">·</span> Student-built
          </div>
        </div>
      </section>

      {/* 3. "HOW IT WORKS" SECTION (id="how") */}
      <section id="how" className="py-20 lg:py-28 px-6 lg:px-12 bg-white border-y border-[#ebebeb]">
        <div className="max-w-7xl mx-auto space-y-12">
          {/* Eyebrow & Heading */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-bold uppercase tracking-wider text-[#ff385c]">
              How it works
            </span>
            <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#222222] tracking-tight">
              From sign-up to move-in in 4 steps
            </h2>
          </div>

          {/* 4 Numbered Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* 01 */}
            <div className="relative bg-[#f7f7f7] rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <span className="font-heading font-bold text-5xl text-[#ff385c]/20 select-none block mb-4">
                01
              </span>
              <div className="space-y-2">
                <h3 className="font-heading font-bold text-base text-[#222222]">
                  Confirm your email
                </h3>
                <p className="text-xs text-[#6a6a6a] leading-relaxed">
                  Confirm your account email to sign in. Email confirmation does not verify student identity.
                </p>
              </div>
            </div>

            {/* 02 */}
            <div className="relative bg-[#f7f7f7] rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <span className="font-heading font-bold text-5xl text-[#ff385c]/20 select-none block mb-4">
                02
              </span>
              <div className="space-y-2">
                <h3 className="font-heading font-bold text-base text-[#222222]">
                  Build your profile
                </h3>
                <p className="text-xs text-[#6a6a6a] leading-relaxed">
                  Tell us your sleep schedule, cleanliness vibe, food preferences, and budget
                </p>
              </div>
            </div>

            {/* 03 */}
            <div className="relative bg-[#f7f7f7] rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <span className="font-heading font-bold text-5xl text-[#ff385c]/20 select-none block mb-4">
                03
              </span>
              <div className="space-y-2">
                <h3 className="font-heading font-bold text-base text-[#222222]">
                  Get matched
                </h3>
                <p className="text-xs text-[#6a6a6a] leading-relaxed">
                  Our algorithm scores compatibility across 5 dimensions — find your people
                </p>
              </div>
            </div>

            {/* 04 */}
            <div className="relative bg-[#f7f7f7] rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md hover:-translate-y-1 transition-all duration-200 flex flex-col justify-between overflow-hidden">
              <span className="font-heading font-bold text-5xl text-[#ff385c]/20 select-none block mb-4">
                04
              </span>
              <div className="space-y-2">
                <h3 className="font-heading font-bold text-base text-[#222222]">
                  Move in safely
                </h3>
                <p className="text-xs text-[#6a6a6a] leading-relaxed">
                  Review user-submitted listing details, consult illustrative map indicators, and verify property ownership independently.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. "WHY ROOMSYNC" SECTION */}
      <section className="py-20 lg:py-28 px-6 lg:px-12 max-w-7xl mx-auto w-full space-y-12">
        {/* Eyebrow & Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#ff385c]">
            Why RoomSync
          </span>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold text-[#222222] tracking-tight">
            Safety isn't an afterthought — it's the product
          </h2>
        </div>

        {/* 4 Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Trust Scored Listings */}
          <div className="bg-white rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#ecfdf5] border border-[#a7f3d0] flex items-center justify-center text-xl">
              <ShieldCheck className="w-6 h-6 text-[#10b981]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-heading font-bold text-base text-[#222222]">
                Trust Scored Listings
              </h3>
              <p className="text-xs text-[#6a6a6a] leading-relaxed">
                Every flat rated 0–100 using price, landlord, photos, and scam patterns
              </p>
            </div>
          </div>

          {/* Card 2: Safety Map */}
          <div className="bg-white rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#ff385c]/10 border border-[#ff385c]/20 flex items-center justify-center text-xl">
              <MapPin className="w-6 h-6 text-[#ff385c]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-heading font-bold text-base text-[#222222]">
                Safety Map
              </h3>
              <p className="text-xs text-[#6a6a6a] leading-relaxed">
                Crime, transit, and campus distance heatmap for every locality
              </p>
            </div>
          </div>

          {/* Card 3: Roommate Pact */}
          <div className="bg-white rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md transition-all space-y-4">
            <div className="w-12 h-12 rounded-xl bg-[#f7f7f7] border border-[#ebebeb] flex items-center justify-center text-xl">
              <ClipboardList className="w-6 h-6 text-[#222222]" />
            </div>
            <div className="space-y-1.5">
              <h3 className="font-heading font-bold text-base text-[#222222]">
                Roommate Pact
              </h3>
              <p className="text-xs text-[#6a6a6a] leading-relaxed">
                Digitally signed living agreements with a tamper-evident hash — no disputes, no he-said-she-said
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 5. FINAL CTA SECTION */}
      <section className="py-20 lg:py-24 px-6 lg:px-12 bg-white border-t border-[#ebebeb]">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="font-heading text-3xl sm:text-4xl lg:text-5xl font-bold text-[#222222] tracking-tight">
            Ready to find your people?
          </h2>
          <p className="text-sm sm:text-base text-[#6a6a6a] max-w-xl mx-auto leading-relaxed">
            Join students who've found their perfect flatmate through RoomSync. Open for all university and college students.
          </p>
          <div className="pt-2">
            <button
              onClick={() => onNavigate('/signup')}
              className="px-8 py-4 bg-[#ff385c] hover:bg-[#e00b41] text-white font-semibold text-sm rounded-full shadow-md hover:shadow-lg transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <span>Create Your Free Account</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* 6. FOOTER */}

      {/* 6. FOOTER */}
      <footer className="border-t border-[#ebebeb] bg-[#f7f7f7] py-8 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6a6a6a]">
          <div className="flex items-center gap-2">
            <span className="font-heading font-bold text-[#222222] text-sm">RoomSync</span>
            <span className="opacity-60">·</span>
            <span>College Student Housing Platform — 2026</span>
          </div>

          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('/about')}
              className="hover:text-[#222222] transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              onClick={() => onNavigate('/contact')}
              className="hover:text-[#222222] transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              onClick={() => onNavigate('/privacy')}
              className="hover:text-[#222222] transition-colors cursor-pointer"
            >
              Privacy
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
