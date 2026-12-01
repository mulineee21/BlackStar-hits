import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface SoundCloudWidget {
  bind(eventName: string, listener: () => void): void;
  unbind(eventName: string): void;
  play(): void;
  pause(): void;
  setVolume(volume: number): void;
}

interface SoundCloudWidgetConstructor {
  (iframe: HTMLIFrameElement): SoundCloudWidget;
  Events: {
    READY: string;
    PLAY: string;
    PAUSE: string;
    FINISH: string;
    ERROR: string;
  };
}

interface SoundCloudApi {
  Widget: SoundCloudWidgetConstructor;
}

declare global {
  interface Window {
    SC?: SoundCloudApi;
  }
}

let widgetApiPromise: Promise<SoundCloudApi> | null = null;
const initialVolume = 75;

function loadWidgetApi(): Promise<SoundCloudApi> {
  if (window.SC) return Promise.resolve(window.SC);
  if (widgetApiPromise) return widgetApiPromise;

  const apiPromise = new Promise<SoundCloudApi>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'https://w.soundcloud.com/player/api.js';
    script.async = true;
    script.dataset.soundcloudWidget = 'true';
    script.onload = () => {
      if (window.SC) resolve(window.SC);
      else reject(new Error('SoundCloud no cargó su reproductor.'));
    };
    script.onerror = () => reject(new Error('No se pudo conectar con SoundCloud.'));
    document.head.appendChild(script);
  }).catch((error: unknown) => {
    widgetApiPromise = null;
    throw error;
  });

  widgetApiPromise = apiPromise;
  return apiPromise;
}

function getEmbedUrl(trackUrl: string): string {
  const url = new URL('https://w.soundcloud.com/player/');
  url.searchParams.set('url', trackUrl);
  url.searchParams.set('auto_play', 'true');
  url.searchParams.set('hide_related', 'true');
  url.searchParams.set('show_comments', 'false');
  url.searchParams.set('show_reposts', 'false');
  url.searchParams.set('show_teaser', 'false');
  url.searchParams.set('color', '1D4ED8');
  return url.toString();
}

export function SoundCloudPlayer({
  trackUrl,
  title,
  artist,
}: {
  trackUrl: string;
  title: string;
  artist: string;
}) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const widgetRef = useRef<SoundCloudWidget | null>(null);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(initialVolume);
  const [error, setError] = useState('');
  const embedUrl = useMemo(() => getEmbedUrl(trackUrl), [trackUrl]);

  useEffect(() => {
    let active = true;
    let widget: SoundCloudWidget | null = null;
    let events: SoundCloudWidgetConstructor['Events'] | null = null;

    const onReady = () => {
      if (!active || !widget) return;
      setReady(true);
      try {
        widget.setVolume(initialVolume);
        widget.play();
      } catch {
        setError('No se pudo iniciar automáticamente. Pulsa Reproducir para intentarlo de nuevo.');
      }
    };
    const onPlay = () => {
      if (active) setPlaying(true);
    };
    const onPause = () => {
      if (active) setPlaying(false);
    };
    const onFinish = () => {
      if (active) setPlaying(false);
    };
    const onWidgetError = () => {
      if (active) {
        setError('SoundCloud no pudo reproducir este tema. Comprueba que el enlace permite insertar la canción.');
      }
    };

    void loadWidgetApi()
      .then((api) => {
        if (!active || !iframeRef.current) return;
        widget = api.Widget(iframeRef.current);
        widgetRef.current = widget;
        events = api.Widget.Events;
        widget.bind(events.READY, onReady);
        widget.bind(events.PLAY, onPlay);
        widget.bind(events.PAUSE, onPause);
        widget.bind(events.FINISH, onFinish);
        widget.bind(events.ERROR, onWidgetError);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : 'No se pudo cargar SoundCloud.'
          );
        }
      });

    return () => {
      active = false;
      if (widget && events) {
        widget.unbind(events.READY);
        widget.unbind(events.PLAY);
        widget.unbind(events.PAUSE);
        widget.unbind(events.FINISH);
        widget.unbind(events.ERROR);
      }
      widgetRef.current = null;
    };
  }, [trackUrl]);

  const togglePlayback = () => {
    const widget = widgetRef.current;
    if (!widget) return;
    setError('');
    try {
      if (playing) widget.pause();
      else widget.play();
    } catch {
      setError('No se pudo controlar el reproductor de SoundCloud.');
    }
  };

  const changeVolume = (value: string) => {
    const nextVolume = Number(value);
    setVolume(nextVolume);
    setError('');
    try {
      widgetRef.current?.setVolume(nextVolume);
    } catch {
      setError('No se pudo cambiar el volumen de SoundCloud.');
    }
  };

  return (
    <div className="mt-4 rounded-lg border border-white/10 bg-[#040406] p-3 sm:p-4">
      <iframe
        ref={iframeRef}
        src={embedUrl}
        title={`${title} de ${artist} en SoundCloud`}
        allow="autoplay"
        className="h-[166px] w-full rounded-md border-0"
      />
      {error && (
        <p role="alert" className="mt-3 text-xs text-[#F87171]">
          {error}
        </p>
      )}
      {!ready && !error && (
        <p role="status" className="mt-3 text-xs text-[#A1A1AA]">
          Conectando con SoundCloud...
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={togglePlayback}
          disabled={!ready}
          aria-label={playing ? `Pausar ${title}` : `Reproducir ${title}`}
          className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-semibold text-[#ECECF0] transition-colors hover:border-[#2563EB] disabled:cursor-wait disabled:opacity-50"
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
          {playing ? 'Pausar' : 'Reproducir'}
        </button>
        <label className="ml-auto flex min-w-36 items-center gap-2 text-xs text-[#A1A1AA]">
          {volume === 0 ? (
            <VolumeX className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Volume2 className="h-4 w-4" aria-hidden="true" />
          )}
          <span className="sr-only">Volumen</span>
          <input
            type="range"
            min="0"
            max="100"
            value={volume}
            onChange={(event) => changeVolume(event.target.value)}
            disabled={!ready}
            aria-label={`Volumen de ${title}`}
            className="w-full accent-[#2563EB]"
          />
          <span className="w-8 text-right tabular-nums">{volume}%</span>
        </label>
        <a
          href={trackUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[#3B82F6] hover:text-[#93C5FD]"
        >
          Abrir en SoundCloud
        </a>
      </div>
    </div>
  );
}
