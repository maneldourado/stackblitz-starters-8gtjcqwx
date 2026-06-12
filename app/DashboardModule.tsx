// app/DashboardModule.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

interface DashboardModuleProps {
  employees: any[];
  bloodPressureRecords: any[];
  styles: any;
}

export default function DashboardModule({
  employees,
  bloodPressureRecords,
  styles,
}: DashboardModuleProps) {
  const [examesToxicologicos, setExamesToxicologicos] = useState<any[]>([]);
  const [imcRecords, setImcRecords] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // ==================== CALCULAR IMC ====================
  const calculateBMI = (
    weight: number | string,
    height: number | string
  ): number => {
    const peso = typeof weight === 'string' ? parseFloat(weight) : weight;
    let altura = typeof height === 'string' ? parseFloat(height) : height;

    if (!peso || !altura || peso <= 0 || altura <= 0) return 0;
    if (isNaN(peso) || isNaN(altura)) return 0;

    if (altura > 3) {
      altura = altura / 100;
    }

    const imc = peso / (altura * altura);
    return Math.round(imc * 10) / 10;
  };

  // ==================== CARREGAR EXAMES DO SUPABASE ====================
  const carregarExames = async () => {
    const { data, error } = await supabase
      .from('exames_toxicologicos')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setExamesToxicologicos(data);
    }
  };

  // ==================== CARREGAR TODOS OS REGISTROS IMC COM PAGINAÇÃO ====================
  const carregarImcRecords = async () => {
    try {
      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      while (hasMore) {
        const from = page * pageSize;
        const to = from + pageSize - 1;

        const { data, error } = await supabase
          .from('imc_records')
          .select('*')
          .range(from, to);

        if (error) throw error;

        if (data && data.length > 0) {
          allData = [...allData, ...data];
          page++;
          hasMore = data.length === pageSize;
        } else {
          hasMore = false;
        }
      }

      setImcRecords(allData);
    } catch (error) {
      console.error('Erro ao carregar IMC records:', error);
      setImcRecords([]);
    }
  };

  useEffect(() => {
    Promise.all([carregarExames(), carregarImcRecords()]).finally(() => {
      setLoading(false);
    });
  }, []);

  // ==================== PIRÂMIDE DE SAÚDE (usando imc_records) ====================
  const colaboradoresComIMC = imcRecords.filter((record) => {
    const peso = record.peso;
    const altura = record.altura;
    return peso && altura && peso > 0 && altura > 0;
  });

  const nivel4 = colaboradoresComIMC.filter((record) => {
    const imc = calculateBMI(record.peso, record.altura);
    return imc >= 35;
  }).length;

  const nivel3 = colaboradoresComIMC.filter((record) => {
    const imc = calculateBMI(record.peso, record.altura);
    return imc >= 30 && imc < 35;
  }).length;

  const nivel2 = colaboradoresComIMC.filter((record) => {
    const imc = calculateBMI(record.peso, record.altura);
    return imc >= 25 && imc < 30;
  }).length;

  const nivel1 = colaboradoresComIMC.filter((record) => {
    const imc = calculateBMI(record.peso, record.altura);
    return imc < 25 && imc > 0;
  }).length;

  const totalAvaliados = colaboradoresComIMC.length;
  const totalColaboradoresIMC = imcRecords.length;
  const totalColaboradoresCadastrados = employees.length;

  // ==================== ESTATÍSTICAS TOXICOLÓGICAS ====================
  const stats = {
    totalExames: examesToxicologicos.length,
    ativos: examesToxicologicos.filter((e) => e.status === 'ativo').length,
    vencidos: examesToxicologicos.filter((e) => e.status === 'vencido').length,
    proximosVencer: examesToxicologicos.filter(
      (e) => e.status === 'proximo_vencer'
    ).length,
    resultadosNegativos: examesToxicologicos.filter(
      (e) => e.resultado === 'negativo'
    ).length,
    resultadosPositivos: examesToxicologicos.filter(
      (e) => e.resultado === 'positivo'
    ).length,
    resultadosInconclusivos: examesToxicologicos.filter(
      (e) => e.resultado === 'inconclusivo'
    ).length,
    percentualConformidade: examesToxicologicos.length
      ? Math.round(
          (examesToxicologicos.filter((e) => e.status === 'ativo').length /
            examesToxicologicos.length) *
            100
        )
      : 100,
  };

  // Últimos 5 exames
  const ultimosExames = examesToxicologicos.slice(0, 5).map((e) => ({
    funcionarioNome: e.colaborador_nome,
    resultado: e.resultado,
    dataValidade: e.data_validade,
    status: e.status,
  }));

  // ==================== DADOS MOCK PARA EPIDEMIOLÓGICOS ====================
  const epidemiological = {
    totalCases: 0,
    newCases: 0,
    prevalence: 0,
    absenteeism: 0,
    variations: { total: 0, new: 0, absenteeism: 0 },
  };

  const casesByGroup = [
    { name: 'Musculoesquelético', count: 0, percent: 0 },
    { name: 'Respiratório', count: 0, percent: 0 },
    { name: 'Saúde Mental', count: 0, percent: 0 },
    { name: 'Cardiovascular', count: 0, percent: 0 },
    { name: 'Outros', count: 0, percent: 0 },
  ];

  const trendData = ['Abr 21', 'Mai 5', 'Mai 12', 'Mai 19'];
  const trendValues = [0, 0, 0, 0];

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <i
          className="fas fa-spinner fa-spin"
          style={{ fontSize: '40px', color: '#2c7da0' }}
        ></i>
        <p>Carregando dashboard...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Primeira linha de cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <i className="fas fa-users" style={styles.statIcon}></i>
          <div>
            <h3 style={styles.statNumber}>{totalColaboradoresIMC}</h3>
            <p style={styles.statLabel}>Total de Registros IMC</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <i className="fas fa-heartbeat" style={styles.statIcon}></i>
          <div>
            <h3 style={styles.statNumber}>{bloodPressureRecords.length}</h3>
            <p style={styles.statLabel}>Medições de Pressão</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <i className="fas fa-flask" style={styles.statIcon}></i>
          <div>
            <h3 style={styles.statNumber}>{stats.totalExames}</h3>
            <p style={styles.statLabel}>Exames Toxicológicos</p>
          </div>
        </div>
        <div style={styles.statCard}>
          <i className="fas fa-check-circle" style={styles.statIcon}></i>
          <div>
            <h3 style={styles.statNumber}>{stats.percentualConformidade}%</h3>
            <p style={styles.statLabel}>Conformidade</p>
          </div>
        </div>
      </div>

      {/* Grid principal */}
      <div style={styles.dashboardGrid}>
        {/* PIRÂMIDE DE SAÚDE */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <i className="fas fa-chart-line" style={{ color: '#2c7da0' }}></i>
            <h3 style={styles.cardTitle}>Pirâmide de Saúde (IMC)</h3>
          </div>

          <div style={{ padding: '8px 0' }}>
            {[
              {
                nivel: 4,
                nome: 'Nível 4 - Obesidade Grave (IMC ≥ 35)',
                cor: '#e74c3c',
                icone: '🔴',
                quantidade: nivel4,
              },
              {
                nivel: 3,
                nome: 'Nível 3 - Obesidade (IMC 30-34.9)',
                cor: '#f39c12',
                icone: '🟠',
                quantidade: nivel3,
              },
              {
                nivel: 2,
                nome: 'Nível 2 - Sobrepeso (IMC 25-29.9)',
                cor: '#3498db',
                icone: '🔵',
                quantidade: nivel2,
              },
              {
                nivel: 1,
                nome: 'Nível 1 - Saudável (IMC 18.5-24.9)',
                cor: '#27ae60',
                icone: '🟢',
                quantidade: nivel1,
              },
            ].map((nivel) => {
              const percentual =
                totalAvaliados > 0
                  ? (nivel.quantidade / totalAvaliados) * 100
                  : 0;
              const barWidth = percentual;

              return (
                <div key={nivel.nivel} style={{ marginBottom: '20px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '6px',
                      fontSize: '13px',
                      fontWeight: 500,
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                      }}
                    >
                      <span style={{ fontSize: '16px' }}>{nivel.icone}</span>
                      <span>{nivel.nome}</span>
                    </div>
                    <div>
                      <strong style={{ color: nivel.cor }}>
                        {nivel.quantidade}
                      </strong>
                      <span
                        style={{
                          color: '#6c757d',
                          fontSize: '12px',
                          marginLeft: '4px',
                        }}
                      >
                        ({percentual.toFixed(1)}%)
                      </span>
                    </div>
                  </div>

                  <div
                    style={{
                      background: '#e9ecef',
                      borderRadius: '12px',
                      height: '28px',
                      overflow: 'hidden',
                      position: 'relative',
                    }}
                  >
                    <div
                      style={{
                        width: `${barWidth}%`,
                        height: '100%',
                        background: `linear-gradient(90deg, ${nivel.cor}, ${nivel.cor}cc)`,
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'flex-end',
                        paddingRight: '10px',
                        transition: 'width 0.5s ease',
                      }}
                    >
                      {barWidth > 15 && (
                        <span
                          style={{
                            color: 'white',
                            fontSize: '12px',
                            fontWeight: 600,
                          }}
                        >
                          {nivel.quantidade} pessoas
                        </span>
                      )}
                    </div>
                    {barWidth <= 15 && nivel.quantidade > 0 && (
                      <span
                        style={{
                          position: 'absolute',
                          right: '8px',
                          top: '50%',
                          transform: 'translateY(-50%)',
                          fontSize: '11px',
                          color: '#6c757d',
                        }}
                      >
                        {nivel.quantidade} pessoas
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div style={styles.cardFooter}>
            <span>Total Avaliados: {totalAvaliados}</span>
            <span>
              Período:{' '}
              {new Date().toLocaleDateString('pt-BR', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
          </div>
        </div>

        {/* Indicadores Epidemiológicos */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <i className="fas fa-chart-bar"></i>
            <h3 style={styles.cardTitle}>Indicadores Epidemiológicos</h3>
          </div>
          <div style={styles.indicatorsGrid}>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Total de Casos</label>
              <div style={styles.indicatorValue}>
                {epidemiological.totalCases}
                <span style={styles.trendUp}>+0%</span>
              </div>
            </div>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Novos Casos</label>
              <div style={styles.indicatorValue}>
                {epidemiological.newCases}
                <span style={styles.trendUp}>+0%</span>
              </div>
            </div>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Prevalência</label>
              <div style={styles.indicatorValue}>
                0%<span style={styles.trendStable}>estável</span>
              </div>
            </div>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Absenteísmo</label>
              <div style={styles.indicatorValue}>
                0%<span style={styles.trendUp}>+0%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Status dos Exames Toxicológicos */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <i className="fas fa-flask"></i>
            <h3 style={styles.cardTitle}>Status dos Exames Toxicológicos</h3>
          </div>
          <div style={styles.indicatorsGrid}>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Ativos</label>
              <div style={{ ...styles.indicatorValue, color: '#28a745' }}>
                {stats.ativos}
              </div>
            </div>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>
                Próximos ao Vencimento
              </label>
              <div style={{ ...styles.indicatorValue, color: '#ffc107' }}>
                {stats.proximosVencer}
              </div>
            </div>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Vencidos</label>
              <div style={{ ...styles.indicatorValue, color: '#dc3545' }}>
                {stats.vencidos}
              </div>
            </div>
            <div style={styles.indicator}>
              <label style={styles.indicatorLabel}>Conformidade</label>
              <div style={{ ...styles.indicatorValue, color: '#17a2b8' }}>
                {stats.percentualConformidade}%
              </div>
            </div>
          </div>
          <div
            style={{
              marginTop: 16,
              borderTop: '1px solid #e9ecef',
              paddingTop: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                marginBottom: 6,
              }}
            >
              <span>Resultados Negativos</span>
              <span>
                <strong>{stats.resultadosNegativos}</strong> (
                {stats.totalExames
                  ? (
                      (stats.resultadosNegativos / stats.totalExames) *
                      100
                    ).toFixed(1)
                  : 0}
                %)
              </span>
            </div>
            <div
              style={{
                background: '#e9ecef',
                borderRadius: 10,
                height: 8,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${
                    stats.totalExames
                      ? (stats.resultadosNegativos / stats.totalExames) * 100
                      : 0
                  }%`,
                  height: '100%',
                  background: '#28a745',
                  borderRadius: 10,
                }}
              ></div>
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 13,
                marginTop: 12,
                marginBottom: 6,
              }}
            >
              <span>Resultados Positivos/Inconclusivos</span>
              <span>
                <strong>
                  {stats.resultadosPositivos + stats.resultadosInconclusivos}
                </strong>{' '}
                (
                {stats.totalExames
                  ? (
                      ((stats.resultadosPositivos +
                        stats.resultadosInconclusivos) /
                        stats.totalExames) *
                      100
                    ).toFixed(1)
                  : 0}
                %)
              </span>
            </div>
            <div
              style={{
                background: '#e9ecef',
                borderRadius: 10,
                height: 8,
                overflow: 'hidden',
              }}
            >
              <div
                style={{
                  width: `${
                    stats.totalExames
                      ? ((stats.resultadosPositivos +
                          stats.resultadosInconclusivos) /
                          stats.totalExames) *
                        100
                      : 0
                  }%`,
                  height: '100%',
                  background: '#dc3545',
                  borderRadius: 10,
                }}
              ></div>
            </div>
          </div>
        </div>

        {/* Últimos Exames Toxicológicos */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <i className="fas fa-history"></i>
            <h3 style={styles.cardTitle}>Últimos Exames Toxicológicos</h3>
          </div>
          {ultimosExames.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 20, color: '#6c757d' }}>
              Nenhum exame cadastrado
            </div>
          ) : (
            <div style={{ maxHeight: 220, overflowY: 'auto' }}>
              {ultimosExames.map((exame, idx) => {
                let statusColor = '#28a745';
                let statusText = 'Ativo';
                if (exame.status === 'vencido') {
                  statusColor = '#dc3545';
                  statusText = 'Vencido';
                } else if (exame.status === 'proximo_vencer') {
                  statusColor = '#ffc107';
                  statusText = 'Próximo ao vencimento';
                }
                return (
                  <div
                    key={idx}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      padding: '8px 0',
                      borderBottom: '1px solid #f0f0f0',
                    }}
                  >
                    <div>
                      <strong>{exame.funcionarioNome}</strong>
                      <span
                        style={{
                          fontSize: 12,
                          color: '#6c757d',
                          display: 'block',
                        }}
                      >
                        Vence:{' '}
                        {new Date(exame.dataValidade).toLocaleDateString(
                          'pt-BR'
                        )}
                      </span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span
                        style={{
                          background:
                            exame.resultado === 'negativo'
                              ? '#d4edda'
                              : '#f8d7da',
                          color:
                            exame.resultado === 'negativo'
                              ? '#155724'
                              : '#721c24',
                          padding: '2px 8px',
                          borderRadius: 20,
                          fontSize: 11,
                        }}
                      >
                        {exame.resultado === 'negativo'
                          ? 'Negativo'
                          : 'Positivo'}
                      </span>
                      <div
                        style={{
                          color: statusColor,
                          fontSize: 11,
                          marginTop: 4,
                        }}
                      >
                        {statusText}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div style={styles.cardFooter}>
            <span>Total de exames: {stats.totalExames}</span>
            <span>Última atualização: hoje</span>
          </div>
        </div>

        {/* Casos por Grupo Diagnóstico */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <i className="fas fa-stethoscope"></i>
            <h3 style={styles.cardTitle}>Casos por Grupo Diagnóstico</h3>
          </div>
          {casesByGroup.map((group, idx) => (
            <div key={idx} style={styles.caseItem}>
              <span>{group.name}</span>
              <div style={styles.caseBar}>
                <div style={{ ...styles.caseBarFill, width: '0%' }}></div>
                <span style={styles.casePercent}>0 (0%)</span>
              </div>
            </div>
          ))}
        </div>

        {/* Tendência de Casos */}
        <div style={styles.card}>
          <div style={styles.cardHeader}>
            <i className="fas fa-chart-line"></i>
            <h3 style={styles.cardTitle}>Tendência de Casos</h3>
          </div>
          <div style={styles.chartContainer}>
            {trendValues.map((value, idx) => (
              <div key={idx} style={styles.barContainer}>
                <div style={{ ...styles.bar, height: '0%' }}>
                  <span style={styles.barValue}>0</span>
                </div>
                <span style={styles.barLabel}>{trendData[idx]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
