import React, { useState, useMemo, useEffect, useCallback } from 'react';
import '../css/Atendimento.css';
import {
  FiSearch,
  FiFilter,
  FiPlus,
  FiEye,
  FiX,
  FiCheck,
  FiAlertCircle
} from 'react-icons/fi';
import Select from 'react-select';

import { useAuthStore } from '../store/useAuthStore';
import { api } from '../services/api';

import NewAtendimentoModal from '../components/NewAtendimentoModal';
import AtendimentoDetailsModal from '../components/AtendimentoDetailsModal';

// =====================================================================
// HELPERS
// =====================================================================
const getNome = (m) => m.nomeCompleto ?? '—';
const getDocumento = (m) => m.cpf ?? '—';
const getNac = (m) => m.nacionalidade ?? '—';

// ✅ COMPONENTE PARA RENDERIZAR STATUS COM COR
const StatusBadge = ({ status }) => {
  let className = 'situacao-badge';
  if (status === 'Documentado') className += ' situacao-documentado';
  else if (status === 'Em Processo') className += ' situacao-processo';
  else if (status === 'Aguardando docs') className += ' situacao-aguardando';
  
  return <span className={className}>{status || '—'}</span>;
};

// =====================================================================
// FILTROS
// =====================================================================
const situacaoOptions = [
  { value: 'Documentado', label: 'Documentado' },
  { value: 'Em Processo', label: 'Em Processo' },
  { value: 'Aguardando docs', label: 'Aguardando docs' },
];

