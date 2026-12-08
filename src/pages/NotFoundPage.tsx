import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { SITE_CONFIG } from '../../site.config';
import { resolveAssetUrl } from '../utils/navigation';
import { EditorialContainer } from '../components/EditorialContainer';

interface NotFoundPageProps {
  onBackHome: () => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onBackHome }) => {
  return (
    <div className="bg-canvas min-h-[70vh] flex items-center justify-center py-20">
      <EditorialContainer size="prose" className="flex justify-center">
        <div className="max-w-md w-full editorial-card p-8 text-center space-y-5">
          <img
            src={resolveAssetUrl(SITE_CONFIG.organization.logoPath)}
            alt={`${SITE_CONFIG.organization.name} Logo`}
            width={56}
            height={56}
            className="h-14 w-14 object-contain mx-auto"
            referrerPolicy="no-referrer"
          />
          <div className="space-y-2">
            <p className="font-mono text-xs uppercase tracking-widest text-ink-subtle">
              Error 404
            </p>
            <h1 className="font-serif text-3xl font-bold text-heading">
              Page Not Found
            </h1>
            <p className="text-sm text-ink-muted leading-relaxed">
              The page or section you requested could not be found. Return to the {SITE_CONFIG.organization.name} Phase 1 Online Fund-Collection homepage to continue exploring.
            </p>
          </div>
          <button
            type="button"
            onClick={onBackHome}
            className="btn-primary text-sm px-6 py-3"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Homepage</span>
          </button>
        </div>
      </EditorialContainer>
    </div>
  );
};
