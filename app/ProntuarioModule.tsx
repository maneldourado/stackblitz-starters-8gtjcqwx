// app/ProntuarioModule.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

interface ProntuarioModuleProps {
  employees?: any[];
  styles?: any;
  preEmbarqueRecords?: any[];
  bloodPressureRecords?: any[];
  vacinasRecords?: any[];
}

export default function ProntuarioModule({
  employees = [],
  styles = {},
  preEmbarqueRecords = [],
  bloodPressureRecords = [],
  vacinasRecords = [],
}: ProntuarioModuleProps) {
  const [selectedEmployee, setSelectedEmployee] = useState<any>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('geral');
  const [embarques, setEmbarques] = useState<any[]>([]);
  const [toxicologicoRecords, setToxicologicoRecords] = useState<any[]>([]);
  const [preMerAvaliacoes, setPreMerAvaliacoes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ==================== CARREGAR EXAMES TOXICOLÓGICOS DO SUPABASE ====================
  const carregarExamesToxicologicos = async () => {
    const { data, error } = await supabase
      .from('exames_toxicologicos')
      .select('*')
      .order('data_coleta', { ascending: false });

    if (!error && data) {
      setToxicologicoRecords(data);
    }
  };

  // ==================== CARREGAR AVALIAÇÕES PRÉ-MER DO SUPABASE ====================
  const carregarPreMerAvaliacoes = async () => {
    const { data, error } = await supabase
      .from('pre_mer_avaliacoes')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPreMerAvaliacoes(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    carregarExamesToxicologicos();
    carregarPreMerAvaliacoes();
  }, []);

  // ==================== CARREGAR EMBARQUES ====================
  useEffect(() => {
    const storedEmbarques = localStorage.getItem('prontuario_embarques');
    if (storedEmbarques) {
      setEmbarques(JSON.parse(storedEmbarques));
    } else {
      const embarquesFromPreEmbarque = preEmbarqueRecords.map(
        (record: any) => ({
          id: record.id,
          dataEmbarque: record.dataExame,
          dataDesembarque: record.dataExame,
          frenteServico: record.frenteServico,
          funcao: record.cargo,
          diasTrabalhados: 1,
          colaboradorId: record.codigo,
          colaboradorNome: record.nome,
        })
      );
      setEmbarques(embarquesFromPreEmbarque);
      localStorage.setItem(
        'prontuario_embarques',
        JSON.stringify(embarquesFromPreEmbarque)
      );
    }
  }, [preEmbarqueRecords]);

  useEffect(() => {
    if (preEmbarqueRecords.length > 0 && selectedEmployee) {
      const novosEmbarques = preEmbarqueRecords
        .filter(
          (record: any) =>
            record.nome === selectedEmployee.name ||
            record.codigo === selectedEmployee.codigo
        )
        .map((record: any) => ({
          id: record.id,
          dataEmbarque: record.dataExame,
          dataDesembarque: record.dataExame,
          frenteServico: record.frenteServico,
          funcao: record.cargo,
          diasTrabalhados: 1,
          colaboradorId: record.codigo,
          colaboradorNome: record.nome,
        }));

      const existingIds = new Set(embarques.map((e: any) => e.id));
      const novos = novosEmbarques.filter((e: any) => !existingIds.has(e.id));

      if (novos.length > 0) {
        const updatedEmbarques = [...embarques, ...novos];
        setEmbarques(updatedEmbarques);
        localStorage.setItem(
          'prontuario_embarques',
          JSON.stringify(updatedEmbarques)
        );
      }
    }
  }, [preEmbarqueRecords, selectedEmployee]);

  // ==================== FUNÇÕES AUXILIARES ====================
  const calcularIdade = (dataNascimento: string): number => {
    if (!dataNascimento) return 0;
    const nascimento = new Date(dataNascimento);
    const hoje = new Date();
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mes = hoje.getMonth() - nascimento.getMonth();
    if (mes < 0 || (mes === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  };

  const calcularIMC = (peso: number, altura: number): number => {
    if (!peso || !altura) return 0;
    let alturaEmMetros = altura;
    if (alturaEmMetros > 3) {
      alturaEmMetros = alturaEmMetros / 100;
    }
    return peso / (alturaEmMetros * alturaEmMetros);
  };

  const getClassificacaoIMC = (imc: number): string => {
    if (imc === 0) return 'Não informado';
    if (imc < 18.5) return 'Abaixo do peso';
    if (imc < 25) return 'Peso normal';
    if (imc < 30) return 'Sobrepeso';
    if (imc < 35) return 'Obesidade grau I';
    if (imc < 40) return 'Obesidade grau II';
    return 'Obesidade grau III';
  };

  const filteredEmployees = employees.filter(
    (emp: any) =>
      emp.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.codigo?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      emp.cargo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ==================== FILTRAR DADOS DO COLABORADOR SELECIONADO ====================
  const getPreEmbarqueDoColaborador = () => {
    if (!selectedEmployee) return [];
    return preEmbarqueRecords.filter(
      (record: any) =>
        record.nome === selectedEmployee.name ||
        record.codigo === selectedEmployee.codigo
    );
  };

  const getPressaoDoColaborador = () => {
    if (!selectedEmployee) return [];
    return bloodPressureRecords.filter(
      (record: any) =>
        record.employeeId === selectedEmployee.id ||
        record.employeeName === selectedEmployee.name
    );
  };

  const getToxicologicoDoColaborador = () => {
    if (!selectedEmployee) return [];
    return toxicologicoRecords.filter(
      (record: any) =>
        record.colaborador_id?.toString() === selectedEmployee.id?.toString() ||
        record.colaborador_nome === selectedEmployee.name
    );
  };

  const getPreMERAvaliacoesDoColaborador = () => {
    if (!selectedEmployee) return [];
    return preMerAvaliacoes.filter(
      (record: any) =>
        record.colaborador_id?.toString() === selectedEmployee.id?.toString() ||
        record.colaborador_nome === selectedEmployee.name
    );
  };

  const getVacinasDoColaborador = () => {
    if (!selectedEmployee) return {};
    const storedVacinas = localStorage.getItem('colaboradores_vacinas');
    if (storedVacinas) {
      const todasVacinas = JSON.parse(storedVacinas);
      return todasVacinas[selectedEmployee.id] || {};
    }
    return {};
  };

  const getEmbarquesDoColaborador = () => {
    if (!selectedEmployee) return [];
    return embarques.filter(
      (record: any) =>
        record.colaboradorNome === selectedEmployee.name ||
        record.colaboradorId === selectedEmployee.codigo
    );
  };

  // ==================== ESTILOS ====================
  const badgeStyle = (type: string): React.CSSProperties => {
    let bg = '#e9ecef';
    let color = '#495057';
    if (
      type === 'aprovado' ||
      type === 'ativo' ||
      type === 'negativo' ||
      type === 'Normal' ||
      type === 'apto'
    ) {
      bg = '#d4edda';
      color = '#155724';
    } else if (
      type === 'rejeitado' ||
      type === 'vencido' ||
      type === 'positivo' ||
      type === 'Sobrepeso' ||
      type === 'inapto'
    ) {
      bg = '#f8d7da';
      color = '#721c24';
    } else if (
      type === 'pendente' ||
      type === 'proximo_vencer' ||
      type === 'Abaixo do peso'
    ) {
      bg = '#fff3cd';
      color = '#856404';
    }
    return {
      display: 'inline-block',
      padding: '4px 12px',
      borderRadius: '20px',
      fontSize: '12px',
      fontWeight: 500,
      background: bg,
      color: color,
    };
  };

  const containerStyle: React.CSSProperties = {
    padding: '24px',
    background: '#f0f2f8',
    minHeight: '100vh',
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: '24px',
  };

  const titleStyle: React.CSSProperties = {
    fontSize: '28px',
    fontWeight: 700,
    color: '#1e4a6b',
    marginBottom: '8px',
  };

  const subtitleStyle: React.CSSProperties = {
    color: '#6c757d',
    fontSize: '14px',
  };

  const searchContainerStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '24px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  };

  const searchInputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px 20px',
    borderRadius: '40px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    outline: 'none',
  };

  const colaboradoresGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
    marginBottom: '24px',
  };

  const colaboradorCardStyle = (isSelected: boolean): React.CSSProperties => ({
    background: isSelected ? '#e6f3f9' : 'white',
    borderRadius: '16px',
    padding: '16px',
    cursor: 'pointer',
    border: isSelected ? '2px solid #2c7da0' : '1px solid #e9ecef',
    transition: 'all 0.2s',
  });

  const prontuarioContainerStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
  };

  const perfilHeaderStyle: React.CSSProperties = {
    display: 'flex',
    alignItems: 'center',
    gap: '24px',
    marginBottom: '24px',
    paddingBottom: '24px',
    borderBottom: '2px solid #e9ecef',
    flexWrap: 'wrap',
  };

  const avatarStyle: React.CSSProperties = {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #2c7da0, #1e4a6b)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '32px',
    fontWeight: 700,
    color: 'white',
  };

  const infoStyle: React.CSSProperties = {
    flex: 1,
  };

  const tabsStyle: React.CSSProperties = {
    display: 'flex',
    gap: '8px',
    marginBottom: '24px',
    borderBottom: '1px solid #e9ecef',
    flexWrap: 'wrap',
  };

  const tabStyle = (isActive: boolean): React.CSSProperties => ({
    padding: '10px 20px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: isActive ? 600 : 400,
    color: isActive ? '#2c7da0' : '#6c757d',
    borderBottom: isActive ? '2px solid #2c7da0' : 'none',
    marginBottom: '-1px',
  });

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
  };

  const thStyle: React.CSSProperties = {
    textAlign: 'left',
    padding: '12px',
    background: '#f8f9fa',
    borderBottom: '1px solid #e9ecef',
    fontWeight: 600,
    fontSize: '13px',
    color: '#495057',
  };

  const tdStyle: React.CSSProperties = {
    padding: '12px',
    borderBottom: '1px solid #e9ecef',
    fontSize: '13px',
  };

  const emptyStateStyle: React.CSSProperties = {
    textAlign: 'center',
    padding: '60px 20px',
    color: '#6c757d',
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <i
          className="fas fa-spinner fa-spin"
          style={{ fontSize: '40px', color: '#2c7da0' }}
        ></i>
        <p>Carregando prontuário...</p>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>
          <i
            className="fas fa-folder-open"
            style={{ marginRight: '12px', color: '#2c7da0' }}
          ></i>
          Prontuário Médico
        </h1>
        <p style={subtitleStyle}>Histórico completo dos colaboradores</p>
      </div>

      <div style={searchContainerStyle}>
        <input
          type="text"
          style={searchInputStyle}
          placeholder="Buscar colaborador por nome, código ou cargo..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div style={colaboradoresGridStyle}>
        {filteredEmployees.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '40px',
              background: 'white',
              borderRadius: '16px',
            }}
          >
            <i
              className="fas fa-users"
              style={{ fontSize: '48px', color: '#cbd5e0' }}
            ></i>
            <p style={{ marginTop: '16px', color: '#6c757d' }}>
              Nenhum colaborador encontrado
            </p>
            <p style={{ fontSize: '12px', color: '#6c757d' }}>
              Cadastre colaboradores na aba Colaboradores
            </p>
          </div>
        ) : (
          filteredEmployees.map((emp: any) => (
            <div
              key={emp.id}
              style={colaboradorCardStyle(selectedEmployee?.id === emp.id)}
              onClick={() => setSelectedEmployee(emp)}
            >
              <div
                style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '50%',
                    background: '#e6f3f9',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    color: '#2c7da0',
                  }}
                >
                  {emp.name?.charAt(0) || '?'}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 600 }}>{emp.name}</div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    {emp.cargo} • Cód: {emp.codigo}
                  </div>
                </div>
                <i
                  className="fas fa-chevron-right"
                  style={{ color: '#cbd5e0' }}
                ></i>
              </div>
            </div>
          ))
        )}
      </div>

      {selectedEmployee && (
        <div style={prontuarioContainerStyle}>
          <div style={perfilHeaderStyle}>
            <div style={avatarStyle}>
              {selectedEmployee.name?.charAt(0) || '?'}
            </div>
            <div style={infoStyle}>
              <h2
                style={{
                  fontSize: '24px',
                  fontWeight: 700,
                  marginBottom: '8px',
                }}
              >
                {selectedEmployee.name}
              </h2>
              <div
                style={{
                  display: 'flex',
                  gap: '16px',
                  flexWrap: 'wrap',
                  fontSize: '14px',
                  color: '#6c757d',
                }}
              >
                <span>
                  <strong>Código:</strong> {selectedEmployee.codigo}
                </span>
                <span>
                  <strong>Cargo:</strong>{' '}
                  {selectedEmployee.cargo || 'Não definido'}
                </span>
                <span>
                  <strong>Departamento:</strong>{' '}
                  {selectedEmployee.departamento || 'Não definido'}
                </span>
                <span>
                  <strong>Regime:</strong>{' '}
                  {selectedEmployee.regime === 'offshore'
                    ? 'Offshore'
                    : 'Onshore'}
                </span>
                <span>
                  <strong>Idade:</strong>{' '}
                  {calcularIdade(selectedEmployee.birthDate)} anos
                </span>
                <span>
                  <strong>Admissão:</strong>{' '}
                  {selectedEmployee.admissao
                    ? new Date(selectedEmployee.admissao).toLocaleDateString(
                        'pt-BR'
                      )
                    : 'Não informada'}
                </span>
              </div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div
                style={{ fontSize: '24px', fontWeight: 700, color: '#2c7da0' }}
              >
                {calcularIMC(
                  selectedEmployee.weight || 0,
                  selectedEmployee.height || 0
                ).toFixed(1)}
              </div>
              <div style={{ fontSize: '12px', color: '#6c757d' }}>
                IMC Atual
              </div>
            </div>
          </div>

          <div style={tabsStyle}>
            <button
              style={tabStyle(activeTab === 'geral')}
              onClick={() => setActiveTab('geral')}
            >
              Resumo Geral
            </button>
            <button
              style={tabStyle(activeTab === 'preMer')}
              onClick={() => setActiveTab('preMer')}
            >
              Pré-MER
            </button>
            <button
              style={tabStyle(activeTab === 'preEmbarque')}
              onClick={() => setActiveTab('preEmbarque')}
            >
              Pré-Embarque
            </button>
            <button
              style={tabStyle(activeTab === 'pressao')}
              onClick={() => setActiveTab('pressao')}
            >
              Pressão Arterial
            </button>
            <button
              style={tabStyle(activeTab === 'vacinas')}
              onClick={() => setActiveTab('vacinas')}
            >
              Vacinas
            </button>
            <button
              style={tabStyle(activeTab === 'toxicologico')}
              onClick={() => setActiveTab('toxicologico')}
            >
              Toxicológico
            </button>
            <button
              style={tabStyle(activeTab === 'embarques')}
              onClick={() => setActiveTab('embarques')}
            >
              Histórico de Embarques
            </button>
          </div>

          {activeTab === 'geral' && (
            <div>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                  gap: '20px',
                }}
              >
                <div
                  style={{
                    background: '#f8f9fa',
                    borderRadius: '12px',
                    padding: '16px',
                  }}
                >
                  <h4 style={{ marginBottom: '12px', fontWeight: 600 }}>
                    Dados Pessoais
                  </h4>
                  <div>
                    <strong>Nome:</strong> {selectedEmployee.name}
                  </div>
                  <div>
                    <strong>CPF:</strong>{' '}
                    {selectedEmployee.cpf || 'Não informado'}
                  </div>
                  <div>
                    <strong>Email:</strong>{' '}
                    {selectedEmployee.email || 'Não informado'}
                  </div>
                  <div>
                    <strong>Data Nascimento:</strong>{' '}
                    {selectedEmployee.birthDate
                      ? new Date(selectedEmployee.birthDate).toLocaleDateString(
                          'pt-BR'
                        )
                      : 'Não informada'}
                  </div>
                </div>
                <div
                  style={{
                    background: '#f8f9fa',
                    borderRadius: '12px',
                    padding: '16px',
                  }}
                >
                  <h4 style={{ marginBottom: '12px', fontWeight: 600 }}>
                    Dados Funcionais
                  </h4>
                  <div>
                    <strong>Cargo:</strong>{' '}
                    {selectedEmployee.cargo || 'Não definido'}
                  </div>
                  <div>
                    <strong>Departamento:</strong>{' '}
                    {selectedEmployee.departamento || 'Não definido'}
                  </div>
                  <div>
                    <strong>Regime:</strong>{' '}
                    {selectedEmployee.regime === 'offshore'
                      ? 'Offshore'
                      : 'Onshore'}
                  </div>
                  <div>
                    <strong>Data Admissão:</strong>{' '}
                    {selectedEmployee.admissao
                      ? new Date(selectedEmployee.admissao).toLocaleDateString(
                          'pt-BR'
                        )
                      : 'Não informada'}
                  </div>
                </div>
                <div
                  style={{
                    background: '#f8f9fa',
                    borderRadius: '12px',
                    padding: '16px',
                  }}
                >
                  <h4 style={{ marginBottom: '12px', fontWeight: 600 }}>
                    Dados Antropométricos
                  </h4>
                  <div>
                    <strong>Altura:</strong>{' '}
                    {selectedEmployee.height
                      ? `${(selectedEmployee.height * 100).toFixed(0)} cm`
                      : 'Não informado'}
                  </div>
                  <div>
                    <strong>Peso:</strong>{' '}
                    {selectedEmployee.weight
                      ? `${selectedEmployee.weight} kg`
                      : 'Não informado'}
                  </div>
                  <div>
                    <strong>IMC:</strong>{' '}
                    {calcularIMC(
                      selectedEmployee.weight || 0,
                      selectedEmployee.height || 0
                    ).toFixed(1)}
                  </div>
                  <div>
                    <strong>Classificação:</strong>{' '}
                    {getClassificacaoIMC(
                      calcularIMC(
                        selectedEmployee.weight || 0,
                        selectedEmployee.height || 0
                      )
                    )}
                  </div>
                </div>
              </div>

              <div
                style={{
                  marginTop: '20px',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '16px',
                }}
              >
                <div
                  style={{
                    background: '#e6f3f9',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>
                    {getPreMERAvaliacoesDoColaborador().length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    Avaliações Pré-MER
                  </div>
                </div>
                <div
                  style={{
                    background: '#e6f3f9',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>
                    {getPreEmbarqueDoColaborador().length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    Pré-Embarques
                  </div>
                </div>
                <div
                  style={{
                    background: '#e6f3f9',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>
                    {getPressaoDoColaborador().length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    Medições de Pressão
                  </div>
                </div>
                <div
                  style={{
                    background: '#e6f3f9',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>
                    {getToxicologicoDoColaborador().length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    Exames Toxicológicos
                  </div>
                </div>
                <div
                  style={{
                    background: '#e6f3f9',
                    borderRadius: '12px',
                    padding: '16px',
                    textAlign: 'center',
                  }}
                >
                  <div style={{ fontSize: '24px', fontWeight: 700 }}>
                    {getEmbarquesDoColaborador().length}
                  </div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>
                    Embarques Realizados
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'preMer' && (
            <div>
              {getPreMERAvaliacoesDoColaborador().length === 0 ? (
                <div style={emptyStateStyle}>
                  <i
                    className="fas fa-notes-medical"
                    style={{
                      fontSize: '48px',
                      marginBottom: '16px',
                      color: '#cbd5e0',
                    }}
                  ></i>
                  <p>Nenhuma avaliação Pré-MER encontrada</p>
                  <p style={{ fontSize: '12px' }}>
                    Cadastre uma avaliação na aba Pré-MER
                  </p>
                </div>
              ) : (
                <div className="table-wrapper" style={{ overflowX: 'auto' }}>
                  <table style={tableStyle} className="responsive-table">
                    <thead>
                      <tr>
                        <th style={thStyle}>Data</th>
                        <th style={thStyle}>Avaliador</th>
                        <th style={thStyle}>Temperatura</th>
                        <th style={thStyle}>Pressão</th>
                        <th style={thStyle}>Frequência</th>
                        <th style={thStyle}>Aptidão</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getPreMERAvaliacoesDoColaborador().map(
                        (registro: any) => (
                          <tr key={registro.id}>
                            <td data-label="Data" style={tdStyle}>
                              {new Date(registro.created_at).toLocaleDateString(
                                'pt-BR'
                              )}
                            </td>
                            <td data-label="Avaliador" style={tdStyle}>
                              {registro.nome_avaliador}
                            </td>
                            <td data-label="Temperatura" style={tdStyle}>
                              {registro.temperatura}°C
                            </td>
                            <td data-label="Pressão" style={tdStyle}>
                              {registro.pressao_sistolica}/
                              {registro.pressao_diastolica} mmHg
                            </td>
                            <td data-label="Frequência" style={tdStyle}>
                              {registro.frequencia_cardíaca} bpm
                            </td>
                            <td data-label="Aptidão" style={tdStyle}>
                              <span style={badgeStyle(registro.aptidao)}>
                                {registro.aptidao === 'apto'
                                  ? '✅ APTO'
                                  : '❌ INAPTO'}
                              </span>
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'preEmbarque' && (
            <div>
              {getPreEmbarqueDoColaborador().length === 0 ? (
                <div style={emptyStateStyle}>
                  <i
                    className="fas fa-briefcase"
                    style={{
                      fontSize: '48px',
                      marginBottom: '16px',
                      color: '#cbd5e0',
                    }}
                  ></i>
                  <p>Nenhum registro de pré-embarque encontrado</p>
                  <p style={{ fontSize: '12px' }}>
                    Cadastre um pré-embarque na aba correspondente
                  </p>
                </div>
              ) : (
                <div className="table-wrapper" style={{ overflowX: 'auto' }}>
                  <table style={tableStyle} className="responsive-table">
                    <thead>
                      <tr>
                        <th style={thStyle}>Data do Exame</th>
                        <th style={thStyle}>Frente de Serviço</th>
                        <th style={thStyle}>Peso</th>
                        <th style={thStyle}>Altura</th>
                        <th style={thStyle}>IMC</th>
                        <th style={thStyle}>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getPreEmbarqueDoColaborador().map((registro: any) => {
                        const imc = calcularIMC(registro.peso, registro.altura);
                        return (
                          <tr key={registro.id}>
                            <td data-label="Data do Exame" style={tdStyle}>
                              {new Date(registro.dataExame).toLocaleDateString(
                                'pt-BR'
                              )}
                            </td>
                            <td data-label="Frente de Serviço" style={tdStyle}>
                              {registro.frenteServico || 'Não informado'}
                            </td>
                            <td data-label="Peso" style={tdStyle}>
                              {registro.peso} kg
                            </td>
                            <td data-label="Altura" style={tdStyle}>
                              {registro.altura} m
                            </td>
                            <td data-label="IMC" style={tdStyle}>
                              {imc.toFixed(1)}
                            </td>
                            <td data-label="Status" style={tdStyle}>
                              <span style={badgeStyle(registro.status)}>
                                {registro.status || 'Pendente'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'pressao' && (
            <div>
              {getPressaoDoColaborador().length === 0 ? (
                <div style={emptyStateStyle}>
                  <i
                    className="fas fa-heartbeat"
                    style={{
                      fontSize: '48px',
                      marginBottom: '16px',
                      color: '#cbd5e0',
                    }}
                  ></i>
                  <p>Nenhum registro de pressão arterial encontrado</p>
                  <p style={{ fontSize: '12px' }}>
                    Cadastre uma medição na aba Pressão Arterial
                  </p>
                </div>
              ) : (
                <div className="table-wrapper" style={{ overflowX: 'auto' }}>
                  <table style={tableStyle} className="responsive-table">
                    <thead>
                      <tr>
                        <th style={thStyle}>Data</th>
                        <th style={thStyle}>Pressão Sistólica</th>
                        <th style={thStyle}>Pressão Diastólica</th>
                        <th style={thStyle}>Temperatura</th>
                        <th style={thStyle}>Frequência Cardíaca</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getPressaoDoColaborador().map((registro: any) => (
                        <tr key={registro.id}>
                          <td data-label="Data" style={tdStyle}>
                            {new Date(registro.date).toLocaleDateString(
                              'pt-BR'
                            )}
                          </td>
                          <td data-label="Pressão Sistólica" style={tdStyle}>
                            {registro.systolic} mmHg
                          </td>
                          <td data-label="Pressão Diastólica" style={tdStyle}>
                            {registro.diastolic} mmHg
                          </td>
                          <td data-label="Temperatura" style={tdStyle}>
                            {registro.temperature}°C
                          </td>
                          <td data-label="Frequência Cardíaca" style={tdStyle}>
                            {registro.heartRate} bpm
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'vacinas' && (
            <div>
              {Object.keys(getVacinasDoColaborador()).length === 0 ? (
                <div style={emptyStateStyle}>
                  <i
                    className="fas fa-syringe"
                    style={{
                      fontSize: '48px',
                      marginBottom: '16px',
                      color: '#cbd5e0',
                    }}
                  ></i>
                  <p>Nenhum registro de vacina encontrado</p>
                  <p style={{ fontSize: '12px' }}>
                    Cadastre vacinas na aba Vacinação
                  </p>
                </div>
              ) : (
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                    gap: '16px',
                  }}
                >
                  {Object.entries(getVacinasDoColaborador()).map(
                    ([tipo, dados]: [string, any]) => (
                      <div
                        key={tipo}
                        style={{
                          background: '#f8f9fa',
                          borderRadius: '12px',
                          padding: '16px',
                        }}
                      >
                        <h4 style={{ fontWeight: 600, marginBottom: '12px' }}>
                          {tipo.toUpperCase()}
                        </h4>
                        {Object.entries(dados).map(
                          ([dose, tomada]: [string, any]) => (
                            <div
                              key={dose}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                padding: '4px 0',
                              }}
                            >
                              <span>
                                {dose === 'reforco'
                                  ? 'Reforço'
                                  : dose.toUpperCase()}
                              </span>
                              <span
                                style={{
                                  color: tomada ? '#28a745' : '#dc3545',
                                }}
                              >
                                {tomada ? 'Vacinado' : 'Pendente'}
                              </span>
                            </div>
                          )
                        )}
                      </div>
                    )
                  )}
                </div>
              )}
            </div>
          )}

          {activeTab === 'toxicologico' && (
            <div>
              {getToxicologicoDoColaborador().length === 0 ? (
                <div style={emptyStateStyle}>
                  <i
                    className="fas fa-flask"
                    style={{
                      fontSize: '48px',
                      marginBottom: '16px',
                      color: '#cbd5e0',
                    }}
                  ></i>
                  <p>Nenhum exame toxicológico encontrado</p>
                  <p style={{ fontSize: '12px' }}>
                    Cadastre um exame na aba Toxicológico
                  </p>
                </div>
              ) : (
                <div className="table-wrapper" style={{ overflowX: 'auto' }}>
                  <table style={tableStyle} className="responsive-table">
                    <thead>
                      <tr>
                        <th style={thStyle}>Data Coleta</th>
                        <th style={thStyle}>Validade</th>
                        <th style={thStyle}>Tipo</th>
                        <th style={thStyle}>Resultado</th>
                        <th style={thStyle}>Substâncias</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getToxicologicoDoColaborador().map((registro: any) => (
                        <tr key={registro.id}>
                          <td data-label="Data Coleta" style={tdStyle}>
                            {new Date(registro.data_coleta).toLocaleDateString(
                              'pt-BR'
                            )}
                          </td>
                          <td data-label="Validade" style={tdStyle}>
                            {new Date(
                              registro.data_validade
                            ).toLocaleDateString('pt-BR')}
                          </td>
                          <td data-label="Tipo" style={tdStyle}>
                            {registro.tipo_exame || 'Periódico'}
                          </td>
                          <td data-label="Resultado" style={tdStyle}>
                            <span style={badgeStyle(registro.resultado)}>
                              {registro.resultado === 'negativo'
                                ? 'Negativo'
                                : registro.resultado === 'positivo'
                                ? 'Positivo'
                                : 'Inconclusivo'}
                            </span>
                          </td>
                          <td data-label="Substâncias" style={tdStyle}>
                            {registro.substancias?.join(', ') || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'embarques' && (
            <div>
              {getEmbarquesDoColaborador().length === 0 ? (
                <div style={emptyStateStyle}>
                  <i
                    className="fas fa-ship"
                    style={{
                      fontSize: '48px',
                      marginBottom: '16px',
                      color: '#cbd5e0',
                    }}
                  ></i>
                  <p>Nenhum embarque registrado</p>
                  <p style={{ fontSize: '12px' }}>
                    Os embarques são gerados automaticamente a partir dos
                    registros de Pré-Embarque
                  </p>
                </div>
              ) : (
                <div className="table-wrapper" style={{ overflowX: 'auto' }}>
                  <table style={tableStyle} className="responsive-table">
                    <thead>
                      <tr>
                        <th style={thStyle}>Data do Exame</th>
                        <th style={thStyle}>Frente de Serviço</th>
                        <th style={thStyle}>Função</th>
                        <th style={thStyle}>Dias</th>
                      </tr>
                    </thead>
                    <tbody>
                      {getEmbarquesDoColaborador().map((registro: any) => (
                        <tr key={registro.id}>
                          <td data-label="Data do Exame" style={tdStyle}>
                            {new Date(registro.dataEmbarque).toLocaleDateString(
                              'pt-BR'
                            )}
                          </td>
                          <td data-label="Frente de Serviço" style={tdStyle}>
                            {registro.frenteServico}
                          </td>
                          <td data-label="Função" style={tdStyle}>
                            {registro.funcao}
                          </td>
                          <td data-label="Dias" style={tdStyle}>
                            {registro.diasTrabalhados} dia(s)
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
