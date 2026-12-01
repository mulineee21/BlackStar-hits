import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { Disc3, ImagePlus, Music2, Plus, Save, Trash2, Upload } from 'lucide-react';
import type { BandMember } from '../data/bandData';
import { getSiteAssetUrl } from '../data/useSiteContent';
import {
  isSiteContent,
  isSoundCloudTrackUrl,
  type GalleryPhoto,
  type MusicTrack,
  type SiteContent,
} from '../data/siteContent';

type EditorSection = 'band' | 'gallery' | 'music';

function nextTrackNumber(chapter: { index: string; tracks: MusicTrack[] }): string {
  const prefix = ['A', 'B', 'C'][Number(chapter.index) - 1] ?? chapter.index;
  let number = 1;
  while (chapter.tracks.some((track) => track.number === `${prefix}${number}`)) number += 1;
  return `${prefix}${number}`;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function apiRequest(url: string, init?: RequestInit): Promise<unknown> {
  const headers = new Headers(init?.headers);
  if (init?.body && !(init.body instanceof File)) headers.set('Content-Type', 'application/json');
  const response = await fetch(url, { ...init, headers });
  let payload: unknown = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }
  if (!response.ok) {
    const message =
      isRecord(payload) && typeof payload.error === 'string'
        ? payload.error
        : `Error del servidor (HTTP ${response.status}).`;
    throw new Error(message);
  }
  return payload;
}

export function SiteContentAdmin({ section }: { section: EditorSection }) {
  const [content, setContent] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    const loadContent = async () => {
      try {
        const result = await apiRequest('/api/admin/site-content');
        if (!isSiteContent(result)) {
          throw new Error('El contenido de la banda y la galería no tiene un formato válido.');
        }
        if (active) setContent(result);
      } catch (error) {
        if (active) {
          setErrorMessage(error instanceof Error ? error.message : 'No se pudo cargar el contenido.');
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadContent();
    return () => {
      active = false;
    };
  }, []);

  const saveContent = async (updatedContent: SiteContent) => {
    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      const result = await apiRequest('/api/admin/site-content', {
        method: 'PUT',
        body: JSON.stringify(updatedContent),
      });
      if (!isRecord(result) || result.saved !== true || !isSiteContent(result.content)) {
        throw new Error('El servidor no confirmó los cambios del contenido.');
      }
      setContent(result.content);
      setNotice('Cambios guardados y sincronizados con GitHub.');
      return true;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo guardar el contenido.');
      try {
        const latest = await apiRequest('/api/admin/site-content');
        if (isSiteContent(latest)) setContent(latest);
      } catch (refreshError) {
        const message =
          refreshError instanceof Error ? refreshError.message : 'No se pudo recargar el contenido.';
        setErrorMessage((current) => `${current} ${message}`);
      }
      return false;
    } finally {
      setBusy(false);
    }
  };

  const uploadImage = async (file: File): Promise<string | null> => {
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 10 * 1024 * 1024) {
      setErrorMessage('Elige una imagen JPG, PNG o WebP de hasta 10 MB.');
      return null;
    }
    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      const result = await apiRequest('/api/admin/site-content/uploads', {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      });
      if (!isRecord(result) || typeof result.path !== 'string') {
        throw new Error('El servidor no devolvió la ruta de la imagen.');
      }
      setNotice('Imagen cargada en este ordenador. Guarda los cambios para publicarla.');
      return result.path;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo subir la imagen.');
      return null;
    } finally {
      setBusy(false);
    }
  };

  if (loading) {
    return <p className="py-12 text-center text-sm text-[#A1A1AA]">Cargando contenido...</p>;
  }
  if (!content) {
    return (
      <p role="alert" className="rounded-md border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-sm text-[#FCA5A5]">
        {errorMessage || 'No se pudo cargar el contenido.'}
      </p>
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#090A0F] p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="font-display text-2xl font-bold uppercase">
          {section === 'band'
            ? 'Editar La banda'
            : section === 'gallery'
              ? 'Editar galería'
              : 'Editar canciones'}
        </h2>
        <p className="mt-2 text-sm text-[#A1A1AA]">
          Edita el contenido y las imágenes desde tu ordenador. Los cambios se publican al guardarlos.
        </p>
      </div>

      {errorMessage && (
        <p role="alert" className="mb-5 text-sm text-[#F87171]">
          {errorMessage}
        </p>
      )}
      {notice && (
        <p role="status" className="mb-5 text-sm text-[#86EFAC]">
          {notice}
        </p>
      )}

      {section === 'band' ? (
        <BandEditor
          content={content}
          busy={busy}
          onUpload={uploadImage}
          onSave={saveContent}
          onChange={setContent}
        />
      ) : section === 'gallery' ? (
        <GalleryEditor
          content={content}
          busy={busy}
          onUpload={uploadImage}
          onSave={saveContent}
          onChange={setContent}
        />
      ) : (
        <MusicEditor
          content={content}
          busy={busy}
          onUpload={uploadImage}
          onSave={saveContent}
          onChange={setContent}
        />
      )}
    </section>
  );
}

