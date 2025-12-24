import { useState, useEffect, useRef } from 'react';
import { useTranslationContext } from '../context/TranslationContext';

export interface UseTranslationResult {
  translated: string;
  isLoading: boolean;
  error: Error | null;
  justTranslated: boolean;
}

/**
 * Hook for translating text
 * Automatically translates when the text or languages change
 *
 * @param text - The text to translate
 * @returns Object containing translated text, loading state, and error
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { translated, isLoading } = useTranslation('Hello world');
 *   return <p>{isLoading ? 'Loading...' : translated}</p>;
 * }
 * ```
 */
export function useTranslation(text: string): UseTranslationResult {
  const { translate, translateSync, inputLanguage, outputLanguage, isModelReady } =
    useTranslationContext();

  // Try to get cached translation immediately
  const cachedTranslation = translateSync(text);

  const [translated, setTranslated] = useState<string>(cachedTranslation ?? text);
  const [isLoading, setIsLoading] = useState<boolean>(cachedTranslation === null && inputLanguage !== outputLanguage);
  const [error, setError] = useState<Error | null>(null);
  const [justTranslated, setJustTranslated] = useState(false);

  // Track the current request to avoid race conditions
  const requestRef = useRef<number>(0);
  const highlightTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Same language, no translation needed
    if (inputLanguage === outputLanguage) {
      setTranslated(text);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Check cache first
    const cached = translateSync(text);
    if (cached) {
      setTranslated(cached);
      setIsLoading(false);
      setError(null);
      return;
    }

    // Wait for model to be ready
    if (!isModelReady) {
      setIsLoading(true);
      return;
    }

    // Need to translate
    const currentRequest = ++requestRef.current;
    setIsLoading(true);
    setError(null);

    translate(text)
      .then((result) => {
        if (currentRequest === requestRef.current) {
          setTranslated(result);
          setIsLoading(false);

          // Trigger highlight effect
          setJustTranslated(true);
          if (highlightTimeoutRef.current) {
            clearTimeout(highlightTimeoutRef.current);
          }
          highlightTimeoutRef.current = setTimeout(() => {
            setJustTranslated(false);
          }, 1000);
        }
      })
      .catch((err) => {
        if (currentRequest === requestRef.current) {
          setError(err instanceof Error ? err : new Error(String(err)));
          setIsLoading(false);
          setTranslated(text);
        }
      });
  }, [text, inputLanguage, outputLanguage, translate, translateSync, isModelReady]);

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (highlightTimeoutRef.current) {
        clearTimeout(highlightTimeoutRef.current);
      }
    };
  }, []);

  return { translated, isLoading, error, justTranslated };
}

/**
 * Hook that returns the translation function directly
 * Useful for imperative translation needs
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const t = useTranslate();
 *
 *   const handleClick = async () => {
 *     const message = await t('Button clicked!');
 *     alert(message);
 *   };
 *
 *   return <button onClick={handleClick}>Click me</button>;
 * }
 * ```
 */
export function useTranslate(): (text: string) => Promise<string> {
  const { translate } = useTranslationContext();
  return translate;
}

/**
 * Hook to get translation context state
 * Useful for showing loading indicators or handling errors
 */
export function useTranslationStatus() {
  const { isModelReady, isModelLoading, modelLoadProgress, error } =
    useTranslationContext();

  return {
    isModelReady,
    isModelLoading,
    modelLoadProgress,
    error,
  };
}
