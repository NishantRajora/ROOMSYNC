import React from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, Users, House, Mail } from 'lucide-react';

export type InfoPageName = 'about' | 'contact' | 'privacy';

interface InfoPageProps {
  page: InfoPageName;
  onNavigate: (path: string) => void;
}

const pageContent: Record<InfoPageName, { eyebrow: string; title: string; intro: string }> = {
  about: {
    eyebrow: 'About RoomSync',
    title: 'Find a roommate who fits your life.',
    intro: 'RoomSync helps students and young professionals find compatible flatmates and feel more confident while finding a place to live.',
  },
  contact: {
    eyebrow: 'Contact',
    title: 'We’d like to hear from you.',
    intro: 'Have a question, found a problem, or want to share feedback? Reach the RoomSync project team through the project repository.',
  },
  privacy: {
    eyebrow: 'Privacy',
    title: 'Your information belongs to you.',
    intro: 'RoomSync uses the information you provide to support account access, roommate matching, housing discovery, and the features you choose to use.',
  },
};

export const InfoPage: React.FC<InfoPageProps> = ({ page, onNavigate }) => {
  const content = pageContent[page];

  return (
    <div className="min-h-screen bg-[#f7f7f7] text-[#222222] font-sans">
      <header className="border-b border-[#ebebeb] bg-white/90 px-6 py-4 backdrop-blur-md sm:px-12">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <button
            onClick={() => onNavigate('/')}
            className="flex items-center gap-2.5 cursor-pointer"
            aria-label="RoomSync home"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#ff385c] font-heading text-lg font-bold text-white">R</span>
            <span className="font-heading text-lg font-bold tracking-tight">RoomSync</span>
          </button>
          <button
            onClick={() => onNavigate('/')}
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-[#6a6a6a] transition-colors hover:bg-[#f7f7f7] hover:text-[#222222]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-16 sm:px-12 sm:py-24">
        <div className="max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#ff385c]">{content.eyebrow}</p>
          <h1 className="mt-4 font-heading text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{content.title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-[#6a6a6a]">{content.intro}</p>
        </div>

        {page === 'about' && (
          <section className="mt-12 grid gap-5 md:grid-cols-3">
            <article className="rounded-2xl border border-[#ebebeb] bg-white p-6">
              <Users className="h-6 w-6 text-[#ff385c]" />
              <h2 className="mt-4 font-heading text-lg font-bold">Roommate compatibility</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">Compare lifestyle preferences like schedules, cleanliness, social habits, and budget to find a flatmate with a compatible routine.</p>
            </article>
            <article className="rounded-2xl border border-[#ebebeb] bg-white p-6">
              <House className="h-6 w-6 text-[#ff385c]" />
              <h2 className="mt-4 font-heading text-lg font-bold">Housing discovery</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">Explore shared housing options and listing details designed to make it easier to find a place that works for you.</p>
            </article>
            <article className="rounded-2xl border border-[#ebebeb] bg-white p-6">
              <ShieldCheck className="h-6 w-6 text-[#ff385c]" />
              <h2 className="mt-4 font-heading text-lg font-bold">Safer co-living</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">Use tools for safety information, shared living agreements, and transparent expense management as you plan to live together.</p>
            </article>
          </section>
        )}

        {page === 'contact' && (
          <section className="mt-12 max-w-3xl rounded-2xl border border-[#ebebeb] bg-white p-7 sm:p-9">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#ff385c]/10 text-[#ff385c]">
              <Mail className="h-6 w-6" />
            </div>
            <h2 className="mt-5 font-heading text-xl font-bold">Project support and feedback</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">RoomSync is an evolving project. For questions, bug reports, or suggestions, open an issue in the project repository.</p>
            <a
              href="https://github.com/NishantRajora/ROOMSYNC/issues"
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#222222] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-black"
            >
              Visit the GitHub project
              <ArrowRight className="h-4 w-4" />
            </a>
          </section>
        )}

        {page === 'privacy' && (
          <section className="mt-12 max-w-3xl space-y-6 rounded-2xl border border-[#ebebeb] bg-white p-7 sm:p-9">
            <div>
              <h2 className="font-heading text-lg font-bold">Information you provide</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">Depending on the features you use, this may include account details, roommate preferences, profile information, listings, messages, reviews, and shared household records.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold">How it is used</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">RoomSync uses this information to provide sign-in, matching, housing discovery, communication, and co-living tools. Profile details you share may be visible to other users as part of those features.</p>
            </div>
            <div>
              <h2 className="font-heading text-lg font-bold">Keep your account safe</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#6a6a6a]">Only add information you are comfortable sharing in the app. Avoid posting passwords, payment credentials, or other sensitive information in profiles, listings, or messages.</p>
            </div>
            <p className="border-t border-[#ebebeb] pt-5 text-xs leading-relaxed text-[#6a6a6a]">This page describes the app’s intended use of information and is not a substitute for a formal legal privacy notice.</p>
          </section>
        )}

        <nav className="mt-12 flex flex-wrap gap-3 border-t border-[#ebebeb] pt-6" aria-label="Information pages">
          {(['about', 'contact', 'privacy'] as InfoPageName[]).map((pageName) => (
            <button
              key={pageName}
              onClick={() => onNavigate(`/${pageName}`)}
              className={`rounded-full px-4 py-2 text-sm font-semibold capitalize transition-colors ${pageName === page ? 'bg-[#ff385c]/10 text-[#ff385c]' : 'text-[#6a6a6a] hover:bg-white hover:text-[#222222]'}`}
            >
              {pageName}
            </button>
          ))}
        </nav>
      </main>
    </div>
  );
};
