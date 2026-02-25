import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiCalendar, FiUsers, FiBarChart2, FiTrendingUp, FiTrendingDown,
  FiClock, FiCheckCircle, FiAlertCircle,
} from 'react-icons/fi';
import { api } from '../../services/api';
import '../../css/Atendimento.css';

/* ─── sub-componentes inline ─────────────────────────────────────── */

const TrendIcon = ({ trend }) =>
  trend?.startsWith('+')
    ? <FiTrendingUp  size={13} color="#198754" />
    : <FiTrendingDown size={13} color="#dc3545" />;

const SummaryCard = ({ title, value, detail, trend }) => (
  <div className="summary-card">
    <p style={{ margin: '0 0 4px 0' }}>{title}</p>
    <h2 style={{ margin: '0 0 6px 0' }}>{value ?? '—'}</h2>
    <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
      <TrendIcon trend={trend} />
      <span style={{ fontSize: '12px', color: trend?.startsWith('+') ? '#198754' : '#dc3545', fontWeight: 600 }}>{trend}</span>
      <span style={{ fontSize: '12px', color: '#adb5bd' }}>{detail}</span>
    </div>
  </div>
);

const iconMap = {
  agendamento: { icon: <FiCalendar size={20} />, color: '#3b82f6' },
  atendimento: { icon: <FiUsers    size={20} />, color: '#10b981' },
  relatorios:  { icon: <FiBarChart2 size={20} />, color: '#8b5cf6' },
  bi:          { icon: <FiTrendingUp size={20} />, color: '#f59e0b' },
};

