"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { onValue, ref, remove, set, update } from "firebase/database";
import { AGENDA_PATH, MUSICAS_PATH, musicasAuth, musicasDb } from "@/lib/firebase/musicas";

type Music = {
  title?: string; part?: string; author?: string; subauthor?: string; season?: string; youtube?: string;
  status?: string; fixed?: boolean; solemnity?: boolean; memory?: boolean; antiphon?: boolean;
  description?: string; chords?: string; melodicChords?: string; showChords?: boolean; lyrics?: string;
  createdAt?: number; updatedAt?: number; createdBy?: string; updatedBy?: string;
};
type Schedule = {
  title?: string; season?: string; cycle?: string; description?: string; readings?: string;
  songs?: Record<string, string[] | string>; order?: string[];
  specialCategory?: { name?: string; songs?: string[] } | null;
  createdAt?: number; updatedAt?: number; createdBy?: string; updatedBy?: string;
  createdByEmail?: string; updatedByEmail?: string;
};
type Song = Music & { id: string };
type VoiceRecognition = {
  lang: string; interimResults: boolean; onstart: (() => void) | null; onend: (() => void) | null;
  onerror: (() => void) | null; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start: () => void; stop: () => void;
};
type VoiceConstructor = new () => VoiceRecognition;

const PARTS = ["Entrada", "Ato Penitencial", "Senhor, tende piedade", "Glória", "Salmo Responsorial", "Aclamação ao Evangelho", "Ofertório", "Santo", "Aclamação Memorial", "Amém", "Pai Nosso", "Cordeiro de Deus", "Comunhão", "Pós-Comunhão", "Final / Envio", "Antífona de Entrada", "Antífona da Comunhão", "Antífona de Ofertório", "Outras Antífonas", "Outro"];
const SCHEDULE_PARTS = ["Antífona de Entrada", "Entrada", "Ato Penitencial", "Glória", "Salmo Responsorial", "Aclamação ao Evangelho", "Ofertório", "Santo", "Aclamação Memorial", "Pai Nosso", "Cordeiro de Deus", "Comunhão", "Antífona da Comunhão", "Final / Envio", "Outras Antífonas"];
const SEASONS = ["Comum", "Advento", "Natal", "Quaresma", "Tríduo Pascal", "Páscoa", "Pentecostes", "Tempo Pascal", "Nossa Senhora", "Santos", "Finados", "Outra ocasião"];
const normalize = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLocaleLowerCase("pt-BR");
const liturgicalPalettes: Record<string, { light: string; dark: string }> = {
  verde: { light: "#2e7d32", dark: "#84c48c" },
  roxo: { light: "#684595", dark: "#b79be0" },
  violeta: { light: "#684595", dark: "#b79be0" },
  branco: { light: "#806216", dark: "#d4b25c" },
  vermelho: { light: "#a53030", dark: "#ef7777" },
  rosa: { light: "#a64668", dark: "#e995b2" },
  preto: { light: "#4b4a48", dark: "#bcb8b1" },
  dourado: { light: "#806216", dark: "#d4b25c" },
};
const paletteForLiturgicalColor = (color?: string) => {
  const normalized = normalize(color || "");
  const name = Object.keys(liturgicalPalettes).find((candidate) => normalized.includes(candidate));
  return name ? liturgicalPalettes[name] : null;
};
const youtubeId = (url = "") => url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)?.[1] ?? "";
const keyFor = (part: string) => part.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
const todayKey = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
const fromKey = (key: string) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d); };
const dateLabel = (key: string, long = false) => fromKey(key).toLocaleDateString("pt-BR", long ? { weekday: "long", day: "numeric", month: "long", year: "numeric" } : { day: "2-digit", month: "2-digit", year: "numeric" });
const isPublic = (m: Music) => !m.status || m.status === "active";
const array = (x: unknown): string[] => Array.isArray(x) ? x.filter((v): v is string => typeof v === "string") : typeof x === "string" && x ? [x] : [];

function useFirebaseCatalog() {
  const [music, setMusic] = useState<Record<string, Music>>({});
  const [schedules, setSchedules] = useState<Record<string, Schedule>>({});
  const [loading, setLoading] = useState(true);
  const [schedulesLoaded, setSchedulesLoaded] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const stopMusic = onValue(ref(musicasDb, MUSICAS_PATH), (snap) => { setMusic(snap.val() ?? {}); setLoading(false); setError(""); }, (err) => { setError(err.message); setLoading(false); });
    const stopSchedule = onValue(ref(musicasDb, AGENDA_PATH), (snap) => { setSchedules(snap.val() ?? {}); setSchedulesLoaded(true); }, (err) => { setError(err.message); setSchedulesLoaded(true); });
    return () => { stopMusic(); stopSchedule(); };
  }, []);
  return { music, schedules, loading, schedulesLoaded, error };
}

