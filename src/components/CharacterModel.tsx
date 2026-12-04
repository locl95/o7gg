import React, { useEffect, useRef, useState } from "react";
import { CharacterAppearance } from "../pages/View";
import {
  isCharacterLoaded,
  isWebGLAvailable,
  loadModelViewer,
  resizeViewer,
  wheelHandler,
  ZamModelViewer,
  zoomModifier,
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
  // An item without display (id 0) makes the viewer drop the whole body.
  return item && item.displayId > 0
    ? [WEAPON_VIEWER_SLOTS[slot] ?? item.inventoryType, item.displayId]
    : undefined;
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

const LOADING_GIVE_UP_MS = 30000;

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
  const boxRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(() => !isWebGLAvailable());
  const [zoomHintShown, setZoomHintShown] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let viewer: ZamModelViewer | undefined;
    let mounted = true;
    let hideZoomHint: ReturnType<typeof setTimeout> | undefined;
    const loadingStarted = Date.now();
    const loadingCheck = setInterval(() => {
      const done =
        (viewer !== undefined && isCharacterLoaded(viewer)) ||
        Date.now() - loadingStarted > LOADING_GIVE_UP_MS;
      if (done) {
        setLoading(false);
        clearInterval(loadingCheck);
      }
    }, 250);
    setLoading(true);
    const showZoomHint = () => {
      setZoomHintShown(true);
      clearTimeout(hideZoomHint);
      hideZoomHint = setTimeout(() => setZoomHintShown(false), 1500);
    };
    const box = boxRef.current;
    const resizeObserver = new ResizeObserver(() => {
      if (viewer && box) resizeViewer(viewer, box.clientWidth, box.clientHeight);
    });
    if (box) resizeObserver.observe(box);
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
              wheelEventValidation: wheelHandler(showZoomHint),
            });
          }
        })
        .catch(() => setFailed(true));
    }
    return () => {
      mounted = false;
      clearTimeout(hideZoomHint);
      clearInterval(loadingCheck);
      resizeObserver.disconnect();
      if (viewer) destroyViewer(viewer);
    };
  }, [appearance, gender, failed]);

  return failed ? null : (
    <div ref={boxRef} className="relative w-full aspect-[4/5]">
      <div ref={containerRef} className="w-full h-full" />
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            role="status"
            aria-label="Loading 3D model"
            className="w-12 h-12 border-4 border-gray-200 border-t-red-500 rounded-full animate-spin"
          />
        </div>
      )}
      <div
        className={`absolute inset-x-0 bottom-3 flex justify-center pointer-events-none transition-opacity duration-300 ${
          zoomHintShown ? "opacity-100" : "opacity-0"
        }`}
      >
        <span className="bg-black/70 text-white text-xs px-3 py-1 rounded-full">
          Use {zoomModifier} + scroll to zoom
        </span>
      </div>
    </div>
  );
};

export default CharacterModel;
