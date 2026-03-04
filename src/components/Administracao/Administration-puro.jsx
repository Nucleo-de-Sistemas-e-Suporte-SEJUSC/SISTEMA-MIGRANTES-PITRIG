import { useState, useEffect } from 'react';
import { FiEdit2, FiTrash2, FiX, FiSave, FiShield, FiPlus, FiSettings, FiUserPlus } from 'react-icons/fi';
import { useUsuariosStore } from '../../store/useUsuariosStore';
import { api } from '../../services/api';
import { useConfig } from '../ConfigContext';
import '../../css/Administration.css';

const TabNavigation = ({ tabs, activeTab, onTabChange }) => (
  <div style={{ display: 'flex', gap: '24px', borderBottom: '1px solid #e5e7eb' }}>
    {tabs.map(tab => (
      <button key={tab} onClick={() => onTabChange(tab)} style={{
        padding: '12px 4px', fontSize: '14px', fontWeight: '500',
        border: 'none', backgroundColor: 'transparent', cursor: 'pointer',
        color: activeTab === tab ? '#2563eb' : '#4b5563',
        borderBottom: activeTab === tab ? '2px solid #2563eb' : '2px solid transparent',
        transition: 'color 0.2s',
      }}>
        {tab}
      </button>
    ))}
  </div>
);

const SummaryCard = ({ title, value, subtitle }) => (
  <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', padding: '24px', backgroundColor: '#ffffff' }}>
    <p style={{ fontSize: '14px', color: '#4b5563', margin: '0 0 8px 0' }}>{title}</p>
    <p style={{ fontSize: '30px', fontWeight: 'bold', color: '#111827', margin: '0 0 8px 0' }}>{value}</p>
    <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{subtitle}</p>
  </div>
);

const Modal = ({ isOpen, onClose, title, children }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{title}</h3>
          <button className="modal-close" onClick={onClose}><FiX size={20} /></button>
        </div>
        <div className="modal-content">{children}</div>
      </div>
    </div>
  );
};

const inputStyle = {
  width: '100%', padding: '9px 12px', border: '1px solid #d1d5db',
  borderRadius: '6px', fontSize: '14px', boxSizing: 'border-box',
  marginBottom: '14px', fontFamily: 'inherit',
};

