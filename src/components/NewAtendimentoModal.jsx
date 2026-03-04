import React, { useState } from 'react';
import { FiX, FiUser, FiClipboard, FiShare2 } from 'react-icons/fi';
import '../css/Atendimento.css';
import { useAuthStore } from '../store/useAuthStore';
import { api } from '../services/api';
import { useConfig } from './ConfigContext';

// =====================================================================
// OPÇÕES FIXAS
// =====================================================================
const generoOptions      = ['Masculino', 'Feminino', 'Outro'];
const escolaridadeOptions = ['Sem escolaridade', 'Ensino Fundamental', 'Ensino Médio', 'Ensino Superior', 'Pós-graduação'];
const etniaOptions       = ['Branca', 'Preta', 'Parda', 'Amarela', 'Indígena', 'Outro'];
const statusLegalOptions = ['Documentado', 'Em Processo', 'Aguardando docs'];

// =====================================================================
// SELECT NATIVO — zero conflito de CSS, funciona em qualquer contexto
// =====================================================================
const NativeSelect = ({ value, onChange, options, placeholder = 'Selecione' }) => (
  <select
    value={value || ''}
    onChange={(e) => onChange(e.target.value || '')}
    style={{
      width: '100%',
      padding: '10px 12px',
      border: '1px solid #d0d0d0',
      borderRadius: '6px',
      fontSize: '14px',
      backgroundColor: '#ffffff',
      color: value ? '#212121' : '#9e9e9e',
      cursor: 'pointer',
      fontFamily: 'inherit',
      height: '42px',
      outline: 'none',
      boxSizing: 'border-box',
    }}
  >
    <option value="" style={{ color: '#9e9e9e' }}>{placeholder}</option>
    {options.map((opt) => (
      <option key={opt} value={opt} style={{ color: '#212121' }}>{opt}</option>
    ))}
  </select>
);

