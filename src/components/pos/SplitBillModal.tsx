/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAccessibleDialog } from '../common/useAccessibleDialog';
import { SplitSubBill } from '../../types/restaurant';
import { X, Users, UserPlus, Check } from 'lucide-react';

interface GuestBill {
  id: string;
  name: string;
  itemIds: string[];
}

export const SplitBillModal: React.FC = () => {
  const {
    showSplitModal,
    setShowSplitModal,
    activeCartItems,
    selectedTable,
    splitBillByGuests,
    showToast,
  } = useRestaurant();

  const [guests, setGuests] = useState<GuestBill[]>([]);
  const [newGuestName, setNewGuestName] = useState('');

  const dialogRef = useAccessibleDialog(showSplitModal, () => setShowSplitModal(false));

  useEffect(() => {
    if (showSplitModal && activeCartItems.length > 0) {
      setGuests([
        { id: 'g-1', name: 'Comensal 1 (Pedro)', itemIds: activeCartItems.slice(0, Math.ceil(activeCartItems.length / 2)).map((i) => i.id) },
        { id: 'g-2', name: 'Comensal 2 (Laura)', itemIds: activeCartItems.slice(Math.ceil(activeCartItems.length / 2)).map((i) => i.id) },
      ]);
    }
  }, [showSplitModal, activeCartItems]);

  if (!showSplitModal) return null;

  const totalBillAmount = activeCartItems.reduce((acc, i) => acc + i.subtotal, 0) * 1.1;

  const handleAddGuest = () => {
    if (!newGuestName.trim()) return;
    const newGuest: GuestBill = {
      id: `g-${Date.now()}`,
      name: newGuestName.trim(),
      itemIds: [],
    };
    setGuests((prev) => [...prev, newGuest]);
    setNewGuestName('');
  };

  const handleAssignItem = (itemId: string, targetGuestId: string) => {
    setGuests((prev) =>
      prev.map((g) => {
        if (g.id === targetGuestId) {
          return {
            ...g,
            itemIds: g.itemIds.includes(itemId) ? g.itemIds : [...g.itemIds, itemId],
          };
        } else {
          return {
            ...g,
            itemIds: g.itemIds.filter((id) => id !== itemId),
          };
        }
      })
    );
  };

  const handleEqualSplit = (numParts: number) => {
    const newGuests: GuestBill[] = [];
    for (let i = 1; i <= numParts; i++) {
      newGuests.push({
        id: `g-eq-${i}`,
        name: `Parte ${i} de ${numParts}`,
        itemIds: [],
      });
    }
    setGuests(newGuests);
    showToast(`Cuenta dividida en ${numParts} partes iguales de $${(totalBillAmount / numParts).toFixed(2)}`);
  };

  const handleSaveAndConfirm = () => {
    const finalSplits: SplitSubBill[] = guests.map((g) => {
      const itemsSubtotal = activeCartItems
        .filter((item) => g.itemIds.includes(item.id))
        .reduce((sum, item) => sum + item.subtotal, 0);

      const subtotal = itemsSubtotal > 0 ? itemsSubtotal : totalBillAmount / guests.length / 1.1;
      const tax = +(subtotal * 0.1).toFixed(2);
      const total = +(subtotal + tax).toFixed(2);

      return {
        id: g.id,
        guestName: g.name,
        itemIds: g.itemIds,
        subtotal,
        tax,
        total,
        paid: false,
      };
    });

    splitBillByGuests(finalSplits);
    setShowSplitModal(false);
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setShowSplitModal(false);
      }}
      className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 font-sans animate-fadeIn motion-reduce:animate-none"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="split-bill-title"
        tabIndex={-1}
        className="w-full max-w-4xl bg-white border border-slate-300 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] outline-none"
      >
        {/* Header */}
        <div className="bg-slate-100 px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-mono font-bold text-sky-800 uppercase tracking-wider block">
              CU-06: GESTIÓN Y DIVISIÓN DE CUENTAS
            </span>
            <h2 id="split-bill-title" className="text-lg sm:text-xl font-black text-slate-900 uppercase">
              División de Comanda {selectedTable ? `(Mesa ${selectedTable.number})` : ''}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Cerrar división de cuenta"
            onClick={() => setShowSplitModal(false)}
            className="min-w-9 min-h-9 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
          <div role="group" aria-labelledby="split-equal-label" className="flex items-center gap-2 flex-wrap">
            <span id="split-equal-label" className="text-slate-700 font-bold uppercase">Dividir en partes iguales:</span>
            {[2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleEqualSplit(n)}
                className="px-2.5 py-1.5 min-h-8 bg-white hover:bg-sky-50 hover:text-sky-900 border border-slate-500 rounded-lg text-slate-800 font-bold transition cursor-pointer shadow-2xs"
              >
                1/{n} partes
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="new-guest-name" className="sr-only">Nombre del nuevo comensal</label>
            <input
              id="new-guest-name"
              type="text"
              value={newGuestName}
              onChange={(e) => setNewGuestName(e.target.value)}
              placeholder="Nombre del comensal..."
              className="bg-white border border-slate-500 rounded-lg px-2.5 py-1.5 min-h-8 text-xs text-slate-900 placeholder-slate-600 focus-visible:border-sky-700 shadow-2xs"
            />
            <button
              type="button"
              onClick={handleAddGuest}
              className="px-3 py-1.5 min-h-8 bg-sky-700 hover:bg-sky-800 text-white rounded-lg font-bold flex items-center gap-1 transition cursor-pointer shadow-2xs"
            >
              <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Añadir</span>
            </button>
          </div>
        </div>

        {/* Dual Column Layout */}
        <div className="flex-1 overflow-y-auto grid grid-cols-1 md:grid-cols-12 divide-y md:divide-y-0 md:divide-x divide-slate-200 p-4 sm:p-6 gap-4 bg-white">
          {/* Left: Items to allocate (Cols 5) */}
          <div className="md:col-span-5 flex flex-col space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider block">
              ÍTEMS DE LA COMANDA (Asignar a comensal):
            </h3>

            <ul className="space-y-2 overflow-y-auto max-h-[360px] pr-1">
              {activeCartItems.map((item) => {
                const assignedGuest = guests.find((g) => g.itemIds.includes(item.id));

                return (
                  <li
                    key={item.id}
                    className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-2 shadow-2xs"
                  >
                    <div className="overflow-hidden">
                      <div className="text-xs font-bold text-slate-900 truncate">{item.name}</div>
                      <div className="text-[10px] text-slate-600 font-mono">
                        ${item.unitPrice.toFixed(2)} x {item.quantity} = ${item.subtotal.toFixed(2)}
                      </div>
                    </div>

                    <select
                      aria-label={`Asignar ${item.name} a comensal`}
                      value={assignedGuest?.id || ''}
                      onChange={(e) => handleAssignItem(item.id, e.target.value)}
                      className="bg-white border border-slate-500 rounded-lg px-2 py-1.5 min-h-8 text-xs text-sky-900 font-medium focus-visible:border-sky-700 max-w-[140px] cursor-pointer shadow-2xs"
                    >
                      <option value="">(Sin Asignar)</option>
                      {guests.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Right: Guest Sub-Bills (Cols 7) */}
          <div className="md:col-span-7 flex flex-col space-y-3">
            <h3 className="text-xs font-mono font-bold text-slate-600 uppercase tracking-wider block">
              SUB-CUENTAS INDIVIDUALES ({guests.length} Comensales):
            </h3>

            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 overflow-y-auto max-h-[360px] pr-1">
              {guests.map((guest) => {
                const guestItems = activeCartItems.filter((i) => guest.itemIds.includes(i.id));
                const itemsSub = guestItems.reduce((acc, i) => acc + i.subtotal, 0);
                const isEq = guestItems.length === 0 && guests.every((g) => g.itemIds.length === 0);
                const calcTotal = isEq ? totalBillAmount / guests.length : itemsSub * 1.1;

                return (
                  <li
                    key={guest.id}
                    className="bg-slate-50 border border-slate-200 hover:border-sky-600 rounded-xl p-3 flex flex-col justify-between shadow-2xs transition"
                  >
                    <div>
                      <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                        <h4 className="text-xs font-bold text-sky-900 flex items-center gap-1">
                          <Users className="w-3.5 h-3.5" aria-hidden="true" /> {guest.name}
                        </h4>
                        <span className="text-[10px] text-slate-600 font-mono">
                          {guestItems.length} ítems
                        </span>
                      </div>

                      <div className="py-2 text-[11px] min-h-[60px]">
                        {guestItems.length > 0 && (
                          <ul className="space-y-1">
                            {guestItems.map((gi) => (
                              <li key={gi.id} className="flex justify-between text-slate-800">
                                <span className="truncate max-w-[120px]">{gi.name}</span>
                                <span className="font-mono text-slate-600 font-bold">${gi.subtotal.toFixed(2)}</span>
                              </li>
                            ))}
                          </ul>
                        )}
                        {isEq && (
                          <div className="text-[11px] text-slate-600 italic">
                            División alícuota equitativa
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-200 flex items-center justify-between">
                      <span className="text-xs text-slate-600">Total a pagar:</span>
                      <span className="text-sm font-black text-emerald-800 font-mono">
                        ${calcTotal.toFixed(2)}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-700">
            Total General: <strong className="text-slate-900 font-mono">${totalBillAmount.toFixed(2)}</strong>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSplitModal(false)}
              className="px-4 py-2 min-h-9 border border-slate-500 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-800 transition cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveAndConfirm}
              className="px-5 py-2 min-h-9 bg-sky-700 hover:bg-sky-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>Confirmar División de Cuentas</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
