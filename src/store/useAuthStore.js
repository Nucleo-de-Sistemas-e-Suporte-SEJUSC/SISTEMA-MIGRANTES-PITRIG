import { create } from 'zustand';

export const useAuthStore = create((set) => {
  // ✅ Função helper para ler do localStorage com segurança
  const getUserFromStorage = () => {
    try {
      const userStr = localStorage.getItem('user');
      if (!userStr || userStr === 'null' || userStr === 'undefined') {
        return null;
      }
      return JSON.parse(userStr);
    } catch (error) {
      console.error('Erro ao ler user do localStorage:', error);
      return null;
    }
  };

  return {
    // ✅ Inicializa do localStorage com tratamento de erro
    token: localStorage.getItem('token') || null,
    user: getUserFromStorage(),

    // ✅ Login salva TANTO token QUANTO user
    login: (token, user) => {
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(user));
      set({ token, user });
    },

    // ✅ Logout limpa tudo
    logout: () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      set({ token: null, user: null });
    },
  };
});