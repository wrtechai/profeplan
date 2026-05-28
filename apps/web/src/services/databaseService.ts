import { supabase } from './supabaseClient';

const GENERATED_CONTENTS_CACHE_TTL_MS = 15000;
const generatedContentsCache = new Map<string, { ts: number; data: any[] }>();
const generatedContentsInFlight = new Map<string, Promise<any[]>>();

/**
 * Salva o conteúdo gerado pela IA no banco de dados.
 */
export const saveGeneratedContent = async (
  userId: string,
  type: string,
  folder: string,
  title: string,
  content: string
) => {
  const { data, error } = await supabase
    .from('generated_contents')
    .insert([
      {
        user_id: userId,
        type: type,
        folder: folder,
        title: title,
        content: content
      }
    ])
    .select();

  if (error) {
    console.error("Erro ao salvar conteúdo gerado:", error.message);
    return null;
  }

  return data[0];
};

/**
 * Busca todos os conteúdos gerados por um usuário.
 */
export const getGeneratedContents = async (userId: string, forceRefresh: boolean = false) => {
  const now = Date.now();
  const cached = generatedContentsCache.get(userId);
  if (!forceRefresh && cached && now - cached.ts < GENERATED_CONTENTS_CACHE_TTL_MS) {
    return cached.data;
  }

  const inFlight = generatedContentsInFlight.get(userId);
  if (!forceRefresh && inFlight) {
    return inFlight;
  }

  const fetchPromise = (async () => {
    const baseQuery = supabase
      .from('generated_contents')
      .select('id, user_id, type, folder, title, content, created_at');

    // Estratégia 1: consulta principal (mais completa e ordenada)
    const primary = await baseQuery
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(200);

    if (!primary.error) {
      const rows = primary.data || [];
      generatedContentsCache.set(userId, { ts: Date.now(), data: rows });
      return rows;
    }

    const primaryMsg = String(primary.error.message || '');
    const isStatementTimeout = primaryMsg.toLowerCase().includes('statement timeout');

    // Estratégia 2: fallback resiliente para timeout (reduz custo da query)
    if (isStatementTimeout) {
      const fallback = await baseQuery
        .eq('user_id', userId)
        .limit(100);

      if (!fallback.error) {
        const rows = (fallback.data || []).sort(
          (a: any, b: any) =>
            new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
        );
        generatedContentsCache.set(userId, { ts: Date.now(), data: rows });
        console.warn('[databaseService] Timeout no ORDER BY. Fallback local aplicado para generated_contents.');
        return rows;
      }
    }

    console.error("Erro ao buscar conteúdos:", primary.error.message);
    return [];
  })();

  generatedContentsInFlight.set(userId, fetchPromise);
  try {
    return await fetchPromise;
  } finally {
    generatedContentsInFlight.delete(userId);
  }
};

/**
 * Atualiza um conteúdo existente.
 */
export const updateGeneratedContent = async (id: string, updates: { title?: string, content?: string }) => {
  const { data, error } = await supabase
    .from('generated_contents')
    .update(updates)
    .eq('id', id)
    .select();

  if (error) {
    console.error("Erro ao atualizar conteúdo:", error.message);
    throw error;
  }

  return data[0];
};

/**
 * Remove um conteúdo.
 */
export const deleteGeneratedContent = async (id: string) => {
  const { error } = await supabase
    .from('generated_contents')
    .delete()
    .eq('id', id);

  if (error) {
    console.error("Erro ao deletar conteúdo:", error.message);
    throw error;
  }
};

/**
 * Atualiza as preferências e o perfil de aprendizado do professor.
 */
export const updateLearningProfile = async (userId: string, preferences: object) => {
  const { error } = await supabase
    .from('user_learning_profile')
    .upsert({
      user_id: userId,
      preferences: preferences,
      last_updated: new Date().toISOString()
    });

  if (error) {
    console.error("Erro ao atualizar perfil de aprendizado:", error.message);
  }
};

/**
 * Busca questões do ENEM filtrando por critérios.
 */
export const fetchEnemQuestions = async (
  area: string,
  subject?: string,
  limit: number = 5
) => {
  let query = supabase
    .from('enem_questions')
    .select('*')
    .eq('area', area)
    .limit(limit);

  if (subject) {
    query = query.eq('subject', subject);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Erro ao buscar questões do ENEM:", error.message);
    return [];
  }

  return data;
};