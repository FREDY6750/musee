// Hybrid client: Supabase online (if configured) + IndexedDB fallback

import { createClient } from '@supabase/supabase-js';
import dbManager from './utils/indexedDBManager';
import statsService from './services/statsService';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;
const USE_SUPABASE = String(import.meta.env.VITE_USE_SUPABASE || '').toLowerCase() === 'true';

const supabase = (USE_SUPABASE && SUPABASE_URL && SUPABASE_ANON_KEY)
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
  : null;

const isRemote = () => !!supabase;

// Small helpers for other services (e.g., mediaService)
export function isSupabaseEnabled() {
  return isRemote();
}

export function getSupabaseClient() {
  return supabase;
}

export function getSupabaseBucket() {
  return import.meta.env.VITE_SUPABASE_BUCKET || 'media';
}

// Initialize and seed the local DB if needed (noop for remote)
export async function initMuseumDB() {
  if (isRemote()) return true;
  await dbManager.init();
  if (dbManager.seedDatabase) {
    await dbManager.seedDatabase();
  }
}

// Load artifacts, events and stats in one call
export async function loadAllData() {
  if (isRemote()) {
    const [{ data: artifacts = [] }, { data: events = [] }] = await Promise.all([
      supabase.from('artifacts').select('*').order('id', { ascending: true }),
      supabase.from('events').select('*').order('date', { ascending: true }),
    ]);

    // Stats: take first row or fallback to local defaults
    const { data: statsRow, error: statsErr } = await supabase
      .from('stats')
      .select('*')
      .limit(1)
      .single();
    const stats = statsRow && !statsErr ? statsRow : await statsService.getStats();

    return { artifacts, events, stats };
  }

  await initMuseumDB();
  const [artifacts, events, stats] = await Promise.all([
    dbManager.getAllArtifacts(),
    dbManager.getAllEvents(),
    statsService.getStats(),
  ]);
  return { artifacts, events, stats };
}

// ------------- Artifacts -------------
export async function getAllArtifacts() {
  if (isRemote()) {
    const { data = [] } = await supabase
      .from('artifacts')
      .select('*')
      .order('id', { ascending: true });
    return data;
  }
  await initMuseumDB();
  return dbManager.getAllArtifacts();
}

export async function addArtifact(artifact) {
  if (isRemote()) {
    const { data, error } = await supabase
      .from('artifacts')
      .insert([artifact])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  await initMuseumDB();
  const id = await dbManager.addArtifact(artifact);
  return { ...artifact, id };
}

export async function updateArtifact(id, updates) {
  if (isRemote()) {
    const { error } = await supabase
      .from('artifacts')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
    const { data } = await supabase.from('artifacts').select('*').eq('id', id).single();
    return data;
  }
  await initMuseumDB();
  await dbManager.updateArtifact(id, updates);
  const updated = await dbManager.getArtifact(id);
  return updated;
}

export async function deleteArtifact(id) {
  if (isRemote()) {
    const { error } = await supabase
      .from('artifacts')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  }
  await initMuseumDB();
  await dbManager.deleteArtifact(id);
  return true;
}

export async function searchArtifacts(query, filters = {}) {
  if (isRemote()) {
    // Simple client-side filtering on fetched list (keeps compatibility)
    const list = await getAllArtifacts();
    const q = (query || '').toLowerCase();
    return list.filter(a => {
      const matchQuery = !q || a.name?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q);
      const matchCategory = !filters.category || filters.category === 'all' || a.category === filters.category;
      const matchEra = !filters.era || filters.era === 'all' || a.era === filters.era;
      const matchAudio = !filters.hasAudio || a.audio || a.hasAudio;
      return matchQuery && matchCategory && matchEra && matchAudio;
    });
  }
  await initMuseumDB();
  return dbManager.searchArtifacts(query, filters);
}

// ------------- Events -------------
export async function getAllEvents() {
  if (isRemote()) {
    const { data = [] } = await supabase
      .from('events')
      .select('*')
      .order('date', { ascending: true });
    return data;
  }
  await initMuseumDB();
  return dbManager.getAllEvents();
}

export async function addEvent(eventData) {
  if (isRemote()) {
    const { data, error } = await supabase
      .from('events')
      .insert([eventData])
      .select()
      .single();
    if (error) throw error;
    return data;
  }
  await initMuseumDB();
  const id = await dbManager.addEvent(eventData);
  return { ...eventData, id };
}

export async function updateEvent(id, updates) {
  if (isRemote()) {
    const { error } = await supabase
      .from('events')
      .update(updates)
      .eq('id', id);
    if (error) throw error;
    const { data, error: getErr } = await supabase.from('events').select('*').eq('id', id).single();
    if (getErr || !data) throw new Error('Événement non trouvé');
    return data;
  }
  await initMuseumDB();
  await dbManager.updateEvent(id, updates);
  const updated = await dbManager.getEvent(id);
  if (!updated) throw new Error('Événement non trouvé');
  return updated;
}

export async function deleteEvent(id) {
  if (isRemote()) {
    const { error } = await supabase
      .from('events')
      .delete()
      .eq('id', id);
    if (error) throw error;
    return true;
  }
  await initMuseumDB();
  await dbManager.deleteEvent(id);
  return true;
}

// ------------- Media -------------
// Media reste local (IndexedDB) par défaut. Pour Supabase Storage,
// il faudra configurer des buckets et adapter ces méthodes.
export async function addMedia(media) {
  await initMuseumDB();
  return dbManager.addMedia(media);
}

export async function getMedia(id) {
  await initMuseumDB();
  return dbManager.getMedia(id);
}

export async function deleteMedia(id) {
  await initMuseumDB();
  return dbManager.deleteMedia(id);
}

export async function getMediaByArtifactId(artifactId) {
  await initMuseumDB();
  return dbManager.getMediaByArtifactId(artifactId);
}

// ------------- Stats -------------
export async function getStats() {
  if (isRemote()) {
    const { data, error } = await supabase.from('stats').select('*').limit(1).single();
    if (data && !error) return data;
    return statsService.getStats();
  }
  return statsService.getStats();
}

export async function incrementVisits() {
  if (isRemote()) {
    const { data, error } = await supabase.from('stats').select('*').limit(1).single();
    if (error || !data) return statsService.incrementVisits();
    const { id, total_visits = 0 } = data;
    const { error: updErr } = await supabase
      .from('stats')
      .update({ total_visits: total_visits + 1 })
      .eq('id', id);
    if (updErr) throw updErr;
    return { ...data, total_visits: total_visits + 1 };
  }
  return statsService.incrementVisits();
}

export async function updateStats(updates) {
  if (isRemote()) {
    const { data, error } = await supabase.from('stats').select('*').limit(1).single();
    if (error || !data) return statsService.updateStats(updates);
    const { id } = data;
    const { error: updErr } = await supabase.from('stats').update(updates).eq('id', id);
    if (updErr) throw updErr;
    return { ...data, ...updates };
  }
  return statsService.updateStats(updates);
}

// Convenience export: a client-like object
const client = {
  // init/load
  initMuseumDB,
  loadAllData,
  // artifacts
  getAllArtifacts,
  addArtifact,
  updateArtifact,
  deleteArtifact,
  searchArtifacts,
  // events
  getAllEvents,
  addEvent,
  updateEvent,
  deleteEvent,
  // media (local)
  addMedia,
  getMedia,
  deleteMedia,
  getMediaByArtifactId,
  // stats
  getStats,
  incrementVisits,
  updateStats,
};

export default client;
