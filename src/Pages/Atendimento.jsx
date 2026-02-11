import React, { useState, useMemo, useEffect, useCallback } from 'react';
import '../css/Atendimento.css';
import { FiSearch, FiFilter, FiPlus, FiEye, FiX, FiCheck, FiAlertCircle } from 'react-icons/fi';
import Select from 'react-select';
import NewAtendimentoModal from '../components/NewAtendimentoModal';
import AtendimentoDetailsModal from '../components/AtendimentoDetailsModal';

// =====================================================================
// CONFIGURAÇÃO DA API
// =====================================================================
const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';

const apiFetch = async (path, options = {}, token = null) => {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message ?? `Erro ${response.status}: ${response.statusText}`);
  }
  return response.json();
};

// =====================================================================
// MAPEAMENTO DOS CAMPOS DO MODELO Migrante (Prisma)
// nomeCompleto, cpf, nacionalidade, statusLegal, contato, bairro, sexo
// =====================================================================
const getNome       = (m) => m.nomeCompleto   ?? '—';
const getDocumento  = (m) => m.cpf            ?? '—';
const getSituacao   = (m) => m.statusLegal    ?? '—';
const getNac        = (m) => m.nacionalidade  ?? '—';

// =====================================================================
// OPÇÕES DE FILTROS — valores devem bater com statusLegal do banco
// =====================================================================
const situacaoOptions = [
  { value: 'Documentado',     label: 'Documentado' },
  { value: 'Em Processo',     label: 'Em Processo' },
  { value: 'Aguardando docs', label: 'Aguardando docs' },
];

const customStyles = {
  control: (provided, state) => ({
    ...provided,
    minHeight: '40px',
    height: '40px',
    borderRadius: '6px',
    backgroundColor: state.isFocused ? '#fff' : '#f8f9fa',
  }),
  dropdownIndicator: (provided) => ({ ...provided, color: '#6c757d', padding: '8px' }),
  menu: (provided) => ({ ...provided, zIndex: 2000 }),
};

// =====================================================================
// COMPONENTES VISUAIS
// =====================================================================
const SituacaoBadge = ({ situacao }) => {
  let className = 'situacao-badge';
  if (situacao === 'Documentado')      className += ' situacao-documentado';
  else if (situacao === 'Em Processo') className += ' situacao-processo';
  else if (situacao === 'Aguardando docs') className += ' situacao-aguardando';
  return <span className={className}>{situacao ?? '—'}</span>;
};

const SummaryCard = ({ title, value, subtitle, type }) => (
  <div className={`summary-card card-${type}`}>
    <p className="card-title">{title}</p>
    <p className="card-value">{value ?? '—'}</p>
    <p className="card-subtitle">{subtitle}</p>
  </div>
);

const LoadingSpinner = () => (
  <tr>
    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
      <p style={{ margin: 0 }}>Carregando migrantes...</p>
    </td>
  </tr>
);

const ErrorState = ({ message, onRetry }) => (
  <tr>
    <td colSpan="5" style={{ textAlign: 'center', padding: '40px', color: '#dc3545' }}>
      <FiAlertCircle size={24} style={{ display: 'block', margin: '0 auto 8px' }} />
      <p style={{ margin: '0 0 12px 0' }}>{message}</p>
      <button className="btn btn-secondary" onClick={onRetry}>Tentar novamente</button>
    </td>
  </tr>
);

