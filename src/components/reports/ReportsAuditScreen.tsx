/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import {
  BarChart3,
  TrendingUp,
  Clock,
  PieChart,
  ShieldCheck,
  UtensilsCrossed,
  Bike,
  ShoppingBag,
  Search,
  Receipt,
} from 'lucide-react';

export const ReportsAuditScreen: React.FC = () => {
  const { auditLogs, historicalInvoices, setCurrentScreen } = useRestaurant();
  const [selectedAuditFilter, setSelectedAuditFilter] = useState<string>('todos');
  const [auditSearch, setAuditSearch] = useState<string>('');

  const hourlyData = [
    { hour: '11:00 - 13:00', amount: 320, orders: 12, percentage: 35 },
    { hour: '13:00 - 15:00 (Pico)', amount: 980, orders: 34, percentage: 95 },
    { hour: '15:00 - 18:00', amount: 240, orders: 8, percentage: 25 },
    { hour: '18:00 - 20:00', amount: 560, orders: 19, percentage: 55 },
    { hour: '20:00 - 22:00 (Pico)', amount: 1150, orders: 41, percentage: 100 },
    { hour: '22:00 - 00:00', amount: 380, orders: 14, percentage: 40 },
  ];

  const channelData = [
    { channel: 'MESA (Salón & Terraza)', amount: 1850.50, orders: 58, color: 'bg-emerald-600', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { channel: 'PLATAFORMAS (Delivery)', amount: 1120.00, orders: 39, color: 'bg-amber-500', icon: <Bike className="w-4 h-4" /> },
    { channel: 'LLEVAR (Take Out)', amount: 660.00, orders: 24, color: 'bg-sky-600', icon: <ShoppingBag className="w-4 h-4" /> },
  ];

  const totalChannelSales = channelData.reduce((acc, c) => acc + c.amount, 0);

  const filteredLogs = auditLogs.filter((log) => {
    if (selectedAuditFilter !== 'todos' && log.action !== selectedAuditFilter) return false;
    if (auditSearch.trim()) {
      const q = auditSearch.toLowerCase();
      return (
        log.description.toLowerCase().includes(q) ||
        log.userName.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="flex-1 bg-slate-50 flex flex-col p-3 sm:p-6 select-none font-sans overflow-y-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-700" aria-hidden="true"></span>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight">
              Reportes & Auditoría Gerencial (Elena - Gerente)
            </h1>
          </div>
          <p className="text-xs text-slate-600 mt-0.5">
            Análisis de ventas por franja horaria, rendimiento omnicanal y bitácora de auditoría (CU-10, CU-13).
          </p>
        </div>

        {/* Actions & Date range badge */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setCurrentScreen('cashier')}
            className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-700 text-emerald-800 px-3 py-1.5 min-h-9 rounded-xl text-xs font-bold shadow-2xs transition flex items-center gap-1.5 cursor-pointer active:scale-95"
            title="Ir al módulo de Facturas Históricas"
          >
            <Receipt className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            <span>Facturas Históricas ({historicalInvoices.length})</span>
          </button>
          <div className="bg-white border border-slate-300 px-3 py-1.5 rounded-xl text-xs font-mono text-slate-700 shadow-2xs">
            Jornada Operativa: <strong className="text-emerald-700">Hoy ({new Date().toLocaleDateString()})</strong>
          </div>
        </div>
      </div>

      {/* Top 3 KPI Cards */}
      <section aria-label="Resumen de ventas e indicadores" className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-600 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Venta Total Facturada</span>
            <TrendingUp className="w-4 h-4 text-emerald-700" aria-hidden="true" />
          </div>
          <div className="text-2xl font-black text-emerald-700 font-mono">
            ${totalChannelSales.toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-600 block mt-1">+14.2% vs misma jornada semana anterior</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-600 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Total de Órdenes</span>
            <UtensilsCrossed className="w-4 h-4 text-sky-700" aria-hidden="true" />
          </div>
          <div className="text-2xl font-black text-slate-900 font-mono">
            121 comandas
          </div>
          <span className="text-[10px] text-slate-600 block mt-1">58 salón • 39 delivery • 24 llevar</span>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
          <div className="flex items-center justify-between text-slate-600 text-xs mb-1">
            <span className="font-semibold uppercase tracking-wider">Ticket Promedio</span>
            <BarChart3 className="w-4 h-4 text-amber-700" aria-hidden="true" />
          </div>
          <div className="text-2xl font-black text-amber-800 font-mono">
            ${(totalChannelSales / 121).toFixed(2)}
          </div>
          <span className="text-[10px] text-slate-600 block mt-1">Salón ($31.90) | Delivery ($28.70)</span>
        </div>
      </section>

      {/* Charts Grid: Hourly Breakdown & Channel Performance */}
      <section aria-label="Análisis de ventas por franja horaria y canal" className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
        {/* Left: Ventas por Franja Horaria (Cols 7) */}
        <div className="lg:col-span-7 bg-white border border-slate-300 rounded-2xl p-5 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <h2 className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              VENTAS POR FRANJA HORARIA (Picos de Demanda)
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono text-slate-700">
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-900 border border-emerald-300 px-1.5 py-0.5 rounded font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true" />
                Alta ≥80%
              </span>
              <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-950 border border-amber-300 px-1.5 py-0.5 rounded font-bold">
                <span className="w-2 h-2 rounded-full bg-amber-700" aria-hidden="true" />
                Media 50–79%
              </span>
              <span className="inline-flex items-center gap-1 bg-sky-50 text-sky-900 border border-sky-300 px-1.5 py-0.5 rounded font-bold">
                <span className="w-2 h-2 rounded-full bg-sky-700" aria-hidden="true" />
                Normal &lt;50%
              </span>
            </div>
          </div>

          <div className="space-y-3">
            {hourlyData.map((slot, idx) => {
              const tierLabel =
                slot.percentage >= 80
                  ? 'Demanda alta'
                  : slot.percentage >= 50
                  ? 'Demanda media'
                  : 'Demanda normal';
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex flex-wrap justify-between gap-2 text-xs font-mono">
                    <span className="text-slate-800 font-medium">{slot.hour}</span>
                    <span className="text-slate-900 font-bold">
                      ${slot.amount.toFixed(2)}{' '}
                      <span className="text-slate-600 font-normal">
                        ({slot.orders} pedidos · {slot.percentage}% · {tierLabel})
                      </span>
                    </span>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${slot.hour}: ${slot.percentage}% (${tierLabel})`}
                    aria-valuenow={slot.percentage}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="w-full h-3 bg-slate-200 rounded-full overflow-hidden border border-slate-400"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        slot.percentage >= 80 ? 'bg-emerald-700' : slot.percentage >= 50 ? 'bg-amber-700' : 'bg-sky-700'
                      }`}
                      style={{ width: `${slot.percentage}%` }}
                    ></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Ventas por Canal (Cols 5) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-300 rounded-2xl p-5 shadow-sm">
            <h2 className="text-xs font-mono font-bold text-slate-800 uppercase tracking-wider mb-3 flex items-center gap-2">
              <PieChart className="w-4 h-4 text-sky-700" aria-hidden="true" />
              VENTAS POR CANAL DE VENTA
            </h2>

            <div className="space-y-3">
              {channelData.map((ch, i) => {
                const pct = Math.round((ch.amount / totalChannelSales) * 100);
                return (
                  <div key={i} className="p-3 bg-slate-50 rounded-xl border border-slate-200 shadow-2xs">
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2 text-slate-900 font-bold">
                        <span className="text-slate-700" aria-hidden="true">{ch.icon}</span>
                        <span>{ch.channel}</span>
                      </div>
                      <span className="font-mono text-emerald-700 font-bold">${ch.amount.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-600">
                      <span>{ch.orders} órdenes</span>
                      <span className="font-mono font-bold text-slate-800">{pct}% del total</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Bitácora de Auditoría (Audit Trail) */}
      <section aria-label="Bitácora inmutable de auditoría" className="mt-6 bg-white border border-slate-300 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-4 border-b border-slate-200 gap-3">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" aria-hidden="true" />
            <div>
              <h2 className="text-xs font-mono font-bold text-slate-900 uppercase tracking-wider block">
                BITÁCORA INMUTABLE DE AUDITORÍA (AUDIT TRAIL)
              </h2>
              <p className="text-[11px] text-slate-600">
                Trazabilidad de cancelaciones, descuentos otorgados, apertura/cierre de turnos y eliminación de ítems.
              </p>
            </div>
          </div>

          {/* Filter and Search */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-56">
              <label htmlFor="audit-search-input" className="sr-only">
                Buscar evento en bitácora de auditoría
              </label>
              <Search className="w-3.5 h-3.5 text-slate-600 absolute left-2.5 top-2.5" aria-hidden="true" />
              <input
                id="audit-search-input"
                type="text"
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder="Buscar evento..."
                className="w-full min-h-8 bg-slate-50 border border-slate-500 rounded-lg pl-8 pr-3 py-1.5 text-xs text-slate-900 placeholder:text-slate-600 focus:bg-white focus:border-emerald-700 shadow-2xs"
              />
            </div>

            <label htmlFor="audit-action-filter" className="sr-only">
              Filtrar por tipo de acción crítica
            </label>
            <select
              id="audit-action-filter"
              value={selectedAuditFilter}
              onChange={(e) => setSelectedAuditFilter(e.target.value)}
              className="min-h-8 bg-slate-50 border border-slate-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:bg-white focus:border-emerald-700 shadow-2xs cursor-pointer"
            >
              <option value="todos">Todas las acciones</option>
              <option value="APLICAR_DESCUENTO">Descuentos</option>
              <option value="ELIMINAR_ITEM">Eliminación Ítems</option>
              <option value="CORTE_CAJA">Cortes de Caja</option>
              <option value="UNIR_MESAS">Unión de Mesas</option>
              <option value="CREAR_ORDEN">Comandas</option>
            </select>
          </div>
        </div>

        {/* Audit Log Table */}
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <caption className="sr-only">
              Bitácora inmutable de auditoría de operaciones críticas
            </caption>
            <thead>
              <tr className="border-b border-slate-200 text-[10px] font-mono uppercase text-slate-700 bg-slate-50">
                <th scope="col" className="py-2.5 px-3">Hora</th>
                <th scope="col" className="py-2.5 px-3">Usuario Responsable</th>
                <th scope="col" className="py-2.5 px-3">Acción Crítica</th>
                <th scope="col" className="py-2.5 px-3">Detalle / Descripción</th>
                <th scope="col" className="py-2.5 px-3">Supervisor Autorizador</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-600 font-sans">
                    No se encontraron registros que coincidan con el filtro aplicado.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50/80 transition">
                    <th scope="row" className="py-2.5 px-3 text-slate-600 whitespace-nowrap text-left font-normal">
                      {log.timestamp}
                    </th>
                    <td className="py-2.5 px-3 text-slate-900 font-sans font-bold whitespace-nowrap">
                      {log.userName}{' '}
                      <span className="text-[10px] text-emerald-700 font-mono capitalize">
                        ({log.userRole})
                      </span>
                    </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${
                        log.action === 'APLICAR_DESCUENTO'
                          ? 'bg-amber-50 text-amber-900 border border-amber-300'
                          : log.action === 'ELIMINAR_ITEM'
                          ? 'bg-rose-50 text-rose-800 border border-rose-300'
                          : log.action === 'CORTE_CAJA' || log.action === 'CIERRE_CAJA'
                          ? 'bg-purple-50 text-purple-800 border border-purple-300'
                          : 'bg-slate-100 text-slate-800'
                      }`}
                    >
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-700 font-sans max-w-md">{log.description}</td>
                  <td className="py-2.5 px-3 text-emerald-700 font-sans whitespace-nowrap font-medium">
                    {log.supervisorName ? `✓ ${log.supervisorName}` : '-'}
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};
