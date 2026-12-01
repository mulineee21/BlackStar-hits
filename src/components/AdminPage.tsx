import { useEffect, useState, type FormEvent } from 'react';
import { ArrowLeft, Check, LogOut, Pencil, Plus, RotateCcw, Save, Trash2, Upload } from 'lucide-react';
import { SiteContentAdmin } from './SiteContentAdmin';
import { isTourDate, isTourDateList, type TourDate } from '../data/tourTypes';

interface ConcertForm {
  date: string;
  time: string;
  city: string;
  venue: string;
  eventTitle: string;
  format: string;
  access: string;
  address: string;
  notes: string;
}

interface AdminSession {
  configured: boolean;
  authenticated: boolean;
}

const initialForm: ConcertForm = {
  date: '',
  time: '22:00',
  city: '',
  venue: '',
  eventTitle: '',
  format: 'Concierto completo',
  access: 'Entrada libre',
  address: '',
  notes: '',
};

const monthNumbers: Record<string, number> = {
  ENE: 0,
  FEB: 1,
  MAR: 2,
  ABR: 3,
  MAY: 4,
  JUN: 5,
  JUL: 6,
  AGO: 7,
  SEP: 8,
  OCT: 9,
  NOV: 10,
  DIC: 11,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

async function requestApi(url: string, init?: RequestInit): Promise<unknown> {
  const headers = new Headers(init?.headers);
  if (init?.body) headers.set('Content-Type', 'application/json');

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

async function loadConcerts(): Promise<TourDate[]> {
  const payload = await requestApi('/api/admin/concerts');
  if (!isTourDateList(payload)) {
    throw new Error('La lista de conciertos recibida no tiene un formato válido.');
  }
  return payload;
}

function dateValue(concert: TourDate): number {
  return Date.UTC(
    Number(concert.year),
    monthNumbers[concert.month] ?? 0,
    Number(concert.day)
  );
}

function sortConcerts(concerts: TourDate[]): TourDate[] {
  return [...concerts].sort((left, right) => {
    if (left.completed !== right.completed) return left.completed ? 1 : -1;
    return dateValue(left) - dateValue(right);
  });
}

function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  required = true,
  placeholder,
  autoComplete,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  required?: boolean;
  placeholder?: string;
  autoComplete?: string;
}) {
  return (
    <label htmlFor={id} className="block text-xs font-mono text-[#A1A1AA]">
      {label}
      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required={required}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="mt-2 w-full rounded-md border border-white/15 bg-[#040406] px-4 py-3 text-sm text-[#ECECF0] placeholder:text-[#52525B] focus:border-[#2563EB] focus:outline-none"
      />
    </label>
  );
}

