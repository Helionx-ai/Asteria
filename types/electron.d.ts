interface AsteriaDesktop {
  isElectron: boolean;
  platform: string;
  minimize: () => Promise<void>;
  maximize: () => Promise<void>;
  close: () => Promise<void>;
}

declare global {
  interface Window {
    asteriaDesktop?: AsteriaDesktop;
  }
}

export {};
