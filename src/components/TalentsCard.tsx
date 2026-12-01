import React from "react";
import { Character } from "../pages/View";
import { wowheadTalentCalc } from "../utils/talents";

interface WowHeadTalentsProps {
  char: Character;
  small?: boolean;
}

export const WowHeadTalents: React.FC<WowHeadTalentsProps> = ({
  char,
  small,
}) => {
  const calc = wowheadTalentCalc(
    char.characterClass,
    char.specializations.specializations
  );
  if (!calc) {
    return (
      <p className="p-4 text-gray-600">
        These talents can't be shown on Wowhead yet.
      </p>
    );
  }
  return (
    <div
      className={`sm:flex justify-center overflow-x-auto sm:overflow-visible ${
        small ? "h-[430px]" : "h-[530px]"
      }`}
    >
      <iframe
        src={calc}
        title="WoW Talent Calculator"
        style={{
          width: "300%",
          maxWidth: "1000px",
        }}
        className="w-[300%] h-full border-0 pointer-events-auto sm:w-full"
        allowFullScreen
      />
    </div>
  );
};
