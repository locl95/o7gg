import { parseWowheadItem } from "./wowheadItem";

test("reads the display id and inventory slot of an item", () => {
  const xml =
    '<wowhead><item id="7352"><icon displayId="4593">inv_shoulder_06</icon><inventorySlot id="3">Shoulder</inventorySlot></item></wowhead>';

  expect(parseWowheadItem(xml)).toEqual({ displayId: 4593, inventoryType: 3 });
});

test("finds nothing when Wowhead does not know the item", () => {
  const xml = "<wowhead><error>Item not found!</error></wowhead>";

  expect(parseWowheadItem(xml)).toBeUndefined();
});
