import React from 'react';
import { FiX, FiUser, FiFileText, FiPhone, FiMapPin, FiGlobe, FiCalendar, FiInfo } from 'react-icons/fi';
import '../css/Atendimento.css';

// ── Badge de status legal ────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  let className = 'situacao-badge';
  if (status === 'Documentado')      className += ' situacao-documentado';
  else if (status === 'Em Processo') className += ' situacao-processo';
  else if (status === 'Aguardando docs') className += ' situacao-aguardando';
  return <span className={className}>{status || '—'}</span>;
};

// ── Célula de informação reutilizável ────────────────────────────────
const InfoItem = ({ label, value, fullWidth = false }) => (
  <div className="details-item" style={fullWidth ? { gridColumn: '1 / -1' } : {}}>
    <label>{label}</label>
    <p>{value || '—'}</p>
  </div>
);

// ── Formata datas ISO para DD/MM/AAAA ────────────────────────────────
const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? iso : d.toLocaleDateString('pt-BR');
};

// ── Calcula idade a partir da data de nascimento ─────────────────────
const calcIdade = (iso) => {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / 31_557_600_000);
};

// ════════════════════════════════════════════════════════════════════
const AtendimentoDetailsModal = ({ isOpen, data, onClose }) => {
  if (!isOpen || !data) return null;

  const idade = data.idade ?? calcIdade(data.dataNascimento);

  return (
    <div className="details-overlay" onClick={onClose}>
      <div className="details-modal" onClick={(e) => e.stopPropagation()}>

        {/* ── HEADER ────────────────────────────────────────────── */}
        <div className="details-header">
          <div>
            <h2>Detalhes do Atendimento</h2>
            <p className="details-subtitle">Informações completas do migrante</p>
          </div>
          <button className="details-close-btn" onClick={onClose}>
            <FiX size={24} />
          </button>
        </div>

        {/* ── CORPO ─────────────────────────────────────────────── */}
        <div className="details-body">

          {/* SEÇÃO 1 — Identificação */}
          <SectionTitle icon={<FiUser size={15} />} title="Identificação" />
          <div className="details-row details-cols-2">
            <InfoItem label="Nome Completo" value={data.nome ?? data.nomeCompleto} />
            <InfoItem label="CPF"           value={data.documento ?? data.cpf ?? 'Não informado'} />
          </div>
          <div className="details-row details-cols-3">
            <InfoItem label="Idade"          value={idade ? `${idade} anos` : null} />
            <InfoItem label="Gênero / Sexo"  value={data.genero ?? data.sexo} />
            <InfoItem label="Etnia"          value={data.etnia} />
          </div>

          {/* SEÇÃO 2 — Origem */}
          <SectionTitle icon={<FiGlobe size={15} />} title="Origem e Situação" />
          <div className="details-row details-cols-2">
            <InfoItem label="Nacionalidade" value={data.nacionalidade} />
            <InfoItem label="País de Origem" value={data.paisOrigem} />
          </div>
          <div className="details-row details-cols-3">
            <div className="details-item">
              <label>Status Legal</label>
              <StatusBadge status={data.situacao ?? data.statusLegal} />
            </div>
            <InfoItem label="Data de Entrada no Brasil" value={formatDate(data.dataEntrada ?? data.dataEntradaBrasil)} />
            <InfoItem label="Ponto de Entrada"          value={data.pontoEntrada ?? data.pontoEntradaBrasil} />
          </div>
          <div className="details-row details-cols-2">
            <div className="details-item">
              <label>Tem Deficiência</label>
              <p>{data.temDeficiencia === true ? 'Sim' : data.temDeficiencia === false ? 'Não' : '—'}</p>
            </div>
          </div>

          {/* SEÇÃO 3 — Contato */}
          <SectionTitle icon={<FiPhone size={15} />} title="Contato e Localização" />
          <div className="details-row details-cols-2">
            <InfoItem label="Contato / Telefone" value={data.telefone ?? data.contato} />
            <InfoItem label="Bairro / Endereço"  value={data.endereco ?? data.bairro} />
          </div>

          {/* SEÇÃO 4 — Serviços */}
          <SectionTitle icon={<FiFileText size={15} />} title="Serviços Prestados" />
          <div className="details-row">
            <div className="details-item" style={{ gridColumn: '1 / -1' }}>
              <div className="details-chips">
                {data.servicos?.length ? (
                  data.servicos.map((s, i) => (
                    <span key={i} className="details-chip">{s}</span>
                  ))
                ) : (
                  <span style={{ color: '#888', fontSize: '0.9rem' }}>
                    Nenhum serviço registrado
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* SEÇÃO 5 — Datas do sistema */}
          <SectionTitle icon={<FiCalendar size={15} />} title="Registro no Sistema" />
          <div className="details-row details-cols-2">
            <InfoItem label="Cadastrado em"    value={formatDate(data.criadoEm)} />
            <InfoItem label="Atualizado em"    value={formatDate(data.atualizadoEm)} />
          </div>

        </div>

        {/* ── FOOTER ────────────────────────────────────────────── */}
        <div className="details-footer">
          <button className="btn btn-secondary" onClick={onClose}>Fechar</button>
        </div>

      </div>
    </div>
  );
};

// Título de seção interno
const SectionTitle = ({ icon, title }) => (
  <div className="details-section-title">
    {icon}
    <span>{title}</span>
  </div>
);

export default AtendimentoDetailsModal;