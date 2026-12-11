/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  UtensilsCrossed,
  ShoppingBag,
  Bike,
  ChevronRight,
} from 'lucide-react';

export const ChannelSelectScreen: React.FC = () => {
  const {
    startChannelOrder,
    currentUser,
    tables,
  } = useRestaurant();

  const [selectedPlatform, setSelectedPlatform] = useState<'Uber Eats' | 'Glovo' | 'Rappi'>('Uber Eats');
  const occupiedTablesCount = tables.filter((t) => t.status === 'ocupada').length;
  const isWaiter = currentUser.role === 'mesero';

  return (
    <div className="flex-1 bg-slate-50 flex flex-col justify-center p-4 sm:p-8 select-none font-sans overflow-y-auto">
      <h1 className="sr-only">Selección de Canal de Venta</h1>

      {/* Channel Cards: Mesero only sees MESA; Cajero/Gerente see all channels */}
      <section
        aria-label="Canales de venta disponibles"
        className={`grid grid-cols-1 gap-6 w-full mx-auto my-auto ${
          isWaiter ? 'max-w-md' : 'md:grid-cols-3 max-w-5xl'
        }`}
      >
        {/* CANAL A: MESA */}
        <button
          type="button"
          onClick={() => startChannelOrder('mesa')}
          className="bg-white border-2 border-slate-500 hover:border-emerald-700 p-6 sm:p-8 rounded-3xl flex flex-col items-center text-center transition group hover:shadow-lg relative active:scale-98 cursor-pointer"
        >
          <div className="w-20 h-20 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-700 mb-5 group-hover:scale-110 group-hover:bg-emerald-700 group-hover:text-white transition shadow-2xs" aria-hidden="true">
            <UtensilsCrossed className="w-10 h-10" />
          </div>
          <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-widest mb-1">
            CANAL A
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase mb-4 group-hover:text-emerald-800 transition">
            MESA (Salón)
          </h2>
          <div className="mt-auto w-full pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-emerald-800 font-bold">
            <span>{occupiedTablesCount} Mesas activas</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" aria-hidden="true" />
          </div>
        </button>

        {/* CANAL B: LLEVAR */}
        {!isWaiter && (
          <button
            type="button"
            onClick={() => startChannelOrder('llevar')}
            className="bg-white border-2 border-slate-500 hover:border-sky-700 p-6 sm:p-8 rounded-3xl flex flex-col items-center text-center transition group hover:shadow-lg relative active:scale-98 cursor-pointer"
          >
            <div className="w-20 h-20 rounded-2xl bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-700 mb-5 group-hover:scale-110 group-hover:bg-sky-700 group-hover:text-white transition shadow-2xs" aria-hidden="true">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-widest mb-1">
              CANAL B
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase mb-4 group-hover:text-sky-800 transition">
              LLEVAR (Take Out)
            </h2>
            <div className="mt-auto w-full pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-sky-800 font-bold">
              <span>Tarifa Mostrador</span>
              <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition" aria-hidden="true" />
            </div>
          </button>
        )}

        {/* CANAL C: PLATAFORMAS */}
        {!isWaiter && (
          <div className="bg-white border-2 border-slate-200 hover:border-amber-700 p-6 sm:p-8 rounded-3xl flex flex-col items-center text-center transition group hover:shadow-lg relative">
            <div className="w-20 h-20 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-amber-700 mb-5 group-hover:scale-110 transition shadow-2xs" aria-hidden="true">
              <Bike className="w-10 h-10" />
            </div>
            <span className="text-xs font-mono font-bold text-slate-600 uppercase tracking-widest mb-1">
              CANAL C
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase mb-4 group-hover:text-amber-800 transition">
              PLATAFORMAS
            </h2>

            {/* Platform selector */}
            <div role="group" aria-label="Seleccionar plataforma de reparto" className="w-full grid grid-cols-3 gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-500 mb-4 text-[11px] font-bold">
              {(['Uber Eats', 'Glovo', 'Rappi'] as const).map((plat) => (
                <button
                  key={plat}
                  type="button"
                  aria-pressed={selectedPlatform === plat}
                  onClick={() => setSelectedPlatform(plat)}
                  className={`py-2 min-h-9 rounded-lg transition cursor-pointer ${
                    selectedPlatform === plat
                      ? 'bg-amber-700 text-white shadow-2xs font-black'
                      : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  {plat.split(' ')[0]}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => startChannelOrder('delivery', selectedPlatform)}
              className="w-full mt-auto bg-amber-700 hover:bg-amber-800 active:scale-98 text-white font-bold py-3 px-4 min-h-11 rounded-xl transition text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Abrir en {selectedPlatform}</span>
              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
