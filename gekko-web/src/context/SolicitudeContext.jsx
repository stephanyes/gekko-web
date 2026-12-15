import { useCallback, useEffect, useMemo, useState } from 'react';
import { EXTRA_GRAM_PRICE, MAX_TRANSPORT_GRAMS, WELLNESS_PACK } from '../data/plans';
import { SolicitudeContext } from './useSolicitude';

const STORAGE_KEY = 'gekko-solicitude-items-v1';

// Tope legal REPROCANN combinado (Res. MS 800/2021):
// 40 g de flores secas o 6 frascos de 30 ml equivalen al 100% del cupo por solicitud (120 unidades: 3/g y 20/frasco).
const MAX_BOTTLES = 6;
const QUOTA_MAX_UNITS = MAX_TRANSPORT_GRAMS * 3; // 120
const GRAM_UNITS = 3;
const BOTTLE_UNITS = QUOTA_MAX_UNITS / MAX_BOTTLES; // 20

function computeQuotaUnits(list) {
  return list.reduce(
    (sum, item) => sum + item.quantity * (item.unit === 'frasco' ? BOTTLE_UNITS : GRAM_UNITS),
    0
  );
}

function normalizeItemInput(raw) {
  const isExtract =
    raw.unit === 'frasco' ||
    raw.category === 'aceites' ||
    raw.category === 'aceite' ||
    raw.category === 'extracto' ||
    /aceite|gotero|extracto|cbd/i.test(raw.name || '');

  const unit = isExtract ? 'frasco' : 'g';
  const defaultQty = isExtract ? 1 : 5;
  const unitContribution =
    typeof raw.unitContribution === 'number'
      ? raw.unitContribution
      : isExtract
        ? WELLNESS_PACK.precio
        : EXTRA_GRAM_PRICE;

  return {
    id: String(raw.id || raw.name || 'item').toLowerCase().replace(/[^a-z0-9-]+/g, '-'),
    name: raw.name || 'Variedad',
    lote: raw.lote || '',
    badge: raw.badge || '',
    unit,
    quantity: Number(raw.quantity) > 0 ? Number(raw.quantity) : defaultQty,
    unitContribution,
    img: raw.img || '',
  };
}

function readSessionItems() {
  if (typeof window === 'undefined') return [];
  try {
    const saved = window.sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return [];
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? parsed.map(normalizeItemInput) : [];
  } catch {
    return [];
  }
}

export function SolicitudeProvider({ children }) {
  const [items, setItems] = useState(readSessionItems);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [capWarning, setCapWarning] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignorar storage inaccesible
    }
  }, [items]);

  useEffect(() => {
    if (!capWarning) return undefined;
    const timer = window.setTimeout(() => setCapWarning(''), 5500);
    return () => window.clearTimeout(timer);
  }, [capWarning]);

  const totalFlowerGrams = useMemo(
    () => items.filter((i) => i.unit === 'g').reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const totalExtractUnits = useMemo(
    () => items.filter((i) => i.unit === 'frasco').reduce((sum, i) => sum + i.quantity, 0),
    [items]
  );

  const quotaUnits = useMemo(() => computeQuotaUnits(items), [items]);
  const reprocannQuotaPct = Math.min(100, Math.round((quotaUnits / QUOTA_MAX_UNITS) * 100));
  const remainingFlowerGrams = Math.max(0, Math.floor((QUOTA_MAX_UNITS - quotaUnits) / GRAM_UNITS));
  const remainingBottles = Math.max(0, Math.floor((QUOTA_MAX_UNITS - quotaUnits) / BOTTLE_UNITS));

  const estimatedContributionArs = useMemo(
    () => items.reduce((sum, i) => sum + i.quantity * i.unitContribution, 0),
    [items]
  );

  const addItem = useCallback(
    (rawItem, explicitQuantity) => {
      const normalized = normalizeItemInput({
        ...rawItem,
        quantity: explicitQuantity ?? rawItem.quantity,
      });
      const existing = items.find((i) => i.id === normalized.id);
      const nextQty =
        explicitQuantity != null
          ? normalized.quantity
          : (existing?.quantity || 0) + normalized.quantity;

      const nextList = existing
        ? items.map((i) => (i.id === normalized.id ? { ...i, quantity: nextQty } : i))
        : [...items, { ...normalized, quantity: nextQty }];

      if (computeQuotaUnits(nextList) > QUOTA_MAX_UNITS) {
        setCapWarning(
          `Alcanzaste el tope legal REPROCANN por solicitud (hasta ${MAX_TRANSPORT_GRAMS} g en flores o ${MAX_BOTTLES} frascos combinados). Quitá o reducí otro ítem para sumar más.`
        );
        return false;
      }

      setCapWarning('');
      setItems(nextList);
      return true;
    },
    [items]
  );

  const setItemQuantity = useCallback(
    (id, nextQuantity) => {
      const qty = Number(nextQuantity);

      if (!Number.isFinite(qty) || qty <= 0) {
        setCapWarning('');
        setItems(items.filter((i) => i.id !== id));
        return true;
      }

      const target = items.find((i) => i.id === id);
      if (!target) return false;

      const nextList = items.map((i) => (i.id === id ? { ...i, quantity: qty } : i));
      if (computeQuotaUnits(nextList) > QUOTA_MAX_UNITS) {
        setCapWarning(
          `Supera el tope legal REPROCANN por solicitud (${MAX_TRANSPORT_GRAMS} g de flores o ${MAX_BOTTLES} frascos de 30 ml combinados).`
        );
        return false;
      }

      setCapWarning('');
      setItems(nextList);
      return true;
    },
    [items]
  );

  const removeItem = useCallback((id) => {
    setCapWarning('');
    setItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearItems = useCallback(() => {
    setCapWarning('');
    setItems([]);
  }, []);

  const openDrawer = useCallback(() => setDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setDrawerOpen(false), []);

  const canSetItemQuantity = useCallback(
    (id, candidateQty) => {
      const target = items.find((i) => i.id === id);
      if (!target) return true;
      const otherUnits = computeQuotaUnits(items.filter((i) => i.id !== id));
      const candidateUnits =
        candidateQty * (target.unit === 'frasco' ? BOTTLE_UNITS : GRAM_UNITS);
      return otherUnits + candidateUnits <= QUOTA_MAX_UNITS;
    },
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      drawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      setItemQuantity,
      canSetItemQuantity,
      removeItem,
      clearItems,
      totalFlowerGrams,
      totalExtractUnits,
      totalItemsCount: items.length,
      reprocannQuotaPct,
      remainingFlowerGrams,
      remainingBottles,
      estimatedContributionArs,
      maxFlowerGrams: MAX_TRANSPORT_GRAMS,
      maxBottles: MAX_BOTTLES,
      capWarning,
      clearCapWarning: () => setCapWarning(''),
    }),
    [
      items,
      drawerOpen,
      openDrawer,
      closeDrawer,
      addItem,
      setItemQuantity,
      canSetItemQuantity,
      removeItem,
      clearItems,
      totalFlowerGrams,
      totalExtractUnits,
      reprocannQuotaPct,
      remainingFlowerGrams,
      remainingBottles,
      estimatedContributionArs,
      capWarning,
    ]
  );

  return <SolicitudeContext.Provider value={value}>{children}</SolicitudeContext.Provider>;
}
