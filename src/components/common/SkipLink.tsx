/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CornerDownRight } from 'lucide-react';

interface SkipLinkProps {
  targetId: string;
  label: string;
  inline?: boolean;
}

export const SkipLink: React.FC<SkipLinkProps> = ({
  targetId,
  label,
  inline = false,
}) => {
  const handleSkip = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault();
    const target = document.getElementById(targetId);
    if (!target) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    target.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });

    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  };

  return (
    <a
      href={`#${targetId}`}
      onClick={handleSkip}
      className={
        inline
          ? 'sr-only focus:not-sr-only focus:inline-flex focus:items-center focus:gap-1.5 focus:px-3.5 focus:py-2 focus:min-h-9 focus:bg-emerald-700 focus:text-white focus:rounded-xl focus:text-xs focus:font-bold focus:shadow-md focus:self-start focus:my-1'
          : 'sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:inline-flex focus:items-center focus:gap-1.5 focus:px-4 focus:py-2.5 focus:min-h-11 focus:bg-emerald-700 focus:text-white focus:rounded-xl focus:text-xs focus:font-bold focus:shadow-xl'
      }
    >
      <CornerDownRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
};