const ActionCard = ({ title, subtitle, iconType, infoCount, actions }) => {
  const { icon, color } = iconMap[iconType] || {};
  return (
    <div className="summary-card" style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '14px', padding: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '8px', backgroundColor: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
            {icon}
          </div>
          <div>
            <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#343a40' }}>{title}</p>
            <p style={{ margin: '2px 0 0', fontSize: '12px', color: '#6c757d' }}>{subtitle}</p>
          </div>
        </div>
        <span style={{ backgroundColor: '#e9ecef', color: '#495057', borderRadius: '999px', padding: '2px 10px', fontSize: '12px', fontWeight: 600 }}>
          {infoCount}
        </span>
      </div>
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
        {actions.map(a => (
          <button key={a.label} onClick={a.handler} className={`btn ${a.type === 'primary' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ fontSize: '13px', padding: '8px 14px' }}>
            {a.label}
          </button>
        ))}
      </div>
    </div>
  );
};

const nivelBg    = { alto: '#fff5f5', medio: '#fffbf0', info: '#f0fbff' };
const nivelBorder = { alto: '#fca5a5', medio: '#fcd34d', info: '#67e8f9' };
const nivelColor = { alto: '#dc3545', medio: '#b45309', info: '#0e7490' };

const ActivityAlertCard = () => {
  const atividades = [
    { msg: 'Novo atendimento registrado para Ana Silva',     hora: '14:30' },
    { msg: 'Agendamento confirmado: João Perez – 20/01',     hora: '13:15' },
    { msg: 'Migrante cadastrado: Maria Santos (Venezuela)',  hora: '12:00' },
    { msg: 'Relatório mensal gerado com sucesso',            hora: '10:45' },
  ];
  const alertas = [
    { nivel: 'alto',  msg: '3 documentos pendentes de validação', icon: <FiAlertCircle size={14} /> },
    { nivel: 'medio', msg: '7 agendamentos sem confirmação',       icon: <FiClock size={14} /> },
    { nivel: 'info',  msg: 'Backup automático agendado para 22h',  icon: <FiCheckCircle size={14} /> },
  ];

  return (
    <div style={{ display: 'flex', gap: '20px' }}>
      {/* Atividades */}
      <div className="summary-card" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e9ecef' }}>
          <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#343a40' }}>Atividades Recentes</p>
        </div>
        {atividades.map((a, i) => (
          <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 20px', borderBottom: i < atividades.length - 1 ? '1px solid #f1f3f5' : 'none' }}>
            <span style={{ fontSize: '13px', color: '#495057' }}>{a.msg}</span>
            <span style={{ fontSize: '12px', color: '#adb5bd', whiteSpace: 'nowrap', marginLeft: '12px' }}>{a.hora}</span>
          </div>
        ))}
      </div>

      {/* Alertas */}
      <div className="summary-card" style={{ flex: 1, padding: 0, overflow: 'hidden' }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #e9ecef' }}>
          <p style={{ margin: 0, fontSize: '15px', fontWeight: 600, color: '#343a40' }}>Alertas e Notificações</p>
        </div>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
          {alertas.map((a, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 14px', borderRadius: '6px', backgroundColor: nivelBg[a.nivel], border: `1px solid ${nivelBorder[a.nivel]}` }}>
              <span style={{ color: nivelColor[a.nivel] }}>{a.icon}</span>
              <span style={{ fontSize: '13px', color: '#495057' }}>{a.msg}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* ─── componente principal ───────────────────────────────────────── */

const Dashboard = () => {
  const navigate = useNavigate();
  const [resumo, setResumo] = useState(null);

  useEffect(() => {
    api.get('/dashboard/resumo').then(r => setResumo(r.data)).catch(() => {});
  }, []);

  const go = (route) => navigate(route);

  const summaryData = [
    { title: 'Total de Migrantes',       value: resumo?.totalMigrantes,          detail: 'vs mês anterior',    trend: '+12%' },
    { title: 'Agendamentos Hoje',         value: resumo?.agendamentosHoje,         detail: 'vs ontem',           trend: '-8%'  },
    { title: 'Atendimentos Concluídos',   value: resumo?.atendimentosConcluidos,   detail: 'vs semana anterior', trend: '-5%'  },
    { title: 'Taxa de Comparecimento',    value: resumo?.taxaComparecimento ? `${resumo.taxaComparecimento}%` : '87%', detail: 'vs média histórica', trend: '+2%' },
  ];

  return (
    /* Reutiliza .atendimento-page para ter o mesmo min-width e padding */
    <div className="atendimento-page">

      {/* HEADER */}
      <header className="page-header">
        <div>
          <h1>Bem-vindo ao Sistema PITRIG</h1>
          <p>Plataforma integrada para gestão e atendimento a migrantes e refugiados</p>
        </div>
      </header>

      {/* 1. CARDS RESUMO */}
      <section className="summary-cards-container">
        {summaryData.map((d, i) => <SummaryCard key={i} {...d} />)}
      </section>

      {/* 2. AGENDAMENTO + ATENDIMENTO */}
      <section className="summary-cards-container">
        <ActionCard
          title="Agendamento" subtitle="Gerenciar agendamentos e pré-cadastros de migrantes"
          iconType="agendamento" infoCount={resumo?.agendamentosHoje ?? '23'}
          actions={[
            { label: 'Novo Agendamento',  type: 'primary',   handler: () => go('/agendamento') },
            { label: 'Ver Calendário',    type: 'secondary', handler: () => go('/agendamento') },
          ]}
        />
        <ActionCard
          title="Atendimento" subtitle="Cadastro completo e registro de atendimentos realizados"
          iconType="atendimento" infoCount={resumo?.atendimentosAtivos ?? '12'}
          actions={[
            { label: 'Iniciar Atendimento', type: 'primary',   handler: () => go('/atendimento') },
            { label: 'Buscar Migrante',     type: 'secondary', handler: () => go('/atendimento') },
          ]}
        />
      </section>

      {/* 3. RELATÓRIOS + BI */}
      <section className="summary-cards-container">
        <ActionCard
          title="Relatórios" subtitle="Geração e exportação de relatórios customizáveis"
          iconType="relatorios" infoCount="8"
          actions={[
            { label: 'Novo Relatório',    type: 'primary',   handler: () => go('/relatorios') },
            { label: 'Relatórios Salvos', type: 'secondary', handler: () => go('/relatorios') },
          ]}
        />
        <ActionCard
          title="Gestão BI" subtitle="Dashboards e indicadores estratégicos (Power BI)"
          iconType="bi" infoCount="5"
          actions={[
            { label: 'Abrir Power BI',         type: 'primary',   handler: () => go('/bi') },
            { label: 'Configurar Indicadores', type: 'secondary', handler: () => go('/bi') },
          ]}
        />
      </section>

      {/* 4. ATIVIDADES + ALERTAS */}
      <ActivityAlertCard />
    </div>
  );
};

export default Dashboard;