import { useState } from "react";
import { View, Text, Button } from "react-native";

import { LoginSchema } from "@evasenglish/contracts";
import type { LoginUser } from "@evasenglish/contracts";

import { apiFetch } from "../lib/api";

export default function ExploreScreen() {
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async () => {
    setLoading(true);

    try {
      const body: LoginUser = LoginSchema.parse({
        identifier: "test@example.com",
        password: "12345678",
      });

      const data = await apiFetch<{
        success: boolean;
        identifier: string;
        database: string;
      }>("/auth/login", {
        method: "POST",
        body: JSON.stringify(body),
      });

      setResult(JSON.stringify(data, null, 2));
    } catch (error) {
      setResult(error instanceof Error ? error.message : "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        padding: 20,
        gap: 20,
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontSize: 24, fontWeight: "bold" }}>
        API Connection Test
      </Text>

      <Button
        title={loading ? "Loading..." : "Test Login"}
        onPress={login}
        disabled={loading}
      />

      <Text>{result}</Text>
    </View>
  );
}
