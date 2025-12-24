/**
 * Web Worker for NLLB translation
 * Runs model inference off the main thread to keep UI responsive
 */

import { pipeline } from '@huggingface/transformers';

// Worker message types
export interface TranslateRequest {
  type: 'translate';
  id: string;
  text: string;
  srcLang: string;
  tgtLang: string;
}

export interface InitRequest {
  type: 'init';
}

export interface WorkerRequest {
  type: 'init' | 'translate';
  id?: string;
  text?: string;
  srcLang?: string;
  tgtLang?: string;
}

export interface WorkerResponse {
  type: 'ready' | 'loading' | 'translation' | 'error';
  id?: string;
  text?: string;
  translation?: string;
  error?: string;
  progress?: number;
}

// Translation result type
interface TranslationResult {
  translation_text: string;
}

// Model state - using any for flexibility with transformers.js types
// eslint-disable-next-line @typescript-eslint/no-explicit-any
let translator: any = null;
let isLoading = false;

/**
 * Initialize the translation model
 */
async function initModel(): Promise<void> {
  if (translator || isLoading) return;

  isLoading = true;

  try {
    // Notify main thread that loading has started
    self.postMessage({ type: 'loading', progress: 0 } as WorkerResponse);

    // Load the NLLB model - using the smaller distilled version
    translator = await pipeline(
      'translation',
      'Xenova/nllb-200-distilled-600M',
      {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        progress_callback: (progress: any) => {
          // Progress can come in different formats
          const progressValue = progress?.progress ?? progress?.loaded / progress?.total * 100;
          if (typeof progressValue === 'number' && !isNaN(progressValue)) {
            self.postMessage({
              type: 'loading',
              progress: progressValue,
            } as WorkerResponse);
          }
        },
      }
    );

    self.postMessage({ type: 'ready' } as WorkerResponse);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error loading model';
    self.postMessage({ type: 'error', error: errorMessage } as WorkerResponse);
  } finally {
    isLoading = false;
  }
}

/**
 * Translate text using the loaded model
 */
async function translate(
  id: string,
  text: string,
  srcLang: string,
  tgtLang: string
): Promise<void> {
  if (!translator) {
    self.postMessage({
      type: 'error',
      id,
      error: 'Model not loaded',
    } as WorkerResponse);
    return;
  }

  try {
    // Call the translation pipeline with language options
    const result = await translator(text, {
      src_lang: srcLang,
      tgt_lang: tgtLang,
    } as Record<string, string>);

    // Handle both single and array results
    const translatedText = Array.isArray(result)
      ? (result[0] as TranslationResult).translation_text
      : (result as TranslationResult).translation_text;

    self.postMessage({
      type: 'translation',
      id,
      text,
      translation: translatedText,
    } as WorkerResponse);
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Translation failed';
    self.postMessage({
      type: 'error',
      id,
      error: errorMessage,
    } as WorkerResponse);
  }
}

// Handle messages from main thread
self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { type, id, text, srcLang, tgtLang } = event.data;

  switch (type) {
    case 'init':
      await initModel();
      break;

    case 'translate':
      if (!translator) {
        // Auto-init if not already loaded
        await initModel();
      }
      if (id && text && srcLang && tgtLang) {
        await translate(id, text, srcLang, tgtLang);
      }
      break;
  }
};

// Auto-initialize when worker starts
initModel();
