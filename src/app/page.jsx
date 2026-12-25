import Link from 'next/link';
import HeroCarousel from '@/components/ui/HeroCarousel';
import DeckCard from '@/components/ui/DeckCard';
import VideoCard from '@/components/ui/VideoCard';
import BlogCard from '@/components/ui/BlogCard';
import {
  getAllDecks,
  getAllContent,
  getAllPosts,
  getFeaturedDecks,
  getFeaturedContent,
  getFeaturedPosts,
  getRecentItems,
} from '@/lib/markdown';

function SectionHeader({ eyebrow, title, href, linkLabel }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <span className="mb-1 block text-xs font-semibold uppercase tracking-widest text-[#7dd3fc]/70">
          {eyebrow}
        </span>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">{title}</h2>
      </div>
      <Link
        href={href}
        className="shrink-0 text-sm text-slate-400 hover:text-white transition-colors"
      >
        {linkLabel} →
      </Link>
    </div>
  );
}

function CardRow({ className, children }) {
  return (
    <div
      className={`-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 sm:mx-0 sm:grid sm:gap-6 sm:overflow-visible sm:px-0 sm:pb-0 ${className}`}
    >
      {children.map((child) => (
        <div key={child.key} className="w-[80%] shrink-0 snap-start sm:w-auto [&>*]:h-full">
          {child}
        </div>
      ))}
    </div>
  );
}

function ExploreTile({ href, label, count, noun, blurb, accent }) {
  return (
    <Link
      href={href}
      className="group flex flex-col gap-2 rounded-2xl border border-white/10 bg-[#1a1a2e] p-3 sm:p-4 transition-all duration-300 hover:-translate-y-1 hover:border-white/30"
    >
      <div className="flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-2">
        <span className={`inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-widest ${accent}`}>
          {label}
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="hidden h-3 w-3 transition-transform duration-300 group-hover:translate-x-0.5 sm:block"
          >
            <path d="M6 3l5 5-5 5" />
          </svg>
        </span>
        <span className="text-xs text-slate-500">
          {count} {noun}
        </span>
      </div>
      <p className="hidden text-sm text-slate-400 leading-relaxed sm:block">{blurb}</p>
    </Link>
  );
}

export default function Landing() {
  const allDecks = getAllDecks();
  const allContent = getAllContent();
  const allPosts = getAllPosts();
  const featuredDecks = getFeaturedDecks();
  const featuredContent = getFeaturedContent();
  const featuredPosts = getFeaturedPosts();

  const heroSlides = getRecentItems(15);

  return (
    <div className="overflow-x-hidden">
      <HeroCarousel slides={heroSlides} />

      <section className="mx-auto max-w-7xl px-6 pt-14">
        <div className="mb-8 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white mb-3">
            <span className="text-[#7dd3fc]">Full Control</span>, all the time.
          </h2>
          <p className="text-slate-400 leading-relaxed">
            Curated decklists, deck techs, and strategy writing from the FullControlMTG team
            community. Know your lines and play with intention!
          </p>
        </div>
        <div className="grid grid-cols-3 gap-2 sm:gap-3">
          <ExploreTile
            href="/decks"
            label="Decklists"
            count={allDecks.length}
            noun="decks"
            blurb="Decks that the FullControlMTG team plays and loves, across a variety of Magic's formats."
            accent="text-[#7dd3fc]/80"
          />
          <ExploreTile
            href="/content"
            label="Videos"
            count={allContent.length}
            noun="videos"
            blurb="Deck techs and gameplay breakdowns by FullControlMTG on YouTube. Learn the ins an outs of a list before committing to it in your collection!"
            accent="text-[#e94560]/80"
          />
          <ExploreTile
            href="/blog"
            label="Blog"
            count={allPosts.length}
            noun="articles"
            blurb="Deep dives on anything and everything MTG, from the history of archetypes to analysis on play patterns and general strategy."
            accent="text-[#4ecdc4]/80"
          />
        </div>
      </section>

      {featuredDecks.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pt-20">
          <SectionHeader eyebrow="Decklists" title="Latest Decks" href="/decks" linkLabel="All decks" />
          <CardRow className="sm:grid-cols-2 lg:grid-cols-4">
            {featuredDecks.slice(0, 4).map((deck) => (
              <DeckCard key={deck.slug} deck={deck} />
            ))}
          </CardRow>
        </section>
      )}

      {featuredContent.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pt-20">
          <SectionHeader eyebrow="Content" title="Latest Videos" href="/content" linkLabel="All videos" />
          <CardRow className="sm:grid-cols-3">
            {featuredContent.slice(0, 3).map((item) => (
              <VideoCard key={item.slug} item={item} />
            ))}
          </CardRow>
        </section>
      )}

      {featuredPosts.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pt-20">
          <SectionHeader eyebrow="Blog" title="From the Blog" href="/blog" linkLabel="All posts" />
          <CardRow className="sm:grid-cols-3">
            {featuredPosts.slice(0, 3).map((post) => (
              <BlogCard key={post.slug} post={post} />
            ))}
          </CardRow>
        </section>
      )}

      <section className="mx-auto max-w-7xl px-6 pt-20">
        <div className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-gradient-to-br from-[#16213e] to-[#0f3460]/60 p-5 md:flex-row md:items-center md:justify-between md:p-6">
          <div className="max-w-xl">
            <h2 className="font-display text-xl font-bold text-white mb-1">Enjoying the content?</h2>
            <p className="text-slate-300 leading-relaxed">
              Learn more about FullControlMTG, or help keep the decklists and videos coming.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <Link
              href="/about"
              className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white hover:border-white/50 transition-colors"
            >
              About Us
            </Link>
            <Link
              href="/support"
              className="rounded-lg bg-[#e94560] px-4 py-2 text-sm font-semibold text-white hover:bg-[#c73652] transition-colors"
            >
              Support Us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
