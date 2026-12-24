import { useState, useRef } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";

import { CameraView, useCameraPermissions } from "expo-camera";

export default function AttendancePage() {
  const [permission, requestPermission] = useCameraPermissions();
  const [token, setToken] = useState<string | null>(null);

  const scanLock = useRef(false);

  const handleScan = ({ data }: { data: string }) => {
    if (scanLock.current) return;

    scanLock.current = true;

    setToken(data);
  };

  const resetScan = () => {
    setToken(null);
    scanLock.current = false;
  };

  if (!permission) {
    return <View style={styles.container} />;
  }

  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text>카메라 접근 권한이 필요합니다.</Text>

        <Pressable style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>카메라 권한 허용</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!token ? (
        <CameraView
          style={styles.camera}
          facing="back"
          barcodeScannerSettings={{
            barcodeTypes: ["qr"],
          }}
          onBarcodeScanned={handleScan}
        >
          <View style={styles.overlay}>
            <Text style={styles.title}>출결 QR 코드 스캔</Text>

            <View style={styles.scanArea} />

            <Text style={styles.description}>
              QR 코드를 사각형 안에 맞춰주세요.
            </Text>
          </View>
        </CameraView>
      ) : (
        <View style={styles.center}>
          <Text style={styles.success}>QR 스캔 완료</Text>

          <Text selectable style={styles.token}>
            {token}
          </Text>

          <Pressable style={styles.button} onPress={resetScan}>
            <Text style={styles.buttonText}>다시 스캔하기</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  camera: {
    flex: 1,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 20,
  },
  overlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
  },
  scanArea: {
    width: 260,
    height: 260,
    borderWidth: 3,
    borderColor: "#4ade80",
    borderRadius: 24,
  },
  title: {
    color: "#ffffff",
    fontSize: 24,
    fontWeight: "bold",
  },
  description: {
    color: "#ffffff",
    fontSize: 14,
  },
  success: {
    color: "#16a34a",
    fontSize: 24,
    fontWeight: "bold",
  },
  token: {
    fontSize: 12,
    color: "#64748b",
  },
  button: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 12,
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "bold",
  },
});