interface EditorProps {
  content: SiteContent;
  busy: boolean;
  onUpload: (file: File) => Promise<string | null>;
  onSave: (content: SiteContent) => Promise<boolean>;
  onChange: (content: SiteContent) => void;
}

function BandEditor({ content, busy, onUpload, onSave, onChange }: EditorProps) {
  const updateBand = (field: keyof SiteContent['band'], value: string) => {
    onChange({ ...content, band: { ...content.band, [field]: value } });
  };

  const updateMember = (index: number, patch: Partial<BandMember>) => {
    onChange({
      ...content,
      band: {
        ...content.band,
        members: content.band.members.map((member, memberIndex) =>
          memberIndex === index ? { ...member, ...patch } : member
        ),
      },
    });
  };

  const updateCover = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const imagePath = await onUpload(file);
    if (imagePath) onChange({ ...content, heroImage: imagePath });
  };

  const addMember = () => {
    const member: BandMember = {
      id: crypto.randomUUID(),
      name: 'Nuevo integrante',
      role: 'Rol en la banda',
      eraNote: 'Presentación',
      bio: 'Añade aquí una descripción del integrante.',
      gear: [],
      influences: 'Influencias musicales',
      accentColor: '#B91C1C',
      visualType: 'photo',
    };
    onChange({ ...content, band: { ...content.band, members: [...content.band.members, member] } });
  };

  const removeMember = async (member: BandMember) => {
    if (content.band.members.length <= 1) return;
    if (!window.confirm(`¿Quitar a ${member.name} de la sección La banda?`)) return;
    const updated = {
      ...content,
      band: {
        ...content.band,
        members: content.band.members.filter((item) => item.id !== member.id),
      },
    };
    await onSave(updated);
  };

  const saveBand = () => void onSave(content);

  return (
    <div className="space-y-8">
      <div className="rounded-xl border border-white/10 p-5 sm:p-6">
        <div className="mb-5">
          <h3 className="font-display text-xl font-bold uppercase">Foto de portada</h3>
          <p className="mt-1 text-xs text-[#A1A1AA]">
            Imagen principal de la página. Formatos JPG, PNG o WebP; máximo 10 MB.
          </p>
        </div>
        <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(220px,0.8fr)]">
          <ImagePreview path={content.heroImage} alt="Portada actual" />
          <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-white/20 p-6 text-center text-sm text-[#C4C4CC] transition-colors hover:border-[#2563EB]">
            <Upload className="mb-3 h-6 w-6 text-[#3B82F6]" aria-hidden="true" />
            <span>Elegir otra foto de portada</span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={updateCover}
              disabled={busy}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      <div className="rounded-xl border border-white/10 p-5 sm:p-6">
        <h3 className="mb-5 font-display text-xl font-bold uppercase">Texto de La banda</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <TextInput label="Antetítulo" value={content.band.eyebrow} onChange={(value) => updateBand('eyebrow', value)} />
          <TextInput label="Título" value={content.band.title} onChange={(value) => updateBand('title', value)} />
          <TextInput label="Texto resaltado" value={content.band.highlight} onChange={(value) => updateBand('highlight', value)} />
          <TextArea label="Descripción de la sección" value={content.band.description} rows={3} onChange={(value) => updateBand('description', value)} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-bold uppercase">Integrantes y equipo</h3>
        <button
          type="button"
          onClick={addMember}
          disabled={busy || content.band.members.length >= 30}
          className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-xs font-semibold text-[#C4C4CC] hover:border-[#2563EB] hover:text-white disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Añadir integrante
        </button>
      </div>

      {content.band.members.map((member, index) => (
        <article key={member.id} className="rounded-xl border border-white/10 p-5 sm:p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h4 className="font-display text-lg font-bold uppercase">
              {member.name || `Integrante ${index + 1}`}
            </h4>
            {content.band.members.length > 1 && (
              <button
                type="button"
                onClick={() => void removeMember(member)}
                disabled={busy}
                className="inline-flex items-center gap-2 rounded-md border border-[#EF4444]/40 px-3 py-2 text-xs text-[#FCA5A5] hover:bg-[#EF4444]/10 disabled:opacity-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Quitar integrante
              </button>
            )}
          </div>
          <div className="grid gap-5 lg:grid-cols-[220px_minmax(0,1fr)]">
            <div className="space-y-3">
              <ImagePreview
                path={member.image}
                alt={member.imageAlt || member.name}
                emptyLabel="Sin foto de integrante"
              />
              <label className="block cursor-pointer rounded-md border border-white/15 px-4 py-2.5 text-center text-xs text-[#C4C4CC] hover:border-[#2563EB] hover:text-white">
                Cambiar foto
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={busy}
                  onChange={async (event) => {
                    const file = event.target.files?.[0];
                    event.target.value = '';
                    if (!file) return;
                    const image = await onUpload(file);
                    if (image) updateMember(index, { image, visualType: 'photo' });
                  }}
                  className="sr-only"
                />
              </label>
              {member.image && (
                <button
                  type="button"
                  onClick={() => updateMember(index, { image: undefined })}
                  disabled={busy}
                  className="w-full text-xs text-[#A1A1AA] hover:text-white disabled:opacity-50"
                >
                  Quitar foto
                </button>
              )}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <TextInput label="Nombre" value={member.name} onChange={(value) => updateMember(index, { name: value })} />
              <TextInput label="Alias" value={member.alias ?? ''} onChange={(value) => updateMember(index, { alias: value })} />
              <TextInput label="Instrumento / función" value={member.role} onChange={(value) => updateMember(index, { role: value })} />
              <TextInput label="Nota breve" value={member.eraNote} onChange={(value) => updateMember(index, { eraNote: value })} />
              <TextInput label="Influencias" value={member.influences} onChange={(value) => updateMember(index, { influences: value })} />
              <TextInput label="Texto alternativo de la foto" value={member.imageAlt ?? ''} onChange={(value) => updateMember(index, { imageAlt: value })} />
              <label className="block text-xs font-mono text-[#A1A1AA]">
                Color destacado
                <input
                  type="color"
                  value={member.accentColor}
                  onChange={(event) => updateMember(index, { accentColor: event.target.value })}
                  className="mt-2 h-10 w-full cursor-pointer rounded-md border border-white/15 bg-[#040406] p-1"
                />
              </label>
              <label className="block text-xs font-mono text-[#A1A1AA]">
                Estilo de imagen
                <select
                  value={member.visualType}
                  onChange={(event) => {
                    const visualType = event.target.value;
                    if (
                      visualType === 'photo' ||
                      visualType === 'guitar-svg' ||
                      visualType === 'drums-svg'
                    ) {
                      updateMember(index, { visualType });
                    }
                  }}
                  className="mt-2 w-full rounded-md border border-white/15 bg-[#040406] px-3 py-2.5 text-sm text-[#ECECF0] focus:border-[#2563EB] focus:outline-none"
                >
                  <option value="photo">Fotografía</option>
                  <option value="guitar-svg">Ilustración de guitarra</option>
                  <option value="drums-svg">Ilustración de batería</option>
                </select>
              </label>
              <TextArea label="Descripción" value={member.bio} rows={4} onChange={(value) => updateMember(index, { bio: value })} />
              <TextArea
                label="Equipo habitual (un elemento por línea)"
                value={member.gear.join('\n')}
                rows={4}
                onChange={(value) =>
                  updateMember(index, {
                    gear: value.split(/\r?\n/).map((item) => item.trim()).filter(Boolean),
                  })
                }
              />
            </div>
          </div>
        </article>
      ))}

      <SaveButton busy={busy} onClick={saveBand} label="Guardar cambios de La banda" />
    </div>
  );
}

