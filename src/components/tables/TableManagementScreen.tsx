/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAccessibleDialog } from '../common/useAccessibleDialog';
import { SkipLink } from '../common/SkipLink';
import { Salon, Table, TableOrientation, TableSize, TableStatus } from '../../types/restaurant';
import { TableCard, NormalizedTableStatus, TableTimerInfo } from './TableCard';
import {
  autoDistributeTables,
  CANVAS_PADDING,
  computeCanvasBounds,
  ensureNonOverlappingSalonTables,
  findFreePosition,
  getTableDimensions,
  getTableRect,
} from './tableLayoutUtils';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CalendarClock,
  Check,
  CheckCircle2,
  Filter,
  LayoutGrid,
  Maximize2,
  Merge,
  Move,
  Pencil,
  Plus,
  RotateCcw,
  Save,
  SlidersHorizontal,
  Timer,
  Trash2,
  Utensils,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface TableDraftSpatial {
  x: number;
  y: number;
  size: TableSize;
  orientation: TableOrientation;
}

export const TableManagementScreen: React.FC = () => {
  const {
    salons,
    tables,
    setTables,
    orders,
    openTableOrder,
    joinTables,
    currentUser,
    setShowPreBillModal,
    setSelectedTable,
    setActiveCartItems,
    setDiscountPercentage,
    setDiscountAuthorizedBy,
    showToast,
    addAuditLog,
    setCurrentScreen,
    addSalon,
    renameSalon,
    deleteSalon,
    hasTableOpenAccount,
    addTable,
    updateTableDetails,
    deleteTable,
    saveSalonLayout,
    resetAllTables,
  } = useRestaurant();

  const isManager = currentUser.role === 'gerente';

  const sortedSalons = useMemo(
    () => [...salons].sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
    [salons]
  );

  const [activeSalonId, setActiveSalonId] = useState<string>(() => sortedSalons[0]?.id || '');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'all' | NormalizedTableStatus>('all');
  const [mergingSourceTable, setMergingSourceTable] = useState<Table | null>(null);
  const [mergeConfirmTarget, setMergeConfirmTarget] = useState<Table | null>(null);
  const [openStatusMenuTableId, setOpenStatusMenuTableId] = useState<string | null>(null);

  // Floor Plan Edit & Viewport State
  const [isEditMode, setIsEditMode] = useState(false);

  useEffect(() => {
    if (!isManager && isEditMode) {
      setIsEditMode(false);
      setSelectedEditTableId(null);
    }
  }, [isManager, isEditMode]);
  const [selectedEditTableId, setSelectedEditTableId] = useState<string | null>(null);
  const [draftSpatialById, setDraftSpatialById] = useState<Record<string, TableDraftSpatial>>({});
  const [hasUnsavedLayout, setHasUnsavedLayout] = useState(false);
  const [zoom, setZoom] = useState<number>(1);

  const viewportRef = useRef<HTMLDivElement | null>(null);
  const [viewportSize, setViewportSize] = useState<{ width: number; height: number }>({
    width: 1080,
    height: 580,
  });

  // Pointer drag state (table drag & canvas pan)
  const [draggingState, setDraggingState] = useState<{
    tableId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    liveX: number;
    liveY: number;
  } | null>(null);

  const [panState, setPanState] = useState<{
    startClientX: number;
    startClientY: number;
    startScrollLeft: number;
    startScrollTop: number;
  } | null>(null);

  // Salon Create / Rename / Delete Modal State
  const [salonModalMode, setSalonModalMode] = useState<'create' | 'rename' | null>(null);
  const [salonTarget, setSalonTarget] = useState<Salon | null>(null);
  const [salonNameInput, setSalonNameInput] = useState('');
  const [salonFormError, setSalonFormError] = useState<string | null>(null);
  const [salonDeleteTarget, setSalonDeleteTarget] = useState<Salon | null>(null);
  const [salonDeleteError, setSalonDeleteError] = useState<string | null>(null);

  // Table Create / Edit / Delete Modal State
  const [tableModalMode, setTableModalMode] = useState<'create' | 'edit' | null>(null);
  const [editingTable, setEditingTable] = useState<Table | null>(null);
  const [tableNumInput, setTableNumInput] = useState<string>('1');
  const [tableNameInput, setTableNameInput] = useState<string>('');
  const [tableSeatsInput, setTableSeatsInput] = useState<number>(4);
  const [tableSizeInput, setTableSizeInput] = useState<TableSize>('medium');
  const [tableOrientationInput, setTableOrientationInput] = useState<TableOrientation>('horizontal');
  const [tableFormError, setTableFormError] = useState<string | null>(null);
  const [tableDeleteTarget, setTableDeleteTarget] = useState<Table | null>(null);
  const [tableDeleteError, setTableDeleteError] = useState<string | null>(null);

  // Reservation Dialog State
  const [reservationModalTable, setReservationModalTable] = useState<Table | null>(null);
  const [resCustomerName, setResCustomerName] = useState('');
  const [resTime, setResTime] = useState('14:30');
  const [resPartySize, setResPartySize] = useState(4);
  const [resPhone, setResPhone] = useState('');

  const reservationDialogRef = useAccessibleDialog(Boolean(reservationModalTable), () =>
    setReservationModalTable(null)
  );
  const mergeDialogRef = useAccessibleDialog(
    Boolean(mergingSourceTable && mergeConfirmTarget),
    () => setMergeConfirmTarget(null)
  );
  const salonModalRef = useAccessibleDialog(Boolean(salonModalMode), () => setSalonModalMode(null));
  const salonDeleteRef = useAccessibleDialog(Boolean(salonDeleteTarget), () => {
    setSalonDeleteTarget(null);
    setSalonDeleteError(null);
  });
  const tableModalRef = useAccessibleDialog(Boolean(tableModalMode), () => setTableModalMode(null));
  const tableDeleteRef = useAccessibleDialog(Boolean(tableDeleteTarget), () => {
    setTableDeleteTarget(null);
    setTableDeleteError(null);
  });

  // Ensure activeSalonId stays valid as salons are dynamically added/deleted
  useEffect(() => {
    if (sortedSalons.length === 0) {
      if (activeSalonId !== '') setActiveSalonId('');
      return;
    }
    const exists = sortedSalons.some((s) => s.id === activeSalonId);
    if (!exists) {
      setActiveSalonId(sortedSalons[0].id);
    }
  }, [sortedSalons, activeSalonId]);

  const activeSalon = useMemo(
    () => sortedSalons.find((s) => s.id === activeSalonId) || null,
    [sortedSalons, activeSalonId]
  );

  // Live auto-refresh for table timer indicators (every 30 seconds)
  const [, setTick] = useState(0);
  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => t + 1);
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  // Measure floor viewport dimensions so auto-distribution adapts dynamically
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const measure = () => {
      setViewportSize({
        width: Math.max(640, el.clientWidth),
        height: Math.max(440, el.clientHeight),
      });
    };
    measure();
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(measure);
      obs.observe(el);
      return () => obs.disconnect();
    }
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [sortedSalons.length]);

  // Normalize status helper
  const getNormalizedStatus = (table: Table): NormalizedTableStatus => {
    if (table.status === 'libre' || table.status === 'Available') return 'Available';
    if (table.status === 'limpieza' || table.status === 'Cleaning') return 'Cleaning';
    if (table.status === 'reservada' || table.status === 'Reserved') return 'Reserved';
    return 'Occupied';
  };

  // Timer helper
  const getTableTimerInfo = (table: Table): TableTimerInfo | null => {
    const norm = getNormalizedStatus(table);
    if (norm !== 'Occupied') return null;

    let elapsedMinutes = 0;
    if (table.openedAt) {
      const parts = table.openedAt.split(':');
      if (parts.length >= 2) {
        const openedH = parseInt(parts[0], 10);
        const openedM = parseInt(parts[1], 10);
        const now = new Date();
        const nowMinutes = now.getHours() * 60 + now.getMinutes();
        const openMinutes = openedH * 60 + openedM;
        let diff = nowMinutes - openMinutes;
        if (diff < 0) diff += 24 * 60;
        elapsedMinutes = diff;
      }
    }

    if (isNaN(elapsedMinutes) || elapsedMinutes <= 0) {
      elapsedMinutes = ((table.number * 17) % 70) + 14;
    }

    const isPreBill = table.status === 'precuenta';
    const formatted =
      elapsedMinutes >= 60
        ? `${Math.floor(elapsedMinutes / 60)}h ${elapsedMinutes % 60}m`
        : `${elapsedMinutes} min`;

    if (isPreBill) {
      return {
        elapsedMinutes,
        formatted,
        label: 'En precuenta',
        surfaceClass: 'bg-purple-50 border-purple-200 text-purple-900',
        textClass: 'text-purple-900',
        barColor: 'bg-purple-600',
        alertLevel: 'prebill',
      };
    }

    if (elapsedMinutes > 60) {
      return {
        elapsedMinutes,
        formatted,
        label: 'Tiempo excedido',
        surfaceClass: 'bg-rose-50 border-rose-300 text-rose-950',
        textClass: 'text-rose-900',
        barColor: 'bg-rose-600',
        alertLevel: 'danger',
      };
    }

    if (elapsedMinutes >= 35) {
      return {
        elapsedMinutes,
        formatted,
        label: 'Tiempo estándar',
        surfaceClass: 'bg-amber-50 border-amber-200 text-amber-950',
        textClass: 'text-amber-900',
        barColor: 'bg-amber-500',
        alertLevel: 'warning',
      };
    }

    return {
      elapsedMinutes,
      formatted,
      label: 'Servicio activo',
      surfaceClass: 'bg-emerald-50 border-emerald-200 text-emerald-950',
      textClass: 'text-emerald-900',
      barColor: 'bg-emerald-600',
      alertLevel: 'normal',
    };
  };

  // Tables in active salon guaranteed non-overlapping
  const rawSalonTables = useMemo(
    () => tables.filter((t) => t.salonId === activeSalonId),
    [tables, activeSalonId]
  );

  // Merge saved positions with uncommitted draft coordinates/sizes/orientations
  const resolvedSalonTables = useMemo(() => {
    const merged = rawSalonTables.map((t) => {
      const draft = draftSpatialById[t.id];
      if (!draft) return t;
      return {
        ...t,
        x: draft.x,
        y: draft.y,
        size: draft.size,
        orientation: draft.orientation,
      };
    });
    return ensureNonOverlappingSalonTables(merged, viewportSize.width);
  }, [rawSalonTables, draftSpatialById, viewportSize.width]);

  const filteredSalonTables = useMemo(() => {
    const base =
      isEditMode || selectedStatusFilter === 'all'
        ? resolvedSalonTables
        : resolvedSalonTables.filter((t) => getNormalizedStatus(t) === selectedStatusFilter);
    return [...base].sort((a, b) => a.number - b.number);
  }, [resolvedSalonTables, isEditMode, selectedStatusFilter]);

  const canvasBounds = useMemo(
    () => computeCanvasBounds(filteredSalonTables, viewportSize.width, viewportSize.height),
    [filteredSalonTables, viewportSize]
  );

  // Salon-wide operational counts
  const countAvailable = rawSalonTables.filter((t) => getNormalizedStatus(t) === 'Available').length;
  const countOccupied = rawSalonTables.filter((t) => getNormalizedStatus(t) === 'Occupied').length;
  const countCleaning = rawSalonTables.filter((t) => getNormalizedStatus(t) === 'Cleaning').length;
  const countReserved = rawSalonTables.filter((t) => getNormalizedStatus(t) === 'Reserved').length;

  const occupiedTables = rawSalonTables.filter((t) => getNormalizedStatus(t) === 'Occupied');
  const countFresh = occupiedTables.filter((t) => (getTableTimerInfo(t)?.elapsedMinutes || 0) < 35).length;
  const countMid = occupiedTables.filter((t) => {
    const mins = getTableTimerInfo(t)?.elapsedMinutes || 0;
    return mins >= 35 && mins <= 60;
  }).length;
  const countProlonged = occupiedTables.filter(
    (t) => (getTableTimerInfo(t)?.elapsedMinutes || 0) > 60
  ).length;

  const getTableOrder = (table: Table | null) => {
    if (!table) return null;
    return orders.find(
      (o) =>
        (o.tableId === table.id || (table.currentOrderId && o.id === table.currentOrderId)) &&
        ['abierta', 'en_cocina', 'lista_para_servir', 'en_precuenta'].includes(o.status)
    );
  };

  // --- POINTER DRAG & PAN HANDLERS ---
  useEffect(() => {
    if (!draggingState) return;

    const handlePointerMove = (e: PointerEvent) => {
      const dx = (e.clientX - draggingState.startClientX) / zoom;
      const dy = (e.clientY - draggingState.startClientY) / zoom;
      const liveX = Math.max(CANVAS_PADDING, Math.round(draggingState.origX + dx));
      const liveY = Math.max(CANVAS_PADDING, Math.round(draggingState.origY + dy));
      setDraggingState((prev) => (prev ? { ...prev, liveX, liveY } : null));
    };

    const handlePointerUp = (e: PointerEvent) => {
      const dx = (e.clientX - draggingState.startClientX) / zoom;
      const dy = (e.clientY - draggingState.startClientY) / zoom;
      const targetX = draggingState.origX + dx;
      const targetY = draggingState.origY + dy;

      const draggedTable = resolvedSalonTables.find((t) => t.id === draggingState.tableId);
      if (draggedTable) {
        const size: TableSize = draggedTable.size || 'medium';
        const orientation: TableOrientation = draggedTable.orientation || 'horizontal';
        const { width, height } = getTableDimensions(size, orientation);
        const otherRects = resolvedSalonTables
          .filter((t) => t.id !== draggedTable.id)
          .map((t, idx) => getTableRect(t, idx));

        const resolved = findFreePosition(
          targetX,
          targetY,
          width,
          height,
          otherRects,
          canvasBounds.width
        );

        setDraftSpatialById((prev) => ({
          ...prev,
          [draggedTable.id]: {
            x: resolved.x,
            y: resolved.y,
            size,
            orientation,
          },
        }));
        setHasUnsavedLayout(true);
      }

      setDraggingState(null);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [draggingState, zoom, resolvedSalonTables, canvasBounds.width]);

  useEffect(() => {
    if (!panState) return;
    const handlePointerMove = (e: PointerEvent) => {
      const el = viewportRef.current;
      if (!el) return;
      el.scrollLeft = panState.startScrollLeft - (e.clientX - panState.startClientX);
      el.scrollTop = panState.startScrollTop - (e.clientY - panState.startClientY);
    };
    const handlePointerUp = () => setPanState(null);

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [panState]);

  const handleStartTableDrag = (e: React.PointerEvent<HTMLElement>, table: Table) => {
    if (!isEditMode || e.button !== 0) return;
    e.stopPropagation();
    const rect = getTableRect(table);
    setSelectedEditTableId(table.id);
    setDraggingState({
      tableId: table.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: rect.x,
      origY: rect.y,
      liveX: rect.x,
      liveY: rect.y,
    });
  };

  const handleKeyMoveTable = (table: Table, dx: number, dy: number) => {
    const size: TableSize = table.size || 'medium';
    const orientation: TableOrientation = table.orientation || 'horizontal';
    const { width, height } = getTableDimensions(size, orientation);
    const current = getTableRect(table);
    const otherRects = resolvedSalonTables
      .filter((t) => t.id !== table.id)
      .map((t, idx) => getTableRect(t, idx));
    const resolved = findFreePosition(
      current.x + dx,
      current.y + dy,
      width,
      height,
      otherRects,
      canvasBounds.width
    );
    setDraftSpatialById((prev) => ({
      ...prev,
      [table.id]: {
        x: resolved.x,
        y: resolved.y,
        size,
        orientation,
      },
    }));
    setHasUnsavedLayout(true);
  };

  const handleUpdateDraftSpatial = (
    table: Table,
    nextSize: TableSize,
    nextOrientation: TableOrientation
  ) => {
    const { width, height } = getTableDimensions(nextSize, nextOrientation);
    const current = getTableRect(table);
    const otherRects = resolvedSalonTables
      .filter((t) => t.id !== table.id)
      .map((t, idx) => getTableRect(t, idx));
    const resolved = findFreePosition(
      current.x,
      current.y,
      width,
      height,
      otherRects,
      canvasBounds.width
    );
    setDraftSpatialById((prev) => ({
      ...prev,
      [table.id]: {
        x: resolved.x,
        y: resolved.y,
        size: nextSize,
        orientation: nextOrientation,
      },
    }));
    setHasUnsavedLayout(true);
  };

  const handleAutoDistribute = () => {
    if (!activeSalon) return;
    const distributed = autoDistributeTables(resolvedSalonTables, viewportSize.width);
    setDraftSpatialById((prev) => {
      const next = { ...prev };
      distributed.forEach((t) => {
        next[t.id] = {
          x: t.x ?? CANVAS_PADDING,
          y: t.y ?? CANVAS_PADDING,
          size: t.size || 'medium',
          orientation: t.orientation || 'horizontal',
        };
      });
      return next;
    });
    setHasUnsavedLayout(true);
    showToast(`Mesas de ${activeSalon.name} redistribuidas sin superposiciones`);
  };

  const handleSaveLayout = () => {
    if (!activeSalon) return;
    const payload = resolvedSalonTables.map((t, idx) => {
      const rect = getTableRect(t, idx);
      return {
        id: t.id,
        x: rect.x,
        y: rect.y,
        size: t.size || ('medium' as TableSize),
        orientation: t.orientation || ('horizontal' as TableOrientation),
      };
    });
    saveSalonLayout(activeSalon.id, payload);
    setDraftSpatialById((prev) => {
      const copy = { ...prev };
      resolvedSalonTables.forEach((t) => {
        delete copy[t.id];
      });
      return copy;
    });
    setHasUnsavedLayout(false);
  };

  const handleDiscardLayout = () => {
    setDraftSpatialById({});
    setHasUnsavedLayout(false);
    setSelectedEditTableId(null);
    showToast('Cambios de distribución descartados');
  };

  const handleExitEditMode = () => {
    if (hasUnsavedLayout && activeSalon) {
      handleSaveLayout();
    }
    setIsEditMode(false);
    setSelectedEditTableId(null);
  };

  const handleFitZoom = () => {
    if (filteredSalonTables.length === 0) {
      setZoom(1);
      return;
    }
    const contentBounds = computeCanvasBounds(filteredSalonTables, 400, 300);
    const scaleX = (viewportSize.width - 24) / contentBounds.width;
    const scaleY = (viewportSize.height - 24) / contentBounds.height;
    const fit = Math.min(1, Math.max(0.5, Math.floor(Math.min(scaleX, scaleY) * 20) / 20));
    setZoom(fit);
  };

  // --- SERVICE MODE TABLE ACTIONS ---
  const handleTableClick = (table: Table) => {
    if (mergingSourceTable) {
      if (mergingSourceTable.id === table.id) {
        setMergingSourceTable(null);
        showToast('Unión de mesas cancelada');
        return;
      }
      setMergeConfirmTarget(table);
      return;
    }

    const norm = getNormalizedStatus(table);
    if (norm === 'Cleaning') {
      showToast(
        `${table.name || `Mesa ${table.number}`} está en limpieza. Pulsa "Marcar disponible" al terminar.`
      );
      return;
    }
    openTableOrder(table);
  };

  const handleStartMerge = (e: React.MouseEvent, table: Table) => {
    e.stopPropagation();
    if (mergingSourceTable) {
      if (mergingSourceTable.id === table.id) {
        setMergingSourceTable(null);
        showToast('Unión de mesas cancelada');
        return;
      }
      setMergeConfirmTarget(table);
      return;
    }
    setMergingSourceTable(table);
    showToast(`Selecciona la mesa destino para unir con ${table.name || `Mesa ${table.number}`}`);
  };

  const handleOpenPreBill = (e: React.MouseEvent, table: Table) => {
    e.stopPropagation();
    setSelectedTable(table);
    const existingOrder = getTableOrder(table);
    if (existingOrder) {
      setActiveCartItems([...existingOrder.items]);
      setDiscountPercentage(existingOrder.discountPercentage || 0);
      setDiscountAuthorizedBy(existingOrder.discountAuthorizedBy || null);
    }
    setShowPreBillModal(true);
  };

  const handleChangeStatus = (
    tableId: string,
    newStatus: TableStatus,
    customReservation?: Table['reservationInfo']
  ) => {
    setTables((prev) =>
      prev.map((t) => {
        if (t.id === tableId) {
          const updated: Table = { ...t, status: newStatus };
          if (newStatus === 'libre' || newStatus === 'Available') {
            updated.totalAmount = undefined;
            updated.currentOrderId = undefined;
            updated.openedAt = undefined;
            updated.reservationInfo = undefined;
          } else if (newStatus === 'reservada' || newStatus === 'Reserved') {
            updated.reservationInfo = customReservation || {
              customerName: 'Cliente reservado',
              time: '15:00',
              partySize: t.seats,
            };
          } else if (newStatus === 'limpieza' || newStatus === 'Cleaning') {
            updated.totalAmount = undefined;
            updated.currentOrderId = undefined;
            updated.openedAt = undefined;
            updated.reservationInfo = undefined;
          }
          return updated;
        }
        return t;
      })
    );

    setOpenStatusMenuTableId(null);
    const targetTable = tables.find((t) => t.id === tableId);
    const statusLabel =
      newStatus === 'libre' || newStatus === 'Available'
        ? 'Disponible'
        : newStatus === 'ocupada' || newStatus === 'Occupied'
        ? 'Ocupada'
        : newStatus === 'limpieza' || newStatus === 'Cleaning'
        ? 'Limpieza'
        : 'Reservada';

    showToast(`${targetTable?.name || `Mesa ${targetTable?.number || ''}`} actualizada a ${statusLabel}`);
    addAuditLog(
      'CAMBIAR_ESTADO_MESA',
      `${targetTable?.name || `Mesa ${targetTable?.number}`} cambió a ${statusLabel}`
    );
  };

  const handleOpenReservationModal = (e: React.MouseEvent, table: Table) => {
    e.stopPropagation();
    setReservationModalTable(table);
    setResCustomerName('');
    setResTime('15:00');
    setResPartySize(table.seats);
    setResPhone('');
    setOpenStatusMenuTableId(null);
  };

  const handleSaveReservation = () => {
    if (!reservationModalTable) return;
    handleChangeStatus(reservationModalTable.id, 'reservada', {
      customerName:
        resCustomerName.trim() ||
        `Reserva ${reservationModalTable.name || `Mesa ${reservationModalTable.number}`}`,
      time: resTime,
      partySize: resPartySize || reservationModalTable.seats,
      phone: resPhone.trim() || undefined,
    });
    setReservationModalTable(null);
  };

  // --- SALON CRUD MODAL HANDLERS ---
  const openCreateSalonModal = () => {
    if (!isManager) return;
    setSalonTarget(null);
    setSalonNameInput('');
    setSalonFormError(null);
    setSalonModalMode('create');
  };

  const openRenameSalonModal = (salon: Salon) => {
    if (!isManager) return;
    setSalonTarget(salon);
    setSalonNameInput(salon.name);
    setSalonFormError(null);
    setSalonModalMode('rename');
  };

  const handleSubmitSalonModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isManager) return;
    if (salonModalMode === 'create') {
      const res = addSalon(salonNameInput);
      if (!res.ok) {
        setSalonFormError(res.reason || 'No se pudo crear el salón.');
        return;
      }
      if (res.salon) {
        setActiveSalonId(res.salon.id);
      }
      setSalonModalMode(null);
    } else if (salonModalMode === 'rename' && salonTarget) {
      const res = renameSalon(salonTarget.id, salonNameInput);
      if (!res.ok) {
        setSalonFormError(res.reason || 'No se pudo actualizar el salón.');
        return;
      }
      setSalonModalMode(null);
    }
  };

  const handleConfirmDeleteSalon = () => {
    if (!isManager || !salonDeleteTarget) return;
    const res = deleteSalon(salonDeleteTarget.id);
    if (!res.ok) {
      setSalonDeleteError(res.reason || 'No se pudo eliminar el salón.');
      return;
    }
    setSalonDeleteTarget(null);
    setSalonDeleteError(null);
  };

  // --- TABLE CRUD MODAL HANDLERS ---
  const getNextSuggestedTableNumber = () => {
    const usedNumbers = new Set(tables.map((t) => t.number));
    if (activeSalon) {
      const salonNums = tables
        .filter((t) => t.salonId === activeSalon.id)
        .map((t) => t.number || 0);
      let candidate =
        salonNums.length > 0
          ? Math.max(...salonNums) + 1
          : activeSalon.id === 'salon-1'
          ? 101
          : activeSalon.id === 'salon-2'
          ? 201
          : activeSalon.id === 'salon-3'
          ? 302
          : (sortedSalons.findIndex((s) => s.id === activeSalon.id) + 1) * 100 + 1;
      while (usedNumbers.has(candidate)) {
        candidate += 1;
      }
      return candidate;
    }
    const maxNum = tables.reduce((acc, t) => Math.max(acc, t.number || 0), 0);
    return maxNum + 1;
  };

  const openCreateTableModal = () => {
    const nextNum = getNextSuggestedTableNumber();
    setEditingTable(null);
    setTableNumInput(String(nextNum));
    setTableNameInput(`Mesa ${nextNum}`);
    setTableSeatsInput(4);
    setTableSizeInput('medium');
    setTableOrientationInput('horizontal');
    setTableFormError(null);
    setTableModalMode('create');
  };

  const openEditTableModal = (table: Table) => {
    const draft = draftSpatialById[table.id];
    setEditingTable(table);
    setTableNumInput(String(table.number));
    setTableNameInput(table.name?.trim() || `Mesa ${table.number}`);
    setTableSeatsInput(table.seats);
    setTableSizeInput(draft?.size || table.size || 'medium');
    setTableOrientationInput(draft?.orientation || table.orientation || 'horizontal');
    setTableFormError(null);
    setTableModalMode('edit');
  };

  const handleSubmitTableModal = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedNum = Number(tableNumInput);
    if (!Number.isFinite(parsedNum) || parsedNum <= 0) {
      setTableFormError('Ingresa un número de mesa válido mayor a 0.');
      return;
    }

    if (tableModalMode === 'create') {
      if (!activeSalon) {
        setTableFormError('Primero crea o selecciona un salón.');
        return;
      }
      const res = addTable({
        salonId: activeSalon.id,
        number: parsedNum,
        name: tableNameInput,
        seats: tableSeatsInput,
        size: tableSizeInput,
        orientation: tableOrientationInput,
      });
      if (!res.ok) {
        setTableFormError(res.reason || 'No se pudo agregar la mesa.');
        return;
      }
      setTableModalMode(null);
    } else if (tableModalMode === 'edit' && editingTable) {
      const res = updateTableDetails(editingTable.id, {
        number: parsedNum,
        name: tableNameInput,
        seats: tableSeatsInput,
        size: tableSizeInput,
        orientation: tableOrientationInput,
      });
      if (!res.ok) {
        setTableFormError(res.reason || 'No se pudo actualizar la mesa.');
        return;
      }
      setDraftSpatialById((prev) => {
        if (!prev[editingTable.id]) return prev;
        const copy = { ...prev };
        delete copy[editingTable.id];
        return copy;
      });
      setTableModalMode(null);
    }
  };

  const handleRequestDeleteTable = (table: Table) => {
    if (hasTableOpenAccount(table)) {
      showToast(
        `No puedes eliminar ${table.name || `Mesa ${table.number}`}: tiene una cuenta abierta.`
      );
      return;
    }
    setTableDeleteTarget(table);
    setTableDeleteError(null);
  };

  const handleConfirmDeleteTable = () => {
    if (!tableDeleteTarget) return;
    const res = deleteTable(tableDeleteTarget.id);
    if (!res.ok) {
      setTableDeleteError(res.reason || 'No se pudo eliminar la mesa.');
      return;
    }
    setTableDeleteTarget(null);
    setTableDeleteError(null);
    if (selectedEditTableId === tableDeleteTarget.id) {
      setSelectedEditTableId(null);
    }
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col p-3 sm:p-5 select-none font-sans min-h-0 overflow-hidden">
      {/* Top Bar */}
      <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between pb-3.5 border-b border-slate-200 gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setCurrentScreen('channel_select')}
            className="px-3 py-2 min-h-9 rounded-xl bg-white border border-slate-500 hover:bg-slate-100 text-slate-800 transition flex items-center gap-1.5 text-xs font-bold shadow-2xs cursor-pointer whitespace-nowrap shrink-0"
            title="Volver a selección de canales"
          >
            <ArrowLeft className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <span className="hidden sm:inline">Canales</span>
          </button>
          <div>
            <h1 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              Gestión de Salón y Mesas
            </h1>
            <p className="text-xs text-slate-600 mt-0.5">
              {isEditMode
                ? 'Modo edición de plano · Arrastra las mesas libremente para organizarlas y guarda la distribución.'
                : 'Mapa operativo dinámico por salón con seguimiento en tiempo real.'}
            </p>
          </div>
        </div>

        {/* Right Controls: Filters in Service Mode vs Layout Actions in Edit Mode */}
        <div className="flex flex-wrap items-center gap-2 text-xs w-full xl:w-auto xl:justify-end">
          <SkipLink targetId="table-floor-canvas" label="Saltar al plano de mesas" inline />
          {!isEditMode ? (
            <>
              <button
                type="button"
                onClick={() => setSelectedStatusFilter('all')}
                className={`px-3 py-1.5 min-h-8 rounded-xl font-bold transition flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 ${
                  selectedStatusFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-800 border-slate-500 hover:bg-slate-100'
                }`}
              >
                <Filter className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="tabular-nums">Todos ({rawSalonTables.length})</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedStatusFilter(
                    selectedStatusFilter === 'Available' ? 'all' : 'Available'
                  )
                }
                className={`px-3 py-1.5 min-h-8 rounded-xl font-bold transition flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  selectedStatusFilter === 'Available'
                    ? 'bg-emerald-700 text-white border-emerald-700'
                    : 'bg-emerald-50 text-emerald-900 border-emerald-600 hover:bg-emerald-100'
                }`}
              >
                <span>Disponibles ({countAvailable})</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedStatusFilter(selectedStatusFilter === 'Occupied' ? 'all' : 'Occupied')
                }
                className={`px-3 py-1.5 min-h-8 rounded-xl font-bold transition flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  selectedStatusFilter === 'Occupied'
                    ? 'bg-amber-700 text-white border-amber-700'
                    : 'bg-amber-50 text-amber-950 border-amber-600 hover:bg-amber-100'
                }`}
              >
                <span>Ocupadas ({countOccupied})</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedStatusFilter(selectedStatusFilter === 'Cleaning' ? 'all' : 'Cleaning')
                }
                className={`px-3 py-1.5 min-h-8 rounded-xl font-bold transition flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  selectedStatusFilter === 'Cleaning'
                    ? 'bg-sky-700 text-white border-sky-700'
                    : 'bg-sky-50 text-sky-900 border-sky-600 hover:bg-sky-100'
                }`}
              >
                <span>Limpieza ({countCleaning})</span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setSelectedStatusFilter(selectedStatusFilter === 'Reserved' ? 'all' : 'Reserved')
                }
                className={`px-3 py-1.5 min-h-8 rounded-xl font-bold transition flex items-center gap-1.5 border cursor-pointer whitespace-nowrap shrink-0 tabular-nums ${
                  selectedStatusFilter === 'Reserved'
                    ? 'bg-rose-700 text-white border-rose-700'
                    : 'bg-rose-50 text-rose-900 border-rose-600 hover:bg-rose-100'
                }`}
              >
                <span>Reservadas ({countReserved})</span>
              </button>

              {countOccupied > 0 && (
                <div className="hidden 2xl:flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-[11px] font-mono text-slate-700 tabular-nums">
                  <Timer className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
                  <span className="text-emerald-800 font-bold">&lt;35m ({countFresh})</span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-amber-800 font-bold">35-60m ({countMid})</span>
                  {countProlonged > 0 && (
                    <>
                      <span aria-hidden="true" className="text-slate-300">·</span>
                      <span className="text-rose-800 font-black">&gt;60m ({countProlonged})</span>
                    </>
                  )}
                </div>
              )}

              {isManager && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      if (!isManager) return;
                      setOpenStatusMenuTableId(null);
                      setMergingSourceTable(null);
                      setSelectedStatusFilter('all');
                      resetAllTables();
                    }}
                    disabled={tables.every((t) => getNormalizedStatus(t) === 'Available')}
                    className="px-3.5 py-2 min-h-9 rounded-xl bg-white border border-slate-500 hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                    title="Reiniciar todas las mesas a estado disponible"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
                    <span>Reiniciar mesas</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!isManager) return;
                      setOpenStatusMenuTableId(null);
                      setMergingSourceTable(null);
                      setIsEditMode(true);
                    }}
                    className="px-3.5 py-2 min-h-9 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 shadow-2xs"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Editar distribución</span>
                  </button>
                </>
              )}
            </>
          ) : (
            <>
              {activeSalon && (
                <>
                  <button
                    type="button"
                    onClick={openCreateTableModal}
                    className="px-3 py-2 min-h-9 rounded-xl bg-white border border-slate-500 hover:bg-slate-100 text-slate-900 font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                    <span>Agregar mesa</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAutoDistribute}
                    disabled={resolvedSalonTables.length === 0}
                    className="px-3 py-2 min-h-9 rounded-xl bg-white border border-slate-500 hover:bg-slate-100 disabled:opacity-50 text-slate-900 font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                    title="Reordenar automáticamente las mesas manteniendo espacios libres y sin superposiciones"
                  >
                    <LayoutGrid className="w-4 h-4 text-slate-700" aria-hidden="true" />
                    <span>Auto-distribuir</span>
                  </button>

                  {hasUnsavedLayout && (
                    <button
                      type="button"
                      onClick={handleDiscardLayout}
                      className="px-3 py-2 min-h-9 rounded-xl bg-white border border-slate-500 hover:bg-slate-100 text-slate-800 font-semibold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Descartar</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={handleSaveLayout}
                    className={`px-3.5 py-2 min-h-9 rounded-xl font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0 shadow-xs ${
                      hasUnsavedLayout
                        ? 'bg-emerald-700 hover:bg-emerald-800 text-white'
                        : 'bg-emerald-50 border border-emerald-600 text-emerald-900 hover:bg-emerald-100'
                    }`}
                  >
                    <Save className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Guardar distribución</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={handleExitEditMode}
                className="px-3.5 py-2 min-h-9 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold flex items-center gap-1.5 transition cursor-pointer whitespace-nowrap shrink-0"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Finalizar edición</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Merge Mode Banner */}
      {mergingSourceTable && (
        <div className="mt-3 p-3 bg-amber-50 border border-amber-300 rounded-xl flex items-center justify-between text-amber-950 text-xs shrink-0">
          <div className="flex items-center gap-2">
            <Merge className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
            <span>
              <strong>Modo unión activo:</strong> Origen{' '}
              <strong>{mergingSourceTable.name || `Mesa ${mergingSourceTable.number}`}</strong>.
              Selecciona la mesa destino para consolidar las cuentas.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setMergingSourceTable(null)}
            className="px-3 py-1.5 min-h-8 bg-amber-700 hover:bg-amber-800 text-white rounded-lg font-bold transition cursor-pointer whitespace-nowrap shrink-0"
          >
            Cancelar
          </button>
        </div>
      )}

      {/* Dynamic Salon Tabs Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 mt-3 border-b border-slate-300 pb-2.5 shrink-0">
        <div className="flex items-center gap-2 overflow-x-auto pb-0.5 flex-1 min-w-0">
          <div
            role="tablist"
            aria-label="Salones del restaurante"
            className="flex items-center gap-2 shrink-0"
          >
            {sortedSalons.map((salon) => {
              const isActive = salon.id === activeSalonId;
              const salonCount = tables.filter((t) => t.salonId === salon.id).length;
              return (
                <button
                  key={salon.id}
                  id={`salon-tab-${salon.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="table-floor-canvas"
                  onClick={() => {
                    setActiveSalonId(salon.id);
                    setOpenStatusMenuTableId(null);
                    setSelectedEditTableId(null);
                  }}
                  className={`px-3.5 py-2 min-h-9 rounded-xl border text-xs sm:text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap transition shrink-0 ${
                    isActive
                      ? 'bg-emerald-700 border-emerald-700 text-white shadow-xs'
                      : 'bg-white border-slate-500 text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <span>{salon.name}</span>
                  <span
                    className={`text-[11px] font-mono tabular-nums ${
                      isActive ? 'text-emerald-100' : 'text-slate-600'
                    }`}
                  >
                    {salonCount}
                  </span>
                </button>
              );
            })}
          </div>

          {isManager && (
            <div
              role="group"
              aria-label="Acciones de salón"
              className="flex items-center gap-1.5 shrink-0"
            >
              {activeSalon && (
                <>
                  <button
                    type="button"
                    onClick={() => openRenameSalonModal(activeSalon)}
                    title={`Editar nombre de ${activeSalon.name}`}
                    aria-label={`Editar nombre de ${activeSalon.name}`}
                    className="min-w-9 min-h-9 px-2 rounded-xl border border-slate-500 bg-white text-slate-800 hover:bg-slate-100 cursor-pointer transition flex items-center justify-center"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSalonDeleteTarget(activeSalon);
                      setSalonDeleteError(null);
                    }}
                    title={`Eliminar ${activeSalon.name}`}
                    aria-label={`Eliminar ${activeSalon.name}`}
                    className="min-w-9 min-h-9 px-2 rounded-xl border border-rose-600 bg-white text-rose-800 hover:bg-rose-50 cursor-pointer transition flex items-center justify-center"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={openCreateSalonModal}
                className="px-3 py-2 min-h-9 rounded-xl border border-dashed border-slate-500 bg-white hover:bg-slate-100 text-slate-800 text-xs font-bold flex items-center gap-1.5 cursor-pointer transition whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                <span>Nuevo salón</span>
              </button>
            </div>
          )}
        </div>

        {/* Zoom & Quick Floor Controls (Edit Mode Canvas) */}
        {isEditMode && activeSalon && (
          <div className="hidden md:flex items-center gap-1.5 bg-white border border-slate-500 rounded-xl px-2 py-1 shrink-0">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
              title="Alejar vista"
              aria-label="Alejar zoom del plano"
              className="min-w-8 min-h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-800 cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="text-[11px] font-mono font-bold text-slate-800 w-11 text-center tabular-nums">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
              title="Acercar vista"
              aria-label="Acercar zoom del plano"
              className="min-w-8 min-h-8 flex items-center justify-center rounded-lg hover:bg-slate-100 text-slate-800 cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleFitZoom}
              title="Ajustar todas las mesas a la pantalla"
              className="px-2.5 py-1 min-h-8 rounded-lg hover:bg-slate-100 text-[11px] font-bold text-slate-800 flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Maximize2 className="w-3 h-3" aria-hidden="true" />
              <span>Ajustar</span>
            </button>
          </div>
        )}
      </div>

      {/* Main Dynamic Floor Viewport */}
      <section
        id="table-floor-canvas"
        role={activeSalon ? 'tabpanel' : undefined}
        aria-labelledby={activeSalon ? `salon-tab-${activeSalon.id}` : undefined}
        aria-label={!activeSalon ? 'Plano de salones y mesas' : undefined}
        tabIndex={-1}
        className="flex-1 mt-3 flex flex-col min-h-0 relative outline-none"
      >
      {!activeSalon ? (
        <div className="flex-1 mt-1 bg-white border border-slate-200 rounded-2xl flex flex-col items-center justify-center p-8 text-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3">
            <LayoutGrid className="w-6 h-6 text-emerald-700" aria-hidden="true" />
          </div>
          <h2 className="text-base font-bold text-slate-900">No hay salones configurados</h2>
          <p className="text-xs text-slate-600 mt-1 max-w-sm">
            {isManager
              ? 'Crea el primer salón para comenzar a agregar mesas y organizar la distribución libremente.'
              : 'Solicita a un gerente configurar el primer salón para comenzar a operar mesas.'}
          </p>
          {isManager && (
            <button
              type="button"
              onClick={openCreateSalonModal}
              className="mt-4 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Crear primer salón</span>
            </button>
          )}
        </div>
      ) : (
        <div className="flex-1 flex flex-col min-h-0 relative">
          <h2 className="sr-only">
            Plano interactivo de mesas: {activeSalon.name}
          </h2>
          {/* Edit Mode Operational Hint Bar */}
          {isEditMode && (
            <div className="mb-2.5 px-3 py-2 bg-slate-900 text-white rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
              <div className="flex items-center gap-2">
                <Move className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                <span>
                  Arrastra cualquier mesa o usa las flechas del teclado para moverla libremente sin superposiciones.
                </span>
              </div>
              {hasUnsavedLayout && (
                <span className="font-mono text-[11px] text-amber-300 font-bold whitespace-nowrap">
                  Cambios pendientes por guardar
                </span>
              )}
            </div>
          )}

          {/* Scrollable & Pannable Scaled Floor Area */}
          <div
            ref={viewportRef}
            onPointerDown={(e) => {
              if (e.target === e.currentTarget || (e.target as HTMLElement).dataset.floorBackdrop === 'true') {
                const el = viewportRef.current;
                if (!el) return;
                setOpenStatusMenuTableId(null);
                setSelectedEditTableId(null);
                setPanState({
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  startScrollLeft: el.scrollLeft,
                  startScrollTop: el.scrollTop,
                });
              }
            }}
            className={`flex-1 overflow-auto rounded-2xl border border-slate-200 bg-white relative min-h-[360px] ${
              panState ? 'cursor-grabbing' : 'cursor-default'
            }`}
          >
            {filteredSalonTables.length === 0 ? (
              <div className="w-full h-full min-h-[340px] flex flex-col items-center justify-center p-8 text-center">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center mb-3">
                  <Utensils className="w-6 h-6 text-slate-600" aria-hidden="true" />
                </div>
                <h2 className="text-base font-bold text-slate-900">
                  {rawSalonTables.length === 0
                    ? `${activeSalon.name} aún no tiene mesas`
                    : 'Ninguna mesa coincide con el filtro actual'}
                </h2>
                <p className="text-xs text-slate-600 mt-1 max-w-sm">
                  {rawSalonTables.length === 0
                    ? 'Agrega tantas mesas como necesites para este salón y ubícalas libremente en el plano.'
                    : 'Cambia el filtro de estado para visualizar las demás mesas del salón.'}
                </p>
                {rawSalonTables.length === 0 ? (
                  <button
                    type="button"
                    onClick={openCreateTableModal}
                    className="mt-4 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Agregar primera mesa</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedStatusFilter('all')}
                    className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Mostrar todas las mesas
                  </button>
                )}
              </div>
            ) : !isEditMode ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 p-5">
                {filteredSalonTables.map((table) => (
                  <TableCard
                    key={table.id}
                    layoutMode="grid"
                    table={table}
                    x={0}
                    y={0}
                    size="medium"
                    orientation="horizontal"
                    normStatus={getNormalizedStatus(table)}
                    timerInfo={getTableTimerInfo(table)}
                    currentUserName={currentUser.name}
                    isEditMode={false}
                    isSelected={false}
                    isDragging={false}
                    isStatusMenuOpen={openStatusMenuTableId === table.id}
                    isSourceForMerge={mergingSourceTable?.id === table.id}
                    isMergeModeActive={Boolean(mergingSourceTable)}
                    hasOpenAccount={hasTableOpenAccount(table)}
                    onCardClick={() => handleTableClick(table)}
                    onPointerDownDrag={() => {}}
                    onKeyMove={() => {}}
                    onSelectForEdit={() => {}}
                    onToggleStatusMenu={() =>
                      setOpenStatusMenuTableId((prev) => (prev === table.id ? null : table.id))
                    }
                    onChangeStatus={(nextStatus) => handleChangeStatus(table.id, nextStatus)}
                    onOpenReservationModal={(e) => handleOpenReservationModal(e, table)}
                    onStartMerge={(e) => handleStartMerge(e, table)}
                    onOpenPreBill={(e) => handleOpenPreBill(e, table)}
                    onOpenTableOrder={() => openTableOrder(table)}
                    onCycleSize={() => {}}
                    onToggleOrientation={() => {}}
                    onEditDetails={() => openEditTableModal(table)}
                    onDeleteTable={() => handleRequestDeleteTable(table)}
                  />
                ))}
              </div>
            ) : (
              <div
                style={{
                  width: `${Math.ceil(canvasBounds.width * zoom)}px`,
                  height: `${Math.ceil(canvasBounds.height * zoom)}px`,
                }}
                className="relative"
              >
                <div
                  data-floor-backdrop="true"
                  style={{
                    width: `${canvasBounds.width}px`,
                    height: `${canvasBounds.height}px`,
                    transform: `scale(${zoom})`,
                    transformOrigin: 'top left',
                    backgroundImage: 'radial-gradient(circle, #cbd5e1 1.25px, transparent 1.25px)',
                    backgroundSize: '24px 24px',
                  }}
                  className="relative bg-slate-50/40"
                >
                  {filteredSalonTables.map((table) => {
                    const isDraggingThis = draggingState?.tableId === table.id;
                    const rect = getTableRect(table);
                    const renderX = isDraggingThis ? draggingState.liveX : rect.x;
                    const renderY = isDraggingThis ? draggingState.liveY : rect.y;

                    return (
                      <TableCard
                        key={table.id}
                        layoutMode="canvas"
                        table={table}
                        x={renderX}
                        y={renderY}
                        size="medium"
                        orientation="horizontal"
                        normStatus={getNormalizedStatus(table)}
                        timerInfo={getTableTimerInfo(table)}
                        currentUserName={currentUser.name}
                        isEditMode={isEditMode}
                        isSelected={selectedEditTableId === table.id}
                        isDragging={isDraggingThis}
                        isStatusMenuOpen={openStatusMenuTableId === table.id}
                        isSourceForMerge={mergingSourceTable?.id === table.id}
                        isMergeModeActive={Boolean(mergingSourceTable)}
                        hasOpenAccount={hasTableOpenAccount(table)}
                        onCardClick={() => handleTableClick(table)}
                        onPointerDownDrag={(e) => handleStartTableDrag(e, table)}
                        onKeyMove={(dx, dy) => handleKeyMoveTable(table, dx, dy)}
                        onSelectForEdit={() => setSelectedEditTableId(table.id)}
                        onToggleStatusMenu={() =>
                          setOpenStatusMenuTableId((prev) => (prev === table.id ? null : table.id))
                        }
                        onChangeStatus={(nextStatus) => handleChangeStatus(table.id, nextStatus)}
                        onOpenReservationModal={(e) => handleOpenReservationModal(e, table)}
                        onStartMerge={(e) => handleStartMerge(e, table)}
                        onOpenPreBill={(e) => handleOpenPreBill(e, table)}
                        onOpenTableOrder={() => openTableOrder(table)}
                        onCycleSize={(nextSize) =>
                          handleUpdateDraftSpatial(
                            table,
                            nextSize,
                            table.orientation || 'horizontal'
                          )
                        }
                        onToggleOrientation={() =>
                          handleUpdateDraftSpatial(
                            table,
                            table.size || 'medium',
                            (table.orientation || 'horizontal') === 'horizontal'
                              ? 'vertical'
                              : 'horizontal'
                          )
                        }
                        onEditDetails={() => openEditTableModal(table)}
                        onDeleteTable={() => handleRequestDeleteTable(table)}
                      />
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Mobile Zoom Controls (Edit Mode Canvas) */}
          {isEditMode && (
          <div className="md:hidden flex items-center justify-between gap-2 mt-2 px-3 py-1.5 bg-white border border-slate-500 rounded-xl text-xs shrink-0">
            <span className="text-slate-700 font-medium">Zoom del plano</span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.5, +(z - 0.1).toFixed(2)))}
                aria-label="Alejar zoom"
                className="min-w-8 min-h-8 flex items-center justify-center rounded-lg bg-slate-100 border border-slate-500 text-slate-800 cursor-pointer"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="font-mono font-bold w-11 text-center tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.1).toFixed(2)))}
                aria-label="Acercar zoom"
                className="min-w-8 min-h-8 flex items-center justify-center rounded-lg bg-slate-100 border border-slate-500 text-slate-800 cursor-pointer"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleFitZoom}
                className="px-2.5 py-1 min-h-8 rounded-lg bg-slate-900 text-white font-bold text-[11px] cursor-pointer"
              >
                Ajustar
              </button>
            </div>
          </div>
          )}
        </div>
      )}
      </section>

      {/* Salon Create / Rename Modal */}
      {salonModalMode && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setSalonModalMode(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            ref={salonModalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="salon-modal-title"
            tabIndex={-1}
            className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden outline-none"
          >
            <form onSubmit={handleSubmitSalonModal}>
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-3.5 flex items-center justify-between">
                <h2 id="salon-modal-title" className="font-bold text-slate-900 text-sm">
                  {salonModalMode === 'create' ? 'Crear nuevo salón' : 'Renombrar salón'}
                </h2>
                <button
                  type="button"
                  aria-label="Cerrar modal de salón"
                  onClick={() => setSalonModalMode(null)}
                  className="min-w-8 min-h-8 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-xs">
                <div>
                  <label htmlFor="salon-name-input" className="font-bold text-slate-800 block mb-1">
                    Nombre del salón
                  </label>
                  <input
                    id="salon-name-input"
                    type="text"
                    autoFocus
                    aria-invalid={Boolean(salonFormError)}
                    aria-describedby={salonFormError ? 'salon-form-error' : undefined}
                    placeholder="Ej. Jardín Posterior, Salón VIP, Barra Alta"
                    value={salonNameInput}
                    onChange={(e) => {
                      setSalonNameInput(e.target.value);
                      setSalonFormError(null);
                    }}
                    className="w-full border border-slate-500 rounded-xl px-3 py-2.5 text-slate-900 placeholder-slate-600 font-medium focus-visible:border-emerald-700 outline-none"
                  />
                </div>

                {salonFormError && (
                  <div
                    id="salon-form-error"
                    role="alert"
                    className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{salonFormError}</span>
                  </div>
                )}
              </div>

              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSalonModalMode(null)}
                  className="px-3.5 py-2 min-h-9 rounded-xl border border-slate-500 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-9 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  {salonModalMode === 'create' ? 'Crear salón' : 'Guardar nombre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Salon Delete Confirmation / Active-Ops Guard Modal */}
      {salonDeleteTarget && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setSalonDeleteTarget(null);
              setSalonDeleteError(null);
            }
          }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            ref={salonDeleteRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="salon-delete-title"
            tabIndex={-1}
            className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden outline-none"
          >
            <div className="bg-rose-50 border-b border-rose-100 px-4 py-3.5 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-700" aria-hidden="true" />
                <h2 id="salon-delete-title" className="font-bold text-slate-900 text-sm">
                  Eliminar salón "{salonDeleteTarget.name}"
                </h2>
              </div>
              <button
                type="button"
                aria-label="Cerrar confirmación"
                onClick={() => {
                  setSalonDeleteTarget(null);
                  setSalonDeleteError(null);
                }}
                className="min-w-8 min-h-8 flex items-center justify-center rounded-lg text-slate-700 hover:bg-rose-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs text-slate-700">
              <p>
                Esta acción eliminará el salón y sus mesas sin servicio activo. Si alguna mesa tiene
                comandas abiertas o reservas activas, el sistema impedirá eliminarlo.
              </p>
              {salonDeleteError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{salonDeleteError}</span>
                </div>
              )}
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setSalonDeleteTarget(null);
                  setSalonDeleteError(null);
                }}
                className="px-3.5 py-2 min-h-9 rounded-xl border border-slate-500 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteSalon}
                className="px-4 py-2 min-h-9 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Sí, eliminar salón
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Table Create / Edit Modal */}
      {tableModalMode && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setTableModalMode(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            ref={tableModalRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="table-modal-title"
            tabIndex={-1}
            className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden outline-none"
          >
            <form onSubmit={handleSubmitTableModal}>
              <div className="bg-slate-50 border-b border-slate-200 px-4 py-3.5 flex items-center justify-between">
                <div>
                  <h2 id="table-modal-title" className="font-bold text-slate-900 text-sm">
                    {tableModalMode === 'create'
                      ? `Agregar mesa en ${activeSalon?.name || 'salón'}`
                      : `Editar ${editingTable?.name || `Mesa ${editingTable?.number}`}`}
                  </h2>
                  {editingTable && (
                    <p className="text-[11px] font-mono text-slate-600 mt-0.5">
                      ID único: {editingTable.id}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  aria-label="Cerrar modal de mesa"
                  onClick={() => setTableModalMode(null)}
                  className="min-w-8 min-h-8 flex items-center justify-center rounded-lg text-slate-700 hover:bg-slate-200 cursor-pointer"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="p-4 space-y-3 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="table-number-input" className="font-bold text-slate-800 block mb-1">
                      Número único
                    </label>
                    <input
                      id="table-number-input"
                      type="number"
                      min={1}
                      required
                      value={tableNumInput}
                      onChange={(e) => {
                        setTableNumInput(e.target.value);
                        setTableFormError(null);
                      }}
                      className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold focus-visible:border-emerald-700 outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="table-seats-input" className="font-bold text-slate-800 block mb-1">
                      Capacidad (plazas)
                    </label>
                    <input
                      id="table-seats-input"
                      type="number"
                      min={1}
                      max={30}
                      required
                      value={tableSeatsInput}
                      onChange={(e) => setTableSeatsInput(Number(e.target.value))}
                      className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 font-mono font-bold focus-visible:border-emerald-700 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="table-name-input" className="font-bold text-slate-800 block mb-1">
                    Nombre o etiqueta visible
                  </label>
                  <input
                    id="table-name-input"
                    type="text"
                    placeholder="Ej. Mesa Ventana, VIP 1, Barra Sur"
                    value={tableNameInput}
                    onChange={(e) => {
                      setTableNameInput(e.target.value);
                      setTableFormError(null);
                    }}
                    className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-600 font-medium focus-visible:border-emerald-700 outline-none"
                  />
                </div>

                {tableFormError && (
                  <div
                    id="table-form-error"
                    role="alert"
                    className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-start gap-2"
                  >
                    <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{tableFormError}</span>
                  </div>
                )}
              </div>

              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setTableModalMode(null)}
                  className="px-3.5 py-2 min-h-9 rounded-xl border border-slate-500 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-9 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold cursor-pointer"
                >
                  {tableModalMode === 'create' ? 'Agregar mesa' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Table Delete Confirmation Modal */}
      {tableDeleteTarget && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setTableDeleteTarget(null);
              setTableDeleteError(null);
            }
          }}
          className="fixed inset-0 z-50 bg-slate-900/45 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            ref={tableDeleteRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="table-delete-title"
            tabIndex={-1}
            className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden outline-none"
          >
            <div className="bg-rose-50 border-b border-rose-100 px-4 py-3.5 flex items-center justify-between">
              <h2 id="table-delete-title" className="font-bold text-slate-900 text-sm">
                Eliminar {tableDeleteTarget.name || `Mesa ${tableDeleteTarget.number}`}
              </h2>
              <button
                type="button"
                aria-label="Cerrar confirmación de eliminación"
                onClick={() => {
                  setTableDeleteTarget(null);
                  setTableDeleteError(null);
                }}
                className="min-w-8 min-h-8 flex items-center justify-center rounded-lg text-slate-700 hover:bg-rose-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 space-y-3 text-xs text-slate-700">
              <p>
                ¿Seguro que deseas eliminar{' '}
                <strong>
                  {tableDeleteTarget.name || `Mesa ${tableDeleteTarget.number}`} (#
                  {tableDeleteTarget.number})
                </strong>{' '}
                del salón {tableDeleteTarget.salonName}?
              </p>
              {tableDeleteError && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-300 text-rose-900 font-semibold flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-700 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{tableDeleteError}</span>
                </div>
              )}
            </div>

            <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setTableDeleteTarget(null);
                  setTableDeleteError(null);
                }}
                className="px-3.5 py-2 min-h-9 rounded-xl border border-slate-500 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-200 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteTable}
                className="px-4 py-2 min-h-9 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Sí, eliminar mesa
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reservation Dialog Modal */}
      {reservationModalTable && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setReservationModalTable(null);
          }}
          className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
        >
          <div
            ref={reservationDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="reservation-modal-title"
            tabIndex={-1}
            className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl overflow-hidden flex flex-col outline-none"
          >
            <div className="bg-rose-50 border-b border-rose-100 p-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-5 h-5 text-rose-700" aria-hidden="true" />
                <h2 id="reservation-modal-title" className="font-bold text-slate-900 text-sm">
                  Reservar {reservationModalTable.name || `Mesa ${reservationModalTable.number}`}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Cerrar modal de reserva"
                onClick={() => setReservationModalTable(null)}
                className="min-w-8 min-h-8 flex items-center justify-center text-slate-600 hover:text-slate-900 rounded-lg hover:bg-rose-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveReservation();
              }}
            >
              <div className="p-4 space-y-3 text-xs">
                <div>
                  <label htmlFor="res-customer-name" className="font-bold text-slate-800 block mb-1">
                    Nombre del cliente / reserva
                  </label>
                  <input
                    id="res-customer-name"
                    type="text"
                    placeholder="Ej. Familia Rodríguez o Cena Corporativa"
                    value={resCustomerName}
                    onChange={(e) => setResCustomerName(e.target.value)}
                    className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-600 font-medium focus-visible:border-rose-700"
                  />
                </div>

                <fieldset className="grid grid-cols-2 gap-2">
                  <legend className="sr-only">Horario y cantidad de comensales</legend>
                  <div>
                    <label htmlFor="res-time" className="font-bold text-slate-800 block mb-1">
                      Hora de reserva
                    </label>
                    <input
                      id="res-time"
                      type="time"
                      value={resTime}
                      onChange={(e) => setResTime(e.target.value)}
                      className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 font-medium focus-visible:border-rose-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="res-party-size" className="font-bold text-slate-800 block mb-1">
                      Comensales
                    </label>
                    <input
                      id="res-party-size"
                      type="number"
                      min={1}
                      max={20}
                      value={resPartySize}
                      onChange={(e) => setResPartySize(Number(e.target.value))}
                      className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 font-medium focus-visible:border-rose-700"
                    />
                  </div>
                </fieldset>

                <div>
                  <label htmlFor="res-phone" className="font-bold text-slate-800 block mb-1">
                    Teléfono de contacto (opcional)
                  </label>
                  <input
                    id="res-phone"
                    type="tel"
                    placeholder="+34 600 000 000"
                    value={resPhone}
                    onChange={(e) => setResPhone(e.target.value)}
                    className="w-full border border-slate-500 rounded-xl px-3 py-2 text-slate-900 placeholder-slate-600 font-medium focus-visible:border-rose-700"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReservationModalTable(null)}
                  className="px-3 py-2 min-h-9 rounded-xl border border-slate-500 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-200 transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 min-h-9 bg-rose-700 hover:bg-rose-800 text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                >
                  Confirmar reserva
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Join Tables Confirmation Modal */}
      {mergingSourceTable &&
        mergeConfirmTarget &&
        (() => {
          const sourceOrder = getTableOrder(mergingSourceTable);
          const targetOrder = getTableOrder(mergeConfirmTarget);
          const sourceItems = sourceOrder?.items || [];
          const targetItems = targetOrder?.items || [];
          const sourceTotal = mergingSourceTable.totalAmount || sourceOrder?.total || 0;
          const targetTotal = mergeConfirmTarget.totalAmount || targetOrder?.total || 0;
          const combinedTotal = +(sourceTotal + targetTotal).toFixed(2);
          const combinedSeats = mergingSourceTable.seats + mergeConfirmTarget.seats;
          const combinedItemsCount = sourceItems.length + targetItems.length;

          return (
            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) setMergeConfirmTarget(null);
              }}
              className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4"
            >
              <div
                ref={mergeDialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="merge-modal-title"
                tabIndex={-1}
                className="w-full max-w-2xl bg-white border border-slate-300 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh] outline-none"
              >
                <div className="bg-amber-700 px-5 py-4 text-white flex items-center justify-between shadow-xs">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-white/20 rounded-xl" aria-hidden="true">
                      <Merge className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <h2 id="merge-modal-title" className="font-black text-sm sm:text-base tracking-wide">
                        Confirmar unión de mesas
                      </h2>
                      <p className="text-[11px] text-amber-50 font-medium">
                        Consolidación de comandas y traspaso de consumos internos
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label="Cerrar confirmación de unión de mesas"
                    onClick={() => setMergeConfirmTarget(null)}
                    className="min-w-9 min-h-9 flex items-center justify-center text-white hover:bg-amber-800 rounded-xl transition cursor-pointer"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </div>

                <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 items-stretch relative">
                    <div className="p-3.5 bg-amber-50/70 border-2 border-amber-300 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2 border-b border-amber-200">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-amber-700 text-white font-black text-xs flex items-center justify-center font-mono">
                              {mergingSourceTable.number}
                            </span>
                            <div>
                              <span className="font-black text-xs text-amber-950 block">
                                Origen: {mergingSourceTable.name || `Mesa ${mergingSourceTable.number}`}
                              </span>
                              <span className="text-[10px] text-amber-800 font-medium">
                                {mergingSourceTable.salonName} · {mergingSourceTable.seats} plazas
                              </span>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-amber-900">Se liberará</span>
                        </div>

                        <div className="mt-2.5 space-y-1.5 max-h-44 overflow-y-auto pr-1">
                          {sourceItems.length > 0 ? (
                            sourceItems.map((item) => (
                              <div
                                key={item.id}
                                className="p-2 bg-white border border-amber-200/90 rounded-xl text-xs flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                    <span className="font-mono text-amber-900 bg-amber-100 px-1 rounded text-[11px]">
                                      {item.quantity}x
                                    </span>
                                    <span className="truncate text-xs">{item.name}</span>
                                  </div>
                                </div>
                                <span className="font-mono font-bold text-slate-800 text-xs shrink-0 tabular-nums">
                                  ${item.subtotal.toFixed(2)}
                                </span>
                              </div>
                            ))
                          ) : (
                            <div className="p-3 bg-white/70 border border-dashed border-amber-200 rounded-xl text-center text-xs text-amber-800">
                              Sin productos cargados
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-amber-200 flex items-center justify-between">
                        <span className="text-xs text-amber-900 font-semibold">Subtotal origen:</span>
                        <span className="font-mono font-black text-amber-950 text-sm tabular-nums">
                          ${sourceTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>

                    <div className="p-3.5 bg-emerald-50/70 border-2 border-emerald-400 rounded-2xl flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between pb-2 border-b border-emerald-200">
                          <div className="flex items-center gap-2">
                            <span className="w-7 h-7 rounded-lg bg-emerald-700 text-white font-black text-xs flex items-center justify-center font-mono">
                              {mergeConfirmTarget.number}
                            </span>
                            <div>
                              <span className="font-black text-xs text-emerald-950 block">
                                Destino: {mergeConfirmTarget.name || `Mesa ${mergeConfirmTarget.number}`}
                              </span>
                              <span className="text-[10px] text-emerald-800 font-medium">
                                {mergeConfirmTarget.salonName} · {mergeConfirmTarget.seats} plazas
                              </span>
                            </div>
                          </div>
                          <span className="text-[11px] font-bold text-emerald-900">Mesa final</span>
                        </div>

                        <div className="mt-2.5 space-y-1.5 max-h-44 overflow-y-auto pr-1">
                          {targetItems.length > 0 ? (
                            targetItems.map((item) => (
                              <div
                                key={item.id}
                                className="p-2 bg-white border border-emerald-200/90 rounded-xl text-xs flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1.5 font-bold text-slate-800">
                                    <span className="font-mono text-emerald-900 bg-emerald-100 px-1 rounded text-[11px]">
                                      {item.quantity}x
                                    </span>
                                    <span className="truncate text-xs">{item.name}</span>
                                  </div>
                                </div>
                                <span className="font-mono font-bold text-slate-800 text-xs shrink-0 tabular-nums">
                                  ${item.subtotal.toFixed(2)}
                                </span>
                              </div>
                            ))
                          ) : (
                            <div className="p-3 bg-white/70 border border-dashed border-emerald-200 rounded-xl text-center text-xs text-emerald-800">
                              Mesa libre (recibirá los productos de Mesa {mergingSourceTable.number})
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-emerald-200 flex items-center justify-between">
                        <span className="text-xs text-emerald-900 font-semibold">Subtotal destino:</span>
                        <span className="font-mono font-black text-emerald-950 text-sm tabular-nums">
                          ${targetTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 bg-slate-900 text-white rounded-2xl space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-800">
                      <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                        Resultado de la fusión
                      </span>
                      <span className="text-[11px] font-mono text-slate-300">
                        Mesa consolidada: <strong className="text-white">Mesa {mergeConfirmTarget.number}</strong>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-slate-300 block font-medium">Plazas totales</span>
                        <span className="text-sm font-black text-white font-mono tabular-nums">
                          {combinedSeats} plazas
                        </span>
                      </div>
                      <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-slate-300 block font-medium">Menús consolidados</span>
                        <span className="text-sm font-black text-amber-300 font-mono tabular-nums">
                          {combinedItemsCount} productos
                        </span>
                      </div>
                      <div className="p-2.5 bg-slate-800/80 rounded-xl border border-slate-700/60">
                        <span className="text-[10px] text-slate-300 block font-medium">Total unificado</span>
                        <span className="text-sm font-black text-emerald-400 font-mono tabular-nums">
                          ${combinedTotal.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-slate-100 border-t border-slate-200 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setMergeConfirmTarget(null)}
                    className="px-4 py-2.5 min-h-10 rounded-xl text-xs font-bold text-slate-800 bg-white border border-slate-500 hover:bg-slate-50 transition cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      joinTables(mergingSourceTable.id, mergeConfirmTarget.id);
                      setMergeConfirmTarget(null);
                      setMergingSourceTable(null);
                    }}
                    className="px-5 py-2.5 min-h-10 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-black transition shadow-md flex items-center gap-2 cursor-pointer"
                  >
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Confirmar y unir mesas</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })()}
    </div>
  );
};
