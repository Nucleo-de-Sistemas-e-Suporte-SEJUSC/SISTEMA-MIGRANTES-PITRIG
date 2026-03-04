import React, { createContext, useContext, useState, useEffect } from 'react';

// ── Valores padrão ───────────────────────────────────────────────────
const DEFAULT_SERVICOS = [
  'Documentação',
  'Orientação Jurídica',
  'Cadastro CPF',
  'Carteira de Trabalho',
  'Auxílio Emergencial',
  'Encaminhamento Saúde',
  'Encaminhamento Educação',
  'Orientação Trabalhista',
  'Autorização de Residência',
  'Renovação/Alteração de Residência',
  '2ª Via de Residência',
  'Substituição de CRNM',
  'Alteração de Endereço',
  'Correções',
  'Atendimento Geral',
];

const DEFAULT_NACS = [
  'Venezuela',
  'Colômbia',
  'Peru',
  'Bolívia',
  'Haiti',
  'Angola',
  'Brasil',
  'Outro',
];

const STORAGE_KEY_SERVICOS = 'app:tiposServico';
const STORAGE_KEY_NACS     = 'app:nacionalidades';

// ── Contexto ─────────────────────────────────────────────────────────
const ConfigContext = createContext(null);

export function ConfigProvider({ children }) {
  const [servicos, setServicos] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_SERVICOS);
      return stored ? JSON.parse(stored) : DEFAULT_SERVICOS;
    } catch {
      return DEFAULT_SERVICOS;
    }
  });

  const [nacs, setNacs] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_NACS);
      return stored ? JSON.parse(stored) : DEFAULT_NACS;
    } catch {
      return DEFAULT_NACS;
    }
  });

  // Persiste no localStorage sempre que mudar
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SERVICOS, JSON.stringify(servicos));
  }, [servicos]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_NACS, JSON.stringify(nacs));
  }, [nacs]);

  const addServico = (nome) => setServicos((prev) => [...prev, nome]);
  const removeServico = (nome) => setServicos((prev) => prev.filter((s) => s !== nome));

  const addNac = (nome) => setNacs((prev) => [...prev, nome]);
  const removeNac = (nome) => setNacs((prev) => prev.filter((n) => n !== nome));

  // Helpers para react-select
  const servicosOptions = servicos.map((s) => ({ value: s, label: s }));
  const nacsOptions     = nacs.map((n) => ({ value: n, label: n }));

  return (
    <ConfigContext.Provider value={{ servicos, nacs, servicosOptions, nacsOptions, addServico, removeServico, addNac, removeNac }}>
      {children}
    </ConfigContext.Provider>
  );
}

export function useConfig() {
  const ctx = useContext(ConfigContext);
  if (!ctx) throw new Error('useConfig deve ser usado dentro de <ConfigProvider>');
  return ctx;
}