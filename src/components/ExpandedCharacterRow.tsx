import React from "react";
import { Character } from "../pages/View";
import { WowHeadTalents } from "./TalentsCard";
import CharacterItemGrid from "./CharacterItemGrid";
import CharacterModel from "./CharacterModel";
import {
  CharacterCoreStats,
  CharacterDefensiveStats,
  CharacterOffensiveStats,
  CharacterResistancesStats,
  CharacterResourcesStats,
} from "./CharacterStats";

interface ExpandedCharacterRowProps {
  char: Character;
}

const ExpandedCharacterRow: React.FC<ExpandedCharacterRowProps> = ({
  char,
}) => {
  return (
    <tr className="bg-gray-100 transition-all duration-300 ease-in-out">
      <td colSpan={6} className="pl-4 pr-8 py-4">
        <div className="grid grid-cols-1 min-[1360px]:grid-cols-[minmax(0,1fr)_56rem] gap-4">
          <div className="bg-white shadow-md rounded-lg">
            <div>
              <div className="bg-gray-600 text-white text-lg font-semibold p-4 flex justify-between items-center">
                <div>Gear</div>
                <div className="flex space-x-2">
                  <span className="bg-gray-300 text-black text-xs px-2 py-1 rounded-lg flex flex-col items-center space-y-1">
                    <span> Item Level {char.equippedItemLevel} </span>
                  </span>
                </div>
              </div>
            </div>
            <CharacterItemGrid char={char}>
              {char.appearance && (
                <CharacterModel
                  appearance={char.appearance}
                  gender={char.gender}
                />
              )}
            </CharacterItemGrid>
          </div>

          <div className="bg-white shadow-md rounded-lg min-[1360px]:col-span-2 min-[1360px]:order-last">
            <div className="bg-gray-600 text-white text-lg font-semibold p-4">
              Stats
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 p-4">
              <CharacterCoreStats stats={char.stats} />
              <CharacterOffensiveStats stats={char.stats} />
              <CharacterDefensiveStats stats={char.stats} />
              <CharacterResourcesStats stats={char.stats} />
              <CharacterResistancesStats stats={char.stats} />
            </div>
          </div>

          <div className="bg-white shadow-md rounded-lg flex flex-col">
            <div className="bg-gray-600 text-white text-lg font-semibold p-4">
              Talents
            </div>
            <div className="flex-1 flex flex-col justify-center p-2">
              {/* eslint-disable-next-line react/jsx-no-undef */}
              <WowHeadTalents char={char} />
            </div>
          </div>
        </div>
      </td>
    </tr>
  );
};

export default ExpandedCharacterRow;
