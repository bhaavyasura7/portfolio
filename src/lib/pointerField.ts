export interface PointerFieldState {
  x: number;
  y: number;
  opacity: number;
  speed: number;
}

/**
 * Shared feathered circular SVG radial alpha mask for pointer reveal lenses.
 */
export const SVG_FEATHER_MASK = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><defs><radialGradient id="g" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="white" stop-opacity="0.92"/><stop offset="30%" stop-color="white" stop-opacity="0.82"/><stop offset="58%" stop-color="white" stop-opacity="0.42"/><stop offset="82%" stop-color="white" stop-opacity="0.1"/><stop offset="100%" stop-color="white" stop-opacity="0"/></radialGradient></defs><circle cx="100" cy="100" r="100" fill="url(#g)"/></svg>`,
)}")`;

type PointerListener = (state: PointerFieldState) => void;

const listeners = new Set<PointerListener>();

let isAttached = false;
let isActive = false;
let targetX = 0;
let targetY = 0;
let currentX = 0;
let currentY = 0;
let currentSpeed = 0;
let rafId = 0;

function emitState(): void {
  const snapshot: PointerFieldState = {
    x: currentX,
    y: currentY,
    opacity: isActive ? 1 : 0,
    speed: currentSpeed,
  };
  for (const listener of listeners) {
    listener(snapshot);
  }
}

function tick(): void {
  const dx = targetX - currentX;
  const dy = targetY - currentY;
  const dist = Math.hypot(dx, dy);

  if (dist < 0.25 && currentSpeed < 0.01) {
    currentX = targetX;
    currentY = targetY;
    currentSpeed = 0;
    emitState();
    rafId = 0;
    return;
  }

  currentX += dx * 0.14;
  currentY += dy * 0.14;
  const targetSpeed = Math.min(1, dist / 95);
  currentSpeed += (targetSpeed - currentSpeed) * 0.18;

  emitState();
  rafId = window.requestAnimationFrame(tick);
}

function handlePointerMove(event: PointerEvent): void {
  targetX = event.clientX;
  targetY = event.clientY;

  if (!isActive) {
    isActive = true;
    currentX = targetX;
    currentY = targetY;
    currentSpeed = 0;
    emitState();
    return;
  }

  if (!rafId) {
    rafId = window.requestAnimationFrame(tick);
  }
}

function handlePointerLeave(): void {
  isActive = false;
  currentSpeed = 0;
  emitState();
}

function attachGlobalListeners(): void {
  if (isAttached || typeof window === "undefined") return;

  targetX = window.innerWidth * 0.5;
  targetY = window.innerHeight * 0.5;
  currentX = targetX;
  currentY = targetY;

  window.addEventListener("pointermove", handlePointerMove, { passive: true });
  document.documentElement.addEventListener(
    "mouseleave",
    handlePointerLeave,
    { passive: true },
  );
  isAttached = true;
}

function detachGlobalListeners(): void {
  if (!isAttached || typeof window === "undefined") return;

  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
  window.removeEventListener("pointermove", handlePointerMove);
  document.documentElement.removeEventListener(
    "mouseleave",
    handlePointerLeave,
  );
  isAttached = false;
  isActive = false;
}

/**
 * Subscribes a DOM-updating consumer to a single shared smoothed pointer loop
 * on desktop fine-pointer devices when reduced motion is off.
 */
export function subscribePointerField(listener: PointerListener): () => void {
  if (typeof window === "undefined") return () => {};

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  if (reducedMotion.matches || !finePointer.matches) {
    return () => {};
  }

  listeners.add(listener);
  attachGlobalListeners();

  if (isActive) {
    listener({
      x: currentX,
      y: currentY,
      opacity: 1,
      speed: currentSpeed,
    });
  }

  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      detachGlobalListeners();
    }
  };
}

/**
 * Updates local CSS mask variables (`--tmx`, `--tmy`, `--tmo`, `--tms`) on `maskLayer`
 * whenever the shared pointer glides near `container`.
 */
export function bindScopedPointerMask(
  container: HTMLElement,
  maskLayer: HTMLElement,
  baseDiameter = 240,
  extraDiameter = 55,
  onMoveInside?: (localX: number, localY: number, width: number, height: number) => void,
): () => void {
  let lastClientX = -1;
  let lastClientY = -1;

  return subscribePointerField(({ x, y, opacity, speed }) => {
    const rect = container.getBoundingClientRect();
    const lx = x - rect.left;
    const ly = y - rect.top;

    const withinGlowZone =
      opacity > 0 &&
      rect.width > 0 &&
      lx >= -80 &&
      lx <= rect.width + 80 &&
      ly >= -60 &&
      ly <= rect.height + 60;

    if (!withinGlowZone) {
      maskLayer.style.setProperty("--tmo", "0");
      return;
    }

    const size = baseDiameter + speed * extraDiameter;
    maskLayer.style.setProperty("--tmx", `${lx.toFixed(1)}px`);
    maskLayer.style.setProperty("--tmy", `${ly.toFixed(1)}px`);
    maskLayer.style.setProperty("--tmo", "1");
    maskLayer.style.setProperty("--tms", `${size.toFixed(1)}px`);

    if (onMoveInside) {
      const moved =
        Math.abs(x - lastClientX) > 1.5 || Math.abs(y - lastClientY) > 1.5;
      lastClientX = x;
      lastClientY = y;

      if (moved && lx >= 0 && lx <= rect.width && ly >= 0 && ly <= rect.height) {
        onMoveInside(lx, ly, rect.width, rect.height);
      }
    }
  });
}
