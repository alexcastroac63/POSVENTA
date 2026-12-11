/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAccessibleDialog } from '../common/useAccessibleDialog';
import { HistoricalInvoiceCard } from './HistoricalInvoiceCard';
import { X, Receipt } from 'lucide-react';

export const HistoricalInvoiceModal: React.FC = () => {
  const {
    showInvoiceDetailModal,
    setShowInvoiceDetailModal,
    selectedInvoiceForDetail,
    setSelectedInvoiceForDetail,
  } = useRestaurant();

  const handleClose = () => {
    setShowInvoiceDetailModal(false);
    setSelectedInvoiceForDetail(null);
  };

  const isOpen = Boolean(showInvoiceDetailModal && selectedInvoiceForDetail);
  const dialogRef = useAccessibleDialog(isOpen, handleClose);

  if (!isOpen || !selectedInvoiceForDetail) return null;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fadeIn motion-reduce:animate-none font-sans"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="historical-invoice-title"
        tabIndex={-1}
        className="w-full max-w-3xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] outline-none"
      >
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-100 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl border border-emerald-300" aria-hidden="true">
              <Receipt className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase tracking-wider block">
                CONSULTA DE FACTURA HISTÓRICA
              </span>
              <h2 id="historical-invoice-title" className="text-lg font-black text-slate-900">
                {selectedInvoiceForDetail.header.documentNumber}
              </h2>
            </div>
          </div>

          <button
            type="button"
            aria-label="Cerrar factura histórica"
            onClick={handleClose}
            className="min-w-9 min-h-9 flex items-center justify-center text-slate-600 hover:text-slate-900 hover:bg-slate-200 rounded-xl transition cursor-pointer"
            title="Cerrar ventana"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/50">
          <HistoricalInvoiceCard invoice={selectedInvoiceForDetail} showPrintAction={true} />
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3.5 bg-white border-t border-slate-200 flex items-center justify-end">
          <button
            type="button"
            onClick={handleClose}
            className="px-5 py-2.5 min-h-10 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer active:scale-95"
          >
            Cerrar Comprobante
          </button>
        </div>
      </div>
    </div>
  );
};
