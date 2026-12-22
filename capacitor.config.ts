import type { CapacitorConfig } from "@capacitor/cli";

const serverUrl = process.env.ASTERIA_MOBILE_SERVER_URL || "http://localhost:3000";

const config: CapacitorConfig = {
  appId: "ai.helionx.asteria",
  appName: "Asteria",
  webDir: "mobile-shell",
  server: {
    url: serverUrl,
    cleartext: serverUrl.startsWith("http://"),
  },
  android: {
    allowMixedContent: serverUrl.startsWith("http://"),
  },
};

export default config;
