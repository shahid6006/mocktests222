import { useCallback, useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';
import {
  OfflineStorageDiagnostics,
  inspectOfflineStorage,
  requestPersistentStorage,
} from '../utils/offlinePersistence';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    const checkStandalone = () =>
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone === true;

    setIsInstalled(checkStandalone());

    const ua = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(ua));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };

    const mq = window.matchMedia('(display-mode: standalone)');
    const handleDisplayChange = () => setIsInstalled(checkStandalone());

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', handleDisplayChange);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      if (typeof mq.removeEventListener === 'function') {
        mq.removeEventListener('change', handleDisplayChange);
      }
    };
  }, []);

  const install = useCallback(async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      return true;
    }
    return false;
  }, [deferredPrompt]);

  return {
    isInstallable: Boolean(deferredPrompt),
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export function useOfflinePWA() {
  const [offlineReady, setOfflineReady] = useState(false);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [swRegistered, setSwRegistered] = useState(false);
  const [storageInfo, setStorageInfo] = useState<OfflineStorageDiagnostics>({
    persisted: false,
    usageMB: null,
    quotaMB: null,
    cacheReady: false,
    cacheNames: [],
    indexedDBSupported: true,
  });
  const [updateFn, setUpdateFn] = useState<((reloadPage?: boolean) => Promise<void>) | null>(null);

  const refreshDiagnostics = useCallback(async () => {
    const diag = await inspectOfflineStorage();
    setStorageInfo(diag);
  }, []);

  useEffect(() => {
    let active = true;

    const init = async () => {
      await requestPersistentStorage();
      if (!active) return;
      await refreshDiagnostics();
    };
    void init();

    try {
      const updateSW = registerSW({
        immediate: true,
        onOfflineReady() {
          if (!active) return;
          setOfflineReady(true);
          void refreshDiagnostics();
        },
        onNeedRefresh() {
          if (!active) return;
          setNeedRefresh(true);
        },
        onRegisteredSW(_swUrl, registration) {
          if (!active) return;
          setSwRegistered(Boolean(registration));
          void refreshDiagnostics();
        },
      });
      setUpdateFn(() => updateSW);
    } catch {
      // Ignore SW registration error in unsupported environments
    }

    return () => {
      active = false;
    };
  }, [refreshDiagnostics]);

  const applyUpdate = useCallback(async () => {
    if (updateFn) {
      await updateFn(true);
    } else {
      window.location.reload();
    }
  }, [updateFn]);

  return {
    offlineReady,
    setOfflineReady,
    needRefresh,
    swRegistered,
    storageInfo,
    refreshDiagnostics,
    applyUpdate,
  };
}
