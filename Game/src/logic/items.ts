import type { Item, ItemKind } from '../state/types.js';

export const ITEM_DEFS: Record<ItemKind, Omit<Item, 'id'>> = {
  stapler: {
    kind: 'stapler',
    name: 'Executive Stapler 3000',
    description: 'Fires staples at 40 WPM. OSHA has concerns.',
  },
  hot_coffee: {
    kind: 'hot_coffee',
    name: 'Break Room Biohazard',
    description: "Has been in the pot since Tuesday. Heals 1 HP.",
  },
};

export function makeItem(kind: ItemKind, id: string): Item {
  return { ...ITEM_DEFS[kind], id };
}
