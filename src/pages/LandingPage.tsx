import React from 'react';
import {
  GraduationCap,
  ShieldCheck,
  MapPin,
  ClipboardList,
  CheckCircle,
  ArrowRight,
  ChevronDown,
  Star,
  Sparkles,
} from 'lucide-react';

interface LandingPageProps {
  onNavigate: (path: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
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
              onClick={() => onNavigate('/analyzer')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-[#ff385c] bg-[#ff385c]/10 hover:bg-[#ff385c]/20 rounded-full transition-all cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Lease Analyzer</span>
            </button>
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
      <section className="relative overflow-hidden pt-16 pb-20 lg:pt-24 lg:pb-32 px-6 lg:px-12 text-center">
        {/* Subtle background treatment (clean soft mint gradient & abstract shapes, no literal photo) */}
        <div className="absolute inset-0 pointer-events-none -z-10 flex items-center justify-center">
          <div className="w-[720px] h-[480px] bg-gradient-to-tr from-[#ff385c]/5 via-transparent to-transparent rounded-full blur-3xl opacity-70 transform -translate-y-12" />
          <div className="absolute top-1/4 right-1/4 w-80 h-80 bg-[#ff385c]/5 rounded-full blur-2xl" />
        </div>

        <div className="max-w-4xl mx-auto space-y-6">
          <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-[#f7f7f7] border border-[#ebebeb] text-[#6a6a6a] rounded-full text-xs font-semibold shadow-subtle">
            <span>Roommate discovery and rental tools</span>
          </div>

          {/* Large Bold Headline */}
          <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-[#222222] leading-[1.12]">
            Find a home that feels like yours.
          </h1>

          {/* Subheadline */}
          <p className="text-base sm:text-lg text-[#6a6a6a] max-w-2xl mx-auto leading-relaxed">
            Explore roommate profiles and user-submitted housing information. RoomSync does not independently verify identities, listings, or safety reports.
          </p>

          {/* Three CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => onNavigate('/signup')}
              className="w-full sm:w-auto px-7 py-3.5 bg-[#ff385c] hover:bg-[#e00b41] text-white font-semibold text-sm rounded-full shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Get Started — It's Free</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
            <button
              onClick={() => onNavigate('/analyzer')}
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-[#f7f7f7] text-[#222222] border border-[#ebebeb] font-semibold text-sm rounded-full shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#ff385c]" />
              <span>Agreement Analyzer</span>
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

          {/* Card 2: AI Agreement Risk Analyzer */}
          <div
            onClick={() => onNavigate('/analyzer')}
            className="bg-white rounded-2xl border border-[#ebebeb] p-6 shadow-subtle hover:shadow-md hover:border-[#ff385c]/40 transition-all space-y-4 cursor-pointer group"
          >
            <div className="w-12 h-12 rounded-xl bg-[#ff385c]/10 border border-[#ff385c]/20 flex items-center justify-center text-xl group-hover:scale-105 transition-transform">
              <Sparkles className="w-6 h-6 text-[#ff385c]" />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <h3 className="font-heading font-bold text-base text-[#222222]">
                  AI Lease Analyzer
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">Groq AI</span>
              </div>
              <p className="text-xs text-[#6a6a6a] leading-relaxed">
                Detects predatory lock-in, deposit traps, and auto-generates fair legal counter-clauses
              </p>
            </div>
          </div>

          {/* Card 3: Safety Map */}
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

          {/* Card 4: Roommate Pact */}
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
              onClick={() => onNavigate('/signup')}
              className="hover:text-[#222222] transition-colors cursor-pointer"
            >
              About
            </button>
            <button
              onClick={() => onNavigate('/login')}
              className="hover:text-[#222222] transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              onClick={() => onNavigate('/signup')}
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
