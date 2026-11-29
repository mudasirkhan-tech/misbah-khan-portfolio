"use client";

import { useSyncExternalStore } from "react";

/**
 * Optional "tilt with your phone" input. Nothing here runs unless the visitor turns it on:
 * - It is offered only on touch devices that expose DeviceOrientationEvent.
 * - iOS requires a user gesture and a permission prompt (DeviceOrientationEvent.requestPermission), so enable() must be called from a tap.
 * - Android and others need no prompt; it starts straight away.
 * - If the browser never sends a reading (or permission is refused) the switch turns itself off and everything keeps working with taps.
 * The listener is attached only while enabled and the tab is visible, and removed when turned off.
 */

type PermissionApi = { requestPermission?: () => Promise<"granted" | "denied"> };

export interface TiltState {
  /** Touch device with orientation sensors exposed. Decided after mount. */
  available: boolean;
  enabled: boolean;
  /** Set when the visitor tried and it did not work. */
  failed: boolean;
}

type Reading = (x: number, y: number) => void;

let state: TiltState = { available: false, enabled: false, failed: false };
const stateListeners = new Set<() => void>();
const readers = new Set<Reading>();
let baseline: { beta: number; gamma: number } | null = null;
let gotReading = false;
let watchdog: ReturnType<typeof setTimeout> | undefined;

const SERVER_STATE: TiltState = { available: false, enabled: false, failed: false };

function setState(next: Partial<TiltState>) {
  state = { ...state, ...next };
  stateListeners.forEach((l) => l());
}

const clamp = (v: number) => Math.min(1, Math.max(0, v));

function onOrientation(e: DeviceOrientationEvent) {
  if (e.beta == null || e.gamma == null) return;
  gotReading = true;
  // Zero point = how the phone is held when it is switched on, so no particular posture is required.
  baseline ??= { beta: e.beta, gamma: e.gamma };
  const x = clamp(0.5 + (e.gamma - baseline.gamma) / 50);
  const y = clamp(0.5 + (e.beta - baseline.beta) / 50);
  readers.forEach((r) => r(x, y));
}

function onVisibility() {
  if (!state.enabled) return;
  if (document.hidden) window.removeEventListener("deviceorientation", onOrientation);
  else window.addEventListener("deviceorientation", onOrientation);
}

function detach() {
  window.removeEventListener("deviceorientation", onOrientation);
  document.removeEventListener("visibilitychange", onVisibility);
  clearTimeout(watchdog);
  baseline = null;
  readers.forEach((r) => r(0.5, 0.5));
}

/** Call once on mount (client only). Marks the feature available on touch devices with orientation support. */
export function detectDeviceTilt() {
  if (typeof window === "undefined" || state.available) return;
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const supported = "DeviceOrientationEvent" in window;
  if (touch && supported) setState({ available: true });
}

export async function enableDeviceTilt() {
  if (state.enabled) return;
  try {
    const api = window.DeviceOrientationEvent as unknown as PermissionApi;
    if (typeof api.requestPermission === "function") {
      const answer = await api.requestPermission();
      if (answer !== "granted") {
        setState({ failed: true });
        return;
      }
    }
  } catch {
    setState({ failed: true });
    return;
  }
  gotReading = false;
  baseline = null;
  window.addEventListener("deviceorientation", onOrientation);
  document.addEventListener("visibilitychange", onVisibility);
  setState({ enabled: true, failed: false });
  // Some devices expose the API but never send data. Give up quietly after 2 seconds.
  watchdog = setTimeout(() => {
    if (!gotReading) {
      disableDeviceTilt();
      setState({ failed: true });
    }
  }, 2000);
}

export function disableDeviceTilt() {
  if (!state.enabled) return;
  detach();
  setState({ enabled: false });
}

/** Subscribe to normalised readings (0 to 1 on each axis, 0.5 = at rest). Returns the unsubscribe function. */
export function onDeviceTilt(reader: Reading) {
  readers.add(reader);
  return () => {
    readers.delete(reader);
  };
}

export function useDeviceTilt(): TiltState {
  return useSyncExternalStore(
    (cb) => {
      stateListeners.add(cb);
      return () => stateListeners.delete(cb);
    },
    () => state,
    () => SERVER_STATE,
  );
}
