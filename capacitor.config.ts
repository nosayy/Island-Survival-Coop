import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.nosayy.islandsurvivalcoop",
  appName: "Island Survival Co-op",
  webDir: "dist",
  server: {
    androidScheme: "https",
  },
};

export default config;
