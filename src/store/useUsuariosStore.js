import { create } from 'zustand';
import { api } from '../services/api';

export const useUsuariosStore = create((set) => ({
  usuarios: [],
  loading: false,
  error: null,

  carregar: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/usuarios');
      console.log('API RESPONSE:', res.data);
      set({ usuarios: res.data, loading: false });
    } catch (error) {
      console.error('Erro ao carregar usuários', error);
      set({ loading: false, error: error?.response?.data?.message || 'Erro ao carregar usuários' });
    }
  },

  atualizar: async (id, dados) => {
    const res = await api.patch(`/usuarios/${id}`, dados);
    set((state) => ({
      usuarios: state.usuarios.map((u) =>
        u.id === id ? { ...u, ...res.data } : u
      ),
    }));
  },

  remover: async (id) => {
    await api.delete(`/usuarios/${id}`);
    set((state) => ({
      usuarios: state.usuarios.filter((u) => u.id !== id),
    }));
  },
}));