function GalleryEditor({ content, busy, onUpload, onSave, onChange }: EditorProps) {
  const [newPhoto, setNewPhoto] = useState({
    src: '',
    title: '',
    description: '',
    location: 'Black Star Hits',
    year: String(new Date().getFullYear()),
    cameraNote: 'Imagen del archivo de la banda',
  });

  const updatePhoto = (id: string, patch: Partial<GalleryPhoto>) => {
    onChange({
      ...content,
      gallery: content.gallery.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo)),
    });
  };

  const handleNewImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    const src = await onUpload(file);
    if (src) setNewPhoto((current) => ({ ...current, src }));
  };

  const addPhoto = async () => {
    if (!newPhoto.src || !newPhoto.title.trim() || !newPhoto.description.trim()) return;
    const photo: GalleryPhoto = { id: crypto.randomUUID(), ...newPhoto };
    const updated = { ...content, gallery: [...content.gallery, photo] };
    if (await onSave(updated)) {
      setNewPhoto({
        src: '',
        title: '',
        description: '',
        location: 'Black Star Hits',
        year: String(new Date().getFullYear()),
        cameraNote: 'Imagen del archivo de la banda',
      });
    }
  };

  const removePhoto = async (photo: GalleryPhoto) => {
    if (!window.confirm(`¿Eliminar "${photo.title}" de la galería?`)) return;
    await onSave({ ...content, gallery: content.gallery.filter((item) => item.id !== photo.id) });
  };

  return (
    <div className="space-y-7">
      <article className="rounded-xl border border-[#1D4ED8]/40 bg-[#080B14] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <ImagePlus className="h-5 w-5 text-[#3B82F6]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-lg font-bold uppercase">Añadir foto</h3>
            <p className="text-xs text-[#A1A1AA]">Selecciona una imagen local y ponle título y descripción.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput label="Título" value={newPhoto.title} onChange={(title) => setNewPhoto((current) => ({ ...current, title }))} />
          <TextInput label="Lugar" value={newPhoto.location} onChange={(location) => setNewPhoto((current) => ({ ...current, location }))} />
          <TextInput label="Año" value={newPhoto.year} onChange={(year) => setNewPhoto((current) => ({ ...current, year }))} />
          <TextInput label="Nota de cámara" value={newPhoto.cameraNote} onChange={(cameraNote) => setNewPhoto((current) => ({ ...current, cameraNote }))} />
          <TextArea label="Descripción" value={newPhoto.description} rows={3} onChange={(description) => setNewPhoto((current) => ({ ...current, description }))} />
          <div className="flex flex-col justify-end gap-3">
            {newPhoto.src ? (
              <ImagePreview path={newPhoto.src} alt={newPhoto.title || 'Vista previa de nueva foto'} />
            ) : (
              <label className="flex min-h-32 cursor-pointer items-center justify-center rounded-lg border border-dashed border-white/20 p-5 text-center text-sm text-[#C4C4CC] hover:border-[#2563EB]">
                <span>Seleccionar imagen (JPG, PNG o WebP; máx. 10 MB)</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={handleNewImage} className="sr-only" />
              </label>
            )}
            {newPhoto.src && (
              <button
                type="button"
                onClick={() => setNewPhoto((current) => ({ ...current, src: '' }))}
                className="text-xs text-[#A1A1AA] hover:text-white"
              >
                Elegir otra foto
              </button>
            )}
            <button
              type="button"
              onClick={() => void addPhoto()}
              disabled={busy || !newPhoto.src || !newPhoto.title.trim() || !newPhoto.description.trim() || content.gallery.length >= 200}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#991B1B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Añadir a la galería
            </button>
          </div>
        </div>
      </article>

      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4">
        <div>
          <h3 className="font-display text-xl font-bold uppercase">Fotos actuales</h3>
          <p className="mt-1 text-xs text-[#A1A1AA]">{content.gallery.length} fotos. Edita los datos y guarda cada ficha.</p>
        </div>
      </div>
      {content.gallery.length === 0 ? (
        <p className="py-8 text-sm text-[#A1A1AA]">Todavía no hay fotos en la galería.</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {content.gallery.map((photo) => (
            <article key={photo.id} className="rounded-xl border border-white/10 p-4 sm:p-5">
              <div className="grid gap-4 sm:grid-cols-[140px_minmax(0,1fr)]">
                <div className="space-y-2">
                  <ImagePreview path={photo.src} alt={photo.title} />
                  <label className="block cursor-pointer rounded-md border border-white/15 px-3 py-2 text-center text-xs text-[#C4C4CC] hover:border-[#2563EB] hover:text-white">
                    Cambiar fotografía
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={busy}
                      onChange={async (event) => {
                        const file = event.target.files?.[0];
                        event.target.value = '';
                        if (!file) return;
                        const src = await onUpload(file);
                        if (src) updatePhoto(photo.id, { src });
                      }}
                      className="sr-only"
                    />
                  </label>
                </div>
                <div className="space-y-3">
                  <TextInput label="Título" value={photo.title} onChange={(title) => updatePhoto(photo.id, { title })} />
                  <TextArea label="Descripción" value={photo.description} rows={2} onChange={(description) => updatePhoto(photo.id, { description })} />
                  <div className="grid grid-cols-2 gap-3">
                    <TextInput label="Lugar" value={photo.location} onChange={(location) => updatePhoto(photo.id, { location })} />
                    <TextInput label="Año" value={photo.year} onChange={(year) => updatePhoto(photo.id, { year })} />
                  </div>
                  <TextInput label="Nota de cámara" value={photo.cameraNote} onChange={(cameraNote) => updatePhoto(photo.id, { cameraNote })} />
                  <div className="flex flex-wrap justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => void removePhoto(photo)}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-md border border-[#EF4444]/40 px-3 py-2 text-xs text-[#FCA5A5] hover:bg-[#EF4444]/10 disabled:opacity-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Eliminar
                    </button>
                    <button
                      type="button"
                      onClick={() => void onSave(content)}
                      disabled={busy}
                      className="inline-flex items-center gap-2 rounded-md border border-[#1D4ED8]/60 px-3 py-2 text-xs text-[#BFDBFE] hover:bg-[#1D4ED8]/20 disabled:opacity-50"
                    >
                      <Save className="h-4 w-4" aria-hidden="true" />
                      Guardar ficha
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

function MusicEditor({ content, busy, onSave, onChange }: EditorProps) {
  const firstChapter = content.setlist[0];
  const [newTrack, setNewTrack] = useState({
    chapterId: firstChapter?.id ?? '',
    number: firstChapter ? nextTrackNumber(firstChapter) : '',
    title: '',
    originalArtist: '',
    year: String(new Date().getFullYear()),
    tuning: 'E Standard',
    bpm: '100',
    soundcloudUrl: '',
  });
  const [validationError, setValidationError] = useState('');

  const updateTrack = (chapterId: string, trackId: string, patch: Partial<MusicTrack>) => {
    onChange({
      ...content,
      setlist: content.setlist.map((chapter) =>
        chapter.id === chapterId
          ? {
              ...chapter,
              tracks: chapter.tracks.map((track) =>
                track.id === trackId ? { ...track, ...patch } : track
              ),
            }
          : chapter
      ),
    });
  };

  const validateSoundCloudLinks = (siteContent: SiteContent): boolean => {
    const invalidTrack = siteContent.setlist
      .flatMap((chapter) => chapter.tracks)
      .find((track) => track.soundcloudUrl && !isSoundCloudTrackUrl(track.soundcloudUrl));
    if (invalidTrack) {
      setValidationError(`El enlace de SoundCloud de «${invalidTrack.title}» no es válido.`);
      return false;
    }
    if (!isSiteContent(siteContent)) {
      setValidationError('Revisa los datos de las canciones: faltan campos o hay números repetidos.');
      return false;
    }
    setValidationError('');
    return true;
  };

  const saveMusic = () => {
    if (validateSoundCloudLinks(content)) void onSave(content);
  };

  const removeTrack = async (chapterId: string, track: MusicTrack) => {
    if (!window.confirm(`¿Eliminar «${track.title}» del repertorio?`)) return;
    const updatedContent = {
      ...content,
      setlist: content.setlist.map((chapter) =>
        chapter.id === chapterId
          ? { ...chapter, tracks: chapter.tracks.filter((item) => item.id !== track.id) }
          : chapter
      ),
    };
    if (validateSoundCloudLinks(updatedContent)) await onSave(updatedContent);
  };

  const addTrack = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const chapter = content.setlist.find((item) => item.id === newTrack.chapterId);
    const soundcloudUrl = newTrack.soundcloudUrl.trim();
    if (!chapter || !isSoundCloudTrackUrl(soundcloudUrl)) {
      setValidationError('Introduce un enlace seguro de una canción de SoundCloud.');
      return;
    }
    if (chapter.tracks.some((track) => track.number === newTrack.number.trim())) {
      setValidationError('Ese número ya se utiliza en este capítulo.');
      return;
    }

    const track: MusicTrack = {
      id: crypto.randomUUID(),
      number: newTrack.number.trim(),
      title: newTrack.title.trim(),
      originalArtist: newTrack.originalArtist.trim(),
      year: newTrack.year.trim(),
      tuning: newTrack.tuning.trim(),
      bpm: Number(newTrack.bpm),
      soundcloudUrl,
    };
    const updatedContent = {
      ...content,
      setlist: content.setlist.map((item) =>
        item.id === chapter.id ? { ...item, tracks: [...item.tracks, track] } : item
      ),
    };
    if (!validateSoundCloudLinks(updatedContent)) return;
    if (await onSave(updatedContent)) {
      const savedChapter = updatedContent.setlist.find((item) => item.id === chapter.id);
      setNewTrack((current) => ({
        ...current,
        number: savedChapter ? nextTrackNumber(savedChapter) : current.number,
        title: '',
        originalArtist: '',
        soundcloudUrl: '',
      }));
    }
  };

  return (
    <div className="space-y-7">
      <p className="text-sm text-[#A1A1AA]">
        Administra las canciones del repertorio y pega el enlace de SoundCloud de cada tema. Los cambios se guardan y sincronizan con GitHub.
      </p>

      {validationError && (
        <p role="alert" className="text-sm text-[#F87171]">
          {validationError}
        </p>
      )}

      <form onSubmit={addTrack} className="rounded-xl border border-[#1D4ED8]/40 bg-[#080B14] p-5 sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <Music2 className="h-5 w-5 text-[#3B82F6]" aria-hidden="true" />
          <div>
            <h3 className="font-display text-lg font-bold uppercase">Añadir canción</h3>
            <p className="text-xs text-[#A1A1AA]">Solo se aceptan enlaces HTTPS de SoundCloud.</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-mono text-[#A1A1AA]">
            Capítulo
            <select
              value={newTrack.chapterId}
              onChange={(event) => {
                const chapter = content.setlist.find((item) => item.id === event.target.value);
                if (!chapter) return;
                setNewTrack((current) => ({
                  ...current,
                  chapterId: chapter.id,
                  number: nextTrackNumber(chapter),
                }));
              }}
              className="mt-2 w-full rounded-md border border-white/15 bg-[#040406] px-3 py-2.5 text-sm text-[#ECECF0] focus:border-[#2563EB] focus:outline-none"
            >
              {content.setlist.map((chapter) => (
                <option key={chapter.id} value={chapter.id}>
                  {chapter.title}
                </option>
              ))}
            </select>
          </label>
          <TextInput required label="N.º" value={newTrack.number} onChange={(number) => setNewTrack((current) => ({ ...current, number }))} />
          <TextInput required label="Título" value={newTrack.title} onChange={(title) => setNewTrack((current) => ({ ...current, title }))} />
          <TextInput required label="Artista" value={newTrack.originalArtist} onChange={(originalArtist) => setNewTrack((current) => ({ ...current, originalArtist }))} />
          <TextInput required label="Año" value={newTrack.year} onChange={(year) => setNewTrack((current) => ({ ...current, year }))} />
          <TextInput required label="Afinación" value={newTrack.tuning} onChange={(tuning) => setNewTrack((current) => ({ ...current, tuning }))} />
          <TextInput required label="BPM" type="number" value={newTrack.bpm} onChange={(bpm) => setNewTrack((current) => ({ ...current, bpm }))} />
          <TextInput
            required
            label="Enlace de SoundCloud"
            type="url"
            placeholder="https://soundcloud.com/..."
            value={newTrack.soundcloudUrl}
            onChange={(soundcloudUrl) => setNewTrack((current) => ({ ...current, soundcloudUrl }))}
          />
        </div>
        <button
          type="submit"
          disabled={busy || !newTrack.title.trim() || !newTrack.originalArtist.trim() || !newTrack.soundcloudUrl.trim()}
          className="mt-5 inline-flex items-center gap-2 rounded-md bg-[#991B1B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#B91C1C] disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          Añadir y publicar canción
        </button>
      </form>

      {content.setlist.map((chapter) => (
        <section key={chapter.id} className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <p className="font-mono text-xs text-[#3B82F6]">{chapter.decade}</p>
              <h3 className="font-display text-xl font-bold uppercase">{chapter.title}</h3>
            </div>
            <p className="text-xs text-[#A1A1AA]">
              {chapter.tracks.length} {chapter.tracks.length === 1 ? 'canción' : 'canciones'}
            </p>
          </div>

          {chapter.tracks.length === 0 ? (
            <p className="py-5 text-sm text-[#A1A1AA]">Todavía no hay canciones en este capítulo.</p>
          ) : (
            chapter.tracks.map((track) => (
              <article key={track.id} className="rounded-xl border border-white/10 p-4 sm:p-5">
                <div className="mb-4 flex items-center gap-3">
                  <Disc3 className="h-5 w-5 text-[#DC2626]" aria-hidden="true" />
                  <h4 className="font-display text-lg font-bold uppercase">
                    {track.number} · {track.title}
                  </h4>
                </div>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <TextInput label="N.º" value={track.number} onChange={(number) => updateTrack(chapter.id, track.id, { number })} />
                  <TextInput label="Título" value={track.title} onChange={(title) => updateTrack(chapter.id, track.id, { title })} />
                  <TextInput label="Artista" value={track.originalArtist} onChange={(originalArtist) => updateTrack(chapter.id, track.id, { originalArtist })} />
                  <TextInput label="Año" value={track.year} onChange={(year) => updateTrack(chapter.id, track.id, { year })} />
                  <TextInput label="Afinación" value={track.tuning} onChange={(tuning) => updateTrack(chapter.id, track.id, { tuning })} />
                  <TextInput label="BPM" type="number" value={String(track.bpm)} onChange={(bpm) => updateTrack(chapter.id, track.id, { bpm: Number(bpm) })} />
                  <TextInput
                    label="Enlace de SoundCloud"
                    type="url"
                    placeholder="https://soundcloud.com/..."
                    value={track.soundcloudUrl}
                    onChange={(soundcloudUrl) => updateTrack(chapter.id, track.id, { soundcloudUrl })}
                  />
                </div>
                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => void removeTrack(chapter.id, track)}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-md border border-[#EF4444]/40 px-3 py-2 text-xs text-[#FCA5A5] hover:bg-[#EF4444]/10 disabled:opacity-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Eliminar canción
                  </button>
                  <button
                    type="button"
                    onClick={saveMusic}
                    disabled={busy}
                    className="inline-flex items-center gap-2 rounded-md border border-[#1D4ED8]/60 px-3 py-2 text-xs text-[#BFDBFE] hover:bg-[#1D4ED8]/20 disabled:opacity-50"
                  >
                    <Save className="h-4 w-4" aria-hidden="true" />
                    Guardar canciones
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      ))}
    </div>
  );
}

function ImagePreview({ path, alt, emptyLabel = 'No se ha seleccionado una imagen' }: { path?: string; alt: string; emptyLabel?: string }) {
  return path ? (
    <img
      src={getSiteAssetUrl(path)}
      alt={alt}
      className="h-36 w-full rounded-lg border border-white/10 bg-[#040406] object-cover"
    />
  ) : (
    <div className="flex h-36 items-center justify-center rounded-lg border border-dashed border-white/15 bg-[#040406] px-4 text-center text-xs text-[#71717A]">
      {emptyLabel}
    </div>
  );
}

function TextInput({
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  required = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
}) {
  return (
    <label className="block text-xs font-mono text-[#A1A1AA]">
      {label}
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        required={required}
        min={type === 'number' ? 1 : undefined}
        max={type === 'number' ? 400 : undefined}
        step={type === 'number' ? 1 : undefined}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 w-full rounded-md border border-white/15 bg-[#040406] px-3 py-2.5 text-sm text-[#ECECF0] focus:border-[#2563EB] focus:outline-none"
      />
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
}) {
  return (
    <label className="block text-xs font-mono text-[#A1A1AA]">
      {label}
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        className="mt-2 w-full resize-y rounded-md border border-white/15 bg-[#040406] px-3 py-2.5 text-sm text-[#ECECF0] focus:border-[#2563EB] focus:outline-none"
      />
    </label>
  );
}

function SaveButton({ busy, onClick, label }: { busy: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={busy}
      className="inline-flex items-center gap-2 rounded-md bg-[#991B1B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:cursor-wait disabled:opacity-50"
    >
      <Save className="h-4 w-4" aria-hidden="true" />
      {busy ? 'Guardando...' : label}
    </button>
  );
}
