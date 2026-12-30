/**
 * Lector de códigos de barras con la cámara. Usa el lector nativo del navegador (Chrome en
 * Android) y, si no hay (Safari en iPhone), ZXing, que se descarga solo cuando hace falta.
 */
export type Detect = (video: HTMLVideoElement) => Promise<string | null>;

const FORMATS = ['ean_13', 'ean_8', 'upc_a', 'upc_e'];

interface NativeDetector {
  detect(src: HTMLVideoElement): Promise<{ rawValue: string }[]>;
}
interface NativeDetectorClass {
  new (opts: { formats: string[] }): NativeDetector;
  getSupportedFormats(): Promise<string[]>;
}

export async function createDetector(): Promise<Detect> {
  const BD = (window as unknown as { BarcodeDetector?: NativeDetectorClass }).BarcodeDetector;
  if (BD) {
    try {
      const supported = await BD.getSupportedFormats();
      const formats = FORMATS.filter((f) => supported.includes(f));
      if (formats.length) {
        const d = new BD({ formats });
        return async (v) => (await d.detect(v))[0]?.rawValue ?? null;
      }
    } catch {
      /* sigue con ZXing */
    }
  }
  const { BrowserMultiFormatOneDReader } = await import('@zxing/browser');
  const reader = new BrowserMultiFormatOneDReader();
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  return async (v) => {
    if (!ctx || !v.videoWidth) return null;
    canvas.width = v.videoWidth;
    canvas.height = v.videoHeight;
    ctx.drawImage(v, 0, 0);
    try {
      return reader.decodeFromCanvas(canvas).getText();
    } catch {
      return null;
    }
  };
}
