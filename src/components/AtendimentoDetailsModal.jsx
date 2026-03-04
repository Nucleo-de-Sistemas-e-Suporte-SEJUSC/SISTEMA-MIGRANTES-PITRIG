import React, { useState, useEffect } from 'react';
import {
  FiX, FiUser, FiFileText, FiPhone, FiGlobe, FiCalendar,
  FiEdit2, FiSave, FiXCircle, FiClipboard, FiShare2, FiClock,
} from 'react-icons/fi';
import '../css/Atendimento.css';
import { useAuthStore } from '../store/useAuthStore';
import { useConfig } from './ConfigContext';
import { api } from '../services/api';

// ── Badge de status legal ────────────────────────────────────────────
const StatusBadge = ({ status }) => {
  let className = 'situacao-badge';
  if (status === 'Documentado')          className += ' situacao-documentado';
  else if (status === 'Em Processo')     className += ' situacao-processo';
  else if (status === 'Aguardando docs') className += ' situacao-aguardando';
  return <span className={className}>{status || '—'}</span>;
};

// ── Célula de informação (leitura) ───────────────────────────────────
const InfoItem = ({ label, value, fullWidth = false }) => (
  <div className="details-item" style={fullWidth ? { gridColumn: '1 / -1' } : {}}>
    <label>{label}</label>
    <p>{value || '—'}</p>
  </div>
);

// ── Campo editável — usa <select> nativo para listas, zero conflito CSS ──
const EditField = ({ label, name, value, onChange, type = 'text', fullWidth = false, options, readOnly = false }) => (
  <div className="details-item" style={fullWidth ? { gridColumn: '1 / -1' } : {}}>
    <label>{label}</label>
    {options ? (
      // Select nativo — sem dependência de react-select, sem conflito de CSS
      <select
        name={name}
        value={value ?? ''}
        onChange={onChange}
        style={{
          width: '100%',
          padding: '7px 10px',
          border: '1px solid #ced4da',
          borderRadius: '6px',
          fontSize: '0.95rem',
          color: '#212529',
          backgroundColor: '#ffffff',
          fontFamily: 'inherit',
          cursor: 'pointer',
          boxSizing: 'border-box',
        }}
      >
        <option value="">— Selecione —</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
    ) : type === 'boolean' ? (
      <select name={name} value={value === true ? 'true' : value === false ? 'false' : ''} onChange={onChange}>
        <option value="">—</option>
        <option value="true">Sim</option>
        <option value="false">Não</option>
      </select>
    ) : type === 'textarea' ? (
      <textarea name={name} value={value ?? ''} onChange={onChange} rows={3} readOnly={readOnly}
        style={readOnly ? { backgroundColor: '#f9fafb', color: '#374151', cursor: 'default' } : {}} />
    ) : readOnly ? (
      <div style={{
        padding: '8px 12px',
        backgroundColor: '#f0fdf4',
        border: '1px solid #bbf7d0',
        borderRadius: '6px',
        fontSize: '14px',
        color: '#166534',
        fontWeight: '500',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        minHeight: '36px',
      }}>
        <span style={{ fontSize: '12px' }}>👤</span>
        {value || '—'}
      </div>
    ) : (
      <input type={type} name={name} value={value ?? ''} onChange={onChange} />
    )}
  </div>
);

// ── Helpers de data ──────────────────────────────────────────────────
const formatDate = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? iso : d.toLocaleDateString('pt-BR');
};

const formatDateTime = (iso) => {
  if (!iso) return '—';
  const d = new Date(iso);
  return isNaN(d) ? iso : d.toLocaleString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });
};

const toDateInput = (iso) => {
  if (!iso) return '';
  return iso.split('T')[0];
};

const calcIdade = (iso) => {
  if (!iso) return null;
  return Math.floor((Date.now() - new Date(iso).getTime()) / 31_557_600_000);
};

// ── Título de seção ──────────────────────────────────────────────────
const SectionTitle = ({ icon, title }) => (
  <div className="details-section-title">
    {icon}
    <span>{title}</span>
  </div>
);

