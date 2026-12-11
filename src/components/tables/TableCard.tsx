/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Table, TableOrientation, TableSize, TableStatus } from '../../types/restaurant';
import { getTableDimensions } from './tableLayoutUtils';
import {
  ArrowRight,
  Bookmark,
  Calendar,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  Clock,
  GripVertical,
  Lock,
  Merge,
  Pencil,
  Phone,
  Receipt,
  Sparkles,
  Timer,
  Trash2,
  UserCheck,
  Users,
} from 'lucide-react';

export type NormalizedTableStatus = 'Available' | 'Occupied' | 'Cleaning' | 'Reserved';

export interface TableTimerInfo {
  elapsedMinutes: number;
  formatted: string;
  label: string;
  textClass: string;
  barColor: string;
  surfaceClass: string;
  alertLevel: 'prebill' | 'danger' | 'warning' | 'normal';
}

interface TableCardProps {
  table: Table;
  x: number;
  y: number;
  size: TableSize;
  orientation: TableOrientation;
  normStatus: NormalizedTableStatus;
  timerInfo: TableTimerInfo | null;
  currentUserName: string;
  isEditMode: boolean;
  isSelected: boolean;
  isDragging: boolean;
  isStatusMenuOpen: boolean;
  isSourceForMerge: boolean;
  isMergeModeActive: boolean;
  hasOpenAccount: boolean;
  layoutMode?: 'grid' | 'canvas';
  onCardClick: () => void;
  onPointerDownDrag: (e: React.PointerEvent<HTMLElement>) => void;
  onKeyMove: (dx: number, dy: number) => void;
  onSelectForEdit: () => void;
  onToggleStatusMenu: () => void;
  onChangeStatus: (newStatus: TableStatus) => void;
  onOpenReservationModal: (e: React.MouseEvent) => void;
  onStartMerge: (e: React.MouseEvent) => void;
  onOpenPreBill: (e: React.MouseEvent) => void;
  onOpenTableOrder: () => void;
  onCycleSize: (nextSize: TableSize) => void;
  onToggleOrientation: () => void;
  onEditDetails: () => void;
  onDeleteTable: () => void;
}

