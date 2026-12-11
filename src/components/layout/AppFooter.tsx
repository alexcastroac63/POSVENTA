/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { Store, MonitorCheck, ShieldCheck } from 'lucide-react';

interface AppFooterProps {
  variant?: 'light' | 'dark';
}

export const AppFooter: React.FC<AppFooterProps> = ({ variant = 'light' }) => {
  const { branch } = useRestaurant();
  const isDark = variant === 'dark';

  return (
    <footer
      className={`px-6 py-3 border-t flex flex-wrap items-center justify-between text-xs gap-2 shrink-0 ${
        isDark
          ? 'bg-slate-900 border-slate-800 text-slate-200'
          : 'bg-white border-slate-200 text-slate-700'
      }`}
    >
      <div className="flex items-center gap-2">
        <Store
          className={`w-4 h-4 ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}
          aria-hidden="true"
        />
        <span>{branch}</span>
      </div>
      <div className="flex items-center gap-2">
        <MonitorCheck
          className={`w-4 h-4 ${isDark ? 'text-sky-400' : 'text-sky-700'}`}
          aria-hidden="true"
        />
        <span>Terminal Touch POS</span>
      </div>
      <div
        className={`flex items-center gap-1.5 font-semibold ${
          isDark ? 'text-emerald-300' : 'text-emerald-800'
        }`}
      >
        <ShieldCheck className="w-4 h-4" aria-hidden="true" />
        <span>Sincronización en Tiempo Real Activa</span>
      </div>
    </footer>
  );
};
