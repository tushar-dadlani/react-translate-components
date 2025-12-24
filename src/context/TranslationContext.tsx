import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { toNLLBCode } from '../utils/languageCodes';
import { translationCache } from '../utils/cache';
import type { WorkerResponse } from '../workers/translator.worker';

// Types
export interface TranslationContextValue {
  inputLanguage: string;
  outputLanguage: string;
  isModelReady: boolean;
  isModelLoading: boolean;
  modelLoadProgress: number;
  error: Error | null;
  translate: (text: string) => Promise<string>;
  translateSync: (text: string) => string | null;
}

export interface TranslationProviderProps {
  inputLanguage: string;
  outputLanguage: string;
  children: React.ReactNode;
  cacheEnabled?: boolean;
  onModelLoading?: () => void;
  onModelReady?: () => void;
  onModelError?: (error: Error) => void;
}

// Context
const TranslationContext = createContext<TranslationContextValue | null>(null);

// Request ID generator
let requestId = 0;
const generateRequestId = () => `req_${++requestId}`;

/**
 * Translation Provider component
 * Wraps your app to provide translation capabilities
 */
export function TranslationProvider({
  inputLanguage,
  outputLanguage,
  children,
  cacheEnabled = true,
  onModelLoading,
  onModelReady,
  onModelError,
}: TranslationProviderProps) {
  const [isModelReady, setIsModelReady] = useState(false);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [modelLoadProgress, setModelLoadProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);

  const workerRef = useRef<Worker | null>(null);
  const pendingRequests = useRef<Map<string, (translation: string) => void>>(new Map());
  const pendingErrors = useRef<Map<string, (error: Error) => void>>(new Map());

  // Store callbacks in refs to avoid recreating worker when they change
  const onModelLoadingRef = useRef(onModelLoading);
  const onModelReadyRef = useRef(onModelReady);
  const onModelErrorRef = useRef(onModelError);

  // Update refs when callbacks change
  useEffect(() => {
    onModelLoadingRef.current = onModelLoading;
    onModelReadyRef.current = onModelReady;
    onModelErrorRef.current = onModelError;
  }, [onModelLoading, onModelReady, onModelError]);

  // Convert to NLLB codes
  const srcLang = toNLLBCode(inputLanguage);
  const tgtLang = toNLLBCode(outputLanguage);

  // Initialize worker - only once on mount
  useEffect(() => {
    // Create worker
    workerRef.current = new Worker(
      new URL('../workers/translator.worker.ts', import.meta.url),
      { type: 'module' }
    );

    // Handle worker errors
    workerRef.current.onerror = (event) => {
      setError(new Error(event.message || 'Worker failed to load'));
      setIsModelLoading(false);
    };

    // Handle worker messages
    workerRef.current.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const { type, id, translation, error: errorMsg, progress } = event.data;

      switch (type) {
        case 'loading':
          setIsModelLoading(true);
          if (progress !== undefined) {
            setModelLoadProgress(progress);
          }
          onModelLoadingRef.current?.();
          break;

        case 'ready':
          setIsModelReady(true);
          setIsModelLoading(false);
          setModelLoadProgress(100);
          onModelReadyRef.current?.();
          break;

        case 'translation':
          if (id && translation) {
            const resolve = pendingRequests.current.get(id);
            if (resolve) {
              resolve(translation);
              pendingRequests.current.delete(id);
              pendingErrors.current.delete(id);
            }
          }
          break;

        case 'error':
          const err = new Error(errorMsg || 'Translation error');
          if (id) {
            const reject = pendingErrors.current.get(id);
            if (reject) {
              reject(err);
              pendingRequests.current.delete(id);
              pendingErrors.current.delete(id);
            }
          } else {
            // Model initialization error
            setError(err);
            setIsModelLoading(false);
            onModelErrorRef.current?.(err);
          }
          break;
      }
    };

    // Initialize model
    workerRef.current.postMessage({ type: 'init' });

    // Cleanup only on unmount
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
    };
  }, []); // Empty dependency array - worker created once on mount

  /**
   * Translate text asynchronously
   * Returns a promise that resolves to the translated text
   */
  const translate = useCallback(
    async (text: string): Promise<string> => {
      // If same language, return original
      if (srcLang === tgtLang) {
        return text;
      }

      // Check cache first
      if (cacheEnabled) {
        const cached = translationCache.get(text, srcLang, tgtLang);
        if (cached) {
          return cached;
        }
      }

      // Check if worker is available
      if (!workerRef.current) {
        throw new Error('Translation worker not available');
      }

      return new Promise((resolve, reject) => {
        const id = generateRequestId();

        pendingRequests.current.set(id, (translation: string) => {
          if (cacheEnabled) {
            translationCache.set(text, srcLang, tgtLang, translation);
          }
          resolve(translation);
        });

        pendingErrors.current.set(id, reject);

        workerRef.current?.postMessage({
          type: 'translate',
          id,
          text,
          srcLang,
          tgtLang,
        });
      });
    },
    [srcLang, tgtLang, cacheEnabled]
  );

  /**
   * Get translation synchronously from cache
   * Returns null if not cached
   */
  const translateSync = useCallback(
    (text: string): string | null => {
      if (srcLang === tgtLang) {
        return text;
      }

      if (cacheEnabled) {
        return translationCache.get(text, srcLang, tgtLang) ?? null;
      }

      return null;
    },
    [srcLang, tgtLang, cacheEnabled]
  );

  const contextValue: TranslationContextValue = {
    inputLanguage,
    outputLanguage,
    isModelReady,
    isModelLoading,
    modelLoadProgress,
    error,
    translate,
    translateSync,
  };

  return (
    <TranslationContext.Provider value={contextValue}>
      {children}
    </TranslationContext.Provider>
  );
}

/**
 * Hook to access translation context
 */
export function useTranslationContext(): TranslationContextValue {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslationContext must be used within a TranslationProvider');
  }
  return context;
}
