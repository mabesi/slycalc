import type Decimal from 'decimal.js';

import { Numeric } from '@/core/math';

export type CategoryId =
  | 'length'
  | 'mass'
  | 'volume'
  | 'area'
  | 'temperature'
  | 'speed'
  | 'time'
  | 'cooking'
  | 'currency';

export interface UnitDef {
  id: string;
  label?: string;
  labelKey?: string;
  factor?: number;
}

export interface CategoryDef {
  id: CategoryId;
  labelKey: string;
  kind: 'linear' | 'temperature' | 'currency';
  units: UnitDef[];
}

export const CURRENCIES: UnitDef[] = [
  { id: 'BRL', labelKey: 'currency.BRL' },
  { id: 'USD', labelKey: 'currency.USD' },
  { id: 'EUR', labelKey: 'currency.EUR' },
  { id: 'GBP', labelKey: 'currency.GBP' },
  { id: 'ARS', labelKey: 'currency.ARS' },
  { id: 'CLP', labelKey: 'currency.CLP' },
  { id: 'COP', labelKey: 'currency.COP' },
  { id: 'MXN', labelKey: 'currency.MXN' },
  { id: 'PEN', labelKey: 'currency.PEN' },
  { id: 'UYU', labelKey: 'currency.UYU' },
  { id: 'CAD', labelKey: 'currency.CAD' },
  { id: 'AUD', labelKey: 'currency.AUD' },
  { id: 'JPY', labelKey: 'currency.JPY' },
  { id: 'CNY', labelKey: 'currency.CNY' },
  { id: 'CHF', labelKey: 'currency.CHF' },
  { id: 'INR', labelKey: 'currency.INR' },
  { id: 'ZAR', labelKey: 'currency.ZAR' },
  { id: 'TRY', labelKey: 'currency.TRY' },
  { id: 'AED', labelKey: 'currency.AED' },
  { id: 'ILS', labelKey: 'currency.ILS' },
];

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'length',
    labelKey: 'conversor.length',
    kind: 'linear',
    units: [
      { id: 'm', label: 'm', factor: 1 },
      { id: 'km', label: 'km', factor: 1000 },
      { id: 'cm', label: 'cm', factor: 0.01 },
      { id: 'mm', label: 'mm', factor: 0.001 },
      { id: 'in', label: 'in', factor: 0.0254 },
      { id: 'ft', label: 'ft', factor: 0.3048 },
      { id: 'yd', label: 'yd', factor: 0.9144 },
      { id: 'mi', label: 'mi', factor: 1609.344 },
    ],
  },
  {
    id: 'mass',
    labelKey: 'conversor.mass',
    kind: 'linear',
    units: [
      { id: 'kg', label: 'kg', factor: 1 },
      { id: 'g', label: 'g', factor: 0.001 },
      { id: 'mg', label: 'mg', factor: 0.000001 },
      { id: 't', label: 't', factor: 1000 },
      { id: 'lb', label: 'lb', factor: 0.45359237 },
      { id: 'oz', label: 'oz', factor: 0.028349523125 },
    ],
  },
  {
    id: 'volume',
    labelKey: 'conversor.volume',
    kind: 'linear',
    units: [
      { id: 'L', label: 'L', factor: 1 },
      { id: 'ml', label: 'ml', factor: 0.001 },
      { id: 'm3', label: 'm³', factor: 1000 },
      { id: 'floz', label: 'fl oz', factor: 0.0295735295625 },
      { id: 'gal', label: 'gal', factor: 3.785411784 },
    ],
  },
  {
    id: 'area',
    labelKey: 'conversor.area',
    kind: 'linear',
    units: [
      { id: 'm2', label: 'm²', factor: 1 },
      { id: 'km2', label: 'km²', factor: 1000000 },
      { id: 'cm2', label: 'cm²', factor: 0.0001 },
      { id: 'ha', label: 'ha', factor: 10000 },
      { id: 'ft2', label: 'ft²', factor: 0.09290304 },
      { id: 'acre', label: 'acre', factor: 4046.8564224 },
    ],
  },
  {
    id: 'temperature',
    labelKey: 'conversor.temperature',
    kind: 'temperature',
    units: [
      { id: 'C', label: '°C' },
      { id: 'F', label: '°F' },
      { id: 'K', label: 'K' },
    ],
  },
  {
    id: 'speed',
    labelKey: 'conversor.speed',
    kind: 'linear',
    units: [
      { id: 'kmh', label: 'km/h', factor: 0.2777777777777778 },
      { id: 'ms', label: 'm/s', factor: 1 },
      { id: 'mph', label: 'mph', factor: 0.44704 },
      { id: 'knot', label: 'kn', factor: 0.5144444444444445 },
    ],
  },
  {
    id: 'time',
    labelKey: 'conversor.time',
    kind: 'linear',
    units: [
      { id: 's', label: 's', factor: 1 },
      { id: 'min', label: 'min', factor: 60 },
      { id: 'h', label: 'h', factor: 3600 },
      { id: 'day', label: 'd', factor: 86400 },
      { id: 'week', label: 'sem', factor: 604800 },
    ],
  },
  {
    id: 'currency',
    labelKey: 'conversor.currency',
    kind: 'currency',
    units: CURRENCIES,
  },
  {
    id: 'cooking',
    labelKey: 'conversor.cooking',
    kind: 'linear',
    units: [
      { id: 'ml', label: 'ml', factor: 1 },
      { id: 'l', label: 'L', factor: 1000 },
      { id: 'cup', labelKey: 'unit.cup', factor: 240 },
      { id: 'tbsp', labelKey: 'unit.tbsp', factor: 15 },
      { id: 'tsp', labelKey: 'unit.tsp', factor: 5 },
    ],
  },
];

export function getCategory(id: CategoryId): CategoryDef {
  return CATEGORIES.find((category) => category.id === id) ?? CATEGORIES[0];
}

export function unitLabel(unit: UnitDef, translate: (key: string) => string): string {
  return unit.labelKey ? translate(unit.labelKey) : unit.label ?? unit.id;
}

/** Converte o valor para a unidade de destino. */
export function convert(value: Decimal, from: UnitDef, to: UnitDef, category: CategoryDef): Decimal {
  if (category.kind === 'currency') return value;

  if (category.kind === 'temperature') {
    const celsius =
      from.id === 'C'
        ? value
        : from.id === 'F'
          ? value.minus(32).times(5).div(9)
          : value.minus(new Numeric('273.15'));

    if (to.id === 'C') return celsius;
    if (to.id === 'F') return celsius.times(9).div(5).plus(32);
    return celsius.plus(new Numeric('273.15'));
  }

  return value.times(new Numeric(from.factor ?? 1)).div(new Numeric(to.factor ?? 1));
}