// =====================================================================
// COMPONENTE
// =====================================================================
const Atendimento = () => {
  const token = useAuthStore((s) => s.token);

  const [migrantes, setMigrantes] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [nacionalidadeOptions, setNacionalidadeOptions] = useState([]);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    nacionalidade: null,
    situacao: null,
  });

  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [selectedMigrante, setSelectedMigrante] = useState(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);

  // ================================================================
  // GET MIGRANTES
  // ================================================================
  const fetchMigrantes = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('📤 Buscando migrantes...');
      const response = await api.get('/migrantes');
      const lista = response.data;

      console.log('✅ Migrantes carregados:', lista.length);
      setMigrantes(lista);

      const nacs = [
        ...new Set(
          lista.map((m) => m.nacionalidade).filter(Boolean)
        ),
      ].map((n) => ({ value: n, label: n }));

      setNacionalidadeOptions(nacs);

    } catch (err) {
      console.error('❌ Erro ao buscar migrantes:', err);
      
      let errorMessage = 'Erro ao carregar dados';
      
      if (err.response?.status === 401) {
        errorMessage = 'Sessão expirada. Por favor, faça login novamente.';
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message;
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  // ================================================================
  // GET RESUMO
  // ================================================================
  const fetchResumo = useCallback(async () => {
    try {
      console.log('📤 Buscando resumo...');
      const response = await api.get('/dashboard/resumo');
      setResumo(response.data);
      console.log('✅ Resumo carregado:', response.data);
    } catch (err) {
      console.error('⚠️ Erro ao buscar resumo:', err);
    }
  }, [token]);

  useEffect(() => {
    fetchMigrantes();
    fetchResumo();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ================================================================
  // DETALHES
  // ================================================================
  const openDetailsModal = async (migrante) => {
    try {
      console.log('📤 Buscando detalhes do migrante:', migrante.id);
      const response = await api.get(`/migrantes/${migrante.id}`);
      setSelectedMigrante(response.data);
      console.log('✅ Detalhes do migrante:', response.data);
    } catch (err) {
      console.error('⚠️ Erro ao buscar detalhes:', err);
      setSelectedMigrante(migrante);
    } finally {
      setIsDetailsModalOpen(true);
    }
  };

  // ================================================================
  // FILTRO LOCAL
  // ================================================================
  const filteredMigrantes = useMemo(() => {
    let lista = migrantes;

    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      lista = lista.filter(
        (m) =>
          m.nomeCompleto?.toLowerCase().includes(t) ||
          m.cpf?.includes(t)
      );
    }

    if (filters.nacionalidade) {
      lista = lista.filter(
        (m) => m.nacionalidade === filters.nacionalidade.value
      );
    }

    if (filters.situacao) {
      lista = lista.filter(
        (m) => m.statusLegal === filters.situacao.value
      );
    }

    return lista;
  }, [migrantes, searchTerm, filters]);

  // ================================================================
  // CARDS
  // ================================================================
  const total = migrantes.length;
  const documentados = migrantes.filter(
    (m) => m.statusLegal === 'Documentado'
  ).length;
  const processo = migrantes.filter(
    (m) => m.statusLegal === 'Em Processo'
  ).length;
  const nacs = new Set(
    migrantes.map((m) => m.nacionalidade)
  ).size;

  // ================================================================
  // HANDLERS
  // ================================================================
  const handleNewSuccess = () => {
    console.log('✅ Novo atendimento salvo, recarregando lista...');
    fetchMigrantes();
  };

  const handleDetailsSave = async (updatedData) => {
    try {
      await api.patch(`/migrantes/${updatedData.id}`, updatedData);
      fetchMigrantes();
    } catch (err) {
      console.error('Erro ao salvar migrante:', err);
      throw err; // propaga para o modal exibir o erro ao usuário
    }
  };

  // ================================================================
  // RENDER
  // ================================================================
  return (
    <div className="atendimento-page">
      <header className="page-header">
        <div>
          <h1>Atendimento</h1>
          <p>Cadastro e registros</p>
        </div>

        <button 
          className="btn btn-primary"
          onClick={() => setIsNewModalOpen(true)}
        >
          <FiPlus /> Novo
        </button>
      </header>

      {/* CARDS */}
      <section className="summary-cards-container">
        <div className="summary-card">
          <p>Total</p>
          <h2>{total}</h2>
        </div>

        <div className="summary-card">
          <p>Documentados</p>
          <h2>{documentados}</h2>
        </div>

        <div className="summary-card">
          <p>Em Processo</p>
          <h2>{processo}</h2>
        </div>

        <div className="summary-card">
          <p>Nacionalidades</p>
          <h2>{nacs}</h2>
        </div>
      </section>

      {/* ERRO */}
      {error && (
        <div style={{
          backgroundColor: '#ffebee',
          color: '#c62828',
          padding: '12px 16px',
          borderRadius: '6px',
          marginBottom: '16px',
          border: '1px solid #ef9a9a',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <FiAlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {/* TABELA */}
      <div style={{
        backgroundColor: 'white',
        borderRadius: '8px',
        border: '1px solid #e9ecef',
        boxShadow: '0 0 10px rgba(0,0,0,0.05)',
        overflow: 'hidden',
      }}>
        {/* Header da seção */}
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '20px 20px 16px 20px',
          borderBottom: '1px solid #f1f3f5',
          flexWrap: 'wrap',
          gap: '12px',
        }}>
          <div>
            <h3 style={{ margin: 0, fontSize: '16px', fontWeight: 600, color: '#343a40' }}>
              Migrantes Cadastrados
            </h3>
            <p style={{ margin: '3px 0 0 0', fontSize: '13px', color: '#6c757d' }}>
              Histórico completo de atendimentos realizados
            </p>
          </div>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <FiSearch size={14} style={{ position: 'absolute', left: '10px', color: '#adb5bd', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Buscar por nome ou documento..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  paddingLeft: '32px', paddingRight: '12px', paddingTop: '8px', paddingBottom: '8px',
                  border: '1px solid #e9ecef', borderRadius: '6px', fontSize: '13px',
                  color: '#495057', backgroundColor: '#f8f9fa', width: '240px', outline: 'none',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#007bff'; e.target.style.backgroundColor = '#fff'; }}
                onBlur={(e) => { e.target.style.borderColor = '#e9ecef'; e.target.style.backgroundColor = '#f8f9fa'; }}
              />
            </div>
            <div style={{ minWidth: '155px' }}>
              <Select
                options={situacaoOptions}
                value={filters.situacao}
                onChange={(opt) => setFilters((f) => ({ ...f, situacao: opt }))}
                isClearable
                placeholder="Filtrar status..."
                styles={{
                  control: (base) => ({ ...base, minHeight: '36px', fontSize: '13px', borderColor: '#e9ecef', backgroundColor: '#f8f9fa', boxShadow: 'none', '&:hover': { borderColor: '#007bff' } }),
                  menu: (base) => ({ ...base, zIndex: 9999, fontSize: '13px' }),
                  placeholder: (base) => ({ ...base, color: '#adb5bd' }),
                }}
              />
            </div>
            <div style={{ minWidth: '155px' }}>
              <Select
                options={nacionalidadeOptions}
                value={filters.nacionalidade}
                onChange={(opt) => setFilters((f) => ({ ...f, nacionalidade: opt }))}
                isClearable
                placeholder="Nacionalidade..."
                styles={{
                  control: (base) => ({ ...base, minHeight: '36px', fontSize: '13px', borderColor: '#e9ecef', backgroundColor: '#f8f9fa', boxShadow: 'none', '&:hover': { borderColor: '#007bff' } }),
                  menu: (base) => ({ ...base, zIndex: 9999, fontSize: '13px' }),
                  placeholder: (base) => ({ ...base, color: '#adb5bd' }),
                }}
              />
            </div>
          </div>
        </div>

        <table className="atendimento-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>CPF</th>
              <th>Nacionalidade</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>

          <tbody>
          {isLoading ? (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                Carregando...
              </td>
            </tr>
          ) : filteredMigrantes.length === 0 ? (
            <tr>
              <td colSpan="5" style={{ textAlign: 'center', padding: '20px', color: '#757575' }}>
                Nenhum migrante encontrado
              </td>
            </tr>
          ) : (
            filteredMigrantes.map((m) => (
              <tr key={m.id}>
                <td>{getNome(m)}</td>
                <td>{getDocumento(m)}</td>
                <td>{getNac(m)}</td>
                <td>
                  <StatusBadge status={m.statusLegal} />
                </td>
                <td>
                  <button
                    onClick={() => openDetailsModal(m)}
                    style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      padding: '4px 8px', color: '#1976d2', transition: 'color 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.color = '#1565c0'}
                    onMouseLeave={(e) => e.currentTarget.style.color = '#1976d2'}
                  >
                    <FiEye size={18} />
                  </button>
                </td>
              </tr>
            ))
          )}
          </tbody>
        </table>
      </div>

      {/* MODAL DE DETALHES */}
      <AtendimentoDetailsModal
        isOpen={isDetailsModalOpen}
        data={selectedMigrante}
        onClose={() => setIsDetailsModalOpen(false)}
        onSave={handleDetailsSave}
      />

      {/* MODAL DE NOVO ATENDIMENTO */}
      <NewAtendimentoModal
        isOpen={isNewModalOpen}
        onClose={() => setIsNewModalOpen(false)}
        onSuccess={handleNewSuccess}
      />
    </div>
  );
};

export default Atendimento;