export function AdminPage() {
  const [configured, setConfigured] = useState<boolean | null>(null);
  const [authenticated, setAuthenticated] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [concerts, setConcerts] = useState<TourDate[]>([]);
  const [form, setForm] = useState(initialForm);
  const [editingConcertId, setEditingConcertId] = useState('');
  const [adminSection, setAdminSection] = useState<
    'concerts' | 'band' | 'gallery' | 'music'
  >('concerts');
  const [busy, setBusy] = useState(false);
  const [busyConcertId, setBusyConcertId] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;

    const checkSession = async () => {
      try {
        const payload = await requestApi('/api/admin/session');
        if (
          !isRecord(payload) ||
          typeof payload.configured !== 'boolean' ||
          typeof payload.authenticated !== 'boolean'
        ) {
          throw new Error('No se pudo comprobar la sesión de administración.');
        }

        if (!active) return;
        const session: AdminSession = {
          configured: payload.configured,
          authenticated: payload.authenticated,
        };
        setConfigured(session.configured);
        setAuthenticated(session.authenticated);
        if (session.authenticated) setConcerts(sortConcerts(await loadConcerts()));
      } catch (error) {
        if (active) {
          setErrorMessage(
            error instanceof Error ? error.message : 'No se pudo conectar con el servidor.'
          );
        }
      } finally {
        if (active) setCheckingSession(false);
      }
    };

    void checkSession();
    return () => {
      active = false;
    };
  }, []);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setErrorMessage('');
    setNotice('');

    try {
      const payload = await requestApi('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      if (!isRecord(payload) || payload.authenticated !== true) {
        throw new Error('El servidor no ha confirmado el inicio de sesión.');
      }

      setAuthenticated(true);
      setPassword('');
      setConcerts(sortConcerts(await loadConcerts()));
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo iniciar sesión.');
    } finally {
      setBusy(false);
    }
  };

  const handleLoginAndSync = async () => {
    if (!username.trim() || !password) {
      setErrorMessage('Introduce tu usuario y contraseña para iniciar sesión y sincronizar.');
      return;
    }

    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      const login = await requestApi('/api/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password }),
      });
      if (!isRecord(login) || login.authenticated !== true) {
        throw new Error('El servidor no ha confirmado el inicio de sesión.');
      }

      setAuthenticated(true);
      setPassword('');
      setConcerts(sortConcerts(await loadConcerts()));
      await requestApi('/api/admin/sync', { method: 'POST' });
      setNotice('Has iniciado sesión y los cambios locales se han sincronizado con GitHub.');
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No se pudo iniciar sesión y sincronizar el repositorio.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    setBusy(true);
    setErrorMessage('');
    try {
      await requestApi('/api/admin/logout', { method: 'POST' });
      setAuthenticated(false);
      setConcerts([]);
      setPassword('');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudo cerrar sesión.');
    } finally {
      setBusy(false);
    }
  };

  const handleSync = async () => {
    setBusy(true);
    setErrorMessage('');
    setNotice('');
    try {
      await requestApi('/api/admin/sync', { method: 'POST' });
      setNotice('Los cambios locales del sitio están subidos a GitHub.');
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'No se pudieron subir los cambios a GitHub.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveConcert = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setErrorMessage('');
    setNotice('');

    try {
      const editing = Boolean(editingConcertId);
      const payload = await requestApi(
        editing
          ? `/api/admin/concerts/${encodeURIComponent(editingConcertId)}`
          : '/api/admin/concerts',
        {
        method: editing ? 'PUT' : 'POST',
        body: JSON.stringify(form),
        }
      );
      if (!isRecord(payload)) {
        throw new Error('El servidor no devolvió los datos del concierto guardado.');
      }
      const newConcert = payload.concert;
      if (!isTourDate(newConcert)) {
        throw new Error('El servidor no devolvió los datos del concierto guardado.');
      }
      setConcerts((current) =>
        sortConcerts(
          editing
            ? current.map((concert) => (concert.id === newConcert.id ? newConcert : concert))
            : [...current, newConcert]
        )
      );
      setForm(initialForm);
      setEditingConcertId('');
      setNotice(editing ? 'Concierto editado y subido a GitHub.' : 'Concierto añadido y subido a GitHub.');
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo guardar el concierto.';
      setErrorMessage(message);
      try {
        setConcerts(sortConcerts(await loadConcerts()));
      } catch (refreshError) {
        const refreshMessage =
          refreshError instanceof Error ? refreshError.message : 'No se pudo actualizar la agenda.';
        setErrorMessage(`${message} ${refreshMessage}`);
      }
    } finally {
      setBusy(false);
    }
  };

  const handleStartEditing = (concert: TourDate) => {
    setEditingConcertId(concert.id);
    setForm({
      date: new Date(dateValue(concert)).toISOString().slice(0, 10),
      time: concert.time,
      city: concert.city,
      venue: concert.venue,
      eventTitle: concert.eventTitle,
      format: concert.format,
      access: concert.access,
      address: concert.address,
      notes: concert.notes,
    });
    setErrorMessage('');
    setNotice('');
  };

  const handleCancelEditing = () => {
    setEditingConcertId('');
    setForm(initialForm);
    setErrorMessage('');
    setNotice('');
  };

  const handleDeleteConcert = async (concert: TourDate) => {
    const confirmed = window.confirm(
      `¿Quieres quitar "${concert.venue}" de la agenda? Dejará de aparecer en la página web.`
    );
    if (!confirmed) return;

    setBusyConcertId(concert.id);
    setErrorMessage('');
    setNotice('');
    try {
      await requestApi(`/api/admin/concerts/${encodeURIComponent(concert.id)}`, {
        method: 'DELETE',
      });
      setConcerts((current) => current.filter((item) => item.id !== concert.id));
      if (editingConcertId === concert.id) handleCancelEditing();
      setNotice('Concierto quitado de la agenda y sincronizado con GitHub.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo quitar el concierto.';
      setErrorMessage(message);
      try {
        setConcerts(sortConcerts(await loadConcerts()));
      } catch (refreshError) {
        const refreshMessage =
          refreshError instanceof Error ? refreshError.message : 'No se pudo actualizar la agenda.';
        setErrorMessage(`${message} ${refreshMessage}`);
      }
    } finally {
      setBusyConcertId('');
    }
  };

  const handleToggleCompleted = async (concert: TourDate) => {
    setBusyConcertId(concert.id);
    setErrorMessage('');
    setNotice('');

    try {
      const payload = await requestApi(`/api/admin/concerts/${encodeURIComponent(concert.id)}`, {
        method: 'PATCH',
        body: JSON.stringify({ completed: !concert.completed }),
      });
      if (!isRecord(payload) || !isTourDate(payload.concert)) {
        throw new Error('El servidor devolvió un estado de concierto no válido.');
      }

      const updatedConcert = payload.concert;
      setConcerts((current) =>
        sortConcerts(current.map((item) => (item.id === updatedConcert.id ? updatedConcert : item)))
      );
      setNotice(
        updatedConcert.completed
          ? 'Concierto marcado como finalizado y subido a GitHub.'
          : 'Concierto marcado como próximo y subido a GitHub.'
      );
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'No se pudo actualizar el concierto.';
      setErrorMessage(message);
      try {
        setConcerts(sortConcerts(await loadConcerts()));
      } catch (refreshError) {
        const refreshMessage =
          refreshError instanceof Error ? refreshError.message : 'No se pudo actualizar la agenda.';
        setErrorMessage(`${message} ${refreshMessage}`);
      }
    } finally {
      setBusyConcertId('');
    }
  };

  const updateForm = (field: keyof ConcertForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  return (
    <main className="min-h-screen bg-[#040406] px-5 py-8 text-[#ECECF0] sm:px-8 sm:py-12">
      <div className="mx-auto max-w-7xl">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-5 border-b border-white/10 pb-6">
          <div>
            <p className="font-mono text-xs tracking-wide text-[#EF4444]">BLACK STAR HITS · ADMIN</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold uppercase sm:text-4xl">
              Administración de conciertos
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-sm text-[#C4C4CC] transition-colors hover:border-[#2563EB] hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Ver página
            </a>
            {authenticated && (
              <>
                <button
                  type="button"
                  onClick={handleSync}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-md border border-[#1D4ED8]/60 px-4 py-2.5 text-sm text-[#BFDBFE] transition-colors hover:bg-[#1D4ED8]/20 disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  Sincronizar repositorio
                </button>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={busy}
                  className="inline-flex items-center gap-2 rounded-md border border-white/15 px-4 py-2.5 text-sm text-[#C4C4CC] transition-colors hover:border-[#EF4444] hover:text-white disabled:opacity-50"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Cerrar sesión
                </button>
              </>
            )}
          </div>
        </header>

        {checkingSession ? (
          <p className="py-12 text-center text-sm text-[#A1A1AA]">Comprobando acceso...</p>
        ) : !authenticated ? (
          <section className="mx-auto max-w-md rounded-2xl border border-white/10 bg-[#090A0F] p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold uppercase">Acceso de administrador</h2>
            <p className="mt-2 text-sm leading-relaxed text-[#A1A1AA]">
              Inicia sesión para añadir, editar y quitar conciertos, y actualizar su estado.
            </p>

            {configured === false ? (
              <p role="alert" className="mt-6 rounded-md border border-[#EF4444]/30 bg-[#EF4444]/10 p-4 text-sm text-[#FCA5A5]">
                El administrador no está configurado. Añade ADMIN_USERNAME, ADMIN_PASSWORD y
                SESSION_SECRET al archivo .env y reinicia el servidor.
              </p>
            ) : (
              <form onSubmit={handleLogin} className="mt-6 space-y-5">
                <Field
                  id="admin-username"
                  label="Usuario"
                  value={username}
                  onChange={setUsername}
                  autoComplete="username"
                />
                <Field
                  id="admin-password"
                  label="Contraseña"
                  value={password}
                  onChange={setPassword}
                  type="password"
                  autoComplete="current-password"
                />
                {errorMessage && (
                  <p role="alert" className="text-sm text-[#F87171]">
                    {errorMessage}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={busy}
                  className="w-full rounded-md bg-[#991B1B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:cursor-wait disabled:opacity-50"
                >
                  {busy ? 'Comprobando...' : 'Iniciar sesión'}
                </button>
                <button
                  type="button"
                  onClick={handleLoginAndSync}
                  disabled={busy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#1D4ED8]/60 px-5 py-3 text-sm font-semibold text-[#BFDBFE] transition-colors hover:bg-[#1D4ED8]/20 disabled:cursor-wait disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" aria-hidden="true" />
                  {busy ? 'Sincronizando...' : 'Iniciar sesión y sincronizar repositorio'}
                </button>
              </form>
            )}
          </section>
        ) : (
          <>
            <nav
              aria-label="Secciones de administración"
              className="mb-8 flex flex-wrap gap-2 border-b border-white/10 pb-4"
            >
              {([
                ['concerts', 'Conciertos'],
                ['band', 'La banda'],
                ['gallery', 'Galería'],
                ['music', 'Canciones'],
              ] as const).map(([section, label]) => (
                <button
                  key={section}
                  type="button"
                  onClick={() => setAdminSection(section)}
                  aria-current={adminSection === section ? 'page' : undefined}
                  className={`rounded-md px-4 py-2.5 text-sm font-semibold transition-colors ${
                    adminSection === section
                      ? 'bg-[#1D4ED8] text-white'
                      : 'border border-white/15 text-[#C4C4CC] hover:border-[#2563EB] hover:text-white'
                  }`}
                >
                  {label}
                </button>
              ))}
            </nav>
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
            {adminSection === 'band' ? (
              <SiteContentAdmin section="band" />
            ) : adminSection === 'gallery' ? (
              <SiteContentAdmin section="gallery" />
            ) : adminSection === 'music' ? (
              <SiteContentAdmin section="music" />
            ) : (
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <section className="rounded-2xl border border-white/10 bg-[#090A0F] p-6 sm:p-8">
              <h2 className="font-display text-2xl font-bold uppercase">
                {editingConcertId ? 'Editar concierto' : 'Añadir concierto'}
              </h2>
              <p className="mt-2 text-sm text-[#A1A1AA]">
                Completa los datos para publicarlo en la agenda. Cada cambio se sube a GitHub.
              </p>

              <form onSubmit={handleSaveConcert} className="mt-6 space-y-5">
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field
                    id="concert-date"
                    label="Fecha"
                    type="date"
                    value={form.date}
                    onChange={(value) => updateForm('date', value)}
                  />
                  <Field
                    id="concert-time"
                    label="Hora"
                    type="time"
                    value={form.time}
                    onChange={(value) => updateForm('time', value)}
                  />
                  <Field
                    id="concert-city"
                    label="Ciudad"
                    value={form.city}
                    onChange={(value) => updateForm('city', value)}
                  />
                  <Field
                    id="concert-venue"
                    label="Sala / recinto"
                    value={form.venue}
                    onChange={(value) => updateForm('venue', value)}
                  />
                </div>
                <Field
                  id="concert-title"
                  label="Título del evento"
                  value={form.eventTitle}
                  onChange={(value) => updateForm('eventTitle', value)}
                />
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field
                    id="concert-format"
                    label="Formato"
                    value={form.format}
                    onChange={(value) => updateForm('format', value)}
                  />
                  <Field
                    id="concert-access"
                    label="Acceso / entradas"
                    value={form.access}
                    onChange={(value) => updateForm('access', value)}
                  />
                </div>
                <Field
                  id="concert-address"
                  label="Dirección"
                  value={form.address}
                  onChange={(value) => updateForm('address', value)}
                />
                <label htmlFor="concert-notes" className="block text-xs font-mono text-[#A1A1AA]">
                  Detalles adicionales
                  <textarea
                    id="concert-notes"
                    rows={3}
                    maxLength={1000}
                    value={form.notes}
                    onChange={(event) => updateForm('notes', event.target.value)}
                    className="mt-2 w-full resize-y rounded-md border border-white/15 bg-[#040406] px-4 py-3 text-sm text-[#ECECF0] focus:border-[#2563EB] focus:outline-none"
                  />
                </label>
                <div className="flex flex-wrap gap-3">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-[#991B1B] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#B91C1C] disabled:cursor-wait disabled:opacity-50"
                  >
                    {editingConcertId ? (
                      <Save className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Plus className="h-4 w-4" aria-hidden="true" />
                    )}
                    {busy ? 'Guardando...' : editingConcertId ? 'Guardar cambios' : 'Añadir concierto'}
                  </button>
                  {editingConcertId && (
                    <button
                      type="button"
                      onClick={handleCancelEditing}
                      disabled={busy}
                      className="rounded-md border border-white/15 px-5 py-3 text-sm text-[#C4C4CC] transition-colors hover:border-white/30 hover:text-white disabled:opacity-50"
                    >
                      Cancelar edición
                    </button>
                  )}
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-white/10 bg-[#090A0F] p-6 sm:p-8">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold uppercase">Agenda</h2>
                  <p className="mt-2 text-sm text-[#A1A1AA]">
                    {concerts.length} {concerts.length === 1 ? 'concierto' : 'conciertos'}
                  </p>
                </div>
                <div className="flex gap-4 text-xs text-[#A1A1AA]">
                  <span>{concerts.filter((concert) => !concert.completed).length} próximos</span>
                  <span>{concerts.filter((concert) => concert.completed).length} finalizados</span>
                </div>
              </div>

              <div className="mt-6 divide-y divide-white/10 border-y border-white/10">
                {concerts.length === 0 ? (
                  <p className="py-8 text-sm text-[#A1A1AA]">Todavía no hay conciertos en la agenda.</p>
                ) : (
                  concerts.map((concert) => (
                    <article
                      key={concert.id}
                      className={`flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between ${
                        concert.completed ? 'opacity-60' : ''
                      }`}
                    >
                      <div>
                        <p className="font-mono text-xs text-[#A1A1AA]">
                          {concert.day} {concert.month} {concert.year} · {concert.time} h · {concert.city}
                        </p>
                        <h3
                          className={`mt-1 font-display text-xl font-bold uppercase ${
                            concert.completed ? 'line-through decoration-white/40 decoration-1' : ''
                          }`}
                        >
                          {concert.venue}
                        </h3>
                        <p className="mt-1 text-sm text-[#C4C4CC]">{concert.eventTitle}</p>
                        <p className="mt-1 text-xs text-[#71717A]">
                          {concert.completed ? 'Finalizado' : 'Próximo'}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => handleStartEditing(concert)}
                          disabled={busy || Boolean(busyConcertId)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-white/15 px-3 py-2.5 text-xs font-semibold text-[#C4C4CC] transition-colors hover:border-[#2563EB] hover:text-white disabled:cursor-wait disabled:opacity-50"
                        >
                          <Pencil className="h-4 w-4" aria-hidden="true" />
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteConcert(concert)}
                          disabled={busy || Boolean(busyConcertId)}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-[#EF4444]/40 px-3 py-2.5 text-xs font-semibold text-[#FCA5A5] transition-colors hover:bg-[#EF4444]/10 disabled:cursor-wait disabled:opacity-50"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                          Quitar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleToggleCompleted(concert)}
                          disabled={busy || Boolean(busyConcertId)}
                          className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-md border px-3 py-2.5 text-xs font-semibold transition-colors disabled:cursor-wait disabled:opacity-50 ${
                            concert.completed
                              ? 'border-white/15 text-[#A1A1AA] hover:border-[#2563EB] hover:text-white'
                              : 'border-[#1D4ED8]/60 text-[#BFDBFE] hover:bg-[#1D4ED8]/20'
                          }`}
                        >
                          {concert.completed ? (
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                          ) : (
                            <Check className="h-4 w-4" aria-hidden="true" />
                          )}
                          {busyConcertId === concert.id
                            ? 'Actualizando...'
                            : concert.completed
                              ? 'Marcar como próximo'
                              : 'Marcar terminado'}
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            </section>
          </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
