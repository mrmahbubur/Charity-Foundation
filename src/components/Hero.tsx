import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { SITE_CONFIG } from '../../site.config';
import { useBackendSync } from '../context/BackendSyncContext';
import { resolveAssetUrl, resolveWebpUrl } from '../utils/navigation';
import { EditorialContainer } from './EditorialContainer';

interface HeroProps {
  onSupportNow: () => void;
  onLearnMore: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onSupportNow, onLearnMore }) => {
  const { content } = useBackendSync();
  const mission = SITE_CONFIG.organization.heroMission;
  const projectLabel =
    content.foundationInfo.parentOrg || SITE_CONFIG.organization.projectOf;

  return (
    <section
      id="home"
      className="relative w-full min-h-[540px] lg:min-h-[620px] flex items-center bg-primary text-surface overflow-hidden"
    >
      <picture>
        {resolveWebpUrl(SITE_CONFIG.images.hero) && (
          <source srcSet={resolveWebpUrl(SITE_CONFIG.images.hero)!} type="image/webp" />
        )}
        <img
          src={resolveAssetUrl(SITE_CONFIG.images.hero)}
          alt="Smiling students reading illustrated storybooks together around a wooden table in a sunlit rural learning room"
          width={1280}
          height={714}
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
          referrerPolicy="no-referrer"
        />
      </picture>

      <div
        className="absolute inset-0 bg-gradient-to-r from-primary-deep/90 via-primary-dark/75 to-primary-dark/45"
        aria-hidden="true"
      />

      <EditorialContainer className="relative z-10 py-20 lg:py-28">
        <div className="max-w-2xl space-y-6 animate-fadeIn">
          <p className="text-xs sm:text-sm uppercase tracking-[0.18em] font-semibold text-accent-highlight">
            {SITE_CONFIG.organization.name} · {projectLabel}
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-surface leading-[1.1] tracking-tight">
            {SITE_CONFIG.organization.heroHeadline}
          </h1>

          <p className="text-base sm:text-lg text-on-primary leading-relaxed max-w-[65ch]">
            {mission}
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
            <button
              type="button"
              onClick={onSupportNow}
              className="btn-accent px-7 py-3.5 text-sm sm:text-base whitespace-nowrap"
            >
              <Heart className="w-4 h-4 fill-surface/90 shrink-0" />
              <span>Support Now</span>
            </button>

            <button
              type="button"
              onClick={onLearnMore}
              className="inline-flex items-center justify-center gap-2 bg-surface/10 hover:bg-surface/20 text-surface border border-surface/40 font-semibold px-7 py-3.5 rounded-control text-sm sm:text-base transition-colors cursor-pointer whitespace-nowrap backdrop-blur-sm"
            >
              <span>Learn More</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>

          <p className="text-xs text-on-primary-muted pt-2">
            {SITE_CONFIG.organization.heroFootnote}
          </p>
        </div>
      </EditorialContainer>
    </section>
  );
};
