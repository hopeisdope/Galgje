import { FILE_NAME } from '../storage/transfer';

export type ShareOutcome = 'gedeeld' | 'opgeslagen' | 'afgebroken';

/** Deelmenu van het apparaat (AirDrop, Bestanden, …); lukt dat niet, dan een gewone download. */
export async function shareText(text: string): Promise<ShareOutcome> {
  const file = new File([text], FILE_NAME, { type: 'text/plain' });
  if (typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: 'Woordenlijst Galgje' });
      return 'gedeeld';
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return 'afgebroken';
    }
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement('a');
  link.href = url;
  link.download = FILE_NAME;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
  return 'opgeslagen';
}
