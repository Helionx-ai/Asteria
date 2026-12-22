interface AsteriaDesktop {
  isElectron: boolean;
  platform: string;
  minimize: () => Promise<void>;
  maximize: () => Promise<void>;
  close: () => Promise<void>;
  updater: {
    check: () => Promise<void>;
    download: () => Promise<void>;
    install: () => Promise<void>;
    on: (channel: "updater:available" | "updater:not-available" | "updater:downloaded" | "updater:progress" | "updater:error", listener: (payload: {state?:string;percent?:number;version?:string;releaseName?:string;releaseNotes?:string;message?:string}) => void) => void;
  };
}

declare global {
  interface Window {
    asteriaDesktop?: AsteriaDesktop;
  }
}

export {};
