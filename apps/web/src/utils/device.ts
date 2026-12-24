import type { DeviceInfo, DeviceSort } from "@evasenglish/contracts";

const DEVICE_ID_KEY = "device_id";

export function getDeviceId(): string {
  const stored = localStorage.getItem(DEVICE_ID_KEY);

  if (stored) return stored;

  const id = crypto.randomUUID();

  localStorage.setItem(DEVICE_ID_KEY, id);

  return id;
}

export function getDeviceSort(): DeviceSort {
  const ua = navigator.userAgent;

  if (
    /iPad|Tablet/i.test(ua) ||
    (/Android/i.test(ua) && !/Mobile/i.test(ua)) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
  ) {
    return "TABLET";
  }

  if (/Mobi|iPhone|Android/i.test(ua)) {
    return "MOBILE";
  }

  return "PC";
}

export function getDeviceName(): string {
  const ua = navigator.userAgent;

  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /Chrome|CriOS/.test(ua)
      ? "Chrome"
      : /Firefox|FxiOS/.test(ua)
        ? "Firefox"
        : /Safari/.test(ua)
          ? "Safari"
          : "Unknown Browser";

  const os =
    /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
      ? "iOS"
      : /Android/.test(ua)
        ? "Android"
        : /Windows/.test(ua)
          ? "Windows"
          : /Macintosh/.test(ua)
            ? "macOS"
            : /Linux/.test(ua)
              ? "Linux"
              : "Unknown OS";

  return `${browser} on ${os}`;
}

export function getDeviceInfo(): DeviceInfo {
  return {
    device_id: getDeviceId(),
    device_sort: getDeviceSort(),
    device_name: getDeviceName(),
  };
}
