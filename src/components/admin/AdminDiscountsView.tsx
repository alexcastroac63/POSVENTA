/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { DiscountPolicy } from '../../types/restaurant';
import { useAccessibleDialog } from '../common/useAccessibleDialog';
import {
  Percent,
  Plus,
  Edit2,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  X,
  Lock,
  Tag,
  DollarSign,
} from 'lucide-react';

export const AdminDiscountsView: React.FC = () => {
  const { discountPolicies, saveDiscountPolicy, deleteDiscountPolicy, showToast } = useRestaurant();

  const [editingPolicy, setEditingPolicy] = useState<DiscountPolicy | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const dialogRef = useAccessibleDialog(isModalOpen, () => setIsModalOpen(false));

  // Form State
  const [formName, setFormName] = useState('');
  const [formType, setFormType] = useState<'percentage' | 'fixed'>('percentage');
  const [formValue, setFormValue] = useState<number>(10);
  const [formRequiresAuth, setFormRequiresAuth] = useState(false);
  const [formRespectNonDisc, setFormRespectNonDisc] = useState(true);
  const [formIsActive, setFormIsActive] = useState(true);

  const handleOpenCreate = () => {
    setEditingPolicy(null);
    setFormName('');
    setFormType('percentage');
    setFormValue(15);
    setFormRequiresAuth(false);
    setFormRespectNonDisc(true);
    setFormIsActive(true);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (policy: DiscountPolicy) => {
    setEditingPolicy(policy);
    setFormName(policy.name);
    setFormType(policy.type);
    setFormValue(policy.value);
    setFormRequiresAuth(policy.requiresAuthorization);
    setFormRespectNonDisc(policy.respectNonDiscountableMenus);
    setFormIsActive(policy.isActive);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      showToast('Por favor ingresa un nombre para la regla de descuento');
      return;
    }

    const item: DiscountPolicy = {
      id: editingPolicy ? editingPolicy.id : `disc-${Date.now()}`,
      name: formName.trim(),
      type: formType,
      value: Number(formValue),
      requiresAuthorization: formRequiresAuth,
      allowedRoles: formRequiresAuth ? ['gerente', 'admin'] : ['gerente', 'cajero', 'mesero'],
      isActive: formIsActive,
      respectNonDiscountableMenus: formRespectNonDisc,
    };

    saveDiscountPolicy(item);
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2.5">
            <Percent className="w-6 h-6 text-emerald-700" aria-hidden="true" />
            Políticas de Descuentos & Cupones de Fidelidad
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
            Configura reglas de bonificación, requisitos de autorización de PIN gerencial y protección de platillos no descontables.
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 min-h-10 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs sm:text-sm font-bold shadow-md transition cursor-pointer active:scale-95"
        >
          <Plus className="w-4 h-4 stroke-[3]" aria-hidden="true" />
          <span>Nueva Regla de Descuento</span>
        </button>
      </div>

      {/* Discounts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {discountPolicies.map((disc) => (
          <div
            key={disc.id}
            className={`border-2 rounded-2xl p-4.5 shadow-2xs transition flex flex-col justify-between ${
              disc.isActive
                ? 'bg-white border-slate-200 hover:border-emerald-500'
                : 'bg-slate-50 border-slate-300'
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-100 border border-amber-300 text-amber-900 flex items-center justify-center font-black text-base shadow-2xs" aria-hidden="true">
                    {disc.type === 'percentage' ? `${disc.value}%` : `$${disc.value}`}
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-slate-900 leading-tight">
                      {disc.name}
                    </h3>
                    <span className="text-[10px] font-mono font-bold text-slate-600">
                      Tipo: {disc.type === 'percentage' ? 'Porcentual' : 'Monto Fijo'} • Valor: {disc.type === 'percentage' ? `${disc.value}%` : `$${disc.value}`}
                    </span>
                  </div>
                </div>

                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    disc.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  {disc.isActive ? 'Activo' : 'Inactivo'}
                </span>
              </div>

              {/* Badges */}
              <div className="mt-3.5 space-y-2">
                <div className="flex items-center gap-2">
                  {disc.requiresAuthorization ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-amber-900 bg-amber-50 border border-amber-300 px-2.5 py-1 rounded-xl">
                      <Lock className="w-3.5 h-3.5 text-amber-700" aria-hidden="true" /> Requiere PIN de Supervisor
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-900 bg-emerald-50 border border-emerald-300 px-2.5 py-1 rounded-xl">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" /> Aplicación Libre por Mozo/Caja
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {disc.respectNonDiscountableMenus ? (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-slate-800 bg-slate-100 border border-slate-300 px-2.5 py-1 rounded-xl">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" /> Respeta Protección de Menús Sin Descuento
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-rose-900 bg-rose-50 border border-rose-300 px-2.5 py-1 rounded-xl">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" /> Sobrescribe Protección de Margen
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleOpenEdit(disc)}
                aria-label={`Editar regla de descuento ${disc.name}`}
                className="flex items-center gap-1 px-3 py-1.5 min-h-8 border border-slate-500 text-xs font-bold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-xl transition cursor-pointer"
              >
                <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Editar</span>
              </button>
              <button
                type="button"
                onClick={() => deleteDiscountPolicy(disc.id)}
                aria-label={`Eliminar regla ${disc.name}`}
                className="w-8 h-8 flex items-center justify-center text-slate-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                title="Eliminar regla"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Edit / Create Discount Modal */}
      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-fadeIn motion-reduce:animate-none"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsModalOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="discount-modal-title"
            tabIndex={-1}
            className="w-full max-w-md bg-white border border-slate-200 rounded-3xl shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="bg-slate-900 px-5 py-4 text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Percent className="w-5 h-5 text-emerald-400" aria-hidden="true" />
                <h2 id="discount-modal-title" className="font-bold text-base">
                  {editingPolicy ? 'Editar Regla de Descuento' : 'Nueva Regla de Descuento'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Cerrar ventana"
                className="w-8 h-8 flex items-center justify-center text-slate-300 hover:text-white rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              <div>
                <label htmlFor="disc-form-name" className="block text-xs font-bold text-slate-700 mb-1">Nombre de la Promoción</label>
                <input
                  id="disc-form-name"
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 placeholder:text-slate-600 focus:bg-white focus:border-emerald-700"
                  placeholder="Ej: Descuento Personal 25%"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="disc-form-type" className="block text-xs font-bold text-slate-700 mb-1">Tipo de Descuento</label>
                  <select
                    id="disc-form-type"
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3 py-2 text-xs font-bold text-slate-900 focus:bg-white focus:border-emerald-700 cursor-pointer"
                  >
                    <option value="percentage">Porcentual (%)</option>
                    <option value="fixed">Monto Fijo ($)</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="disc-form-value" className="block text-xs font-bold text-slate-700 mb-1">
                    Valor ({formType === 'percentage' ? '%' : '$'})
                  </label>
                  <input
                    id="disc-form-value"
                    type="number"
                    step={formType === 'percentage' ? 1 : 0.5}
                    min={1}
                    max={formType === 'percentage' ? 100 : 500}
                    required
                    value={formValue}
                    onChange={(e) => setFormValue(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-500 rounded-xl px-3 py-2 text-xs font-mono font-bold text-slate-900 focus:bg-white focus:border-emerald-700"
                  />
                </div>
              </div>

              <fieldset className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2.5">
                <legend className="px-1.5 text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Reglas de autorización y protección
                </legend>
                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="authCheck"
                    checked={formRequiresAuth}
                    onChange={(e) => setFormRequiresAuth(e.target.checked)}
                    className="w-6 h-6 rounded accent-emerald-700 border-slate-500 cursor-pointer"
                  />
                  <label htmlFor="authCheck" className="text-xs font-bold text-slate-800 cursor-pointer">
                    Requiere PIN de Supervisor / Gerente
                  </label>
                </div>

                <div className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    id="respectCheck"
                    checked={formRespectNonDisc}
                    onChange={(e) => setFormRespectNonDisc(e.target.checked)}
                    className="w-6 h-6 rounded accent-emerald-700 border-slate-500 cursor-pointer"
                  />
                  <label htmlFor="respectCheck" className="text-xs font-bold text-slate-800 cursor-pointer">
                    Respetar Platillos/Menús sin Descuento Permitido
                  </label>
                </div>
              </fieldset>

              <div className="flex items-center gap-2.5 pt-1">
                <input
                  type="checkbox"
                  id="activeCheck"
                  checked={formIsActive}
                  onChange={(e) => setFormIsActive(e.target.checked)}
                  className="w-6 h-6 rounded accent-emerald-700 border-slate-500 cursor-pointer"
                />
                <label htmlFor="activeCheck" className="text-xs font-bold text-slate-800 cursor-pointer">
                  Regla de Descuento Habilitada en POS
                </label>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 min-h-9 border border-slate-500 text-xs font-semibold text-slate-800 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 min-h-9 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer transition"
                >
                  Guardar Regla
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