export const TableCard: React.FC<TableCardProps> = ({
  table,
  x,
  y,
  size,
  orientation,
  normStatus,
  timerInfo,
  currentUserName,
  isEditMode,
  isSelected,
  isDragging,
  isStatusMenuOpen,
  isSourceForMerge,
  isMergeModeActive,
  hasOpenAccount,
  layoutMode = 'grid',
  onCardClick,
  onPointerDownDrag,
  onKeyMove,
  onSelectForEdit,
  onToggleStatusMenu,
  onChangeStatus,
  onOpenReservationModal,
  onStartMerge,
  onOpenPreBill,
  onOpenTableOrder,
  onCycleSize,
  onToggleOrientation,
  onEditDetails,
  onDeleteTable,
}) => {
  const { width, height } = getTableDimensions();
  const isGridMode = layoutMode === 'grid';
  const isVertical = false;
  const isCompact = false;
  const isPreBill = table.status === 'precuenta';
  const displayName = table.name?.trim() || `Mesa ${table.number}`;

  const statusMeta = (() => {
    switch (normStatus) {
      case 'Available':
        return {
          label: 'Disponible',
          accentBar: 'bg-emerald-600',
          borderClass: 'bg-white border-slate-500 hover:border-emerald-700',
          badgeClass: 'bg-emerald-50 text-emerald-900 border-emerald-700 hover:bg-emerald-100',
          icon: <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" aria-hidden="true" />,
        };
      case 'Occupied':
        return {
          label: isPreBill ? 'Precuenta' : 'Ocupada',
          accentBar: isPreBill ? 'bg-purple-600' : 'bg-amber-500',
          borderClass: isPreBill
            ? 'bg-purple-50/25 border-purple-600 hover:border-purple-700'
            : 'bg-amber-50/25 border-amber-700 hover:border-amber-800',
          badgeClass: isPreBill
            ? 'bg-purple-50 text-purple-900 border-purple-700 hover:bg-purple-100'
            : 'bg-amber-50 text-amber-950 border-amber-700 hover:bg-amber-100',
          icon: isPreBill ? (
            <Receipt className="w-3.5 h-3.5 text-purple-700 shrink-0" aria-hidden="true" />
          ) : (
            <Users className="w-3.5 h-3.5 text-amber-800 shrink-0" aria-hidden="true" />
          ),
        };
      case 'Cleaning':
        return {
          label: 'Limpieza',
          accentBar: 'bg-sky-600',
          borderClass: 'bg-sky-50/25 border-sky-600 hover:border-sky-700',
          badgeClass: 'bg-sky-50 text-sky-900 border-sky-700 hover:bg-sky-100',
          icon: <Sparkles className="w-3.5 h-3.5 text-sky-700 shrink-0" aria-hidden="true" />,
        };
      case 'Reserved':
        return {
          label: 'Reservada',
          accentBar: 'bg-rose-600',
          borderClass: 'bg-rose-50/25 border-rose-600 hover:border-rose-700',
          badgeClass: 'bg-rose-50 text-rose-900 border-rose-700 hover:bg-rose-100',
          icon: <CalendarClock className="w-3.5 h-3.5 text-rose-700 shrink-0" aria-hidden="true" />,
        };
    }
  })();

  let containerBorder = statusMeta.borderClass;
  if (isEditMode) {
    containerBorder = isDragging
      ? 'bg-white border-emerald-700 ring-4 ring-emerald-500/25 shadow-2xl'
      : isSelected
      ? 'bg-white border-emerald-700 ring-2 ring-emerald-500/20 shadow-md'
      : 'bg-white border-slate-500 hover:border-emerald-700 shadow-xs';
  } else if (isSourceForMerge) {
    containerBorder = 'bg-amber-50 border-amber-700 ring-2 ring-amber-400/50 shadow-md';
  } else if (isMergeModeActive) {
    containerBorder =
      'bg-white border-dashed border-amber-700 hover:border-amber-800 hover:bg-amber-50/40 ring-2 ring-amber-400/25';
  }

  return (
    <article
      aria-label={`${displayName}, mesa número ${table.number}`}
      onPointerDown={isEditMode ? onPointerDownDrag : undefined}
      style={
        isGridMode
          ? { touchAction: 'auto' }
          : {
              left: `${x}px`,
              top: `${y}px`,
              width: `${width}px`,
              height: `${height}px`,
              touchAction: isEditMode ? 'none' : 'auto',
            }
      }
      className={`${
        isGridMode ? 'relative w-full h-[212px]' : 'absolute'
      } border-2 rounded-2xl flex flex-col justify-between overflow-visible select-none group ${
        isDragging ? 'z-30 cursor-grabbing transition-none' : isStatusMenuOpen ? 'z-30' : 'z-10 transition-shadow duration-150'
      } ${isEditMode ? 'cursor-grab active:cursor-grabbing' : 'hover:shadow-md'} ${containerBorder}`}
    >
      {/* Primary Card Trigger (Sibling to avoid nested interactive controls) */}
      <button
        type="button"
        aria-label={`${displayName}, número ${table.number}, ${table.seats} plazas, estado ${statusMeta.label}${
          isEditMode ? ', modo edición: usa flechas para mover' : ''
        }`}
        onClick={() => {
          if (isEditMode) {
            onSelectForEdit();
          } else {
            onCardClick();
          }
        }}
        onKeyDown={(e) => {
          if (!isEditMode) return;
          const step = e.shiftKey ? 36 : 12;
          if (e.key === 'ArrowRight') {
            e.preventDefault();
            onKeyMove(step, 0);
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onKeyMove(-step, 0);
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            onKeyMove(0, step);
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            onKeyMove(0, -step);
          }
        }}
        className={`absolute inset-0 z-0 rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-emerald-700 focus-visible:ring-offset-2 ${
          isEditMode ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
        }`}
      />

      {/* Top Status Structural Accent Strip */}
      <div className={`h-1.5 w-full rounded-t-[14px] shrink-0 pointer-events-none relative z-10 ${statusMeta.accentBar}`} />

      {/* Card Inner Content */}
      <div className={`flex-1 flex flex-col justify-between min-h-0 pointer-events-none relative z-10 ${isCompact ? 'p-2.5' : 'p-3'}`}>
        {/* Merge Prompt Banner */}
        {!isEditMode && isMergeModeActive && !isSourceForMerge && (
          <div className="mb-1.5 px-2 py-1 bg-amber-700 text-white rounded-lg text-[11px] font-bold flex items-center justify-center gap-1.5 shrink-0">
            <Merge className="w-3 h-3 shrink-0" aria-hidden="true" />
            <span className="truncate">Unir en esta mesa</span>
          </div>
        )}

        {/* Header Row: Identifier, Editable Name, Capacity & Status or Drag Handle */}
        <div
          className={`flex gap-2 ${
            isVertical ? 'flex-col items-stretch' : 'items-start justify-between'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {isEditMode && (
              <span
                className="text-slate-600 group-hover:text-emerald-700 shrink-0 -ml-0.5"
                aria-hidden="true"
              >
                <GripVertical className="w-4 h-4" />
              </span>
            )}
            <div
              className="min-w-10 h-9 px-1.5 text-sm rounded-xl bg-slate-100 border border-slate-300 flex items-center justify-center font-black text-slate-900 font-mono tabular-nums shrink-0"
              title={`ID único: ${table.id}`}
            >
              {table.number}
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-slate-900 text-xs leading-tight truncate">
                {displayName}
              </div>
              <div className="text-[11px] text-slate-600 font-medium flex items-center gap-1 mt-0.5 truncate tabular-nums">
                <Users className="w-3 h-3 text-slate-600 shrink-0" aria-hidden="true" />
                <span>{table.seats} plazas</span>
                <span aria-hidden="true" className="text-slate-500">·</span>
                <span className="font-mono text-[10px] text-slate-600">#{table.id.slice(-4)}</span>
              </div>
            </div>
          </div>

          {/* Right side: Quick Status Selector (Service Mode) OR Account Lock Tag (Edit Mode) */}
          {isEditMode ? (
            hasOpenAccount ? (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-300 text-[10px] font-semibold text-amber-950 shrink-0"
                title="Mesa con cuenta abierta"
              >
                <Lock className="w-3 h-3" aria-hidden="true" />
                <span>Cuenta abierta</span>
              </span>
            ) : null
          ) : (
            <div
              className={`relative shrink-0 pointer-events-auto ${isVertical ? 'self-start' : ''}`}
              onPointerDown={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={onToggleStatusMenu}
                aria-expanded={isStatusMenuOpen}
                aria-label={`Cambiar estado de ${displayName}, actual: ${statusMeta.label}`}
                className={`inline-flex items-center gap-1 px-2 py-1 min-h-7 rounded-lg text-[11px] font-bold border transition cursor-pointer whitespace-nowrap shrink-0 ${statusMeta.badgeClass}`}
              >
                {statusMeta.icon}
                <span>{statusMeta.label}</span>
                <ChevronDown className="w-3 h-3" aria-hidden="true" />
              </button>

              {isStatusMenuOpen && (
                <div className="absolute right-0 mt-1.5 w-44 bg-white border border-slate-500 rounded-xl shadow-xl py-1.5 z-40">
                  <div className="px-3 py-1 text-[10px] font-mono uppercase font-bold text-slate-700 border-b border-slate-100 mb-1">
                    Cambiar estado
                  </div>
                  <button
                    type="button"
                    onClick={() => onChangeStatus('libre')}
                    className={`w-full px-3 py-1.5 min-h-8 text-left text-xs font-semibold flex items-center gap-2 hover:bg-slate-50 cursor-pointer ${
                      normStatus === 'Available' ? 'text-emerald-900 bg-emerald-50 font-bold' : 'text-slate-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-emerald-600" aria-hidden="true" />
                    <span>Disponible</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeStatus('ocupada')}
                    className={`w-full px-3 py-1.5 min-h-8 text-left text-xs font-semibold flex items-center gap-2 hover:bg-slate-50 cursor-pointer ${
                      normStatus === 'Occupied' ? 'text-amber-950 bg-amber-50 font-bold' : 'text-slate-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-amber-500" aria-hidden="true" />
                    <span>Ocupada</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangeStatus('limpieza')}
                    className={`w-full px-3 py-1.5 min-h-8 text-left text-xs font-semibold flex items-center gap-2 hover:bg-slate-50 cursor-pointer ${
                      normStatus === 'Cleaning' ? 'text-sky-900 bg-sky-50 font-bold' : 'text-slate-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-sky-600" aria-hidden="true" />
                    <span>Limpieza</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenReservationModal}
                    className={`w-full px-3 py-1.5 min-h-8 text-left text-xs font-semibold flex items-center gap-2 hover:bg-slate-50 cursor-pointer ${
                      normStatus === 'Reserved' ? 'text-rose-900 bg-rose-50 font-bold' : 'text-slate-800'
                    }`}
                  >
                    <span className="w-2 h-2 rounded-full bg-rose-600" aria-hidden="true" />
                    <span>Reservada</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Middle Operational Body */}
        <div className="my-1.5 min-h-0 flex-1 flex flex-col justify-center">
          {normStatus === 'Occupied' && (
            <div className="space-y-1.5">
              {timerInfo && (
                <div
                  className={`px-2 py-1 rounded-lg border flex items-center justify-between gap-2 text-[11px] ${timerInfo.surfaceClass}`}
                  title={`Ocupada hace ${timerInfo.formatted} (${timerInfo.label})`}
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <Timer className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className={`font-mono font-bold tabular-nums ${timerInfo.textClass}`}>
                      {timerInfo.formatted}
                    </span>
                    {!isCompact && !isVertical && (
                      <span className="text-[10px] text-slate-700 truncate">· {timerInfo.label}</span>
                    )}
                  </div>
                  <div className="w-10 bg-slate-900/10 rounded-full h-1.5 overflow-hidden shrink-0" aria-hidden="true">
                    <div
                      className={`h-full ${timerInfo.barColor}`}
                      style={{
                        width: `${Math.min(100, Math.max(12, (timerInfo.elapsedMinutes / 90) * 100))}%`,
                      }}
                    />
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between text-[11px] text-slate-700 gap-2">
                <span className="flex items-center gap-1 truncate text-slate-700">
                  <UserCheck className="w-3 h-3 text-emerald-700 shrink-0" aria-hidden="true" />
                  <span className="truncate">{table.waiterName || currentUserName}</span>
                </span>
                <span className="font-mono text-slate-700 tabular-nums shrink-0 flex items-center gap-1">
                  <Clock className="w-3 h-3 text-slate-600" aria-hidden="true" />
                  {table.openedAt || '12:35'}
                </span>
              </div>

              <div className="flex items-baseline justify-between pt-1 border-t border-slate-200/80">
                <span className="text-[11px] font-medium text-slate-600">Acumulado</span>
                <span className="text-sm sm:text-base font-black text-emerald-800 font-mono tabular-nums">
                  ${(table.totalAmount || 0).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          {normStatus === 'Reserved' && (
            <div className="px-2.5 py-2 bg-rose-50/70 border border-rose-200 rounded-xl space-y-1 text-xs">
              <div className="flex items-center gap-1.5 text-rose-950 font-bold">
                <Bookmark className="w-3.5 h-3.5 text-rose-700 shrink-0" aria-hidden="true" />
                <span className="truncate">{table.reservationInfo?.customerName || 'Reserva registrada'}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-700 tabular-nums">
                <span className="flex items-center gap-1 font-mono">
                  <Calendar className="w-3 h-3 text-rose-700" aria-hidden="true" />
                  {table.reservationInfo?.time || '15:00'}
                </span>
                <span className="font-bold text-rose-900">
                  {table.reservationInfo?.partySize || table.seats} pers.
                </span>
              </div>
              {table.reservationInfo?.phone && !isCompact && (
                <div className="text-[10px] text-slate-600 flex items-center gap-1 font-mono truncate">
                  <Phone className="w-3 h-3 text-slate-600 shrink-0" aria-hidden="true" />
                  <span>{table.reservationInfo.phone}</span>
                </div>
              )}
            </div>
          )}

          {normStatus === 'Cleaning' && (
            <div className="py-2 px-2.5 text-center text-xs text-sky-900 bg-sky-50/70 rounded-xl border border-sky-200 flex flex-col items-center justify-center gap-0.5">
              <Sparkles className="w-4 h-4 text-sky-700" aria-hidden="true" />
              <span className="font-bold text-[11px]">En limpieza</span>
              {!isCompact && (
                <span className="text-[10px] text-slate-600">Preparando superficie</span>
              )}
            </div>
          )}

          {normStatus === 'Available' && (
            <div className="py-2 px-2.5 text-center text-[11px] text-slate-600 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              Lista para asignar comensales
            </div>
          )}
        </div>

        {/* Bottom Footer Controls */}
        <div
          className="pt-2 border-t border-slate-200/80 flex items-center justify-between gap-1.5 shrink-0 pointer-events-auto"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {isEditMode ? (
            <div className="w-full flex items-center justify-between gap-1.5">
              <span className="text-[11px] text-slate-600 font-medium truncate">
                Arrastra para ubicar
              </span>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={onEditDetails}
                  title="Editar nombre, número o capacidad"
                  aria-label={`Editar datos de ${displayName}`}
                  className="px-2 py-1 min-h-7 rounded-lg bg-slate-100 hover:bg-slate-200 border border-slate-500 text-slate-800 cursor-pointer transition inline-flex items-center gap-1 text-[11px] font-semibold"
                >
                  <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Editar</span>
                </button>
                <button
                  type="button"
                  onClick={onDeleteTable}
                  aria-disabled={hasOpenAccount || undefined}
                  title={
                    hasOpenAccount
                      ? 'No se puede eliminar: tiene cuenta abierta'
                      : 'Eliminar mesa'
                  }
                  aria-label={`Eliminar ${displayName}${hasOpenAccount ? ' (bloqueado: tiene cuenta abierta)' : ''}`}
                  className={`min-w-7 min-h-7 p-1.5 flex items-center justify-center rounded-lg border transition cursor-pointer ${
                    hasOpenAccount
                      ? 'bg-slate-100 border-slate-500 text-slate-700 hover:text-rose-800'
                      : 'bg-rose-50 hover:bg-rose-100 border-rose-600 text-rose-800'
                  }`}
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {normStatus === 'Occupied' && (
                <div className={`w-full flex items-center gap-1.5 ${isVertical && isCompact ? 'flex-wrap' : ''}`}>
                  <button
                    type="button"
                    onClick={onStartMerge}
                    aria-label={`Unir ${displayName} con otra mesa`}
                    title="Unir con otra mesa"
                    className="px-2 py-1.5 min-h-8 bg-slate-100 hover:bg-slate-200 border border-slate-500 rounded-lg text-slate-800 transition text-[11px] flex items-center gap-1 cursor-pointer font-semibold whitespace-nowrap shrink-0"
                  >
                    <Merge className="w-3.5 h-3.5" aria-hidden="true" />
                    {!isCompact && <span>Unir</span>}
                  </button>
                  <button
                    type="button"
                    onClick={onOpenPreBill}
                    aria-label={`Emitir precuenta de ${displayName}`}
                    title="Emitir precuenta"
                    className="px-2 py-1.5 min-h-8 bg-purple-50 hover:bg-purple-100 border border-purple-700 rounded-lg text-purple-900 transition text-[11px] flex items-center gap-1 font-bold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Receipt className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Precuenta</span>
                  </button>
                  <button
                    type="button"
                    onClick={onOpenTableOrder}
                    aria-label={`Abrir comanda de ${displayName}`}
                    className="ml-auto px-2.5 py-1.5 min-h-8 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold flex items-center gap-1 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Abrir</span>
                    <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </button>
                </div>
              )}

              {normStatus === 'Cleaning' && (
                <button
                  type="button"
                  onClick={() => onChangeStatus('libre')}
                  aria-label={`Marcar ${displayName} como disponible`}
                  className="w-full py-1.5 px-2 min-h-8 bg-sky-700 hover:bg-sky-800 text-white rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>Marcar disponible</span>
                </button>
              )}

              {normStatus === 'Reserved' && (
                <div className="w-full flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onChangeStatus('libre')}
                    aria-label={`Liberar reserva de ${displayName}`}
                    className="py-1.5 px-2.5 min-h-8 bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-500 rounded-lg text-[11px] font-semibold transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Liberar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onChangeStatus('ocupada');
                      onOpenTableOrder();
                    }}
                    aria-label={`Sentar comensales en ${displayName}`}
                    className="flex-1 py-1.5 px-2 min-h-8 bg-rose-700 hover:bg-rose-800 text-white rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>Sentar</span>
                    <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              )}

              {normStatus === 'Available' && (
                <div className="w-full flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onOpenTableOrder}
                    aria-label={`Ocupar ${displayName}`}
                    className="flex-1 py-1.5 px-2 min-h-8 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                  >
                    <span>Ocupar</span>
                    <ArrowRight className="w-3 h-3 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  );
};
