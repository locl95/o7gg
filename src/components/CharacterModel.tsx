import React, { useEffect, useRef, useState } from "react";
import { CharacterAppearance } from "../pages/View";
import {
  isWebGLAvailable,
  loadModelViewer,
  ZamModelViewer,
} from "../utils/modelViewer";
import { WowheadItem } from "../utils/wowheadItem";

const HIDDEN_SLOTS = [
  "NECK",
  "FINGER_1",
  "FINGER_2",
  "TRINKET_1",
  "TRINKET_2",
  "RANGED",
];
const WEAPON_VIEWER_SLOTS: Record<string, number> = {
  MAIN_HAND: 21,
  OFF_HAND: 22,
};

type AppearanceItem = CharacterAppearance["items"][number];
type ViewerItem = [number, number];

const cacheKey = (itemId: number) => `wowhead-item:classic:${itemId}`;

const readCachedItem = (itemId: number): WowheadItem | undefined => {
  try {
    const cached = localStorage.getItem(cacheKey(itemId));
    return cached ? JSON.parse(cached) : undefined;
  } catch {
    return undefined;
  }
};

const cacheItem = (itemId: number, item: WowheadItem) => {
  try {
    localStorage.setItem(cacheKey(itemId), JSON.stringify(item));
  } catch {}
};

const fetchItem = (itemId: number): Promise<WowheadItem | undefined> =>
  fetch(`/wowhead-item/classic/${itemId}`)
    .then((response) => (response.ok ? response.json() : undefined))
    .catch(() => undefined);

const lookUpItem = async (itemId: number) => {
  const cached = readCachedItem(itemId);
  const item = cached ?? (await fetchItem(itemId));
  if (item && !cached) cacheItem(itemId, item);
  return item;
};

const viewerItem = async ({
  itemId,
  slot,
}: AppearanceItem): Promise<ViewerItem | undefined> => {
  const item = await lookUpItem(itemId);
  return (
    item && [WEAPON_VIEWER_SLOTS[slot] ?? item.inventoryType, item.displayId]
  );
};

const viewerItems = async (appearance: CharacterAppearance) => {
  const items = await Promise.all(
    appearance.items
      .filter((item) => !HIDDEN_SLOTS.includes(item.slot))
      .map(viewerItem)
  );
  return items.filter((item): item is ViewerItem => item !== undefined);
};

const modelId = (raceId: number, gender: string) =>
  raceId * 2 - 1 + (gender === "Female" ? 1 : 0);

const destroyViewer = (viewer: ZamModelViewer) => {
  try {
    const gl = viewer.renderer?.context;
    viewer.destroy();
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  } catch {}
};

interface CharacterModelProps {
  appearance: CharacterAppearance;
  gender: string;
}

const CharacterModel: React.FC<CharacterModelProps> = ({
  appearance,
  gender,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(() => !isWebGLAvailable());

  useEffect(() => {
    let viewer: ZamModelViewer | undefined;
    let mounted = true;
    const container = containerRef.current;
    if (container && !failed) {
      Promise.all([viewerItems(appearance), loadModelViewer()])
        .then(([items]) => {
          if (mounted) {
            viewer = new window.ZamModelViewer!({
              type: 2,
              contentPath: `${window.location.origin}/modelviewer/classic/`,
              container: window.jQuery!(container),
              aspect: container.clientWidth / container.clientHeight,
              hd: false,
              items,
              models: { id: modelId(appearance.raceId, gender), type: 16 },
              charCustomization: { options: appearance.customizations },
            });
          }
        })
        .catch(() => setFailed(true));
    }
    return () => {
      mounted = false;
      if (viewer) destroyViewer(viewer);
    };
  }, [appearance, gender, failed]);

  return failed ? null : (
    <div className="bg-white shadow-md rounded-lg overflow-hidden lg:w-72 shrink-0">
      <div className="bg-gray-600 text-white text-lg font-semibold p-4">
        Model
      </div>
      <div ref={containerRef} className="w-full h-96" />
    </div>
  );
};

export default CharacterModel;
