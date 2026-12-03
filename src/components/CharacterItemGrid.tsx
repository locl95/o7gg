import React from "react";
import { Character, WowItem } from "../pages/View";
import { TooltipWowItem } from "./Tooltip";

interface CharacterItemSlotProps {
  item?: WowItem;
  fallback: string;
}

const CharacterItemSlot: React.FC<CharacterItemSlotProps> = ({
  item,
  fallback,
}) => {
  return (
    <div className="relative flex justify-center">
      <div>
        {item ? (
          <TooltipWowItem item={item} fallback={fallback} />
        ) : (
          <img
            src={`/icons/gear/${fallback}.webp`}
            alt={fallback}
            className={`w-[56px] h-[56px] object-contain rounded-lg shadow-sm border-4 border-transparent`}
          />
        )}
      </div>
    </div>
  );
};

type Slot = { name: string; fallback: string };

const LEFT_SLOTS: Slot[] = [
  { name: "Head", fallback: "head" },
  { name: "Neck", fallback: "neck" },
  { name: "Shoulders", fallback: "shoulders" },
  { name: "Back", fallback: "back" },
  { name: "Chest", fallback: "chest" },
  { name: "Shirt", fallback: "shirt" },
  { name: "Tabard", fallback: "tabard" },
  { name: "Wrist", fallback: "wrist" },
];

const RIGHT_SLOTS: Slot[] = [
  { name: "Hands", fallback: "hands" },
  { name: "Waist", fallback: "waist" },
  { name: "Legs", fallback: "legs" },
  { name: "Feet", fallback: "feet" },
  { name: "Ring 1", fallback: "finger" },
  { name: "Ring 2", fallback: "finger" },
  { name: "Trinket 1", fallback: "trinket" },
  { name: "Trinket 2", fallback: "trinket" },
];

const MAIN_HAND: Slot = { name: "Main Hand", fallback: "mainhand" };
const OFF_HAND: Slot = { name: "Off Hand", fallback: "offhand" };
const RANGED: Slot = { name: "Ranged", fallback: "ranged" };

interface ItemSlotsProps {
  char: Character;
  slots: Slot[];
}

const ItemSlots: React.FC<ItemSlotsProps> = ({ char, slots }) => (
  <>
    {slots.map(({ name, fallback }) => (
      <CharacterItemSlot
        key={name}
        item={char.items.find((item) => item.slot === name)}
        fallback={fallback}
      />
    ))}
  </>
);

interface CharacterItemGridProps {
  char: Character;
  children?: React.ReactNode;
}

const CharacterItemGrid: React.FC<CharacterItemGridProps> = ({
  char,
  children,
}) => {
  return (
    <div className="p-4 flex flex-col items-center gap-4">
      <div className="flex justify-center gap-2 sm:gap-4 w-full">
        <div className="flex flex-col gap-4">
          <ItemSlots char={char} slots={LEFT_SLOTS} />
        </div>
        <div className="flex-1 max-w-md min-w-0 flex items-center">
          {children}
        </div>
        <div className="flex flex-col gap-4">
          <ItemSlots char={char} slots={RIGHT_SLOTS} />
        </div>
      </div>
      <div className="flex gap-4">
        <ItemSlots char={char} slots={[MAIN_HAND, OFF_HAND, RANGED]} />
      </div>
    </div>
  );
};

export const CharacterItemStrip: React.FC<{ char: Character }> = ({ char }) => {
  return (
    <div className="flex flex-wrap justify-center p-4">
      <div className="flex justify-between">
        <ItemSlots char={char} slots={[...LEFT_SLOTS, MAIN_HAND, OFF_HAND]} />
      </div>
      <div className="flex justify-between">
        <ItemSlots char={char} slots={[...RIGHT_SLOTS, RANGED]} />
      </div>
    </div>
  );
};

export default CharacterItemGrid;