// ── Estilos para react-select dentro do modal de detalhes ────────────
// ════════════════════════════════════════════════════════════════════
const AtendimentoDetailsModal = ({ isOpen, data, onClose, onSave }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData,  setEditData]  = useState(null);
  const [isSaving,  setIsSaving]  = useState(false);
  const [saveError, setSaveError] = useState(null);

  // Histórico de edições (armazenado localmente por sessão)
  const [editHistory, setEditHistory] = useState([]);

  const user = useAuthStore((s) => s.user);
  const { nacs, servicos } = useConfig();

  // Opções fixas — arrays de string para o select nativo
  const statusOptions      = ['Documentado', 'Em Processo', 'Aguardando docs'];
  const generoOptions      = ['Masculino', 'Feminino', 'Outro'];
  const etniaOptions       = ['Branca', 'Preta', 'Parda', 'Amarela', 'Indígena', 'Outro'];
  const escolaridadeOptions = ['Sem escolaridade', 'Ensino Fundamental', 'Ensino Médio', 'Ensino Superior', 'Pós-graduação'];

  // Sincroniza editData sempre que data mudar
  useEffect(() => {
    if (data) {
      setEditData({ ...data });
      setIsEditing(false);
      setSaveError(null);
    }
  }, [data]);

  if (!isOpen || !data) return null;

  const d     = isEditing ? editData : data;
  const idade = d.idade ?? calcIdade(d.dataNascimento);

  // ── Handlers ──────────────────────────────────────────────────────
  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'temDeficiencia') {
      setEditData((prev) => ({
        ...prev,
        temDeficiencia: value === 'true' ? true : value === 'false' ? false : null,
      }));
      return;
    }
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleEdit = () => {
    setEditData({ ...data });
    setIsEditing(true);
    setSaveError(null);
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditData({ ...data });
    setSaveError(null);
  };

  const handleSave = async () => {
    if (!editData) return;
    setIsSaving(true);
    setSaveError(null);

    const toISO = (d) => d && !d.includes('T') ? new Date(d + 'T12:00:00.000Z').toISOString() : d;

    try {
      // ── 1. Salva dados do Migrante ──────────────────────────────
      const migrantePayload = {
        nomeCompleto:        editData.nomeCompleto,
        dataNascimento:      toISO(editData.dataNascimento),
        sexo:                editData.sexo,
        nacionalidade:       editData.nacionalidade,
        paisOrigem:          editData.paisOrigem,
        statusLegal:         editData.statusLegal,
        etnia:               editData.etnia,
        cpf:                 editData.cpf,
        crnm:                editData.crnm,
        validadeCrnm:        editData.validadeCrnm ? toISO(editData.validadeCrnm) : undefined,
        temDeficiencia:      editData.temDeficiencia,
        dataEntradaBrasil:   toISO(editData.dataEntradaBrasil),
        pontoEntradaBrasil:  editData.pontoEntradaBrasil,
        bairro:              editData.bairro,
        contato:             editData.contato,
        municipioResidencia: editData.municipioResidencia ?? editData.municipio,
        profissao:           editData.profissao,
        composicaoFamiliar:  editData.composicaoFamiliar,
        isChefeFamilia:      editData.isChefeFamilia,
        escolaridade:        editData.escolaridade ?? editData.grauEscolaridade,
      };
      await api.patch(`/migrantes/${editData.id}`, migrantePayload);

      // ── 2. Salva dados do Atendimento (se existir atendimentoId) ──
      if (editData.atendimentoId) {
        const atendimentoPayload = {
          dataAtendimento:            toISO(editData.dataAtendimento),
          localAtendimento:           editData.localAtendimento,
          tipoAssistencia:            editData.tipoAssistencia,
          prioridades:                editData.prioridades,
          observacao:                 editData.observacao,
          encaminhamentos:            editData.encaminhamentos,
          observacoesEncaminhamentos: editData.observacoesEncaminhamentos,
          atualizadoPor:              user?.nome || 'Usuário desconhecido',
        };
        await api.patch(`/atendimentos/${editData.atendimentoId}`, atendimentoPayload);
      }

      // Registra auditoria de edição
      const auditEntry = {
        editor:    user?.nome || 'Usuário desconhecido',
        timestamp: new Date().toISOString(),
      };
      setEditHistory((prev) => [auditEntry, ...prev]);
      setIsEditing(false);

      // Notifica o pai para recarregar a lista
      if (onSave) await onSave(editData);

    } catch (err) {
      console.error('Erro ao salvar:', err);
      setSaveError(err?.response?.data?.message || 'Erro ao salvar. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="details-overlay">
      {/* overflow:visible no container — não pode cortar o portal do react-select */}
      <div
        className="details-modal"
        style={{ overflow: 'visible', display: 'flex', flexDirection: 'column', maxHeight: '88vh', padding: 0 }}

      >
        {/* HEADER — fixo */}
        <div className="details-header" style={{ padding: '24px 32px 20px', flexShrink: 0 }}>
          <div>
            <h2>Detalhes do Atendimento</h2>
            <p className="details-subtitle">Informações completas do migrante</p>
          </div>
          <div className="details-header-actions">
            {!isEditing && (
              <button
                className="btn btn-secondary"
                style={{ padding: '6px 14px', fontSize: '13px' }}
                onClick={handleEdit}
              >
                <FiEdit2 size={13} /> Editar
              </button>
            )}
            <button className="details-close-btn" onClick={onClose}>
              <FiX size={24} />
            </button>
          </div>
        </div>

        {/* ── CORPO — scroll SOMENTE aqui ───────────────────────── */}
        <div className="details-body" style={{ overflowY: 'auto', flex: 1, padding: '0 32px', minHeight: 0 }}>

          {/* Banner modo edição */}
          {isEditing && (
            <div className="edit-mode-banner">
              <FiEdit2 size={14} />
              Modo de edição ativo — altere os campos e clique em Salvar.
            </div>
          )}

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 1 — Identificação
          ════════════════════════════════════════════════════════ */}
          <SectionTitle icon={<FiUser size={15} />} title="Identificação" />
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                <EditField label="Nome Completo" name="nomeCompleto" value={editData.nomeCompleto} onChange={handleChange} />
                <EditField label="CPF"           name="cpf"          value={editData.cpf}           onChange={handleChange} />
              </>
            ) : (
              <>
                <InfoItem label="Nome Completo" value={d.nomeCompleto ?? d.nome} />
                <InfoItem label="CPF"           value={d.cpf ?? d.documento ?? 'Não informado'} />
              </>
            )}
          </div>
          <div className="details-row details-cols-3">
            {isEditing ? (
              <>
                <EditField label="Data de Nascimento" name="dataNascimento"    value={toDateInput(editData.dataNascimento)} onChange={handleChange} type="date" />
                <EditField label="Gênero / Sexo"      name="sexo"              value={editData.sexo ?? editData.genero}     onChange={handleChange} options={generoOptions}  />
                <EditField label="Etnia"               name="etnia"             value={editData.etnia}                       onChange={handleChange} options={etniaOptions}   />
              </>
            ) : (
              <>
                <InfoItem label="Idade"         value={idade ? `${idade} anos` : null} />
                <InfoItem label="Gênero / Sexo" value={d.genero ?? d.sexo} />
                <InfoItem label="Etnia"         value={d.etnia} />
              </>
            )}
          </div>
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                <EditField label="Profissão"    name="profissao"    value={editData.profissao}    onChange={handleChange} />
                <EditField label="Escolaridade" name="escolaridade" value={editData.escolaridade ?? editData.grauEscolaridade} onChange={handleChange} options={escolaridadeOptions} />
              </>
            ) : (
              <>
                <InfoItem label="Profissão"    value={d.profissao} />
                <InfoItem label="Escolaridade" value={d.escolaridade ?? d.grauEscolaridade} />
              </>
            )}
          </div>
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                <EditField label="CRNM"          name="crnm"         value={editData.crnm}         onChange={handleChange} />
                <EditField label="Validade CRNM" name="validadeCrnm" value={toDateInput(editData.validadeCrnm)} onChange={handleChange} type="date" />
              </>
            ) : (
              <>
                <InfoItem label="CRNM"          value={d.crnm} />
                <InfoItem label="Validade CRNM" value={formatDate(d.validadeCrnm)} />
              </>
            )}
          </div>

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 2 — Origem e Situação
          ════════════════════════════════════════════════════════ */}
          <SectionTitle icon={<FiGlobe size={15} />} title="Origem e Situação" />
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                {/* ✅ Usa nacsOptions do contexto de configurações */}
                <EditField label="Nacionalidade"  name="nacionalidade" value={editData.nacionalidade} onChange={handleChange} options={nacs} />
                <EditField label="País de Origem" name="paisOrigem"    value={editData.paisOrigem}    onChange={handleChange} />
              </>
            ) : (
              <>
                <InfoItem label="Nacionalidade"  value={d.nacionalidade} />
                <InfoItem label="País de Origem" value={d.paisOrigem} />
              </>
            )}
          </div>
          <div className="details-row details-cols-3">
            {isEditing ? (
              <>
                <EditField label="Status Legal"              name="statusLegal"        value={editData.statusLegal ?? editData.situacao}                          onChange={handleChange} options={statusOptions} />
                <EditField label="Data de Entrada no Brasil" name="dataEntradaBrasil"  value={toDateInput(editData.dataEntradaBrasil ?? editData.dataEntrada)}   onChange={handleChange} type="date" />
                <EditField label="Ponto de Entrada"          name="pontoEntradaBrasil" value={editData.pontoEntradaBrasil ?? editData.pontoEntrada}               onChange={handleChange} />
              </>
            ) : (
              <>
                <div className="details-item">
                  <label>Status Legal</label>
                  <StatusBadge status={d.situacao ?? d.statusLegal} />
                </div>
                <InfoItem label="Data de Entrada no Brasil" value={formatDate(d.dataEntrada ?? d.dataEntradaBrasil)} />
                <InfoItem label="Ponto de Entrada"          value={d.pontoEntrada ?? d.pontoEntradaBrasil} />
              </>
            )}
          </div>
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                <EditField label="Composição Familiar" name="composicaoFamiliar" value={editData.composicaoFamiliar} onChange={handleChange} />
                <EditField label="Tem Deficiência"     name="temDeficiencia"     value={editData.temDeficiencia}     onChange={handleChange} type="boolean" />
              </>
            ) : (
              <>
                <InfoItem label="Composição Familiar" value={d.composicaoFamiliar} />
                <div className="details-item">
                  <label>Tem Deficiência</label>
                  <p>{data.temDeficiencia === true ? 'Sim' : data.temDeficiencia === false ? 'Não' : '—'}</p>
                </div>
              </>
            )}
          </div>

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 3 — Contato e Localização
          ════════════════════════════════════════════════════════ */}
          <SectionTitle icon={<FiPhone size={15} />} title="Contato e Localização" />
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                <EditField label="Contato / Telefone" name="contato"   value={editData.contato  ?? editData.telefone} onChange={handleChange} />
                <EditField label="Bairro / Endereço"  name="bairro"    value={editData.bairro   ?? editData.endereco} onChange={handleChange} />
              </>
            ) : (
              <>
                <InfoItem label="Contato / Telefone" value={d.telefone ?? d.contato} />
                <InfoItem label="Bairro / Endereço"  value={d.endereco ?? d.bairro} />
              </>
            )}
          </div>
          {isEditing && (
            <div className="details-row details-cols-2">
              <EditField label="Município" name="municipioResidencia" value={editData.municipioResidencia ?? editData.municipio} onChange={handleChange} />
              <EditField label="Chefe de Família" name="isChefeFamilia" value={editData.isChefeFamilia} onChange={handleChange} type="boolean" />
            </div>
          )}
          {!isEditing && (
            <div className="details-row details-cols-2">
              <InfoItem label="Município" value={d.municipioResidencia ?? d.municipio} />
              <div className="details-item">
                <label>Chefe de Família</label>
                <p>{d.isChefeFamilia === true ? 'Sim' : d.isChefeFamilia === false ? 'Não' : '—'}</p>
              </div>
            </div>
          )}

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 4 — Atendimento
          ════════════════════════════════════════════════════════ */}
          <SectionTitle icon={<FiClipboard size={15} />} title="Dados do Atendimento" />
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                <EditField label="Data do Atendimento" name="dataAtendimento"  value={toDateInput(editData.dataAtendimento)}   onChange={handleChange} type="date" />
                <EditField label="Local do Atendimento" name="localAtendimento" value={editData.localAtendimento}              onChange={handleChange} />
              </>
            ) : (
              <>
                <InfoItem label="Data do Atendimento"  value={formatDate(d.dataAtendimento)} />
                <InfoItem label="Local do Atendimento" value={d.localAtendimento} />
              </>
            )}
          </div>
          <div className="details-row details-cols-2">
            {isEditing ? (
              <>
                {/* ✅ Usa servicosOptions do contexto de configurações */}
                <EditField label="Tipo de Assistência"      name="tipoAssistencia"        value={editData.tipoAssistencia}        onChange={handleChange} options={servicos} />
                <EditField label="Assistência Entregue Por" name="assistenciaEntreguePor" value={editData.assistenciaEntreguePor} onChange={handleChange} readOnly />
              </>
            ) : (
              <>
                <InfoItem label="Tipo de Assistência"      value={d.tipoAssistencia} />
                <InfoItem label="Assistência Entregue Por" value={d.assistenciaEntreguePor} />
              </>
            )}
          </div>
          <div className="details-row">
            {isEditing ? (
              <EditField label="Prioridades" name="prioridades" value={editData.prioridades} onChange={handleChange} type="textarea" fullWidth />
            ) : (
              <InfoItem label="Prioridades" value={d.prioridades} fullWidth />
            )}
          </div>
          <div className="details-row">
            {isEditing ? (
              <EditField label="Observações" name="observacao" value={editData.observacao} onChange={handleChange} type="textarea" fullWidth />
            ) : (
              <InfoItem label="Observações" value={d.observacao} fullWidth />
            )}
          </div>

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 5 — Encaminhamentos
          ════════════════════════════════════════════════════════ */}
          <SectionTitle icon={<FiShare2 size={15} />} title="Encaminhamentos" />
          <div className="details-row">
            {isEditing ? (
              <EditField label="Encaminhamentos" name="encaminhamentos" value={editData.encaminhamentos} onChange={handleChange} type="textarea" fullWidth />
            ) : (
              <InfoItem label="Encaminhamentos" value={d.encaminhamentos} fullWidth />
            )}
          </div>
          <div className="details-row">
            {isEditing ? (
              <EditField label="Observações sobre Encaminhamentos" name="observacoesEncaminhamentos" value={editData.observacoesEncaminhamentos} onChange={handleChange} type="textarea" fullWidth />
            ) : (
              <InfoItem label="Observações sobre Encaminhamentos" value={d.observacoesEncaminhamentos} fullWidth />
            )}
          </div>

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 6 — Serviços (chips)
          ════════════════════════════════════════════════════════ */}
          {(d.servicos?.length > 0) && (
            <>
              <SectionTitle icon={<FiFileText size={15} />} title="Serviços Prestados" />
              <div className="details-row">
                <div className="details-item" style={{ gridColumn: '1 / -1' }}>
                  <div className="details-chips">
                    {d.servicos.map((s, i) => (
                      <span key={i} className="details-chip">{s}</span>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 7 — Registro no sistema
          ════════════════════════════════════════════════════════ */}
          <SectionTitle icon={<FiCalendar size={15} />} title="Registro no Sistema" />
          <div className="details-row details-cols-2">
            <InfoItem label="Cadastrado em"  value={formatDateTime(d.criadoEm)} />
            <InfoItem label="Atualizado em"  value={formatDateTime(d.atualizadoEm)} />
          </div>
          {d.atualizadoPor && (
            <div className="details-row details-cols-2">
              <InfoItem label="Última atualização por" value={d.atualizadoPor} />
            </div>
          )}

          {/* ════════════════════════════════════════════════════════
              SEÇÃO 8 — Histórico de edições
          ════════════════════════════════════════════════════════ */}
          {editHistory.length > 0 && (
            <>
              <SectionTitle icon={<FiClock size={15} />} title="Histórico de Edições" />
              <div className="details-row" style={{ flexDirection: 'column', gap: '8px' }}>
                {editHistory.map((entry, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      padding: '10px 14px',
                      backgroundColor: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      borderRadius: '6px',
                      fontSize: '13px',
                      color: '#166534',
                    }}
                  >
                    <FiClock size={13} style={{ flexShrink: 0 }} />
                    <span>
                      Editado por <strong>{entry.editor}</strong> em{' '}
                      <strong>{formatDateTime(entry.timestamp)}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Erro ao salvar */}
          {saveError && (
            <div className="modal-error">
              {saveError}
            </div>
          )}

        </div>

        {/* ── FOOTER — fixo no rodapé ───────────────────────────── */}
        <div className="details-footer" style={{ padding: '16px 32px 24px', flexShrink: 0 }}>
          {isEditing ? (
            <>
              <button className="btn btn-secondary" onClick={handleCancelEdit} disabled={isSaving}>
                <FiXCircle size={14} /> Cancelar
              </button>
              <button className="btn btn-primary" onClick={handleSave} disabled={isSaving}>
                <FiSave size={14} /> {isSaving ? 'Salvando...' : 'Salvar'}
              </button>
            </>
          ) : (
            <button className="btn btn-secondary" onClick={onClose}>Fechar</button>
          )}
        </div>

      </div>
    </div>
  );
};

export default AtendimentoDetailsModal;