export default function CatalogoMusicas() {
  const { music, schedules, loading, schedulesLoaded, error } = useFirebaseCatalog();
  const [query, setQuery] = useState("");
  const [part, setPart] = useState("");
  const [season, setSeason] = useState("");
  const [video, setVideo] = useState("");
  const [classification, setClassification] = useState<"" | "fixed" | "solemnity" | "memory" | "antiphon">("");
  const [catalogView, setCatalogView] = useState<"grid" | "list">("grid");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [repertoire, setRepertoire] = useState<string[]>([]);
  const [recentIds, setRecentIds] = useState<string[]>([]);
  const [voiceAvailable, setVoiceAvailable] = useState(false);
  const [listening, setListening] = useState(false);
  const recognition = useRef<VoiceRecognition | null>(null);
  const [theme, setTheme] = useState("light");
  const [selected, setSelected] = useState<Song | null>(null);
  const [tab, setTab] = useState<"lyrics" | "chords" | "melodic">("lyrics");
  const [transpose, setTranspose] = useState(0);
  const [fontSize, setFontSize] = useState(100);
  const [videoOpen, setVideoOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [adminTab, setAdminTab] = useState<"music" | "schedule" | "tools">("music");
  const [editingId, setEditingId] = useState("");
  const [notice, setNotice] = useState("");
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(2026, 0, 1));
  const [today, setToday] = useState("2026-01-01");
  const [selectedDate, setSelectedDate] = useState("2026-01-01");
  const [dayInfo, setDayInfo] = useState<{ liturgia?: string; cor?: string; leituras?: Record<string, unknown> } | null>(null);
  const [dailyError, setDailyError] = useState("");
  const [repertoireOpen, setRepertoireOpen] = useState(false);
  const [adminSearch, setAdminSearch] = useState("");
  const [adminStatus, setAdminStatus] = useState("");
  const [activeTab, setActiveTab] = useState("cantos");
  const [songForm, setSongForm] = useState<Music>({ title: "", part: "Entrada", author: "", subauthor: "", season: "", youtube: "", status: "active", fixed: false, solemnity: false, memory: false, antiphon: false, description: "", chords: "", melodicChords: "", showChords: false, lyrics: "" });
  const [scheduleForm, setScheduleForm] = useState({ date: "2026-01-01", editing: "", title: "", season: "", cycle: "", description: "", readings: "", songs: {} as Record<string, string[]>, order: SCHEDULE_PARTS.map(keyFor).concat("_especial"), specialName: "", specialSongs: [] as string[] });
  const [scheduleExpanded, setScheduleExpanded] = useState(false);
  const [deepLinkHandled, setDeepLinkHandled] = useState(false);
  const [printRepertoireLyrics, setPrintRepertoireLyrics] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const now = new Date(); const date = todayKey();
      setToday(date); setSelectedDate(date); setCalendarMonth(new Date(now.getFullYear(), now.getMonth(), 1));
      const voiceWindow = window as Window & { SpeechRecognition?: VoiceConstructor; webkitSpeechRecognition?: VoiceConstructor };
      setVoiceAvailable(!!(voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition));
      try { setFavorites(JSON.parse(localStorage.getItem("liturgiaFavoriteMusic") || "[]")); setRepertoire(JSON.parse(localStorage.getItem("liturgiaRepertorio") || "[]")); const history = JSON.parse(localStorage.getItem("liturgiaMusicHistory") || "[]"); setRecentIds(Array.isArray(history) ? history.filter((x): x is string => typeof x === "string").slice(0, 5) : []); setTheme(localStorage.getItem("liturgiaTheme") || "light"); setFontSize(Number(localStorage.getItem("liturgiaFontScale") || "1") * 100); } catch { /* preferência inválida: usar padrão */ }
    }, 0);
    const stop = onAuthStateChanged(musicasAuth, setUser);
    return () => { window.clearTimeout(timer); stop(); };
  }, []);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  useEffect(() => {
    const d = fromKey(selectedDate); const url = `https://liturgia.up.railway.app/v2/?dia=${d.getDate()}&mes=${d.getMonth() + 1}&ano=${d.getFullYear()}`;
    const controller = new AbortController();
    fetch(url, { signal: controller.signal }).then((r) => { if (!r.ok) throw new Error("A API litúrgica não respondeu."); return r.json(); }).then(setDayInfo).catch((e: Error) => { if (e.name !== "AbortError") setDailyError("Não foi possível consultar as leituras do dia. A agenda de cantos continua disponível."); });
    return () => controller.abort();
  }, [selectedDate]);

  const allSongs = useMemo(() => Object.entries(music).map(([id, m]) => ({ id, ...m })), [music]);
  const publicSongs = useMemo(() => allSongs.filter(isPublic), [allSongs]);
  const filtered = useMemo(() => {
    const q = normalize(query.trim());
    return publicSongs.filter((m) => (!q || normalize([m.title, m.author, m.subauthor, m.description, m.lyrics, m.chords, m.melodicChords, m.part, m.season].join(" ")).includes(q)) && (!part || m.part === part) && (!season || m.season === season) && (!video || (video === "yes" ? !!m.youtube : !m.youtube)) && (!classification || !!m[classification]) && (!favoritesOnly || favorites.includes(m.id)));
  }, [publicSongs, query, part, season, video, classification, favoritesOnly, favorites]);
  const grouped = useMemo(() => filtered.reduce<Record<string, Song[]>>((acc, song) => { (acc[song.part || "Outras músicas"] ??= []).push(song); return acc; }, {}), [filtered]);
  const chosenSchedule = schedules[selectedDate];
  const upcoming = Object.entries(schedules).filter(([key]) => key >= today).sort(([a], [b]) => a.localeCompare(b)).slice(0, 3);
  const monthDays = useMemo(() => {
    const first = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const start = new Date(first); start.setDate(first.getDate() - first.getDay());
    return Array.from({ length: 42 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  }, [calendarMonth]);

  const persist = (key: string, value: string[]) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* armazenamento bloqueado */ } };
  const toggleFavorite = (id: string) => setFavorites((old) => { const next = old.includes(id) ? old.filter((x) => x !== id) : [...old, id]; persist("liturgiaFavoriteMusic", next); return next; });
  const toggleRepertoire = (id: string) => setRepertoire((old) => { const next = old.includes(id) ? old.filter((x) => x !== id) : [...old, id]; persist("liturgiaRepertorio", next); return next; });
  function addDaySongsToRepertoire() {
    setRepertoire((old) => { const next = [...new Set([...old, ...selectedSongsForDay.map((song) => song.id)])]; persist("liturgiaRepertorio", next); return next; });
    setNotice("Os cantos desta celebração foram adicionados ao repertório.");
  }
  async function shareCelebration(key: string, title: string) {
    const url = `${window.location.origin}${window.location.pathname}?data=${encodeURIComponent(key)}`;
    try { if (navigator.share) await navigator.share({ title, text: `Sugestões de canto para ${title}.`, url }); else { await navigator.clipboard.writeText(url); setNotice("Link da celebração copiado."); } }
    catch { try { await navigator.clipboard.writeText(url); setNotice("Link da celebração copiado."); } catch { setNotice("Não foi possível compartilhar. Copie o endereço da página."); } }
  }
  const showSong = (song: Song) => { setSelected(song); setTab("lyrics"); setTranspose(0); setVideoOpen(false); setRecentIds((old) => { const next = [song.id, ...old.filter((x) => x !== song.id)].slice(0, 5); try { localStorage.setItem("liturgiaMusicHistory", JSON.stringify(next)); } catch { /* ignore */ } return next; }); };
  function startVoiceSearch() {
    const voiceWindow = window as Window & { SpeechRecognition?: VoiceConstructor; webkitSpeechRecognition?: VoiceConstructor };
    const Speech = voiceWindow.SpeechRecognition || voiceWindow.webkitSpeechRecognition;
    if (!Speech) return;
    if (!recognition.current) {
      const instance = new Speech(); instance.lang = "pt-BR"; instance.interimResults = false;
      instance.onstart = () => setListening(true); instance.onend = () => setListening(false);
      instance.onerror = () => { setListening(false); setNotice("Não foi possível usar o microfone. Confira as permissões do navegador."); };
      instance.onresult = (event) => { const transcript = event.results[0]?.[0]?.transcript; if (transcript) { setQuery(transcript); document.getElementById("mus-catalog")?.scrollIntoView({ behavior: "smooth" }); } };
      recognition.current = instance;
    }
    try { recognition.current.start(); } catch { recognition.current.stop(); }
  }
  useEffect(() => {
    if (loading || !schedulesLoaded || deepLinkHandled) return;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams(window.location.search);
      const sharedDate = params.get("data"); const sharedId = params.get("musica");
      if (sharedDate && schedules[sharedDate]) { setSelectedDate(sharedDate); setCalendarMonth(fromKey(sharedDate)); }
      if (sharedId && music[sharedId] && isPublic(music[sharedId])) showSong({ id: sharedId, ...music[sharedId] });
      setDeepLinkHandled(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loading, schedulesLoaded, deepLinkHandled, schedules, music]);
  const setFilter = (k: "part" | "season", value: string) => { if (k === "part") setPart(value); else setSeason(value); document.getElementById("mus-catalog")?.scrollIntoView({ behavior: "smooth" }); };
  const closeAdmin = () => { setAdminOpen(false); setNotice(""); };
  const openAdministration = () => { setNotice(""); if (user) { setLoginOpen(false); setAdminOpen(true); } else setLoginOpen(true); };

  async function signIn(formData: FormData) {
    try { await signInWithEmailAndPassword(musicasAuth, String(formData.get("email")), String(formData.get("password"))); setLoginOpen(false); setAdminOpen(true); setNotice("Acesso autenticado pelo Firebase."); }
    catch (e) { setNotice(`Não foi possível entrar: ${(e as { message?: string }).message || "verifique as credenciais"}`); }
  }
  async function saveMusic(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!user) return;
    if (!songForm.title?.trim() || !songForm.author?.trim() || !songForm.part || !songForm.lyrics?.trim()) { setNotice("Informe nome, autor, parte da Missa e letra."); return; }
    if (songForm.youtube && !youtubeId(songForm.youtube)) { setNotice("O endereço do YouTube não parece válido."); return; }
    const id = editingId || crypto.randomUUID().replaceAll("-", ""); const old = music[id] || {};
    try {
      await set(ref(musicasDb, `${MUSICAS_PATH}/${id}`), { ...songForm, title: songForm.title.trim(), author: songForm.author.trim(), createdAt: old.createdAt || Date.now(), updatedAt: Date.now(), createdBy: old.createdBy || user.uid, updatedBy: user.uid });
      setEditingId(""); setSongForm({ title: "", part: "Entrada", author: "", status: "active", lyrics: "" }); setNotice("Música salva no catálogo.");
    } catch (e) { setNotice(`Não foi possível salvar. Confira as regras do Firebase: ${(e as { message?: string }).message || "erro"}`); }
  }
  function editMusic(song: Song) { const { id, ...fields } = song; setEditingId(id); setSongForm({ ...fields }); setAdminTab("music"); window.scrollTo({ top: 0, behavior: "smooth" }); }
  async function deleteMusic(id: string) {
    if (!user || !window.confirm(`Excluir “${music[id]?.title || "esta música"}”?`)) return;
    try {
      const updates: Record<string, unknown> = { [`${MUSICAS_PATH}/${id}`]: null };
      for (const [date, schedule] of Object.entries(schedules)) {
        for (const [p, values] of Object.entries(schedule.songs || {})) {
          const original = array(values); const next = original.filter((x) => x !== id);
          if (next.length !== original.length) updates[`${AGENDA_PATH}/${date}/songs/${p}`] = next.length ? next : null;
        }
        if (schedule.specialCategory?.songs?.includes(id)) updates[`${AGENDA_PATH}/${date}/specialCategory/songs`] = schedule.specialCategory.songs.filter((x) => x !== id);
      }
      await update(ref(musicasDb), updates); setNotice("Música e referências correspondentes removidas.");
    } catch { setNotice("Não foi possível excluir. Verifique as regras do Firebase."); }
  }
  function startSchedule(key?: string) {
    if (key && schedules[key]) {
      const s = schedules[key]; const mapped: Record<string, string[]> = {};
      for (const [p, v] of Object.entries(s.songs || {})) mapped[p] = array(v);
      setScheduleForm({ date: key, editing: key, title: s.title || "", season: s.season || "", cycle: s.cycle || "", description: s.description || "", readings: s.readings || "", songs: mapped, order: s.order?.length ? s.order : SCHEDULE_PARTS.map(keyFor).concat("_especial"), specialName: s.specialCategory?.name || "", specialSongs: s.specialCategory?.songs || [] });
    } else setScheduleForm({ date: key || selectedDate, editing: "", title: "", season: "", cycle: "", description: "", readings: "", songs: {}, order: SCHEDULE_PARTS.map(keyFor).concat("_especial"), specialName: "", specialSongs: [] });
    setScheduleExpanded(true); setAdminTab("schedule"); setAdminOpen(true);
  }
  function duplicateSchedule(key: string) {
    const source = schedules[key]; if (!source) return;
    const date = fromKey(key); date.setDate(date.getDate() + 7);
    const mapped: Record<string, string[]> = {};
    for (const [part, songs] of Object.entries(source.songs || {})) mapped[part] = array(songs);
    setScheduleForm({ date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`, editing: "", title: `${source.title || "Celebração"} (cópia)`, season: source.season || "", cycle: source.cycle || "", description: source.description || "", readings: source.readings || "", songs: mapped, order: source.order?.length ? source.order : SCHEDULE_PARTS.map(keyFor).concat("_especial"), specialName: source.specialCategory?.name || "", specialSongs: source.specialCategory?.songs || [] });
    setScheduleExpanded(true); setAdminTab("schedule"); setAdminOpen(true);
  }
  async function saveSchedule(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); if (!user || !scheduleForm.title.trim()) return;
    const destinationExists = !!schedules[scheduleForm.date] && scheduleForm.editing !== scheduleForm.date;
    if (destinationExists && !window.confirm(`Já existe uma agenda em ${dateLabel(scheduleForm.date)}. Deseja substituí-la?`)) return;
    const old = schedules[scheduleForm.editing] || schedules[scheduleForm.date] || {};
    const record: Schedule = { ...old, title: scheduleForm.title.trim(), season: scheduleForm.season, cycle: scheduleForm.cycle, description: scheduleForm.description, readings: scheduleForm.readings, songs: Object.fromEntries(Object.entries(scheduleForm.songs).filter(([, ids]) => ids.length)), order: scheduleForm.order, specialCategory: scheduleForm.specialName && scheduleForm.specialSongs.length ? { name: scheduleForm.specialName, songs: scheduleForm.specialSongs } : null };
    try {
      const writes: Record<string, unknown> = { [`${AGENDA_PATH}/${scheduleForm.date}`]: { ...record, createdAt: old.createdAt || Date.now(), updatedAt: Date.now(), createdBy: old.createdBy || user.uid, updatedBy: user.uid, createdByEmail: old.createdByEmail || user.email || "", updatedByEmail: user.email || "" } };
      if (scheduleForm.editing && scheduleForm.editing !== scheduleForm.date) writes[`${AGENDA_PATH}/${scheduleForm.editing}`] = null;
      await update(ref(musicasDb), writes);
      setScheduleExpanded(false); setNotice("Agenda salva no Firebase.");
    } catch (e) { setNotice(`Não foi possível salvar a agenda: ${(e as { message?: string }).message || "erro"}`); }
  }
  async function removeSchedule(key: string) { if (!user || !confirm(`Excluir a agenda de ${dateLabel(key)}?`)) return; try { await remove(ref(musicasDb, `${AGENDA_PATH}/${key}`)); setNotice("Agenda removida."); } catch { setNotice("Não foi possível excluir esta agenda."); } }
  function exportBackup() {
    const blob = new Blob([JSON.stringify({ version: 3, exportedAt: new Date().toISOString(), musicasParaMissa: music, agendaMissa: schedules }, null, 2)], { type: "application/json" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = `backup-liturgia-${todayKey()}.json`; a.click(); window.setTimeout(() => URL.revokeObjectURL(a.href), 500);
  }
  async function importBackup(file?: File) {
    if (!user || !file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error("O arquivo excede o limite de 5 MB.");
      const data = JSON.parse(await file.text());
      const isRecord = (value: unknown): value is Record<string, unknown> => !!value && typeof value === "object" && !Array.isArray(value);
      if (!isRecord(data) || !isRecord(data.musicasParaMissa) || !isRecord(data.agendaMissa)) throw new Error("Formato inválido");
      if (!Object.values(data.musicasParaMissa).every(isRecord) || !Object.entries(data.agendaMissa).every(([key, value]) => /^\d{4}-\d{2}-\d{2}$/.test(key) && isRecord(value))) throw new Error("Estrutura inválida");
      const musicCount = Object.keys(data.musicasParaMissa).length; const scheduleCount = Object.keys(data.agendaMissa).length;
      const currentMusic = Object.keys(music).length; const currentSchedules = Object.keys(schedules).length;
      const confirmText = `Restaurar este backup substituirá os dados atuais.\n\nArquivo: ${musicCount} músicas e ${scheduleCount} agendas.\nBanco atual: ${currentMusic} músicas e ${currentSchedules} agendas.\n\nDeseja continuar?`;
      if (!window.confirm(confirmText)) return;
      await update(ref(musicasDb), { [MUSICAS_PATH]: data.musicasParaMissa, [AGENDA_PATH]: data.agendaMissa }); setNotice("Backup restaurado.");
    }
    catch { setNotice("Arquivo inválido ou não foi possível restaurar o backup."); }
  }

  const adminSongs = allSongs.filter((s) => (!adminStatus || (s.status || "active") === adminStatus) && (!adminSearch || normalize(`${s.title} ${s.author} ${s.part}`).includes(normalize(adminSearch))));
  const selectedSongsForDay = (() => {
    if (!chosenSchedule) return [] as Song[];
    const extra = chosenSchedule.specialCategory?.songs || [];
    const order = chosenSchedule.order?.length ? chosenSchedule.order : SCHEDULE_PARTS.map(keyFor).concat("_especial");
    const ids = order.flatMap((token) => {
      if (token === "_especial" || token === "especial") return extra;
      const p = SCHEDULE_PARTS.find((candidate) => keyFor(candidate) === token || candidate === token);
      return p ? array(chosenSchedule.songs?.[keyFor(p)] ?? chosenSchedule.songs?.[p]) : [];
    });
    for (const p of SCHEDULE_PARTS) if (!order.includes(keyFor(p)) && !order.includes(p)) ids.push(...array(chosenSchedule.songs?.[keyFor(p)] ?? chosenSchedule.songs?.[p]));
    if (!order.includes("_especial") && !order.includes("especial")) ids.push(...extra);
    return ids.map((id) => music[id] ? ({ id, ...music[id] }) : null).filter((x): x is Song => !!x && isPublic(x));
  })();
  const liturgicalPalette = paletteForLiturgicalColor(dayInfo?.cor);
  const recentSongs = recentIds.map((id) => music[id] ? ({ id, ...music[id] }) : null).filter((x): x is Song => !!x && isPublic(x));
  const repertoireParts = PARTS.map((part) => ({ part, songs: repertoire.map((id) => music[id] ? ({ id, ...music[id] }) : null).filter((song): song is Song => !!song && isPublic(song) && song.part === part) })).filter((group) => group.songs.length > 0);
  async function copyRepertoire() {
    const text = repertoireParts.map(({ part, songs }) => `${part}\n${songs.map((song) => `• ${song.title}${song.author ? ` — ${song.author}` : ""}`).join("\n")}`).join("\n\n");
    try { await navigator.clipboard.writeText(text); setNotice("Lista de cantos copiada."); }
    catch { setNotice("Não foi possível copiar. Verifique a permissão da área de transferência."); }
  }
  function printRepertoire(withLyrics: boolean) {
    setPrintRepertoireLyrics(withLyrics);
    window.setTimeout(() => { window.print(); setPrintRepertoireLyrics(false); }, 80);
  }
  const calendarScheduleKeys = new Set(Object.keys(schedules));

  return (
    <div className="mus-page" data-theme={theme} style={liturgicalPalette ? { "--mus-liturgical": liturgicalPalette.light, "--mus-liturgical-dark": liturgicalPalette.dark } as React.CSSProperties : undefined}>
      <a className="mus-skip" href="#mus-main">Pular para o conteúdo</a>
      <section className="mus-hero" aria-labelledby="mus-title">
        <div className="mus-hero-copy">
          <p className="mus-kicker">Liturgia e música a serviço da oração</p>
          <h1 id="mus-title">Cantos para cada Missa do ano</h1>
          <p>Encontre sugestões por parte da celebração, tempo litúrgico ou trecho da letra. Prepare com cuidado o canto que ajuda a assembleia a rezar.</p>
          <form className="mus-search" onSubmit={(e) => { e.preventDefault(); document.getElementById("mus-catalog")?.scrollIntoView({ behavior: "smooth" }); }} role="search">
            <label className="mus-visually-hidden" htmlFor="mus-hero-search">Procurar um canto</label><input id="mus-hero-search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Ex.: Santo, Ave Maria, Cordeiro de Deus" type="search" /><button className="mus-button mus-primary">Buscar cantos</button>
          </form>
        </div>
        <aside className="mus-today" aria-live="polite">
          <div className="mus-today-date"><strong>{fromKey(selectedDate).toLocaleDateString("pt-BR", { day: "2-digit" })}</strong><span>{dateLabel(selectedDate, true)}</span></div>
          <h2>{chosenSchedule?.title || dayInfo?.liturgia || "Celebração do dia"}</h2>
          <p>{chosenSchedule?.season || dayInfo?.cor ? `Tempo: ${chosenSchedule?.season || dayInfo?.cor}` : dailyError || "Sugestões de canto e leituras para a celebração."}</p>
          {chosenSchedule?.cycle && <span className="mus-pill">{chosenSchedule.cycle}</span>}
          <div className="mus-today-actions"><button className="mus-button" onClick={() => document.getElementById("mus-agenda")?.scrollIntoView({ behavior: "smooth" })}>Ver agenda</button><button className="mus-text-button" onClick={() => { setPart(""); setSeason(""); document.getElementById("mus-catalog")?.scrollIntoView({ behavior: "smooth" }); }}>Explorar catálogo</button></div>
        </aside>
      </section>

      <div id="mus-main">
        <section className="mus-section" id="mus-agenda" aria-labelledby="mus-agenda-title">
          <div className="mus-section-heading"><div><p className="mus-kicker">Prepare a celebração</p><h2 id="mus-agenda-title">Agenda litúrgica</h2><p>Escolha uma data para ver as sugestões de canto e as leituras.</p></div></div>
          <div className="mus-planner">
            <div className="mus-card mus-calendar">
              <div className="mus-month-nav"><button aria-label="Mês anterior" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() - 1, 1))}>‹</button><strong>{calendarMonth.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</strong><button aria-label="Próximo mês" onClick={() => setCalendarMonth(new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 1))}>›</button></div>
              <div className="mus-weekdays">{["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => <span key={`${d}${i}`}>{d}</span>)}</div>
              <div className="mus-days" aria-label="Calendário de Missas">{monthDays.map((d) => { const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; const outside = d.getMonth() !== calendarMonth.getMonth(); return <button key={key} aria-pressed={selectedDate === key} aria-label={`${dateLabel(key, true)}${calendarScheduleKeys.has(key) ? ", há agenda de cantos" : ""}`} className={`${outside ? "is-outside" : ""} ${key === today ? "is-today" : ""} ${selectedDate === key ? "is-selected" : ""} ${calendarScheduleKeys.has(key) ? "has-schedule" : ""}`} onClick={() => setSelectedDate(key)}>{d.getDate()}</button>; })}</div>
              <div className="mus-calendar-foot"><span><i /> Agenda publicada</span><button className="mus-button mus-small" onClick={() => { setSelectedDate(todayKey()); setCalendarMonth(new Date()); }}>Ir para hoje</button></div>
            </div>
            <div className="mus-card mus-day-panel" aria-live="polite">
              <div className="mus-day-heading"><div><span className="mus-overline">{dateLabel(selectedDate, true)}</span><h3>{chosenSchedule?.title || dayInfo?.liturgia || "Celebração litúrgica"}</h3><div className="mus-pills">{[chosenSchedule?.season, chosenSchedule?.cycle, dayInfo?.cor].filter(Boolean).map((x) => <span className="mus-pill" key={String(x)}>{String(x)}</span>)}</div></div>{chosenSchedule && <button className="mus-button mus-small" onClick={() => shareCelebration(selectedDate, chosenSchedule.title || "Celebração litúrgica")}>Compartilhar agenda</button>}</div>
              <div className="mus-day-actions"><button className={`mus-tab ${activeTab === "cantos" ? "active" : ""}`} onClick={() => setActiveTab("cantos")}>Cantos sugeridos ({selectedSongsForDay.length})</button><button className={`mus-tab ${activeTab === "leituras" ? "active" : ""}`} onClick={() => setActiveTab("leituras")}>Liturgia da Palavra</button></div>
              {activeTab === "cantos" ? <div className="mus-day-content">
                {chosenSchedule?.description && <p>{chosenSchedule.description}</p>}
                {selectedSongsForDay.length > 0 && <button className="mus-button mus-small" onClick={addDaySongsToRepertoire}>Adicionar todos ao repertório</button>}
                {selectedSongsForDay.length ? selectedSongsForDay.map((s) => <div className="mus-day-song" key={s.id}><div><b>{s.title}</b><small>{s.part} · {s.author}</small></div><button className="mus-button mus-small" onClick={() => showSong(s)}>Abrir canto</button></div>) : <div className="mus-empty"><h4>{chosenSchedule ? "Esta agenda ainda não tem cantos publicados." : "Não há sugestões cadastradas para esta data."}</h4><p>As celebrações e sugestões publicadas aparecerão aqui.</p></div>}
              </div> : <div className="mus-day-content">{chosenSchedule?.readings && <p className="mus-reading-text">{chosenSchedule.readings}</p>}{dayInfo?.leituras ? <ReadingList readings={dayInfo.leituras} /> : <p className="mus-empty">{dailyError || "As leituras do dia serão exibidas quando a API litúrgica estiver disponível."}</p>}</div>}
            </div>
          </div>
          {upcoming.length > 0 && <div className="mus-upcoming"><h3>Próximas celebrações</h3><div className="mus-upcoming-grid">{upcoming.map(([key, s]) => <button key={key} className="mus-upcoming-card" onClick={() => { setSelectedDate(key); setCalendarMonth(fromKey(key)); }}><time>{dateLabel(key, true)}</time><strong>{s.title || "Celebração litúrgica"}</strong><span>{s.season}{s.cycle ? ` · ${s.cycle}` : ""}</span></button>)}</div></div>}
        </section>

        <section className="mus-section" id="mus-catalog" aria-labelledby="mus-catalog-title">
          <div className="mus-section-heading mus-catalog-heading"><div><p className="mus-kicker">Acervo de cantos</p><h2 id="mus-catalog-title">Catálogo de músicas</h2><p>Organizado pelas partes da Missa e pelos tempos litúrgicos.</p></div><div className="mus-result" role="status">{loading ? "Carregando…" : `${filtered.length} ${filtered.length === 1 ? "canto" : "cantos"}`}</div></div>
          {error && <div className="mus-alert" role="alert">Não foi possível carregar o catálogo do Firebase: {error}. Verifique a conexão e as regras de leitura.</div>}
          <div className="mus-filters" role="search" aria-label="Filtros do catálogo">
            <label className="mus-visually-hidden" htmlFor="mus-query">Pesquisar músicas</label><input id="mus-query" type="search" placeholder="Música, autor, letra ou cifra…" value={query} onChange={(e) => setQuery(e.target.value)} /><button className={`mus-voice ${listening ? "listening" : ""}`} type="button" disabled={!voiceAvailable} onClick={startVoiceSearch} title={voiceAvailable ? "Pesquisar por voz em português" : "Busca por voz indisponível neste navegador"} aria-label={listening ? "Ouvindo busca por voz" : "Buscar músicas por voz"}>{listening ? "Ouvindo…" : "Buscar por voz"}</button>
            <label className="mus-visually-hidden" htmlFor="mus-part">Parte da Missa</label><select id="mus-part" value={part} onChange={(e) => setPart(e.target.value)}><option value="">Todas as partes</option>{PARTS.map((x) => <option key={x}>{x}</option>)}</select>
            <label className="mus-visually-hidden" htmlFor="mus-season">Tempo litúrgico</label><select id="mus-season" value={season} onChange={(e) => setSeason(e.target.value)}><option value="">Todos os tempos</option>{SEASONS.map((x) => <option key={x}>{x}</option>)}</select>
            <label className="mus-visually-hidden" htmlFor="mus-video">Filtro de vídeo</label><select id="mus-video" value={video} onChange={(e) => setVideo(e.target.value)}><option value="">Vídeo: todos</option><option value="yes">Com vídeo</option><option value="no">Sem vídeo</option></select>
            <label className="mus-visually-hidden" htmlFor="mus-classification">Classificação</label><select id="mus-classification" value={classification} onChange={(e) => setClassification(e.target.value as typeof classification)}><option value="">Todas as classificações</option><option value="fixed">Parte fixa</option><option value="solemnity">Solenidade</option><option value="memory">Memória</option><option value="antiphon">Antífona</option></select>
            <button className={`mus-filter-toggle ${favoritesOnly ? "active" : ""}`} aria-pressed={favoritesOnly} onClick={() => setFavoritesOnly(!favoritesOnly)}>★ Favoritos{favorites.length ? ` (${favorites.length})` : ""}</button>
          </div>
          <div className="mus-quick-filters" aria-label="Atalhos por parte da Missa">{["Entrada", "Salmo Responsorial", "Aclamação ao Evangelho", "Ofertório", "Santo", "Comunhão", "Final / Envio"].map((p) => <button key={p} aria-pressed={part === p} onClick={() => setFilter("part", part === p ? "" : p)}>{p}</button>)}</div>
          <div className="mus-view-toggle" role="group" aria-label="Visualização do catálogo"><span>Visualização:</span><button aria-pressed={catalogView === "grid"} onClick={() => setCatalogView("grid")}>Grade</button><button aria-pressed={catalogView === "list"} onClick={() => setCatalogView("list")}>Lista</button></div>
          {recentSongs.length > 0 && !query && !part && <aside className="mus-recent" aria-label="Músicas vistas recentemente"><strong>Vistas recentemente</strong><div>{recentSongs.map((song) => <button key={song.id} onClick={() => showSong(song)}>{song.title}</button>)}</div></aside>}
          {loading ? <div className="mus-empty"><span className="mus-loader" />Carregando músicas do catálogo…</div> : Object.keys(grouped).length ? <div className="mus-groups">{Object.entries(grouped).map(([group, songs]) => <details className="mus-group" key={group} open={!!(query || part || season || classification || favoritesOnly)}><summary><span className="mus-group-icon">♪</span><strong>{group}</strong><span className="mus-group-count">{songs.length}</span><span className="mus-chevron">⌄</span></summary><div className="mus-song-grid" data-view={catalogView}>{songs.map((song) => <article className="mus-song-card" key={song.id}><button className="mus-thumb" aria-label={`Abrir ${song.title}`} onClick={() => showSong(song)}>{youtubeId(song.youtube) ? <img src={`https://img.youtube.com/vi/${youtubeId(song.youtube)}/mqdefault.jpg`} alt="" loading="lazy" /> : <span aria-hidden="true">♫</span>}<i aria-hidden="true">▶</i></button><div className="mus-song-body"><button className="mus-song-title" onClick={() => showSong(song)}>{song.title || "Canto sem título"}</button><span className="mus-song-meta">{song.author || "Autor não informado"}{song.subauthor ? ` · ${song.subauthor}` : ""}</span><div className="mus-tags">{[song.season, song.fixed && "Parte fixa", song.solemnity && "Solenidade", song.memory && "Memória", song.antiphon && "Antífona"].filter(Boolean).map((x) => <span key={String(x)}>{String(x)}</span>)}</div></div><div className="mus-song-actions"><button aria-label={favorites.includes(song.id) ? "Remover dos favoritos" : "Adicionar aos favoritos"} aria-pressed={favorites.includes(song.id)} className={favorites.includes(song.id) ? "is-favorite" : ""} onClick={() => toggleFavorite(song.id)}>★</button><button aria-label={repertoire.includes(song.id) ? "Remover do repertório" : "Adicionar ao repertório"} aria-pressed={repertoire.includes(song.id)} onClick={() => toggleRepertoire(song.id)}>{repertoire.includes(song.id) ? "✓" : "+"}</button></div></article>)}</div></details>)}</div> : <div className="mus-empty"><h3>{publicSongs.length ? "Nenhuma música encontrada" : "O catálogo está sendo preparado"}</h3><p>{publicSongs.length ? "Tente remover algum filtro ou usar outra palavra." : "Quando os cantos forem publicados, aparecerão aqui organizados por parte da Missa."}</p></div>}
        </section>

        <section className="mus-repertoire-callout"><div><p className="mus-kicker">Sua celebração, seu repertório</p><h2>Monte uma lista de cantos</h2><p>Guarde localmente as músicas escolhidas e consulte-as enquanto prepara a Missa.</p></div><button className="mus-button mus-primary" onClick={() => setRepertoireOpen(true)}>Meu repertório{repertoire.length ? ` (${repertoire.length})` : ""}</button></section>

        {user && adminOpen && <AdminPanel user={user} music={music} schedules={schedules} allSongs={allSongs} tab={adminTab} setTab={setAdminTab} notice={notice} setNotice={setNotice} close={closeAdmin} signOut={() => signOut(musicasAuth)} form={songForm} setForm={setSongForm} editingId={editingId} setEditingId={setEditingId} onSaveMusic={saveMusic} onEditMusic={editMusic} onDeleteMusic={deleteMusic} search={adminSearch} setSearch={setAdminSearch} status={adminStatus} setStatus={setAdminStatus} adminSongs={adminSongs} scheduleForm={scheduleForm} setScheduleForm={setScheduleForm} scheduleExpanded={scheduleExpanded} setScheduleExpanded={setScheduleExpanded} onStartSchedule={startSchedule} onDuplicateSchedule={duplicateSchedule} onSaveSchedule={saveSchedule} onDeleteSchedule={removeSchedule} exportBackup={exportBackup} importBackup={importBackup} />}
      </div>

      <div className="mus-page-tools"><button aria-label="Alternar tema claro ou escuro" title="Alternar tema" onClick={() => { const next = theme === "dark" ? "light" : "dark"; setTheme(next); localStorage.setItem("liturgiaTheme", next); }}>◐</button><button onClick={openAdministration} title="Administração" aria-label="Acesso administrativo">♙</button><button onClick={() => setRepertoireOpen(true)} aria-label="Abrir meu repertório">☷{repertoire.length > 0 && <span>{repertoire.length}</span>}</button></div>

      {selected && <div className="mus-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setSelected(null); }}><article className="mus-modal" role="dialog" aria-modal="true" aria-labelledby="mus-detail-title"><button className="mus-modal-close" aria-label="Fechar" onClick={() => setSelected(null)}>×</button><span className="mus-pill">{selected.part}</span><h2 id="mus-detail-title">{selected.title}</h2><p className="mus-modal-meta">{selected.author}{selected.subauthor ? ` · ${selected.subauthor}` : ""}{selected.season ? ` · ${selected.season}` : ""}</p>{selected.description && <p className="mus-song-description">{selected.description}</p>}
        <div className="mus-detail-tools"><button onClick={() => setFontSize((x) => Math.max(80, x - 10))}>A−</button><span>{fontSize}%</span><button onClick={() => setFontSize((x) => Math.min(150, x + 10))}>A+</button><button onClick={() => window.print()}>Imprimir</button><button onClick={async () => { const url = `${location.origin}${location.pathname}?musica=${encodeURIComponent(selected.id)}`; if (navigator.share) await navigator.share({ title: selected.title, url }).catch(() => undefined); else await navigator.clipboard.writeText(url); }}>Compartilhar</button><button aria-pressed={favorites.includes(selected.id)} onClick={() => toggleFavorite(selected.id)}>{favorites.includes(selected.id) ? "★ Favorita" : "☆ Favoritar"}</button><button onClick={() => toggleRepertoire(selected.id)}>{repertoire.includes(selected.id) ? "✓ No repertório" : "+ Repertório"}</button></div>
        <div className="mus-detail-tabs"><button className={tab === "lyrics" ? "active" : ""} onClick={() => setTab("lyrics")}>Letra</button>{selected.showChords && selected.chords && <button className={tab === "chords" ? "active" : ""} onClick={() => setTab("chords")}>Cifra</button>}{selected.showChords && selected.melodicChords && <button className={tab === "melodic" ? "active" : ""} onClick={() => setTab("melodic")}>Cifra melódica</button>}</div>
        {tab === "lyrics" ? <div className="mus-lyrics" style={{ fontSize: `${fontSize}%` }}>{selected.lyrics || "Letra não cadastrada."}</div> : <><div className="mus-transpose"><span>Transposição</span><button onClick={() => setTranspose((x) => x - 1)}>−</button><strong>{transpose >= 0 ? `+${transpose}` : transpose}</strong><button onClick={() => setTranspose((x) => x + 1)}>+</button><button onClick={() => setTranspose(0)}>Zerar</button></div><pre className="mus-chords" style={{ fontSize: `${fontSize}%` }}>{transpose ? transposeChords(tab === "chords" ? selected.chords || "" : selected.melodicChords || "", transpose) : tab === "chords" ? selected.chords : selected.melodicChords}</pre></>}
        {youtubeId(selected.youtube) && <div className="mus-video"><h3>Ouça este canto</h3>{videoOpen ? <iframe src={`https://www.youtube-nocookie.com/embed/${youtubeId(selected.youtube)}?autoplay=1`} title={`Vídeo: ${selected.title}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen /> : <button onClick={() => setVideoOpen(true)}><img src={`https://img.youtube.com/vi/${youtubeId(selected.youtube)}/hqdefault.jpg`} alt="" /><span>▶</span><b>Carregar vídeo do YouTube</b></button>}</div>}
      </article></div>}

      {repertoireOpen && <div className="mus-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setRepertoireOpen(false); }}><article className="mus-modal mus-repertoire-modal" data-print-lyrics={printRepertoireLyrics ? "true" : "false"} role="dialog" aria-modal="true" aria-labelledby="rep-title"><button className="mus-modal-close" onClick={() => setRepertoireOpen(false)} aria-label="Fechar">×</button><h2 id="rep-title">Meu repertório</h2><p className="mus-modal-meta">Esta lista fica salva somente neste navegador.</p>{repertoireParts.length ? <><div className="mus-repertoire-list">{repertoireParts.map(({ part, songs }) => <section key={part}><h3>{part}</h3>{songs.map((song) => <div key={song.id}><button className="mus-song-title" onClick={() => { setRepertoireOpen(false); showSong(song); }}>{song.title}</button><button onClick={() => toggleRepertoire(song.id)} aria-label={`Remover ${song.title}`}>Remover</button></div>)}</section>)}</div><div className="mus-detail-tools"><button onClick={copyRepertoire}>Copiar lista</button><button onClick={() => printRepertoire(false)}>Imprimir lista</button><button onClick={() => printRepertoire(true)}>Imprimir com letras</button><button onClick={() => { setRepertoire([]); persist("liturgiaRepertorio", []); }}>Limpar lista</button></div><div className="mus-print-lyrics"><h2>Repertório da celebração</h2>{repertoireParts.map(({ part, songs }) => <section key={part}><h3>{part}</h3>{songs.map((song) => <article key={song.id}><h4>{song.title}</h4><p>{song.author || ""}</p><pre>{song.lyrics || "Letra não cadastrada."}</pre></article>)}</section>)}</div></> : <div className="mus-empty">Adicione cantos pelo botão + no catálogo.</div>}</article></div>}

      {loginOpen && <div className="mus-modal-backdrop" role="presentation" onMouseDown={(e) => { if (e.target === e.currentTarget) setLoginOpen(false); }}><article className="mus-modal mus-login-modal" role="dialog" aria-modal="true" aria-labelledby="login-title"><button className="mus-modal-close" onClick={() => setLoginOpen(false)} aria-label="Fechar">×</button><h2 id="login-title">Acesso administrativo</h2><p className="mus-modal-meta">Entre com a conta autorizada no Firebase Authentication.</p><form action={async (data) => { await signIn(data); }} className="mus-admin-form"><label>E-mail<input type="email" name="email" autoComplete="username" required /></label><label>Senha<input type="password" name="password" autoComplete="current-password" required /></label><button className="mus-button mus-primary">Entrar</button></form>{notice && <p className="mus-alert" role="alert">{notice}</p>}{user && <button className="mus-button" onClick={() => { setLoginOpen(false); setAdminOpen(true); }}>Abrir painel</button>}</article></div>}
      {notice && !adminOpen && !loginOpen && <div className="mus-toast" role="status">{notice}<button onClick={() => setNotice("")}>×</button></div>}
      <nav className="mus-bottom-nav" aria-label="Atalhos móveis"><button onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>⌂<span>Início</span></button><button onClick={() => document.getElementById("mus-agenda")?.scrollIntoView({ behavior: "smooth" })}>▦<span>Agenda</span></button><button onClick={() => document.getElementById("mus-catalog")?.scrollIntoView({ behavior: "smooth" })}>♫<span>Cantos</span></button><button onClick={() => setRepertoireOpen(true)}>☷<span>Repertório</span></button><button onClick={openAdministration}>♙<span>Admin</span></button></nav>
      <footer className="mus-footer">Liturgia.br — Música a serviço da oração.</footer>
    </div>
  );
}

function ReadingList({ readings }: { readings: Record<string, unknown> }) {
  const entries: [string, string][] = [["primeiraLeitura", "1ª leitura"], ["salmo", "Salmo responsorial"], ["segundaLeitura", "2ª leitura"], ["evangelho", "Evangelho"]];
  return <div className="mus-reading-list">{entries.flatMap(([key, label]) => {
    const value = readings[key];
    const items = Array.isArray(value) ? value : value == null ? [] : [value];
    return items.map((item, index) => {
      if (typeof item === "string") return <article key={`${key}-${index}`}><h4>{label}</h4><p>{item}</p></article>;
      if (!item || typeof item !== "object") return null;
      const reading = item as Record<string, unknown>;
      const title = typeof reading.titulo === "string" ? reading.titulo : "";
      const reference = typeof reading.referencia === "string" ? reading.referencia : "";
      const refrain = typeof reading.refrao === "string" ? reading.refrao : "";
      const text = typeof reading.texto === "string" ? reading.texto : "";
      if (!title && !reference && !refrain && !text) return null;
      return <article key={`${key}-${index}`}><h4>{label}</h4>{title && <p><strong>{title}</strong></p>}{reference && <b>{reference}</b>}{refrain && <p><strong>Refrão:</strong> {refrain}</p>}{text && <p>{text}</p>}</article>;
    });
  })}</div>;
}

function transposeChords(text: string, steps: number) {
  const notes = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  const flat: Record<string, string> = { Db: "C#", Eb: "D#", Gb: "F#", Ab: "G#", Bb: "A#" };
  return text.replace(/\b([A-G](?:#|b)?)(m|maj|min|dim|aug|sus|add)?(\d*)/g, (whole, note: string, suffix: string, extra: string) => { const canonical = flat[note] || note; const idx = notes.indexOf(canonical); return idx < 0 ? whole : `${notes[(idx + steps % 12 + 12) % 12]}${suffix || ""}${extra || ""}`; });
}

type AdminPanelProps = {
  user: User; music: Record<string, Music>; schedules: Record<string, Schedule>; allSongs: Song[];
  tab: "music" | "schedule" | "tools"; setTab: (x: "music" | "schedule" | "tools") => void;
  notice: string; setNotice: (x: string) => void; close: () => void; signOut: () => void;
  form: Music; setForm: (x: Music) => void; editingId: string; setEditingId: (x: string) => void;
  onSaveMusic: (e: React.FormEvent<HTMLFormElement>) => void; onEditMusic: (s: Song) => void; onDeleteMusic: (id: string) => void;
  search: string; setSearch: (x: string) => void; status: string; setStatus: (x: string) => void; adminSongs: Song[];
  scheduleForm: { date: string; editing: string; title: string; season: string; cycle: string; description: string; readings: string; songs: Record<string, string[]>; order: string[]; specialName: string; specialSongs: string[] };
  setScheduleForm: (x: AdminPanelProps["scheduleForm"]) => void; scheduleExpanded: boolean; setScheduleExpanded: (x: boolean) => void;
  onStartSchedule: (key?: string) => void; onDuplicateSchedule: (key: string) => void; onSaveSchedule: (e: React.FormEvent<HTMLFormElement>) => void; onDeleteSchedule: (key: string) => void;
  exportBackup: () => void; importBackup: (f?: File) => void;
};

function AdminPanel(p: AdminPanelProps) {
  const patch = (fields: Partial<AdminPanelProps["scheduleForm"]>) => p.setScheduleForm({ ...p.scheduleForm, ...fields });
  const moveOrder = (index: number, direction: number) => { const order = [...p.scheduleForm.order]; const next = index + direction; if (next < 0 || next >= order.length) return; [order[index], order[next]] = [order[next], order[index]]; patch({ order }); };
  const active = p.allSongs.filter(isPublic).length;
  return <section className="mus-admin" role="dialog" aria-modal="true" aria-label="Painel administrativo">
    <header className="mus-admin-header"><div><span className="mus-kicker">Sessão autenticada</span><h2>Painel administrativo</h2><p>{p.user.email || p.user.uid}</p></div><div className="mus-admin-actions"><button className="mus-button" onClick={p.close}>Voltar ao catálogo</button><button className="mus-button" onClick={p.signOut}>Sair</button></div></header>
    <nav className="mus-admin-tabs" aria-label="Seções administrativas">{([ ["music", "Músicas"], ["schedule", "Agenda"], ["tools", "Ferramentas"] ] as const).map(([key, label]) => <button key={key} className={p.tab === key ? "active" : ""} onClick={() => p.setTab(key)}>{label}</button>)}</nav>
    <div className="mus-admin-stats"><div><b>{active}</b><span>Músicas ativas</span></div><div><b>{p.allSongs.length - active}</b><span>Rascunhos / revisão</span></div><div><b>{Object.keys(p.schedules).length}</b><span>Agendas</span></div><div><b>{p.allSongs.filter((s) => !!s.youtube).length}</b><span>Com vídeo</span></div></div>
    {p.notice && <p className="mus-alert" role="status">{p.notice}</p>}
    {p.tab === "music" && <section className="mus-admin-section"><div className="mus-section-heading"><div><h3>Músicas cadastradas</h3><p>Cadastre, edite e publique cantos no catálogo.</p></div><button className="mus-button mus-primary" onClick={() => { p.setEditingId(""); p.setForm({ title: "", part: "Entrada", author: "", status: "active", lyrics: "" }); }}>Nova música</button></div>
      <form className="mus-admin-form mus-admin-grid" onSubmit={p.onSaveMusic}>
        <label>Nome da música *<input required value={p.form.title || ""} onChange={(e) => p.setForm({ ...p.form, title: e.target.value })} /></label>
        <label>Parte da Missa *<select required value={p.form.part || ""} onChange={(e) => p.setForm({ ...p.form, part: e.target.value })}>{PARTS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>Autor *<input required value={p.form.author || ""} onChange={(e) => p.setForm({ ...p.form, author: e.target.value })} /></label>
        <label>Subautor / Coral<input value={p.form.subauthor || ""} onChange={(e) => p.setForm({ ...p.form, subauthor: e.target.value })} /></label>
        <label>Tempo litúrgico<select value={p.form.season || ""} onChange={(e) => p.setForm({ ...p.form, season: e.target.value })}><option value="">Não informado</option>{SEASONS.map((x) => <option key={x}>{x}</option>)}</select></label>
        <label>Link do YouTube<input type="url" value={p.form.youtube || ""} onChange={(e) => p.setForm({ ...p.form, youtube: e.target.value })} placeholder="https://youtu.be/…" /></label>
        <label>Status<select value={p.form.status || "active"} onChange={(e) => p.setForm({ ...p.form, status: e.target.value })}><option value="active">Ativa — pública</option><option value="draft">Rascunho</option><option value="review">Em revisão</option><option value="archived">Arquivada</option></select></label>
        <label className="mus-wide">Classificações <span className="mus-checkbox-row">{([["fixed", "Parte fixa"], ["solemnity", "Solenidade"], ["memory", "Memória"], ["antiphon", "Antífona"], ["showChords", "Exibir cifras"]] as const).map(([key, label]) => <span key={key}><input type="checkbox" checked={!!p.form[key]} onChange={(e) => p.setForm({ ...p.form, [key]: e.target.checked })} /> {label}</span>)}</span></label>
        <label className="mus-wide">Descrição<textarea value={p.form.description || ""} onChange={(e) => p.setForm({ ...p.form, description: e.target.value })} /></label>
        <label>Cifra<textarea value={p.form.chords || ""} onChange={(e) => p.setForm({ ...p.form, chords: e.target.value })} /></label>
        <label>Cifra melódica<textarea value={p.form.melodicChords || ""} onChange={(e) => p.setForm({ ...p.form, melodicChords: e.target.value })} /></label>
        <label className="mus-wide">Letra da música *<textarea required className="mus-lyrics-input" value={p.form.lyrics || ""} onChange={(e) => p.setForm({ ...p.form, lyrics: e.target.value })} /><small>Também é possível colar a letra diretamente neste campo.</small></label>
        <div className="mus-wide mus-form-actions"><button type="button" className="mus-button" onClick={() => { p.setEditingId(""); p.setForm({ title: "", part: "Entrada", author: "", status: "active", lyrics: "" }); }}>Cancelar</button><button className="mus-button mus-primary">{p.editingId ? "Atualizar música" : "Salvar música"}</button></div>
      </form>
      <div className="mus-admin-filters"><input value={p.search} onChange={(e) => p.setSearch(e.target.value)} placeholder="Buscar nas músicas cadastradas…" /><select value={p.status} onChange={(e) => p.setStatus(e.target.value)}><option value="">Todos os status</option><option value="active">Ativas</option><option value="draft">Rascunhos</option><option value="review">Em revisão</option><option value="archived">Arquivadas</option></select></div>
      {p.adminSongs.map((s) => <div className="mus-admin-row" key={s.id}><div><b>{s.title}</b><small>{s.part} · {s.status || "active"} · {s.author}</small></div><div><button className="mus-button mus-small" onClick={() => p.onEditMusic(s)}>Editar</button><button className="mus-button mus-small mus-danger" onClick={() => p.onDeleteMusic(s.id)}>Excluir</button></div></div>)}
    </section>}
    {p.tab === "schedule" && <section className="mus-admin-section"><div className="mus-section-heading"><div><h3>Agenda de Missas</h3><p>Selecione músicas publicadas para cada momento da celebração.</p></div><button className="mus-button mus-primary" onClick={() => p.onStartSchedule()}>Nova agenda</button></div>
      {p.scheduleExpanded && <form className="mus-admin-form mus-admin-grid" onSubmit={p.onSaveSchedule}><label>Data da Missa *<input type="date" required value={p.scheduleForm.date} onChange={(e) => patch({ date: e.target.value })} /></label><label>Celebração / título *<input required value={p.scheduleForm.title} onChange={(e) => patch({ title: e.target.value })} placeholder="Ex.: Domingo do Tempo Comum" /></label><label>Tempo litúrgico<select value={p.scheduleForm.season} onChange={(e) => patch({ season: e.target.value })}><option value="">Não informado</option>{SEASONS.map((x) => <option key={x}>{x}</option>)}</select></label><label>Ano litúrgico<select value={p.scheduleForm.cycle} onChange={(e) => patch({ cycle: e.target.value })}><option value="">Não informado</option>{["Ano A", "Ano B", "Ano C"].map((x) => <option key={x}>{x}</option>)}</select></label><label className="mus-wide">Descrição da celebração<textarea value={p.scheduleForm.description} onChange={(e) => patch({ description: e.target.value })} /></label><label className="mus-wide">Leituras / referências<textarea value={p.scheduleForm.readings} onChange={(e) => patch({ readings: e.target.value })} /></label>
        <fieldset className="mus-wide mus-schedule-picker"><legend>Ordem da celebração</legend><div className="mus-order-list">{p.scheduleForm.order.map((key, index) => { const label = key === "_especial" || key === "especial" ? p.scheduleForm.specialName || "Categoria especial" : SCHEDULE_PARTS.find((part) => keyFor(part) === key || part === key) || key; return <div key={`${key}-${index}`}><span>{index + 1}. {label}</span><button type="button" aria-label={`Mover ${label} para cima`} disabled={index === 0} onClick={() => moveOrder(index, -1)}>↑</button><button type="button" aria-label={`Mover ${label} para baixo`} disabled={index === p.scheduleForm.order.length - 1} onClick={() => moveOrder(index, 1)}>↓</button></div>; })}</div></fieldset>
        {SCHEDULE_PARTS.map((part) => { const choices = p.allSongs.filter((s) => s.part === part); const ids = p.scheduleForm.songs[keyFor(part)] || p.scheduleForm.songs[part] || []; return <fieldset className="mus-wide mus-schedule-picker" key={part}><legend>{part}</legend>{choices.length ? <div className="mus-checkbox-row">{choices.map((s) => <label key={s.id}><input type="checkbox" checked={ids.includes(s.id)} onChange={(e) => patch({ songs: { ...p.scheduleForm.songs, [keyFor(part)]: e.target.checked ? [...ids, s.id] : ids.filter((id) => id !== s.id) } })} /> {s.title}</label>)}</div> : <small>Nenhuma música cadastrada nesta parte.</small>}</fieldset>; })}
        <label className="mus-wide">Categoria especial (opcional)<input value={p.scheduleForm.specialName} onChange={(e) => patch({ specialName: e.target.value })} placeholder="Ex.: Cantos da Vigília Pascal" /></label><fieldset className="mus-wide mus-schedule-picker"><legend>Cantos da categoria especial</legend><div className="mus-checkbox-row">{p.allSongs.map((s) => <label key={s.id}><input type="checkbox" checked={p.scheduleForm.specialSongs.includes(s.id)} onChange={(e) => patch({ specialSongs: e.target.checked ? [...p.scheduleForm.specialSongs, s.id] : p.scheduleForm.specialSongs.filter((id) => id !== s.id) })} /> {s.title}</label>)}</div></fieldset><div className="mus-wide mus-form-actions"><button type="button" className="mus-button" onClick={() => p.setScheduleExpanded(false)}>Cancelar</button><button className="mus-button mus-primary">Salvar agenda</button></div>
      </form>}
      {Object.entries(p.schedules).sort(([a], [b]) => b.localeCompare(a)).map(([key, s]) => <div className="mus-admin-row" key={key}><div><b>{s.title || "Celebração litúrgica"}</b><small>{dateLabel(key)} · {s.season}</small></div><div><button className="mus-button mus-small" onClick={() => p.onStartSchedule(key)}>Editar</button><button className="mus-button mus-small" onClick={() => p.onDuplicateSchedule(key)}>Duplicar</button><button className="mus-button mus-small mus-danger" onClick={() => p.onDeleteSchedule(key)}>Excluir</button></div></div>)}
    </section>}
    {p.tab === "tools" && <section className="mus-admin-section"><h3>Ferramentas e backup</h3><div className="mus-tools-grid"><article><h4>Exportar backup</h4><p>Baixe músicas e agendas em JSON.</p><button className="mus-button" onClick={p.exportBackup}>Exportar JSON</button></article><article><h4>Restaurar backup</h4><p>Substitui os dados atuais pelos dados do arquivo.</p><input type="file" accept="application/json,.json" onChange={(e) => p.importBackup(e.target.files?.[0])} /></article><article><h4>Verificação de conteúdo</h4><p>{p.allSongs.filter((s) => !s.title || !s.author || !s.part || !s.lyrics).length} músicas com campos essenciais incompletos.</p></article></div></section>}
  </section>;
}
