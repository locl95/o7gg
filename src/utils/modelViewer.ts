type ZamModelViewerOptions = {
  type: number;
  contentPath: string;
  container: unknown;
  aspect: number;
  hd: boolean;
  items: [number, number][];
  models: { id: number; type: number };
  charCustomization: { options: { optionId: number; choiceId: number }[] };
};

export interface ZamModelViewer {
  destroy(): void;
  renderer?: { context?: WebGLRenderingContext };
}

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
