/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAccessibleDialog } from '../common/useAccessibleDialog';
import { X, ShieldAlert, Check, Lock } from 'lucide-react';

export const DiscountAuthModal: React.FC = () => {
  const {
    showDiscountAuthModal,
    setShowDiscountAuthModal,
    applyDiscount,
    showToast,
  } = useRestaurant();

  const [percentage, setPercentage] = useState<number>(10);
  const [supervisorPin, setSupervisorPin] = useState<string>('9999');
  const [reason, setReason] = useState<string>('Cortesía de Fidelidad de Cliente');

  const dialogRef = useAccessibleDialog(showDiscountAuthModal, () => setShowDiscountAuthModal(false));

  if (!showDiscountAuthModal) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (supervisorPin === '9999' || supervisorPin === '4321') {
      applyDiscount(percentage, 'Elena Sandoval (Gerente)');
      setShowDiscountAuthModal(false);
    } else {
      showToast('PIN de supervisor incorrecto. Autorización denegada.');
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowDiscountAuthModal(false);
      }}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 font-sans animate-fadeIn motion-reduce:animate-none"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="discount-auth-title"
        tabIndex={-1}
        className="w-full max-w-md bg-white border border-slate-300 rounded-2xl shadow-2xl overflow-hidden flex flex-col outline-none"
      >
        {/* Header */}
        <div className="bg-slate-100 px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-700" aria-hidden="true" />
            <div>
              <span className="text-[10px] font-mono font-bold text-amber-800 uppercase tracking-wider block">
                CU-10: CONTROL Y AUTORIZACIÓN
              </span>
              <h2 id="discount-auth-title" className="text-base font-black text-slate-900 uppercase">
                Aplicar Descuento a la Comanda
              </h2>
            </div>
          </div>
          <button
            type="button"
            aria-label="Cerrar modal de descuento"
            onClick={() => setShowDiscountAuthModal(false)}
            className="min-w-9 min-h-9 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4 bg-white">
          <fieldset>
            <legend className="block text-xs font-mono font-bold text-slate-700 uppercase mb-2">
              Porcentaje de Descuento:
            </legend>
            <div className="grid grid-cols-4 gap-2 mb-2">
              {[5, 10, 15, 20].map((p) => (
                <button
                  key={p}
                  type="button"
                  aria-pressed={percentage === p}
                  onClick={() => setPercentage(p)}
                  className={`py-2 min-h-9 rounded-xl text-xs font-black transition cursor-pointer ${
                    percentage === p
                      ? 'bg-amber-700 text-white shadow-2xs'
                      : 'bg-slate-100 text-slate-800 hover:bg-slate-200 border border-slate-500'
                  }`}
                >
                  {p}%
                </button>
              ))}
            </div>
            <label htmlFor="discount-percentage-input" className="sr-only">
              Porcentaje personalizado de descuento
            </label>
            <input
              id="discount-percentage-input"
              type="number"
              min={1}
              max={100}
              value={percentage}
              onChange={(e) => setPercentage(Number(e.target.value))}
              className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono focus:bg-white focus-visible:border-amber-700 shadow-2xs"
            />
          </fieldset>

          <div>
            <label htmlFor="discount-reason-select" className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1">
              Motivo del Descuento / Ajuste:
            </label>
            <select
              id="discount-reason-select"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3 py-2 text-xs text-slate-900 focus:bg-white focus-visible:border-amber-700 shadow-2xs cursor-pointer"
            >
              <option value="Cortesía de Fidelidad de Cliente">Cortesía de Fidelidad de Cliente</option>
              <option value="Compensación por Demora en Cocina">Compensación por Demora en Cocina</option>
              <option value="Descuento Colaborador / Personal">Descuento Colaborador / Personal</option>
              <option value="Promoción de Apertura / Evento">Promoción de Apertura / Evento</option>
            </select>
          </div>

          <div>
            <label htmlFor="discount-supervisor-pin" className="block text-xs font-mono font-bold text-slate-700 uppercase mb-1 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" />
              PIN de Autorización de Supervisor (Elena: 9999):
            </label>
            <input
              id="discount-supervisor-pin"
              type="password"
              value={supervisorPin}
              onChange={(e) => setSupervisorPin(e.target.value)}
              placeholder="Ingrese PIN..."
              aria-describedby="discount-audit-note"
              className="w-full bg-slate-50 border-2 border-amber-700 rounded-xl px-3 py-2 text-sm text-slate-900 font-mono tracking-widest focus:bg-white focus-visible:border-amber-800 shadow-2xs"
            />
            <span id="discount-audit-note" className="text-[10px] text-slate-600 mt-1 block">
              Se registrará en la bitácora inmutable de auditoría gerencial.
            </span>
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowDiscountAuthModal(false)}
              className="px-4 py-2 min-h-9 border border-slate-500 text-xs font-bold text-slate-800 hover:text-slate-950 rounded-xl hover:bg-slate-100 cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 min-h-10 bg-amber-700 hover:bg-amber-800 active:scale-98 text-white font-black rounded-xl text-xs uppercase tracking-wider transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
              <span>Autorizar Descuento</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
