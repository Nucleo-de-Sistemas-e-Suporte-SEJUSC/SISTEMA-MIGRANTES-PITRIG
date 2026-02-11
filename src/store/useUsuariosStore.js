import { create } from 'zustand';
import { api } from '../services/api';

export const useUsuariosStore = create((set) => ({
  usuarios: [],

  carregar: async () => {
    try {
      const res = await api.get('/usuarios');

      console.log('API RESPONSE:', res.data); // debug

      set({
        usuarios: res.data, // 👈 AQUI é o fix
      });
    } catch (error) {
      console.error('Erro ao carregar usuários', error);
    }
  },

  remover: async (id) => {
    await api.delete(`/usuarios/${id}`);

    set((state) => ({
      usuarios: state.usuarios.filter(
        (u) => u.id !== id
      ),
    }));
  },
}));