// =====================================================================
// ESTADO INICIAL
// =====================================================================
const initialForm = {
  nomeCompleto:       '',
  dataNascimento:     '',
  sexo:               '',
  nacionalidade:      '',
  paisOrigem:         '',
  statusLegal:        '',
  etnia:              '',
  dataEntradaBrasil:  '',
  pontoEntradaBrasil: '',
  cpf:                '',
  crnm:               '',
  validadeCrnm:       '',
  temDeficiencia:     false,
  bairro:             '',
  contato:            '',
  municipioResidencia: '',
  profissao:          '',
  composicaoFamiliar: '',
  isChefeFamilia:     false,
  escolaridade:       '',
  dataAtendimento:        new Date().toISOString().split('T')[0],
  localAtendimento:       '',
  tipoAssistencia:        '',
  consentimento:          false,
  assistenciaEntreguePor: '',
  prioridades:            '',
  observacao:             '',
  encaminhamentos:             '',
  observacoesEncaminhamentos:  '',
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

  const user = useAuthStore((s) => s.user);
  const atendenteId = user?.id || 1;

  // Opções dinâmicas vindas do ConfigContext (gerenciadas na Administração)
  const { nacs, servicos } = useConfig();

  React.useEffect(() => {
    if (isOpen && user?.nome) {
      setForm((prev) => ({ ...prev, assistenciaEntreguePor: user.nome }));
    }
  }, [isOpen, user]);

  if (!isOpen) return null;

  const set = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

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
    form.tipoAssistencia;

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
    setCurrentStep((prev) => prev + 1);
  };

  const goBack = () => { setSaveError(null); setCurrentStep((prev) => prev - 1); };

  const handleClose = () => {
    setForm(initialForm);
    setCurrentStep(1);
    setSaveError(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!isStep1Valid || !isStep2Valid || !form.consentimento) {
      setSaveError('Preencha os campos obrigatórios e marque o consentimento.');
      return;
    }
    setIsSaving(true);
    setSaveError(null);
    try {
      const toISO = (d) => d ? new Date(d + 'T12:00:00.000Z').toISOString() : undefined;

      const migrantePayload = {
        nomeCompleto:        form.nomeCompleto,
        dataNascimento:      toISO(form.dataNascimento),
        sexo:                form.sexo || undefined,
        nacionalidade:       form.nacionalidade || undefined,
        paisOrigem:          form.paisOrigem,
        statusLegal:         form.statusLegal || undefined,
        etnia:               form.etnia || undefined,
        dataEntradaBrasil:   toISO(form.dataEntradaBrasil),
        pontoEntradaBrasil:  form.pontoEntradaBrasil,
        cpf:                 form.cpf || undefined,
        crnm:                form.crnm || undefined,
        validadeCrnm:        form.validadeCrnm ? toISO(form.validadeCrnm) : undefined,
        temDeficiencia:      form.temDeficiencia,
        bairro:              form.bairro || undefined,
        contato:             form.contato || undefined,
        municipioResidencia: form.municipioResidencia || undefined,
        profissao:           form.profissao || undefined,
        composicaoFamiliar:  form.composicaoFamiliar || undefined,
        isChefeFamilia:      form.isChefeFamilia,
        escolaridade:        form.escolaridade || undefined,
      };

      console.log('📤 Criando migrante:', migrantePayload);
      const migranteRes = await api.post('/migrantes', migrantePayload);
      const migranteId  = migranteRes.data.id;
      console.log('✅ Migrante criado com ID:', migranteId);

      const atendimentoPayload = {
        dataAtendimento:            toISO(form.dataAtendimento),
        localAtendimento:           form.localAtendimento,
        tipoAssistencia:            form.tipoAssistencia || undefined,
        consentimento:              form.consentimento,
        prioridades:                form.prioridades || undefined,
        observacao:                 form.observacao || undefined,
        encaminhamentos:            form.encaminhamentos || undefined,
        observacoesEncaminhamentos: form.observacoesEncaminhamentos || undefined,
        assistenciaEntreguePor:     user?.nome || form.assistenciaEntreguePor,
        migranteId,
        atendenteId,
      };

      console.log('📤 Criando atendimento:', atendimentoPayload);
      await api.post('/atendimentos', atendimentoPayload);
      console.log('✅ Atendimento criado!');

      onSuccess?.();
      handleClose();
    } catch (err) {
      console.error('❌ Erro ao salvar:', err);
      setSaveError(err?.response?.data?.message || 'Erro ao salvar. Tente novamente.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div
        className="modal-box"
        style={{
          maxWidth: '680px',
          width: '95%',
          maxHeight: '90vh',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'visible',
        }}
      >
        {/* HEADER — fixo */}
        <div className="modal-header" style={{ flexShrink: 0 }}>
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: '#111827' }}>
            Novo Atendimento
          </h3>
          <button type="button" className="modal-close" onClick={handleClose}><FiX size={20} /></button>
        </div>

        {/* STEPS — fixo */}
        <div style={{
          display: 'flex', borderBottom: '1px solid #e9ecef',
          padding: '0 24px', flexShrink: 0,
        }}>
          {STEPS.map((step) => (
            <div key={step.id} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '12px 16px', fontSize: '13px', fontWeight: 500,
              color: currentStep === step.id ? '#2563eb' : currentStep > step.id ? '#059669' : '#9ca3af',
              borderBottom: currentStep === step.id ? '2px solid #2563eb' : '2px solid transparent',
              cursor: 'default',
            }}>
              {step.icon} {step.label}
            </div>
          ))}
        </div>

        {/* FORMULÁRIO */}
        <div
          style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}
        >
          {/* SCROLL APENAS AQUI */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', minHeight: 0 }}>

            {/* ABA 1 — DADOS PESSOAIS */}
            {currentStep === 1 && (
              <div className="tab-content-inner">

                <div className="form-row">
                  <div className="form-group" style={{ flex: 2 }}>
                    <label>Nome Completo *</label>
                    <input type="text" placeholder="Nome completo do migrante"
                      value={form.nomeCompleto} onChange={(e) => set('nomeCompleto', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>CPF</label>
                    <input type="text" placeholder="000.000.000-00"
                      value={form.cpf} onChange={(e) => set('cpf', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Data de Nascimento *</label>
                    <input type="date" value={form.dataNascimento}
                      onChange={(e) => set('dataNascimento', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Gênero / Sexo *</label>
                    <NativeSelect value={form.sexo} onChange={(v) => set('sexo', v)} options={generoOptions} />
                  </div>
                  <div className="form-group">
                    <label>Etnia *</label>
                    <NativeSelect value={form.etnia} onChange={(v) => set('etnia', v)} options={etniaOptions} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Nacionalidade *</label>
                    <NativeSelect value={form.nacionalidade} onChange={(v) => set('nacionalidade', v)} options={nacs} />
                  </div>
                  <div className="form-group">
                    <label>País de Origem *</label>
                    <input type="text" placeholder="País de origem"
                      value={form.paisOrigem} onChange={(e) => set('paisOrigem', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status Legal *</label>
                    <NativeSelect value={form.statusLegal} onChange={(v) => set('statusLegal', v)} options={statusLegalOptions} />
                  </div>
                  <div className="form-group">
                    <label>Grau de Escolaridade</label>
                    <NativeSelect value={form.escolaridade} onChange={(v) => set('escolaridade', v)} options={escolaridadeOptions} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>CRNM</label>
                    <input type="text" placeholder="Número do CRNM"
                      value={form.crnm} onChange={(e) => set('crnm', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Validade do CRNM</label>
                    <input type="date" value={form.validadeCrnm}
                      onChange={(e) => set('validadeCrnm', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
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

                <div className="form-row">
                  <div className="form-group">
                    <label>Bairro / Endereço</label>
                    <input type="text" placeholder="Bairro ou endereço"
                      value={form.bairro} onChange={(e) => set('bairro', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Município</label>
                    <input type="text" placeholder="Cidade"
                      value={form.municipioResidencia} onChange={(e) => set('municipioResidencia', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Contato / Telefone</label>
                    <input type="text" placeholder="(92) 99999-9999"
                      value={form.contato} onChange={(e) => set('contato', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Profissão</label>
                    <input type="text" placeholder="Profissão do migrante"
                      value={form.profissao} onChange={(e) => set('profissao', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Composição Familiar</label>
                    <input type="text" placeholder="Ex: 2 adultos, 1 criança"
                      value={form.composicaoFamiliar} onChange={(e) => set('composicaoFamiliar', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="checkbox-label" style={{ marginTop: '28px' }}>
                      <input type="checkbox" checked={form.isChefeFamilia}
                        onChange={(e) => set('isChefeFamilia', e.target.checked)} />
                      Chefe de família ou viajante solo
                    </label>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={form.temDeficiencia}
                        onChange={(e) => set('temDeficiencia', e.target.checked)} />
                      Tem deficiência
                    </label>
                  </div>
                </div>

              </div>
            )}

            {/* ABA 2 — ATENDIMENTO */}
            {currentStep === 2 && (
              <div className="tab-content-inner">

                <div className="form-row">
                  <div className="form-group">
                    <label>Data do Atendimento *</label>
                    <input type="date" value={form.dataAtendimento}
                      onChange={(e) => set('dataAtendimento', e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label>Local do Atendimento *</label>
                    <input type="text" placeholder="Ex: Paróquia Nossa Senhora..."
                      value={form.localAtendimento} onChange={(e) => set('localAtendimento', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Tipo de Assistência *</label>
                    <NativeSelect value={form.tipoAssistencia} onChange={(v) => set('tipoAssistencia', v)} options={servicos} />
                  </div>
                  <div className="form-group">
                    <label>Assistência Entregue Por</label>
                    <div style={{
                      padding: '10px 12px',
                      backgroundColor: '#f0fdf4',
                      border: '1px solid #bbf7d0',
                      borderRadius: '6px',
                      fontSize: '14px',
                      color: '#166534',
                      fontWeight: '500',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      minHeight: '42px',
                    }}>
                      <span>👤</span> {user?.nome || '—'}
                    </div>
                    <span style={{ fontSize: '11px', color: '#6b7280', marginTop: '3px', display: 'block' }}>
                      Registrado automaticamente com seu usuário
                    </span>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Prioridades</label>
                    <textarea rows="4" placeholder="Descreva as prioridades do atendimento..."
                      value={form.prioridades} onChange={(e) => set('prioridades', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Observações</label>
                    <textarea rows="4" placeholder="Observações gerais..."
                      value={form.observacao} onChange={(e) => set('observacao', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label className="checkbox-label">
                      <input type="checkbox" checked={form.consentimento}
                        onChange={(e) => set('consentimento', e.target.checked)} />
                      O migrante consentiu com o uso dos dados para fins de registro *
                    </label>
                  </div>
                </div>

              </div>
            )}

            {/* ABA 3 — ENCAMINHAMENTOS */}
            {currentStep === 3 && (
              <div className="tab-content-inner">

                <div className="form-row">
                  <div className="form-group">
                    <label>Encaminhamentos</label>
                    <textarea rows="5" placeholder="Descreva os encaminhamentos realizados..."
                      value={form.encaminhamentos} onChange={(e) => set('encaminhamentos', e.target.value)} />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Observações sobre Encaminhamentos</label>
                    <textarea rows="5" placeholder="Observações adicionais sobre encaminhamentos..."
                      value={form.observacoesEncaminhamentos} onChange={(e) => set('observacoesEncaminhamentos', e.target.value)} />
                  </div>
                </div>

              </div>
            )}

          </div>{/* fim scroll */}

          {/* ERRO */}
          {saveError && (
            <div className="modal-error" style={{ margin: '0 24px 4px' }}>
              {saveError}
            </div>
          )}

          {/* FOOTER */}
          <div className="modal-actions" style={{ flexShrink: 0 }}>
            <div>
              {currentStep > 1 && (
                <button type="button" className="btn btn-secondary" onClick={goBack}>Voltar</button>
              )}
            </div>
            <div style={{ display: 'flex', gap: '10px' }}>
              <button type="button" className="btn btn-secondary" onClick={handleClose}>Cancelar</button>
              {currentStep < 3 ? (
                <button type="button" className="btn btn-primary" onClick={goNext}>Próximo</button>
              ) : (
                <button type="button" className="btn btn-primary" disabled={isSaving} onClick={handleSubmit}>
                  {isSaving ? 'Salvando...' : 'Salvar'}
                </button>
              )}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default NewAtendimentoModal;