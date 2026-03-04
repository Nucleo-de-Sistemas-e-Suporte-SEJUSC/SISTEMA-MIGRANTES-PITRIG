import { useState } from 'react';
import { api } from '../services/api';
import { useAuthStore } from '../store/useAuthStore';
import { useNavigate } from 'react-router-dom';
import '../css/LoginScreen.css'; // ✅ Importa o novo CSS

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const loginStore = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const res = await api.post('/auth/login', {
        email,
        senha,
      });

      console.log('✅ Login response:', res.data);

      if (!res.data.access_token) {
        throw new Error('Token não recebido do servidor');
      }

      // Salva no store
      loginStore(res.data.access_token, res.data.user);

      console.log('✅ Login realizado com sucesso');

      // Redireciona
      navigate('/dashboard');
    } catch (err) {
      console.error('❌ Erro no login:', err);
      
      if (err.response?.status === 401) {
        setError('Email ou senha inválidos');
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.code === 'ERR_NETWORK') {
        setError('Erro de conexão. Verifique se o servidor está rodando.');
      } else {
        setError('Erro ao fazer login. Tente novamente.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-container">
      <form onSubmit={handleLogin} className="login-form">
        
        {/* Logo/Título */}
        <div className="login-logo">
          <div className="login-logo-text">PITRIG</div>
        </div>

        <h2>Bem-vindo</h2>
        <p className="subtitle">Faça login para continuar</p>
        
        {/* Mensagem de erro */}
        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {/* Campo Email */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isLoading}
          autoComplete="email"
        />

        {/* Campo Senha */}
        <input
          type="password"
          placeholder="Senha"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          required
          disabled={isLoading}
          autoComplete="current-password"
        />

        {/* Botão de Login */}
        <button 
          type="submit" 
          disabled={isLoading}
          className={isLoading ? 'loading' : ''}
        >
          {isLoading ? '' : 'Entrar'}
        </button>

        {/* Links Adicionais */}
        <div className="login-links">
          <a href="#recuperar-senha">Esqueceu a senha?</a>
        </div>

        {/* Footer */}
        <div className="login-footer">
          <p>PITRIG - Sistema de Gestão de Migrantes</p>
        </div>
      </form>

      {/* Versão do sistema */}
      <div className="system-version">
        v1.0.0
      </div>
    </div>
  );
}



