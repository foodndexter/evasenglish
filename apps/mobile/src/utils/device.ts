import { Platform } from "react-native";
import * as Device from "expo-device";
import * as Crypto from "expo-crypto";
import * as SecureStore from "expo-secure-store";

import type { DeviceInfo, DeviceSort } from "@evasenglish/contracts";

const DEVICE_ID_KEY = "device_id";

export async function getDeviceId(): Promise<string> {
  const stored =
    Platform.OS === "web"
      ? localStorage.getItem(DEVICE_ID_KEY)
      : await SecureStore.getItemAsync(DEVICE_ID_KEY);

  if (stored) return stored;

  const id = Crypto.randomUUID();

  if (Platform.OS === "web") {
    localStorage.setItem(DEVICE_ID_KEY, id);
  } else {
    await SecureStore.setItemAsync(DEVICE_ID_KEY, id);
  }

  return id;
}

export async function getDeviceSort(): Promise<DeviceSort> {
  const type = await Device.getDeviceTypeAsync();

  switch (type) {
    case Device.DeviceType.PHONE:
      return "MOBILE";

    case Device.DeviceType.TABLET:
      return "TABLET";

    default:
      return "PC";
  }
}

export function getDeviceName(): string {
  if (Platform.OS === "web") {
    return `Expo Web on ${Device.osName ?? "Unknown OS"}`;
  }

  return Device.modelName ?? `${Platform.OS} Device`;
}

export async function getDeviceInfo(): Promise<DeviceInfo> {
  const [device_id, device_sort] = await Promise.all([
    getDeviceId(),
    getDeviceSort(),
  ]);

  return {
    device_id,
    device_sort,
    device_name: getDeviceName(),
  };
}
