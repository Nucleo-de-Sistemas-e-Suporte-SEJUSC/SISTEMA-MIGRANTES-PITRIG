import React, { useState } from 'react';
import Select from 'react-select';
import { FiX, FiUser, FiClipboard, FiShare2 } from 'react-icons/fi';
import '../css/Atendimento.css';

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
    const detail = errorBody.message
      ? Array.isArray(errorBody.message)
        ? errorBody.message.join(', ')
        : errorBody.message
      : `Erro ${response.status}`;
    throw new Error(detail);
  }
  return response.json();
};

// =====================================================================
// OPÇÕES
// =====================================================================
const nacionalidadeOptions = [
  { value: 'Venezuela', label: 'Venezuela' },
  { value: 'Colombia',  label: 'Colômbia'  },
  { value: 'Peru',      label: 'Peru'       },
  { value: 'Haiti',     label: 'Haiti'      },
  { value: 'Angola',    label: 'Angola'     },
  { value: 'Brasil',    label: 'Brasil'     },
  { value: 'Outro',     label: 'Outro'      },
];

const generoOptions = [
  { value: 'Masculino', label: 'Masculino' },
  { value: 'Feminino',  label: 'Feminino'  },
  { value: 'Outro',     label: 'Outro'     },
];

const escolaridadeOptions = [
  { value: 'Sem escolaridade',   label: 'Sem escolaridade'   },
  { value: 'Ensino Fundamental', label: 'Ensino Fundamental' },
  { value: 'Ensino Médio',       label: 'Ensino Médio'       },
  { value: 'Ensino Superior',    label: 'Ensino Superior'    },
  { value: 'Pós-graduação',      label: 'Pós-graduação'      },
];

const etniaOptions = [
  { value: 'Branca',    label: 'Branca'    },
  { value: 'Preta',     label: 'Preta'     },
  { value: 'Parda',     label: 'Parda'     },
  { value: 'Amarela',   label: 'Amarela'   },
  { value: 'Indígena',  label: 'Indígena'  },
  { value: 'Outro',     label: 'Outro'     },
];

const statusLegalOptions = [
  { value: 'Documentado',     label: 'Documentado'     },
  { value: 'Em Processo',     label: 'Em Processo'     },
  { value: 'Aguardando docs', label: 'Aguardando docs' },
];

// Campos de tipoAssistencia — conforme DTO: tipoAssistencia: string
const tipoAssistenciaOptions = [
  { value: 'Autorização de Residência',         label: 'Autorização de Residência'         },
  { value: 'Renovação/Alteração de Residência', label: 'Renovação/Alteração de Residência' },
  { value: '2ª Via de Residência',              label: '2ª Via de Residência'              },
  { value: 'Substituição de CRNM',              label: 'Substituição de CRNM'              },
  { value: 'Alteração de Endereço',             label: 'Alteração de Endereço'             },
  { value: 'Correções',                          label: 'Correções'                          },
  { value: 'Atendimento Geral',                 label: 'Atendimento Geral'                 },
];

const selectStyles = {
  control: (provided) => ({
    ...provided,
    minHeight: '40px',
    borderRadius: '6px',
    borderColor: '#ced4da',
    backgroundColor: '#f8f9fa',
    boxShadow: 'none',
    fontSize: '14px',
  }),
  menu: (provided) => ({ ...provided, zIndex: 3000 }),
};

