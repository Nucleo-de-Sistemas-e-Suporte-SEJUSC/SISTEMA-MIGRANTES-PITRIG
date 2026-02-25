import { create } from 'zustand';
import { api } from '../services/api';

export const useAtendimentosStore = create((set) => ({
  atendimentos: [],
  loading: false,
  error: null,

  carregar: async () => {
    set({ loading: true, error: null });
    try {
      const res = await api.get('/atendimentos');
      set({ atendimentos: res.data, loading: false });
    } catch (error) {
      console.error('Erro ao carregar atendimentos', error);
      set({ loading: false, error: error?.response?.data?.message || 'Erro ao carregar atendimentos' });
    }
  },

  // carregarHoje: async () => {
  //   set({ loading: true, error: null });
  //   try {
  //     const res = await api.get('/atendimentos/hoje');
  //     set({ atendimentos: res.data, loading: false });
  //   } catch (error) {
  //     console.error('Erro ao carregar atendimentos de hoje', error);
  //     set({ loading: false, error: error?.response?.data?.message || 'Erro' });
  //   }
  // },
}));