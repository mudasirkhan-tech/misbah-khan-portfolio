"use client";

import { useEffect } from "react";
import { Smartphone } from "lucide-react";
import { heroContent } from "@/config/site";
import { detectDeviceTilt, disableDeviceTilt, enableDeviceTilt, useDeviceTilt } from "@/lib/device-tilt";

/**
 * Opt-in switch for phone-orientation tilt. Rendered only on touch devices that report orientation support,
 * never asks for permission by itself (iOS shows its prompt after the tap), and the site works the same without it.
 */
export function TiltToggle() {
  const { available, enabled, failed } = useDeviceTilt();
  useEffect(() => {
    detectDeviceTilt();
    return () => disableDeviceTilt();
  }, []);

  if (!available) return null;
  return (
    <div className="mt-3 flex justify-center lg:justify-start">
      <button
        type="button"
        aria-pressed={enabled}
        onClick={() => (enabled ? disableDeviceTilt() : void enableDeviceTilt())}
        className="tap-feedback inline-flex min-h-10 items-center gap-2 rounded-full border border-line bg-white/5 px-4 text-xs text-muted hover:text-fg aria-pressed:border-ruby/60 aria-pressed:text-ember"
      >
        <Smartphone aria-hidden className="size-4" />
        {enabled ? heroContent.tiltOff : heroContent.tiltOn}
      </button>
      {failed && !enabled && (
        <span role="status" className="ml-3 self-center text-xs text-muted">
          Not available on this device.
        </span>
      )}
    </div>
  );
}