// =====================================================================
// ESTADO INICIAL — mapeado 1:1 com os DTOs
// =====================================================================
const initialForm = {
  // ── POST /migrantes (CreateMigranteDto) ──────────────────────────
  nomeCompleto:       '',         // @IsNotEmpty
  dataNascimento:     '',         // @IsNotEmpty ISO date
  sexo:               null,       // @IsNotEmpty
  nacionalidade:      null,       // @IsNotEmpty
  paisOrigem:         '',         // @IsNotEmpty
  statusLegal:        null,       // @IsNotEmpty
  etnia:              null,       // @IsNotEmpty
  dataEntradaBrasil:  '',         // @IsNotEmpty ISO date
  pontoEntradaBrasil: '',         // @IsNotEmpty
  cpf:                '',         // @IsOptional
  temDeficiencia:     false,      // @IsOptional boolean
  bairro:             '',         // @IsOptional (endereço)
  contato:            '',         // @IsOptional (telefone)

  // Campos extras de UI (não vão para o backend diretamente)
  municipio:          '',
  profissao:          '',
  composicaoFamiliar: '',
  chefeOuSolo:        false,
  grauEscolaridade:   null,

  // ── POST /atendimentos (CreateAtendimentoDto) ────────────────────
  dataAtendimento:        new Date().toISOString(),  // @IsNotEmpty ISO
  localAtendimento:       '',                        // @IsNotEmpty
  tipoAssistencia:        null,                      // @IsNotEmpty
  consentimento:          false,                     // @IsNotEmpty boolean
  assistenciaEntreguePor: '',                        // @IsNotEmpty (nome de quem entregou)
  prioridades:            '',                        // @IsOptional
  observacao:             '',                        // @IsOptional

  // Encaminhamentos (aba 3) — vão em prioridades/observacao
  encaminhamentos:                '',
  observacoesEncaminhamentos:     '',
};

const STEPS = [
  { id: 1, label: 'Dados Pessoais',  icon: <FiUser      size={14} /> },
  { id: 2, label: 'Atendimento',     icon: <FiClipboard size={14} /> },
  { id: 3, label: 'Encaminhamentos', icon: <FiShare2    size={14} /> },
];

