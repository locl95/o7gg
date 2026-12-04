type ZamModelViewerOptions = {
  type: number;
  contentPath: string;
  container: unknown;
  aspect: number;
  hd: boolean;
  items: [number, number][];
  models: { id: number; type: number };
  charCustomization: { options: { optionId: number; choiceId: number }[] };
  wheelEventValidation: (this: ViewerCamera, event: ViewerWheelEvent) => boolean;
};

type ViewerCamera = {
  azimuth: number;
  width: number;
  zoom: { rateCurrent: number };
};
type ViewerWheelEvent = { originalEvent: WheelEvent };

export const zoomModifier = /Mac|iPhone|iPad/.test(navigator.platform)
  ? "⌘"
  : "Ctrl";

// The viewer zooms on every wheel event it validates, which traps page scroll:
// zoom only with the modifier (a trackpad pinch also sets ctrlKey) and turn on horizontal swipes.
export const wheelHandler = (onScrollWithoutZoom: () => void) =>
  function (this: ViewerCamera, { originalEvent: wheel }: ViewerWheelEvent) {
    const zooming = wheel.ctrlKey || wheel.metaKey;
    const turning =
      !zooming && Math.abs(wheel.deltaX) > Math.abs(wheel.deltaY);
    if (zooming) {
      this.zoom.rateCurrent -= Math.sign(wheel.deltaY);
    } else if (turning) {
      this.azimuth -= (wheel.deltaX / this.width) * Math.PI;
    } else {
      onScrollWithoutZoom();
    }
    if (zooming || turning) wheel.preventDefault();
    return false;
  };

export interface ZamModelViewer {
  destroy(): void;
  renderer?: {
    context?: WebGLRenderingContext;
    actors?: { isLoaded(): boolean }[];
    resize?(width: number, height: number): void;
  };
}

// The viewer only follows the window size; its box can change size on its own (layout breakpoints).
export const resizeViewer = (
  viewer: ZamModelViewer,
  width: number,
  height: number
) => viewer.renderer?.resize?.(width, height);

// The viewer has no load event; its first actor (the character) tells when its model is in.
export const isCharacterLoaded = (viewer: ZamModelViewer) =>
  viewer.renderer?.actors?.[0]?.isLoaded() ?? false;

declare global {
  interface Window {
    jQuery?: (element: HTMLElement) => unknown;
    WH?: {
      debug?: () => void;
      defaultAnimation?: string;
      WebP?: { getImageExtension: () => string };
    };
    ZamModelViewer?: new (options: ZamModelViewerOptions) => ZamModelViewer;
  }
}

const JQUERY_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js";
const VIEWER_VERSION = "35ee72d";
const VIEWER_URL = `/modelviewer/classic/deployment/viewer/${VIEWER_VERSION}/viewer.min.js`;

const loadScript = (src: string) =>
  new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error(`Failed to load ${src}`));
    document.head.appendChild(script);
  });

const loadScripts = async () => {
  if (!window.jQuery) await loadScript(JQUERY_URL);
  const WH = (window.WH ??= {});
  WH.debug ??= () => {};
  WH.defaultAnimation ??= "Stand";
  WH.WebP ??= { getImageExtension: () => ".webp" };
  await loadScript(VIEWER_URL);
};

let viewerLoad: Promise<void> | undefined;

export const loadModelViewer = () => {
  viewerLoad ??= loadScripts().catch((error) => {
    viewerLoad = undefined;
    throw error;
  });
  return viewerLoad;
};

export const isWebGLAvailable = () => {
  try {
    return !!document.createElement("canvas").getContext("webgl");
  } catch {
    return false;
  }
};
