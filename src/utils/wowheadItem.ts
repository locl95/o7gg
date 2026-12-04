export type WowheadItem = {
  readonly displayId: number;
  readonly inventoryType: number;
};

export const parseWowheadItem = (xml: string): WowheadItem | undefined => {
  const displayId = xml.match(/<icon displayId="(\d+)"/)?.[1];
  const inventoryType = xml.match(/<inventorySlot id="(\d+)"/)?.[1];
  return displayId && inventoryType
    ? { displayId: Number(displayId), inventoryType: Number(inventoryType) }
    : undefined;
};