// =====================================================================
// COMPONENTE PRINCIPAL
// =====================================================================
const NewAtendimentoModal = ({ isOpen, onClose, onSuccess }) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [form, setForm]               = useState(initialForm);
  const [isSaving, setIsSaving]       = useState(false);
  const [saveError, setSaveError]     = useState(null);

  // ── Auth temporária para testes (sem login implementado) ─────────
  // TODO: substituir por useAuthStore após implementar login/logout
  const token       = null;   // sem JWT por enquanto
  const atendenteId = 1;      // ID fixo do admin para testes

  if (!isOpen) return null;

  const set       = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));
  const setSelect = (field)        => (opt)   => set(field, opt);

  // Validações por aba
  const isStep1Valid =
    form.nomeCompleto.trim() &&
    form.dataNascimento &&
    form.sexo &&
    form.nacionalidade &&
    form.paisOrigem.trim() &&
    form.statusLegal &&
    form.etnia &&
    form.dataEntradaBrasil &&
    form.pontoEntradaBrasil.trim();

  const isStep2Valid =
    form.dataAtendimento &&
    form.localAtendimento.trim() &&
    form.tipoAssistencia &&
    form.assistenciaEntreguePor.trim();

  const goNext = () => {
    if (currentStep === 1 && !isStep1Valid) {
      setSaveError('Preencha todos os campos obrigatórios (*) antes de continuar.');
      return;
    }
    if (currentStep === 2 && !isStep2Valid) {
      setSaveError('Preencha todos os campos obrigatórios (*) antes de continuar.');
      return;
    }
    setSaveError(null);
    setCurrentStep((s) => s + 1);
  };

  const goBack = () => { setSaveError(null); setCurrentStep((s) => s - 1); };

  // ── Submissão ─────────────────────────────────────────────────────
  const handleSave = async (e) => {
    e.preventDefault();
    if (!isStep1Valid || !isStep2Valid) {
      setSaveError('Verifique os campos obrigatórios nas abas anteriores.');
      return;
    }
    setIsSaving(true);
    setSaveError(null);

    try {
      // TODO: remover hardcode após implementar login

      // ── 1️⃣ POST /migrantes ────────────────────────────────────────
      const migrante = await apiFetch('/migrantes', {
        method: 'POST',
        body: JSON.stringify({
          nomeCompleto:       form.nomeCompleto,
          dataNascimento:     new Date(form.dataNascimento).toISOString(),
          sexo:               form.sexo?.value         ?? '',
          nacionalidade:      form.nacionalidade?.value ?? '',
          paisOrigem:         form.paisOrigem,
          statusLegal:        form.statusLegal?.value   ?? '',
          etnia:              form.etnia?.value          ?? '',
          dataEntradaBrasil:  new Date(form.dataEntradaBrasil).toISOString(),
          pontoEntradaBrasil: form.pontoEntradaBrasil,
          cpf:                form.cpf        || undefined,
          temDeficiencia:     form.temDeficiencia,
          bairro:             form.bairro     || undefined,
          contato:            form.contato    || undefined,
        }),
      }, token);

      // ── 2️⃣ POST /atendimentos ─────────────────────────────────────
      await apiFetch('/atendimentos', {
        method: 'POST',
        body: JSON.stringify({
          migranteId:             migrante.id,
          atendenteId:            atendenteId,
          dataAtendimento:        new Date(form.dataAtendimento).toISOString(),
          localAtendimento:       form.localAtendimento,
          tipoAssistencia:        form.tipoAssistencia?.value ?? '',
          consentimento:          form.consentimento,
          assistenciaEntreguePor: form.assistenciaEntreguePor,
          prioridades:            form.encaminhamentos      || undefined,
          observacao:             [form.observacao, form.observacoesEncaminhamentos]
                                    .filter(Boolean).join('\n') || undefined,
        }),
      }, token);

      setForm(initialForm);
      setCurrentStep(1);
      onSuccess?.();

    } catch (err) {
      setSaveError(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => {
    setForm(initialForm);
    setCurrentStep(1);
    setSaveError(null);
    onClose();
  };

  const progressPct = ((currentStep - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="modal-overlay">
      <div className="modal-content new-atendimento-modal-content">

        {/* HEADER */}
        <div className="modal-header">
          <div>
            <h2>Novo Atendimento</h2>
            <p className="modal-subtitle">Cadastro completo do migrante e serviços prestados</p>
          </div>
          <button className="close-btn" onClick={handleClose}><FiX size={24} /></button>
        </div>

        {/* ABAS */}
        <div className="tab-navigation">
          {STEPS.map((step) => (
            <button
              key={step.id}
              type="button"
              className={`tab-btn ${currentStep === step.id ? 'active' : ''} ${step.id < currentStep ? 'done' : ''}`}
              onClick={() => { setSaveError(null); setCurrentStep(step.id); }}
            >
              <span className="tab-icon">{step.icon}</span>
              {step.label}
            </button>
          ))}
        </div>

        <div className="tab-progress-bar">
          <div className="tab-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        <form onSubmit={handleSave} className="modal-form-tabs">

          {/* ══════════════════════════════════════════════════════════
              ABA 1 — DADOS PESSOAIS
              Campos: CreateMigranteDto
          ══════════════════════════════════════════════════════════ */}
          {currentStep === 1 && (
            <div className="tab-content-inner">

              {/* Nome + Data de Nascimento */}
              <div className="form-row">
                <div className="form-group">
                  <label>Nome Completo *</label>
                  <input type="text" placeholder="Nome completo do migrante"
                    value={form.nomeCompleto} onChange={(e) => set('nomeCompleto', e.target.value)} />
                </div>
                <div className="form-group" style={{ maxWidth: 190 }}>
                  <label>Data de Nascimento *</label>
                  <input type="date" value={form.dataNascimento}
                    onChange={(e) => set('dataNascimento', e.target.value)} />
                </div>
              </div>

              {/* Gênero + Nacionalidade */}
              <div className="form-row">
                <div className="form-group">
                  <label>Gênero *</label>
                  <Select options={generoOptions} styles={selectStyles} value={form.sexo}
                    onChange={setSelect('sexo')} placeholder="Selecione" isClearable />
                </div>
                <div className="form-group">
                  <label>Nacionalidade *</label>
                  <Select options={nacionalidadeOptions} styles={selectStyles} value={form.nacionalidade}
                    onChange={setSelect('nacionalidade')} placeholder="Selecione" isSearchable />
                </div>
              </div>

              {/* País de Origem + Etnia */}
              <div className="form-row">
                <div className="form-group">
                  <label>País de Origem *</label>
                  <input type="text" placeholder="País de origem"
                    value={form.paisOrigem} onChange={(e) => set('paisOrigem', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Etnia *</label>
                  <Select options={etniaOptions} styles={selectStyles} value={form.etnia}
                    onChange={setSelect('etnia')} placeholder="Selecione" isClearable />
                </div>
              </div>

              {/* Status Legal + CPF */}
              <div className="form-row">
                <div className="form-group">
                  <label>Status Legal *</label>
                  <Select options={statusLegalOptions} styles={selectStyles} value={form.statusLegal}
                    onChange={setSelect('statusLegal')} placeholder="Selecione" />
                </div>
                <div className="form-group">
                  <label>CPF</label>
                  <input type="text" placeholder="000.000.000-00"
                    value={form.cpf} onChange={(e) => set('cpf', e.target.value)} />
                </div>
              </div>

              {/* Data Entrada Brasil + Ponto de Entrada */}
              <div className="form-row">
                <div className="form-group" style={{ maxWidth: 190 }}>
                  <label>Data de Entrada no Brasil *</label>
                  <input type="date" value={form.dataEntradaBrasil}
                    onChange={(e) => set('dataEntradaBrasil', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Ponto de Entrada *</label>
                  <input type="text" placeholder="Ex: Pacaraima, Aeroporto GRU..."
                    value={form.pontoEntradaBrasil} onChange={(e) => set('pontoEntradaBrasil', e.target.value)} />
                </div>
              </div>

              {/* Bairro + Município */}
              <div className="form-row">
                <div className="form-group">
                  <label>Bairro / Endereço</label>
                  <input type="text" placeholder="Bairro ou endereço"
                    value={form.bairro} onChange={(e) => set('bairro', e.target.value)} />
                </div>
                <div className="form-group" style={{ maxWidth: 190 }}>
                  <label>Município</label>
                  <input type="text" placeholder="Cidade"
                    value={form.municipio} onChange={(e) => set('municipio', e.target.value)} />
                </div>
              </div>

              {/* Contato + Profissão */}
              <div className="form-row">
                <div className="form-group">
                  <label>Contato / Telefone</label>
                  <input type="tel" placeholder="(92) 99999-9999"
                    value={form.contato} onChange={(e) => set('contato', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Profissão</label>
                  <input type="text" placeholder="Profissão do migrante"
                    value={form.profissao} onChange={(e) => set('profissao', e.target.value)} />
                </div>
              </div>

              {/* Escolaridade + Composição Familiar */}
              <div className="form-row">
                <div className="form-group">
                  <label>Grau de Escolaridade</label>
                  <Select options={escolaridadeOptions} styles={selectStyles} value={form.grauEscolaridade}
                    onChange={setSelect('grauEscolaridade')} placeholder="Selecione" isClearable />
                </div>
                <div className="form-group">
                  <label>Composição Familiar</label>
                  <input type="text" placeholder="Ex: cônjuge, 2 filhos..."
                    value={form.composicaoFamiliar} onChange={(e) => set('composicaoFamiliar', e.target.value)} />
                </div>
              </div>

              {/* Checkboxes */}
              <div className="form-row" style={{ gap: 24 }}>
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.chefeOuSolo}
                    onChange={(e) => set('chefeOuSolo', e.target.checked)} />
                  Mora sozinho ou é chefe de família
                </label>
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.temDeficiencia}
                    onChange={(e) => set('temDeficiencia', e.target.checked)} />
                  Possui deficiência
                </label>
              </div>

            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              ABA 2 — ATENDIMENTO
              Campos: CreateAtendimentoDto
          ══════════════════════════════════════════════════════════ */}
          {currentStep === 2 && (
            <div className="tab-content-inner">

              {/* Data + Local */}
              <div className="form-row">
                <div className="form-group" style={{ maxWidth: 190 }}>
                  <label>Data do Atendimento *</label>
                  <input type="date"
                    value={form.dataAtendimento ? form.dataAtendimento.split('T')[0] : ''}
                    onChange={(e) => set('dataAtendimento', e.target.value)} />
                </div>
                <div className="form-group">
                  <label>Local do Atendimento *</label>
                  <input type="text" placeholder="Ex: Sede PITRIG, CRAS Norte..."
                    value={form.localAtendimento} onChange={(e) => set('localAtendimento', e.target.value)} />
                </div>
              </div>

              {/* Tipo de Assistência + Quem Entregou */}
              <div className="form-row">
                <div className="form-group">
                  <label>Tipo de Assistência Prestada *</label>
                  <Select options={tipoAssistenciaOptions} styles={selectStyles} value={form.tipoAssistencia}
                    onChange={setSelect('tipoAssistencia')} placeholder="Selecione o tipo" isSearchable />
                </div>
                <div className="form-group">
                  <label>Assistência Entregue Por *</label>
                  <input type="text" placeholder="Nome de quem entregou a assistência"
                    value={form.assistenciaEntreguePor}
                    onChange={(e) => set('assistenciaEntreguePor', e.target.value)} />
                </div>
              </div>

              {/* Prioridades */}
              <div className="form-group">
                <label>Prioridades</label>
                <input type="text" placeholder="Prioridades identificadas no atendimento..."
                  value={form.prioridades} onChange={(e) => set('prioridades', e.target.value)} />
              </div>

              {/* Consentimento */}
              <div className="form-row">
                <label className="checkbox-label">
                  <input type="checkbox" checked={form.consentimento}
                    onChange={(e) => set('consentimento', e.target.checked)} />
                  Migrante deu consentimento para registro dos dados *
                </label>
              </div>

              {/* Observação */}
              <div className="form-group">
                <label>Observações Adicionais</label>
                <textarea placeholder="Informações adicionais sobre o atendimento..."
                  value={form.observacao} onChange={(e) => set('observacao', e.target.value)} rows={3} />
              </div>

            </div>
          )}

          {/* ══════════════════════════════════════════════════════════
              ABA 3 — ENCAMINHAMENTOS
              Vai para: prioridades + observacao do atendimento
          ══════════════════════════════════════════════════════════ */}
          {currentStep === 3 && (
            <div className="tab-content-inner">
              <div className="form-group">
                <label>Encaminhamentos Realizados</label>
                <textarea placeholder="Descreva os encaminhamentos feitos (CRAS, CREA, saúde, educação, etc.)..."
                  value={form.encaminhamentos} onChange={(e) => set('encaminhamentos', e.target.value)} rows={4} />
              </div>
              <div className="form-group">
                <label>Observações Adicionais</label>
                <textarea placeholder="Observações sobre os encaminhamentos realizados..."
                  value={form.observacoesEncaminhamentos}
                  onChange={(e) => set('observacoesEncaminhamentos', e.target.value)} rows={4} />
              </div>
            </div>
          )}

          {/* ERRO */}
          {saveError && <p className="modal-error">{saveError}</p>}

          {/* AÇÕES */}
          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={handleClose}>Cancelar</button>
            <div style={{ display: 'flex', gap: 8 }}>
              {currentStep > 1 && (
                <button type="button" className="btn btn-secondary" onClick={goBack}>← Voltar</button>
              )}
              {currentStep < 3 && (
                <button type="button" className="btn btn-primary" onClick={goNext}>Próximo →</button>
              )}
              {currentStep === 3 && (
                <button type="submit" className="btn btn-primary" disabled={isSaving}>
                  {isSaving ? 'Salvando...' : 'Salvar Atendimento'}
                </button>
              )}
            </div>
          </div>

        </form>
      </div>
    </div>
  );
};

export default NewAtendimentoModal;