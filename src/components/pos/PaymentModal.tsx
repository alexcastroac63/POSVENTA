/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAccessibleDialog } from '../common/useAccessibleDialog';
import { PaymentMethod, PaymentEntry } from '../../types/restaurant';
import { HistoricalInvoiceCard } from '../cashier/HistoricalInvoiceCard';
import confetti from 'canvas-confetti';
import {
  X,
  CreditCard,
  Banknote,
  Ticket,
  QrCode,
  Zap,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Printer,
  ArrowRight,
} from 'lucide-react';

export const PaymentModal: React.FC = () => {
  const {
    showPaymentModal,
    setShowPaymentModal,
    activeOrder,
    activeCartItems,
    selectedTable,
    currentUser,
    processPayment,
    showToast,
    setCurrentScreen,
    lastProcessedInvoice,
    selectedChannel,
  } = useRestaurant();

  const subtotal = activeCartItems.reduce((acc, item) => acc + item.subtotal, 0);
  const tax = +(subtotal * 0.1).toFixed(2);
  const orderTotal = activeOrder ? activeOrder.total : +(subtotal + tax).toFixed(2);

  const [tenders, setTenders] = useState<PaymentEntry[]>([]);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);
  const [changeAmount, setChangeAmount] = useState<number>(0);

  // Navigate back to channels screen (Request 4)
  const handleAcceptToChannels = () => {
    setShowPaymentModal(false);
    setIsSuccess(false);
    setTenders([]);
    setChangeAmount(0);
    setCurrentScreen('channel_select');
    showToast('Cobro liquidado • Retornando a Pantalla de Canales');
  };

  const handleDismiss = () => {
    if (isSuccess) {
      handleAcceptToChannels();
    } else {
      setShowPaymentModal(false);
    }
  };

  const dialogRef = useAccessibleDialog(showPaymentModal, handleDismiss);

  // Initialize tenders only once when the modal opens
  useEffect(() => {
    if (showPaymentModal) {
      const initialTotal = activeOrder ? activeOrder.total : +(subtotal + tax).toFixed(2);
      setTenders([{ method: 'efectivo', amount: initialTotal }]);
      setIsSuccess(false);
      setChangeAmount(0);
    }
  }, [showPaymentModal]);

  // Keyboard shortcut: Press Enter or Escape on success screen to immediately accept
  useEffect(() => {
    if (!showPaymentModal || !isSuccess) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === 'Escape') {
        e.preventDefault();
        handleAcceptToChannels();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showPaymentModal, isSuccess]);

  if (!showPaymentModal) return null;

  const totalTendered = tenders.reduce((acc, t) => acc + t.amount, 0);
  const remainingBalance = Math.max(0, +(orderTotal - totalTendered).toFixed(2));
  const changeDue = Math.max(0, +(totalTendered - orderTotal).toFixed(2));

  const handleAutoFillRemaining = (method: PaymentMethod) => {
    if (remainingBalance <= 0) {
      showToast('La cuenta ya está completamente cubierta');
      return;
    }
    const newEntry: PaymentEntry = {
      method,
      amount: remainingBalance,
    };
    setTenders((prev) => [...prev, newEntry]);
    showToast(`$${remainingBalance.toFixed(2)} asignado a ${method.toUpperCase()} automáticamente`);
  };

  const handleAddTender = (method: PaymentMethod, amt: number) => {
    if (amt <= 0) return;
    setTenders((prev) => [...prev, { method, amount: amt }]);
  };

  const handleRemoveTender = (index: number) => {
    setTenders((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFastCash = (val: number) => {
    handleAddTender('efectivo', val);
  };

  const handleProcess = () => {
    if (totalTendered < orderTotal) {
      showToast('El importe total ingresado no cubre el monto a pagar');
      return;
    }

    const tx = processPayment(tenders);
    if (tx) {
      setChangeAmount(tx.changeGiven);
      setIsSuccess(true);
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.6 },
      });
    }
  };

  // Navigate back to origin channel (e.g. Mesas)
  const handleAcceptToOrigin = () => {
    setShowPaymentModal(false);
    setIsSuccess(false);
    setTenders([]);
    setChangeAmount(0);
    if (selectedChannel === 'mesa') {
      setCurrentScreen('table_map');
      showToast('Cobro liquidado • Retornando al canal de Mesas (Salón)');
    } else {
      setCurrentScreen('channel_select');
      showToast('Cobro liquidado • Retornando a Pantalla de Canales');
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          if (isSuccess) handleAcceptToChannels();
          else setShowPaymentModal(false);
        }
      }}
      className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 font-sans animate-fadeIn motion-reduce:animate-none"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="payment-modal-title"
        tabIndex={-1}
        className="w-full max-w-3xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[94vh] outline-none"
      >
        {/* Header */}
        <div
          className={`px-6 py-4 border-b flex items-center justify-between ${
            isSuccess
              ? 'bg-emerald-700 text-white border-emerald-800'
              : 'bg-slate-100 text-slate-900 border-slate-200'
          }`}
        >
          {isSuccess && lastProcessedInvoice ? (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 border-2 border-white/40 flex items-center justify-center flex-shrink-0 animate-bounce motion-reduce:animate-none" aria-hidden="true">
                <CheckCircle2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-[10px] font-mono font-bold tracking-widest uppercase bg-white/25 px-2 py-0.5 rounded text-white inline-block">
                  COMPROBANTE OFICIAL EMITIDO
                </span>
                <h2 id="payment-modal-title" className="text-base sm:text-lg font-black tracking-tight mt-0.5">
                  ¡Cobro Realizado con Éxito!
                </h2>
              </div>
            </div>
          ) : (
            <div>
              <span className="text-[10px] font-mono font-bold text-emerald-800 uppercase tracking-wider block">
                CU-08: PROCESAMIENTO DE PAGOS & COBROS MIXTOS
              </span>
              <h2 id="payment-modal-title" className="text-lg sm:text-xl font-black text-slate-900 uppercase">
                Liquidación de Cuenta {selectedTable ? `- Mesa ${selectedTable.number}` : ''}
              </h2>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label={isSuccess ? 'Aceptar y cerrar comprobante' : 'Cerrar modal de cobro'}
              onClick={isSuccess ? handleAcceptToChannels : () => setShowPaymentModal(false)}
              className={`min-w-9 min-h-9 flex items-center justify-center rounded-lg transition cursor-pointer ${
                isSuccess
                  ? 'text-white hover:bg-emerald-800'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200'
              }`}
              title={isSuccess ? 'Aceptar y volver a la pantalla de Canales' : 'Cerrar'}
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {isSuccess && lastProcessedInvoice ? (
          /* Ventana Flotante Exclusiva de la Factura Emitida con Footer Fijo */
          <>
            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 bg-slate-100/70">
              {/* Banner de Cambio si aplica */}
              {changeAmount > 0 && (
                <div className="bg-emerald-50 border-2 border-emerald-400 text-emerald-950 rounded-2xl p-4 flex items-center justify-between shadow-2xs">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-emerald-700 text-white flex items-center justify-center" aria-hidden="true">
                      <Banknote className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <span className="text-xs font-black uppercase font-mono block text-emerald-900">
                        CAMBIO / VUELTO A ENTREGAR:
                      </span>
                      <span className="text-[11px] text-emerald-800 font-medium">
                        Entregar al cliente de inmediato
                      </span>
                    </div>
                  </div>
                  <span className="text-3xl font-black font-mono text-emerald-800">
                    ${changeAmount.toFixed(2)}
                  </span>
                </div>
              )}

              {/* Factura Emitida Completa (Encabezado, Detalle y Sub-detalle) */}
              <div>
                <HistoricalInvoiceCard invoice={lastProcessedInvoice} showPrintAction={true} />
              </div>
            </div>

            {/* Footer Fijo Siempre Visible al Fondo (No requiere hacer scroll para ver Aceptar) */}
            <div className="p-4 bg-white border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-md z-10">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto px-4 py-2.5 min-h-10 bg-slate-100 hover:bg-slate-200 border border-slate-500 text-slate-800 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
              >
                <Printer className="w-4 h-4 text-slate-600" aria-hidden="true" />
                <span>Imprimir Factura</span>
              </button>

              <div className="flex flex-col sm:flex-row items-center gap-2 w-full sm:w-auto">
                {selectedChannel === 'mesa' && (
                  <button
                    type="button"
                    onClick={handleAcceptToOrigin}
                    className="w-full sm:w-auto px-5 py-3 min-h-10 bg-slate-100 hover:bg-slate-200 border border-slate-500 text-slate-800 font-bold rounded-xl text-xs sm:text-sm transition cursor-pointer active:scale-98 flex items-center justify-center gap-1.5"
                  >
                    <span>Volver a Mesas (Salón)</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleAcceptToChannels}
                  className="w-full sm:w-auto px-8 py-3 min-h-11 bg-emerald-700 hover:bg-emerald-800 active:scale-98 text-white font-black rounded-xl text-xs sm:text-sm uppercase tracking-wider transition shadow-md cursor-pointer flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Aceptar y Volver a Canales</span>
                </button>
              </div>
            </div>
          </>
        ) : (
          /* Payment Form */
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleProcess();
            }}
            className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5 bg-white"
          >
            {/* Amount Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="text-center py-1">
                <span className="text-[10px] font-mono uppercase text-slate-600 block font-bold">TOTAL A PAGAR</span>
                <span className="text-xl font-black text-slate-900 font-mono mt-0.5 block">
                  ${orderTotal.toFixed(2)}
                </span>
              </div>

              <div className="text-center py-1">
                <span className="text-[10px] font-mono uppercase text-sky-800 block font-bold">ABONADO TOTAL</span>
                <span className="text-xl font-black text-sky-800 font-mono mt-0.5 block">
                  ${totalTendered.toFixed(2)}
                </span>
              </div>

              <div className="text-center py-1">
                <span className="text-[10px] font-mono uppercase block font-bold text-slate-700">
                  {remainingBalance > 0 ? 'SALDO RESTANTE' : 'CAMBIO / VUELTO'}
                </span>
                <span
                  className={`text-xl font-black font-mono mt-0.5 block ${
                    remainingBalance > 0 ? 'text-amber-800' : 'text-emerald-800'
                  }`}
                >
                  ${(remainingBalance > 0 ? remainingBalance : changeDue).toFixed(2)}
                </span>
              </div>
            </div>

            {/* Auto-fill Remaining Balance Quick Action */}
            {remainingBalance > 0 && (
              <fieldset className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex flex-wrap items-center justify-between gap-2 shadow-2xs">
                <legend className="sr-only">
                  Auto-rellenar saldo restante por método de pago
                </legend>
                <div className="flex items-center gap-2 text-xs text-amber-900 font-semibold">
                  <Zap className="w-4 h-4 text-amber-700" aria-hidden="true" />
                  <span>Auto-rellenar saldo restante (${remainingBalance.toFixed(2)}) con:</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleAutoFillRemaining('efectivo')}
                    className="px-2.5 py-1 min-h-8 bg-emerald-50 border border-emerald-600 hover:bg-emerald-100 text-emerald-900 rounded-lg text-xs font-bold transition cursor-pointer shadow-2xs"
                  >
                    Efectivo
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAutoFillRemaining('tarjeta')}
                    className="px-2.5 py-1 min-h-8 bg-sky-50 border border-sky-600 hover:bg-sky-100 text-sky-900 rounded-lg text-xs font-bold transition cursor-pointer shadow-2xs"
                  >
                    Tarjeta
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAutoFillRemaining('vales')}
                    className="px-2.5 py-1 min-h-8 bg-purple-50 border border-purple-600 hover:bg-purple-100 text-purple-900 rounded-lg text-xs font-bold transition cursor-pointer shadow-2xs"
                  >
                    Vales
                  </button>
                </div>
              </fieldset>
            )}

            {/* Fast Cash Denominations Buttons */}
            <fieldset>
              <legend className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider block mb-2">
                Billetes Rápidos (Efectivo):
              </legend>
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
                {[10, 20, 50, 100].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleFastCash(val)}
                    className="p-2 min-h-9 bg-emerald-50 hover:bg-emerald-100 border border-emerald-600 text-emerald-900 rounded-xl font-mono font-bold text-xs transition cursor-pointer shadow-2xs active:scale-95 text-center"
                  >
                    +${val}
                  </button>
                ))}
                {[200, 500].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => handleFastCash(val)}
                    className="p-2 min-h-9 bg-slate-50 hover:bg-slate-100 border border-slate-500 text-slate-800 rounded-xl font-mono font-bold text-xs transition cursor-pointer shadow-2xs active:scale-95 text-center"
                  >
                    +${val}
                  </button>
                ))}
              </div>
            </fieldset>

            {/* Split / Tendered Entries List */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider block">
                  Desglose de Formas de Pago Ingresadas:
                </h3>
                <span className="text-[11px] text-slate-600">
                  {tenders.length} método(s) registrado(s)
                </span>
              </div>

              <ul className="space-y-2">
                {tenders.map((entry, idx) => (
                  <li
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200 bg-slate-50/60 shadow-2xs"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-emerald-700 font-bold" aria-hidden="true">
                        {entry.method === 'efectivo' && <Banknote className="w-4 h-4 text-emerald-600" />}
                        {entry.method === 'tarjeta' && <CreditCard className="w-4 h-4 text-sky-600" />}
                        {entry.method === 'vales' && <Ticket className="w-4 h-4 text-purple-600" />}
                        {entry.method === 'transferencia' && <QrCode className="w-4 h-4 text-amber-600" />}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-slate-900 uppercase block">
                          {entry.method}
                        </span>
                        <span className="text-[10px] text-slate-600">
                          {entry.method === 'efectivo' ? 'Pago en caja' : 'Comprobante digital'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-base font-black font-mono text-slate-900 block">
                          ${entry.amount.toFixed(2)}
                        </span>
                      </div>
                      <button
                        type="button"
                        aria-label={`Eliminar abono de ${entry.method} por $${entry.amount.toFixed(2)}`}
                        onClick={() => handleRemoveTender(idx)}
                        className="min-w-8 min-h-8 flex items-center justify-center text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                        title="Eliminar este abono"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom Actions */}
            <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="px-4 py-3 min-h-11 bg-white hover:bg-slate-100 border border-slate-500 text-slate-800 rounded-xl text-xs font-bold uppercase tracking-wider transition cursor-pointer shadow-2xs"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={totalTendered < orderTotal}
                className="flex-1 py-3.5 px-4 min-h-11 bg-emerald-700 hover:bg-emerald-800 active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed text-white font-black rounded-xl text-xs uppercase tracking-wider transition shadow-md flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                <span>
                  {totalTendered >= orderTotal
                    ? `Liquidar y Emitir Factura ($${totalTendered.toFixed(2)})`
                    : `Faltan $${remainingBalance.toFixed(2)} para cubrir`}
                </span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
