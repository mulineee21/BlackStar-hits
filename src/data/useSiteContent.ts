import { useEffect, useState } from 'react';
import initialContent from '../../data/siteContent.json';
import { isSiteContent, type SiteContent } from './siteContent';

export function getSiteAssetUrl(assetPath: string): string {
  return `${import.meta.env.BASE_URL}${assetPath}`;
}

const initialSiteContent = isSiteContent(initialContent) ? initialContent : null;

export function useSiteContent() {
  const [content, setContent] = useState<SiteContent | null>(initialSiteContent);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!import.meta.env.DEV) {
      if (isSiteContent(initialContent)) {
        setContent(initialContent);
      } else {
        setError('El contenido de la banda y la galería no tiene un formato válido.');
      }
      return;
    }

    const controller = new AbortController();
    const loadContent = async () => {
      try {
        const response = await fetch('/api/site-content', { signal: controller.signal });
        if (!response.ok) {
          throw new Error(`No se pudo cargar el contenido (HTTP ${response.status}).`);
        }
        const data: unknown = await response.json();
        if (!isSiteContent(data)) {
          throw new Error('El contenido recibido no tiene un formato válido.');
        }
        setContent(data);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(
          loadError instanceof Error
            ? loadError.message
            : 'No se pudo cargar el contenido de la banda y la galería.'
        );
      }
    };

    void loadContent();
    return () => controller.abort();
  }, []);

  return { content, error };
}