const UsuarioModal = ({ isOpen, onClose, usuario, onSaved }) => {
  const isEdit = !!usuario;
  const [form, setForm] = useState({ nome: '', email: '', senha: '', role: 'ATENDENTE' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setForm(usuario
      ? { nome: usuario.nome || '', email: usuario.email || '', senha: '', role: usuario.role || 'ATENDENTE' }
      : { nome: '', email: '', senha: '', role: 'ATENDENTE' }
    );
    setError(null);
  }, [usuario, isOpen]);

  const set = (field, val) => setForm(prev => ({ ...prev, [field]: val }));

  const handleSubmit = async () => {
    if (!form.nome.trim() || !form.email.trim()) { setError('Nome e e-mail são obrigatórios.'); return; }
    if (!isEdit && form.senha.length < 6) { setError('A senha deve ter pelo menos 6 caracteres.'); return; }
    setSaving(true); setError(null);
    try {
      const payload = { nome: form.nome, email: form.email, role: form.role };
      if (form.senha) payload.senha = form.senha;
      if (isEdit) await api.patch(`/usuarios/${usuario.id}`, payload);
      else await api.post('/usuarios', payload);
      onSaved();
      onClose();
    } catch (err) {
      setError(err?.response?.data?.message || 'Erro ao salvar. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Editar Usuário' : 'Novo Usuário'}>
      <div style={{ marginTop: '4px' }}>
        <label style={{ fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Nome completo *</label>
        <input style={inputStyle} value={form.nome} onChange={e => set('nome', e.target.value)} placeholder="Nome do usuário" />
        <label style={{ fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: '4px' }}>E-mail *</label>
        <input style={inputStyle} type="email" value={form.email} onChange={e => set('email', e.target.value)} placeholder="email@exemplo.com" />
        <label style={{ fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: '4px' }}>
          {isEdit ? 'Nova senha (deixe em branco para manter)' : 'Senha temporária *'}
        </label>
        <input style={inputStyle} type="password" value={form.senha} onChange={e => set('senha', e.target.value)} placeholder={isEdit ? 'Nova senha (opcional)' : 'Mínimo 6 caracteres'} />
        {!isEdit && <p style={{ margin: '-10px 0 14px', fontSize: '12px', color: '#6b7280' }}>O usuário deverá alterar a senha no primeiro acesso.</p>}
        <label style={{ fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Perfil de acesso</label>
        <select style={inputStyle} value={form.role} onChange={e => set('role', e.target.value)}>
          <option value="ATENDENTE">Atendente</option>
          <option value="GESTOR">Gestor</option>
          <option value="ADMIN">Administrador</option>
        </select>
        {error && (
          <div style={{ backgroundColor: '#fef3c7', border: '1px solid #fcd34d', borderRadius: '6px', padding: '10px 14px', fontSize: '13px', color: '#92400e', marginBottom: '14px' }}>
            {error}
          </div>
        )}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '4px' }}>
          <button onClick={onClose} style={{ padding: '9px 18px', border: '1px solid #d1d5db', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '14px' }}>
            Cancelar
          </button>
          <button onClick={handleSubmit} disabled={saving} className="admin-button" style={{ gap: '6px' }}>
            <FiSave size={14} /> {saving ? 'Salvando...' : isEdit ? 'Salvar Alterações' : 'Criar Usuário'}
          </button>
        </div>
      </div>
    </Modal>
  );
};

const ItemModal = ({ isOpen, onClose, title, placeholder, onSave }) => {
  const [value, setValue] = useState('');
  useEffect(() => { if (isOpen) setValue(''); }, [isOpen]);
  const handleSave = () => { if (value.trim()) { onSave(value.trim()); onClose(); } };
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div style={{ marginTop: '4px' }}>
        <label style={{ fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: '4px' }}>Nome *</label>
        <input style={inputStyle} value={value} onChange={e => setValue(e.target.value)}
          placeholder={placeholder} onKeyDown={e => e.key === 'Enter' && handleSave()} />
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
          <button onClick={onClose} style={{ padding: '9px 18px', border: '1px solid #d1d5db', borderRadius: '6px', background: '#fff', cursor: 'pointer', fontSize: '14px' }}>Cancelar</button>
          <button onClick={handleSave} disabled={!value.trim()} className="admin-button">Salvar</button>
        </div>
      </div>
    </Modal>
  );
};

// ── ConfigSection agora usa useConfig ─────────────────────────────────
const ConfigSection = ({ title, description, items, onAdd, onRemove, addLabel }) => (
  <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#fff', overflow: 'hidden' }}>
    <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb' }}>
      <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', margin: '0 0 4px 0' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>{description}</p>
    </div>
    <div style={{ padding: '8px 0' }}>
      {items.length === 0 && <p style={{ padding: '16px 20px', color: '#9ca3af', fontSize: '13px', margin: 0 }}>Nenhum item cadastrado.</p>}
      {items.map((item, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderBottom: i < items.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
          <p style={{ fontSize: '14px', color: '#111827', margin: 0 }}>{item}</p>
          <button onClick={() => onRemove && onRemove(item)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#9ca3af', display: 'flex', alignItems: 'center' }}>
            <FiTrash2 size={14} />
          </button>
        </div>
      ))}
    </div>
    <div style={{ padding: '12px 20px', borderTop: '1px solid #e5e7eb' }}>
      <button onClick={onAdd} style={{ width: '100%', padding: '10px', border: '1px dashed #d1d5db', borderRadius: '6px', background: '#f9fafb', color: '#374151', cursor: 'pointer', fontSize: '14px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 500 }}>
        <FiPlus size={14} /> {addLabel}
      </button>
    </div>
  </div>
);

export default function Administration() {
  const [activeTab, setActiveTab] = useState('Usuários');
  const tabs = ['Usuários', 'Perfis e Permissões', 'Configurações', 'Sistema'];

  const { usuarios, carregar, remover } = useUsuariosStore();
  const [showNovoUsuario, setShowNovoUsuario] = useState(false);
  const [editando, setEditando] = useState(null);

  useEffect(() => { carregar(); }, []);
  const handleSaved = () => carregar();
  const handleDelete = async (id) => {
    if (!window.confirm('Tem certeza que deseja excluir este usuário?')) return;
    await remover(id);
  };

  const total      = usuarios?.length ?? 0;
  const ativos     = usuarios?.filter(u => u.ativo !== false).length ?? 0;
  const gestores   = usuarios?.filter(u => u.role === 'GESTOR').length ?? 0;
  const atendentes = usuarios?.filter(u => u.role === 'ATENDENTE').length ?? 0;

  // ── Configurações agora vêm do contexto global ────────────────────
  const { servicos, nacs, addServico, removeServico, addNac, removeNac } = useConfig();
  const [showAddServico, setShowAddServico] = useState(false);
  const [showAddNac, setShowAddNac] = useState(false);

  const [sysOptions, setSysOptions] = useState([
    { name: 'Modo Manutenção',         description: 'Ativar modo manutenção para todos os usuários',   enabled: false },
    { name: 'Backup Automático',       description: 'Realizar backup automático dos dados diariamente', enabled: true  },
    { name: 'Notificações por E-mail', description: 'Enviar notificações importantes por e-mail',       enabled: true  },
    { name: 'Log de Auditoria',        description: 'Manter registro detalhado de todas as ações',      enabled: true  },
  ]);

  const roles = [
    { role: 'Administrator', description: 'Acesso completo ao sistema', permissions: [{ name: 'Gerenciar usuários e permissões' }, { name: 'Configurar sistema' }, { name: 'Acesso completo a todos os módulos' }] },
    { role: 'Gestor',        description: 'Acesso a relatórios e BI',   permissions: [{ name: 'Visualizar relatórios e BI' }, { name: 'Gerenciar agendamentos' }, { name: 'Cadastrar usuários atendentes' }] },
    { role: 'Atendente',     description: 'Cadastro e atendimento',     permissions: [{ name: 'Criar agendamentos' }, { name: 'Realizar atendimentos' }, { name: 'Visualizar relatórios básicos' }] },
  ];

  const roleBadgeClass = (role) => {
    if (role === 'ADMIN')  return 'badge role-admin';
    if (role === 'GESTOR') return 'badge role-gestor';
    return 'badge role-atendente';
  };

  return (
    <div className="admin-page">
      <header className="admin-header">
        <div className="admin-header-container">
          <div className="admin-header-text">
            <h1>Administração</h1>
            <p>Configuração e gerenciamento do sistema</p>
          </div>
          <button className="admin-button" onClick={() => setShowNovoUsuario(true)}>
            <FiUserPlus size={16} /> Novo Usuário
          </button>
        </div>
      </header>

      <main className="admin-main">
        <div className="admin-tab-container">
          <TabNavigation tabs={tabs} activeTab={activeTab} onTabChange={setActiveTab} />
        </div>

        <div className="admin-content">

          {activeTab === 'Usuários' && (
            <>
              <div className="admin-summary-grid">
                <SummaryCard title="Total Usuários"  value={total}      subtitle="Cadastrados"  />
                <SummaryCard title="Usuários Ativos" value={ativos}     subtitle="Online"        />
                <SummaryCard title="Gestores"        value={gestores}   subtitle="Com acesso BI" />
                <SummaryCard title="Atendentes"      value={atendentes} subtitle="Atendimento"   />
              </div>
              <div className="admin-table-card">
                <div className="admin-table-header">
                  <h3>Usuários do Sistema</h3>
                  <p>Gerencie todos os usuários e suas permissões</p>
                </div>
                <div className="admin-table-content">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>Nome</th><th>E-mail</th><th>Perfil</th><th>Status</th><th>Último Acesso</th><th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {!usuarios?.length && (
                        <tr><td colSpan={6} style={{ textAlign: 'center', color: '#9ca3af', padding: '24px' }}>Nenhum usuário encontrado.</td></tr>
                      )}
                      {usuarios?.map(u => (
                        <tr key={u.id}>
                          <td>{u.nome}</td>
                          <td>{u.email}</td>
                          <td><span className={roleBadgeClass(u.role)}>{u.role}</span></td>
                          <td><span className={`badge ${u.ativo !== false ? 'status-active' : 'status-inactive'}`}>{u.ativo !== false ? 'Ativo' : 'Inativo'}</span></td>
                          <td>{u.ultimoAcesso ? new Date(u.ultimoAcesso).toLocaleString('pt-BR') : '—'}</td>
                          <td className="actions">
                            <FiEdit2 className="icon edit"   onClick={() => setEditando(u)}    title="Editar"  />
                            <FiTrash2 className="icon delete" onClick={() => handleDelete(u.id)} title="Excluir" />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}

          {activeTab === 'Perfis e Permissões' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {roles.map(r => (
                <div key={r.role} style={{ border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#fff', overflow: 'hidden' }}>
                  <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <FiShield size={20} color="#6b7280" />
                    <div>
                      <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', margin: 0 }}>{r.role}</h3>
                      <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>{r.description}</p>
                    </div>
                  </div>
                  <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {r.permissions.map(p => (
                      <label key={p.name} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#111827', cursor: 'pointer' }}>
                        <input type="checkbox" defaultChecked readOnly style={{ accentColor: '#2563eb', width: '15px', height: '15px' }} />
                        {p.name}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'Configurações' && (
            <div className="admin-config-grid">
              <ConfigSection
                title="Tipos de Serviço"
                description="Configure os tipos de serviço disponíveis nos atendimentos"
                items={servicos}
                addLabel="Adicionar Novo Tipo"
                onAdd={() => setShowAddServico(true)}
                onRemove={removeServico}
              />
              <ConfigSection
                title="Nacionalidades"
                description="Configure as nacionalidades disponíveis nos atendimentos"
                items={nacs}
                addLabel="Adicionar Nova Nacionalidade"
                onAdd={() => setShowAddNac(true)}
                onRemove={removeNac}
              />
            </div>
          )}

          {activeTab === 'Sistema' && (
            <div style={{ border: '1px solid #e5e7eb', borderRadius: '8px', backgroundColor: '#fff', overflow: 'hidden' }}>
              <div style={{ padding: '20px', borderBottom: '1px solid #e5e7eb', display: 'flex', alignItems: 'center', gap: '12px' }}>
                <FiSettings size={20} color="#6b7280" />
                <div>
                  <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#111827', margin: 0 }}>Configurações do Sistema</h3>
                  <p style={{ fontSize: '14px', color: '#6b7280', margin: 0 }}>Configurações gerais e manutenção do sistema</p>
                </div>
              </div>
              <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {sysOptions.map(opt => (
                  <div key={opt.name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px', border: '1px solid #e5e7eb', borderRadius: '8px' }}>
                    <div>
                      <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: '0 0 2px 0' }}>{opt.name}</p>
                      <p style={{ fontSize: '12px', color: '#6b7280', margin: 0 }}>{opt.description}</p>
                    </div>
                    <input type="checkbox" checked={opt.enabled}
                      onChange={e => setSysOptions(prev => prev.map(o => o.name === opt.name ? { ...o, enabled: e.target.checked } : o))}
                      style={{ width: '18px', height: '18px', cursor: 'pointer', accentColor: '#2563eb' }} />
                  </div>
                ))}
                <div style={{ marginTop: '8px', paddingTop: '16px', borderTop: '1px solid #e5e7eb' }}>
                  <p style={{ fontSize: '14px', fontWeight: 500, color: '#111827', margin: '0 0 12px 0' }}>Ações do Sistema</p>
                  <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                    {['Executar Backup Manual', 'Limpar Logs Antigos'].map(label => (
                      <button key={label} style={{ padding: '10px 16px', fontSize: '14px', fontWeight: 500, border: '1px solid #d1d5db', borderRadius: '6px', cursor: 'pointer', backgroundColor: '#ffffff', color: '#111827' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = '#f3f4f6'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = '#ffffff'}>{label}</button>
                    ))}
                    <button style={{ padding: '10px 16px', fontSize: '14px', fontWeight: 500, border: 'none', borderRadius: '6px', cursor: 'pointer', backgroundColor: '#dc2626', color: '#fff' }}
                      onMouseEnter={e => e.currentTarget.style.backgroundColor = '#b91c1c'}
                      onMouseLeave={e => e.currentTarget.style.backgroundColor = '#dc2626'}>Reiniciar Sistema</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <UsuarioModal isOpen={showNovoUsuario} onClose={() => setShowNovoUsuario(false)} usuario={null}     onSaved={handleSaved} />
      <UsuarioModal isOpen={!!editando}      onClose={() => setEditando(null)}          usuario={editando} onSaved={handleSaved} />
      <ItemModal isOpen={showAddServico} onClose={() => setShowAddServico(false)} title="Adicionar Tipo de Serviço"  placeholder="Ex: Cadastro Único" onSave={addServico} />
      <ItemModal isOpen={showAddNac}     onClose={() => setShowAddNac(false)}     title="Adicionar Nacionalidade"    placeholder="Ex: Paraguai"      onSave={addNac} />
    </div>
  );
}