// =====================================================================
// MODAL DE FILTROS
// =====================================================================
const FilterModal = ({ isOpen, onClose, filters, applyFilters, clearFilters, nacionalidadeOptions }) => {
  const [tempFilters, setTempFilters] = useState(filters);

  useEffect(() => {
    if (isOpen) setTempFilters(filters);
  }, [isOpen, filters]);

  if (!isOpen) return null;

  const handleApply = () => { applyFilters(tempFilters); onClose(); };
  const handleClear = () => {
    const cleared = { nacionalidade: null, situacao: null };
    setTempFilters(cleared);
    clearFilters(cleared);
    onClose();
  };

  return (
    <div className="modal-overlay">
      <div className="filter-modal-content">
        <div className="modal-header">
          <h2>Filtros</h2>
          <button className="close-btn" onClick={onClose}><FiX size={24} /></button>
        </div>
        <form className="modal-form" onSubmit={(e) => e.preventDefault()}>
          <div className="form-group">
            <label>Nacionalidade</label>
            <Select
              options={nacionalidadeOptions}
              styles={customStyles}
              value={tempFilters.nacionalidade}
              onChange={(opt) => setTempFilters({ ...tempFilters, nacionalidade: opt })}
              isClearable
              placeholder="Todas"
            />
          </div>
          <div className="form-group">
            <label>Situação</label>
            <Select
              options={situacaoOptions}
              styles={customStyles}
              value={tempFilters.situacao}
              onChange={(opt) => setTempFilters({ ...tempFilters, situacao: opt })}
              isClearable
              placeholder="Todas"
            />
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={handleClear}>Limpar</button>
            <button type="button" className="btn btn-primary" onClick={handleApply}>
              <FiCheck size={16} /> Aplicar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// =====================================================================
// COMPONENTE PRINCIPAL
// =====================================================================
const Atendimento = () => {
  // TODO: substituir por useAuthStore após implementar login/logout
  const token = null; // sem JWT por enquanto — backend sem guard de auth
  const [migrantes, setMigrantes]                 = useState([]);
  const [resumo, setResumo]                       = useState(null);
  const [nacionalidadeOptions, setNacionalidadeOptions] = useState([]);

  const [isLoading, setIsLoading]               = useState(false);
  const [error, setError]                       = useState(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [searchTerm, setSearchTerm]             = useState('');
  const [filters, setFilters]                   = useState({ nacionalidade: null, situacao: null });

  const [isFilterModalOpen, setIsFilterModalOpen]                 = useState(false);
  const [isNewAtendimentoModalOpen, setIsNewAtendimentoModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen]               = useState(false);
  const [selectedMigrante, setSelectedMigrante]                   = useState(null);

  // -------------------------------------------------------------------
  // GET /migrantes
  // -------------------------------------------------------------------
  const fetchMigrantes = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await apiFetch('/migrantes', {}, token);
      const lista = Array.isArray(result) ? result : (result.data ?? []);
      setMigrantes(lista);

      const nacs = [...new Set(lista.map((m) => m.nacionalidade).filter(Boolean))]
        .map((n) => ({ value: n, label: n }));
      setNacionalidadeOptions(nacs);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // -------------------------------------------------------------------
  // GET /dashboard/resumo (opcional)
  // -------------------------------------------------------------------
  const fetchResumo = useCallback(async () => {
    try {
      const data = await apiFetch('/dashboard/resumo', {}, token);
      setResumo(data);
    } catch {
      // silencia — cards calculam localmente
    }
  }, []);

  useEffect(() => {
    fetchMigrantes();
    fetchResumo();
  }, [fetchMigrantes, fetchResumo]);

  // -------------------------------------------------------------------
  // GET /migrantes/:id — detalhes completos no modal
  // -------------------------------------------------------------------
  const openDetailsModal = async (migrante) => {
    setIsLoadingDetails(true);
    try {
      const detalhes = await apiFetch(`/migrantes/${migrante.id}`, {}, token);
      setSelectedMigrante(detalhes);
    } catch {
      setSelectedMigrante(migrante);
    } finally {
      setIsLoadingDetails(false);
      setIsDetailsModalOpen(true);
    }
  };

  const closeDetailsModal = () => {
    setIsDetailsModalOpen(false);
    setSelectedMigrante(null);
  };

  const handleCreated = () => {
    setIsNewAtendimentoModalOpen(false);
    fetchMigrantes();
    fetchResumo();
  };

  // -------------------------------------------------------------------
  // Filtro local — usa os campos reais do modelo
  // -------------------------------------------------------------------
  const filteredMigrantes = useMemo(() => {
    let lista = migrantes;

    if (searchTerm) {
      const t = searchTerm.toLowerCase();
      lista = lista.filter((m) =>
        (m.nomeCompleto ?? '').toLowerCase().includes(t) ||
        (m.cpf ?? '').toLowerCase().includes(t)
      );
    }

    if (filters.nacionalidade) {
      lista = lista.filter((m) => m.nacionalidade === filters.nacionalidade.value);
    }

    if (filters.situacao) {
      lista = lista.filter((m) => m.statusLegal === filters.situacao.value);
    }

    return lista;
  }, [migrantes, searchTerm, filters]);

  const areFiltersActive = filters.nacionalidade || filters.situacao;

  // Cards — usa /dashboard/resumo se disponível, senão calcula local
  const totalAtendimentos   = resumo?.totalAtendimentos   ?? migrantes.length;
  const totalDocumentados   = resumo?.documentados        ?? migrantes.filter((m) => m.statusLegal === 'Documentado').length;
  const totalEmProcesso     = resumo?.emProcesso          ?? migrantes.filter((m) => m.statusLegal === 'Em Processo').length;
  const totalNacionalidades = resumo?.totalNacionalidades ?? new Set(migrantes.map((m) => m.nacionalidade).filter(Boolean)).size;

  return (
    <div className="atendimento-page">
      <header className="page-header">
        <div className="page-title-group">
          <h1>Atendimento</h1>
          <p className="page-subtitle">Cadastro completo e registro de atendimentos</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsNewAtendimentoModalOpen(true)}>
          <FiPlus size={16} /> Novo Atendimento
        </button>
      </header>

      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        filters={filters}
        applyFilters={setFilters}
        clearFilters={setFilters}
        nacionalidadeOptions={nacionalidadeOptions}
      />

      <NewAtendimentoModal
        isOpen={isNewAtendimentoModalOpen}
        onClose={() => setIsNewAtendimentoModalOpen(false)}
        onSuccess={handleCreated}
      />

      {/* AtendimentoDetailsModal recebe os campos reais do modelo */}
      <AtendimentoDetailsModal
        isOpen={isDetailsModalOpen}
        data={selectedMigrante ? {
          // Mapeia os campos do banco para os que o modal espera
          nome:         selectedMigrante.nomeCompleto,
          documento:    selectedMigrante.cpf ?? 'Não informado',
          nacionalidade: selectedMigrante.nacionalidade,
          idade:        selectedMigrante.dataNascimento
                          ? Math.floor((new Date() - new Date(selectedMigrante.dataNascimento)) / 31557600000)
                          : null,
          genero:       selectedMigrante.sexo,
          situacao:     selectedMigrante.statusLegal,
          telefone:     selectedMigrante.contato,
          endereco:     selectedMigrante.bairro,
          servicos:     selectedMigrante.atendimentos?.map((a) => a.tipoServico ?? a.tipo ?? a.descricao) ?? [],
          // Campos extras disponíveis
          paisOrigem:   selectedMigrante.paisOrigem,
          etnia:        selectedMigrante.etnia,
          temDeficiencia: selectedMigrante.temDeficiencia,
          dataEntrada:  selectedMigrante.dataEntradaBrasil,
          pontoEntrada: selectedMigrante.pontoEntradaBrasil,
        } : null}
        onClose={closeDetailsModal}
      />

      <section className="summary-cards-container">
        <SummaryCard title="Total Migrantes"  value={totalAtendimentos}   subtitle="Cadastrados"        type="default" />
        <SummaryCard title="Documentados"     value={totalDocumentados}   subtitle="Status legal"       type="default" />
        <SummaryCard title="Em Processo"      value={totalEmProcesso}     subtitle="Aguardando docs"    type="default" />
        <SummaryCard title="Nacionalidades"   value={totalNacionalidades} subtitle="Países diferentes"  type="default" />
      </section>

      <hr className="divider" />

      <section className="atendimento-list-container">
        <div className="list-header">
          <div className="list-title-group">
            <h2>Migrantes Cadastrados</h2>
            <p className="list-subtitle">Histórico completo</p>
          </div>
          <div className="list-actions">
            <div className="search-input-group">
              <FiSearch className="search-icon" size={18} />
              <input
                type="text"
                placeholder="Buscar por nome ou CPF..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <button
              className={`btn ${areFiltersActive ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setIsFilterModalOpen(true)}
            >
              <FiFilter size={16} /> Filtros {areFiltersActive && <FiCheck size={16} />}
            </button>
          </div>
        </div>

        <div className="atendimento-table-wrapper">
          <table className="atendimento-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>CPF</th>
                <th>Nacionalidade</th>
                <th>Status Legal</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <LoadingSpinner />
              ) : error ? (
                <ErrorState message={error} onRetry={fetchMigrantes} />
              ) : filteredMigrantes.length > 0 ? (
                filteredMigrantes.map((m) => (
                  <tr key={m.id}>
                    <td>{getNome(m)}</td>
                    <td>{getDocumento(m)}</td>
                    <td>{getNac(m)}</td>
                    <td><SituacaoBadge situacao={getSituacao(m)} /></td>
                    <td>
                      <button
                        className="btn-actions"
                        title="Ver Detalhes"
                        onClick={() => openDetailsModal(m)}
                        disabled={isLoadingDetails}
                        style={{ cursor: isLoadingDetails ? 'wait' : 'pointer' }}
                      >
                        <FiEye size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
                    Nenhum migrante encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
};

export default Atendimento;