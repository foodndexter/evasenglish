import { useState, useRef } from "react";
import { View, Text, Pressable, StyleSheet } from "react-native";
import type { AttendanceVerify } from "@evasenglish/contracts";
import { CameraView, useCameraPermissions } from "expo-camera";
import { extractAttendanceToken } from "@/lib/attendance";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

const STUDENT_ID = "2680dc99-e4b4-4145-a5de-0042ddbde250";

export default function AttendancePage() {
  const [permission, requestPermission] = useCameraPermissions();
  const [token, setToken] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const scanLock = useRef(false);

  const handleScan = async ({ data }: { data: string }) => {
    if (scanLock.current) return;

    scanLock.current = true;

    setToken(data);
    setIsPending(true);
    setResult(null);

    try {
      const qrToken = extractAttendanceToken(data);

      const body: AttendanceVerify = {
        qrToken,
        student_id: STUDENT_ID,
      };

      const res = await fetch(`${API_URL}/attendance/verify`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const response = await res.json();

      if (!res.ok) {
        throw new Error(response.message || "QR 인증 실패");
      }

      setResult("QR 인증 성공");
    } catch (error) {
      setResult(error instanceof Error ? error.message : "서버 통신 실패");
    } finally {
      setIsPending(false);
    }
  };

  const resetScan = () => {
    if (isPending) return;

    setToken(null);
    setResult(null);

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
          <Text>{isPending ? "서버 인증 중..." : result}</Text>

          <Pressable
            disabled={isPending}
            style={styles.button}
            onPress={resetScan}
          >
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
