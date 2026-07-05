import { create } from 'zustand';
import { imageBucket, memoryTable, supabase } from '../lib/supabase';

const normalizeMemory = (memory) => ({
  ...memory,
  x: Number(memory.x),
  y: Number(memory.y),
  size: Number(memory.size),
  brightness: Number(memory.brightness),
});

const uploadImage = async (file) => {
  if (!file) return null;

  const extension = file.name.split('.').pop() || 'jpg';
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabase.storage.from(imageBucket).upload(path, file, {
    cacheControl: '31536000',
    upsert: false,
    contentType: file.type,
  });

  if (error) throw error;

  const { data } = supabase.storage.from(imageBucket).getPublicUrl(path);
  return data.publicUrl;
};

export const useMemoryStore = create((set, get) => ({
  memories: [],
  loading: false,
  error: '',
  initialized: false,

  fetchMemories: async () => {
    if (!supabase) {
      set({
        initialized: true,
        error: 'Missing Supabase environment variables. Please configure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.',
      });
      return;
    }

    set({ loading: true, error: '' });
    const { data, error } = await supabase.from(memoryTable).select('*').order('created_at', { ascending: true });

    if (error) {
      set({ loading: false, initialized: true, error: error.message });
      return;
    }

    set({
      memories: data.map(normalizeMemory),
      loading: false,
      initialized: true,
      error: '',
    });
  },

  subscribeToMemories: () => {
    if (!supabase) return () => {};

    const channel = supabase
      .channel('lunar-memories')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: memoryTable,
        },
        (payload) => {
          const incoming = normalizeMemory(payload.new);
          set((state) => {
            if (state.memories.some((memory) => memory.id === incoming.id)) return state;
            return { memories: [...state.memories, incoming] };
          });
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  },

  createMemory: async ({ content, file, position }) => {
    if (!supabase) throw new Error('Supabase is not configured — cannot save memory.');

    const imageUrl = await uploadImage(file);
    const starSize = 2.6 + Math.random() * 2.8;
    const starBrightness = 0.7 + Math.random() * 0.3;

    const { data, error } = await supabase
      .from(memoryTable)
      .insert({
        content: content.trim() || null,
        image_url: imageUrl,
        x: position.x,
        y: position.y,
        size: starSize,
        brightness: starBrightness,
      })
      .select()
      .single();

    if (error) throw error;

    const memory = normalizeMemory(data);
    set((state) => {
      if (state.memories.some((item) => item.id === memory.id)) return state;
      return { memories: [...state.memories, memory] };
    });

    return memory;
  },
}));
