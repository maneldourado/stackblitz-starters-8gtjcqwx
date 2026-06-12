// app/ToxicologicoModule.tsx
'use client';

import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';

interface ExameToxicologico {
  id: string;
  funcionarioId: string;
  funcionarioNome: string;
  cargo: string;
  dataColeta: string;
  dataEmissao: string;
  dataValidade: string;
  tipoExame: 'admissional' | 'periodico' | 'retorno' | 'mudanca';
  substancias: string[];
  resultado: 'negativo' | 'positivo' | 'inconclusivo';
  anexoNome: string;
  anexoUrl: string;
  observacoes?: string;
  status: 'ativo' | 'vencido' | 'proximo_vencer';
}

interface ToxicologicoModuleProps {
  employees?: any[];
  styles?: any;
}

export default function ToxicologicoModule({
  employees = [],
  styles = {},
}: ToxicologicoModuleProps) {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'lista' | 'novo'>(
    'dashboard'
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [exames, setExames] = useState<ExameToxicologico[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [novoExame, setNovoExame] = useState({
    funcionarioId: '',
    funcionarioNome: '',
    cargo: '',
    dataColeta: new Date().toISOString().split('T')[0],
    dataEmissao: new Date().toISOString().split('T')[0],
    tipoExame: 'periodico' as
      | 'admissional'
      | 'periodico'
      | 'retorno'
      | 'mudanca',
    substancias: [] as string[],
    resultado: 'negativo' as 'negativo' | 'positivo' | 'inconclusivo',
    observacoes: '',
    anexo: null as File | null,
  });

  const substanciasLista = [
    'Anfetaminas',
    'Cocaína',
    'Maconha',
    'Opiáceos',
    'Benzodiazepínicos',
    'Barbitúricos',
    'Metadona',
    'Ecstasy',
    'LSD',
    'Álcool',
  ];

  // ==================== CARREGAR EXAMES DO SUPABASE ====================
  const carregarExames = async () => {
    setLoading(true);

    const { data, error } = await supabase
      .from('exames_toxicologicos')
      .select('*')
      .order('data_validade', { ascending: true });

    if (error) {
      console.error('Erro ao carregar exames:', error);
      alert('Erro ao carregar exames: ' + error.message);
    } else if (data) {
      const formattedExames: ExameToxicologico[] = data.map((item: any) => ({
        id: item.id.toString(),
        funcionarioId: item.colaborador_id?.toString() || '',
        funcionarioNome: item.colaborador_nome || '',
        cargo: item.cargo || '',
        dataColeta: item.data_coleta || '',
        dataEmissao: item.data_emissao || '',
        dataValidade: item.data_validade || '',
        tipoExame: item.tipo_exame || 'periodico',
        substancias: item.substancias || [],
        resultado: item.resultado || 'negativo',
        anexoNome: item.anexo_nome || '',
        anexoUrl: item.anexo_url || '',
        observacoes: item.observacoes || '',
        status: item.status || 'ativo',
      }));
      setExames(formattedExames);
    }

    setLoading(false);
  };

  // ==================== FAZER UPLOAD DO ARQUIVO ====================
  const uploadArquivo = async (file: File): Promise<string> => {
    const fileName = `${Date.now()}_${file.name}`;
    const filePath = `toxicologico/${fileName}`;

    const { error } = await supabase.storage
      .from('documentos')
      .upload(filePath, file);

    if (error) {
      console.error('Erro no upload:', error);
      return URL.createObjectURL(file); // fallback para URL local
    }

    const { data } = supabase.storage.from('documentos').getPublicUrl(filePath);

    return data.publicUrl;
  };

  // ==================== SALVAR EXAME NO SUPABASE ====================
  const cadastrarExame = async () => {
    if (!novoExame.funcionarioId) {
      alert('Selecione um colaborador');
      return;
    }

    if (!novoExame.anexo) {
      alert('Anexe o laudo do exame');
      return;
    }

    setUploading(true);

    try {
      // Upload do arquivo
      let anexoUrl = '';
      try {
        anexoUrl = await uploadArquivo(novoExame.anexo);
      } catch (err) {
        anexoUrl = URL.createObjectURL(novoExame.anexo);
      }

      // Calcular validade (1 ano após emissão)
      const dataValidade = new Date(novoExame.dataEmissao);
      dataValidade.setFullYear(dataValidade.getFullYear() + 1);
      const dataValidadeStr = dataValidade.toISOString().split('T')[0];

      // Calcular status
      const hoje = new Date();
      const validade = new Date(dataValidadeStr);
      const diasParaVencer = Math.ceil(
        (validade.getTime() - hoje.getTime()) / (1000 * 3600 * 24)
      );

      let status: 'ativo' | 'vencido' | 'proximo_vencer' = 'ativo';
      if (validade < hoje) {
        status = 'vencido';
      } else if (diasParaVencer <= 60) {
        status = 'proximo_vencer';
      }

      const { error } = await supabase.from('exames_toxicologicos').insert([
        {
          colaborador_id: parseInt(novoExame.funcionarioId),
          colaborador_nome: novoExame.funcionarioNome,
          cargo: novoExame.cargo,
          data_coleta: novoExame.dataColeta,
          data_emissao: novoExame.dataEmissao,
          data_validade: dataValidadeStr,
          tipo_exame: novoExame.tipoExame,
          substancias: novoExame.substancias,
          resultado: novoExame.resultado,
          anexo_nome: novoExame.anexo.name,
          anexo_url: anexoUrl,
          observacoes: novoExame.observacoes,
          status: status,
        },
      ]);

      if (error) {
        console.error('Erro ao cadastrar:', error);
        alert('Erro ao cadastrar: ' + error.message);
      } else {
        alert('Exame cadastrado com sucesso!');
        await carregarExames();
        setNovoExame({
          funcionarioId: '',
          funcionarioNome: '',
          cargo: '',
          dataColeta: new Date().toISOString().split('T')[0],
          dataEmissao: new Date().toISOString().split('T')[0],
          tipoExame: 'periodico',
          substancias: [],
          resultado: 'negativo',
          observacoes: '',
          anexo: null,
        });
        setActiveTab('lista');
      }
    } catch (err) {
      console.error('Erro:', err);
      alert('Erro ao cadastrar exame');
    } finally {
      setUploading(false);
    }
  };

  // ==================== DELETAR EXAME ====================
  const excluirExame = async (id: string) => {
    if (confirm('Tem certeza que deseja excluir este exame?')) {
      const { error } = await supabase
        .from('exames_toxicologicos')
        .delete()
        .eq('id', parseInt(id));

      if (error) {
        alert('Erro ao excluir: ' + error.message);
      } else {
        alert('Exame excluído com sucesso!');
        await carregarExames();
      }
    }
  };

  // ==================== SELECIONAR COLABORADOR ====================
  const handleFuncionarioSelect = (funcionarioId: string) => {
    const funcionario = employees.find((e: any) => {
      const eId = e.id?.toString();
      const eCodigo = e.codigo?.toString();
      return eId === funcionarioId || eCodigo === funcionarioId;
    });

    if (funcionario) {
      setNovoExame({
        ...novoExame,
        funcionarioId: funcionario.id?.toString() || funcionarioId,
        funcionarioNome: funcionario.name || funcionario.nome || '',
        cargo: funcionario.cargo || '',
      });
    }
  };

  const handleSubstanciaToggle = (substancia: string) => {
    setNovoExame((prev) => ({
      ...prev,
      substancias: prev.substancias.includes(substancia)
        ? prev.substancias.filter((s) => s !== substancia)
        : [...prev.substancias, substancia],
    }));
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'ativo':
        return { text: '✅ Ativo', color: '#28a745', bg: '#d4edda' };
      case 'proximo_vencer':
        return {
          text: '⚠️ Próximo ao vencimento',
          color: '#856404',
          bg: '#fff3cd',
        };
      case 'vencido':
        return { text: '❌ Vencido', color: '#721c24', bg: '#f8d7da' };
      default:
        return { text: 'Desconhecido', color: '#6c757d', bg: '#e9ecef' };
    }
  };

  const getTipoExameText = (tipo: string) => {
    switch (tipo) {
      case 'admissional':
        return 'Admissional';
      case 'periodico':
        return 'Periódico';
      case 'retorno':
        return 'Retorno ao Trabalho';
      case 'mudanca':
        return 'Mudança de Função';
      default:
        return tipo;
    }
  };

  useEffect(() => {
    carregarExames();
  }, []);

  const examesFiltrados = exames.filter(
    (exame) =>
      exame.funcionarioNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exame.cargo.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const examesVencidos = exames.filter((e) => e.status === 'vencido').length;
  const examesProximos = exames.filter(
    (e) => e.status === 'proximo_vencer'
  ).length;
  const examesAtivos = exames.filter((e) => e.status === 'ativo').length;

  // Estilos
  const containerStyle: React.CSSProperties = {
    padding: '24px',
    background: '#f0f2f8',
    minHeight: '100vh',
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
    marginBottom: '24px',
  };

  const statsGridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  };

  const statCardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '20px',
    padding: '20px',
    textAlign: 'center',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  };

  const statNumberStyle: React.CSSProperties = {
    fontSize: '32px',
    fontWeight: 700,
    color: '#2c7da0',
    marginTop: '8px',
  };

  const buttonStyle: React.CSSProperties = {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  };

  const tableStyle: React.CSSProperties = {
    width: '100%',
    borderCollapse: 'collapse',
    background: 'white',
    borderRadius: '16px',
    overflow: 'hidden',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
  };

  const thStyle: React.CSSProperties = {
    textAlign: 'left',
    padding: '14px 12px',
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

  const searchInputStyle: React.CSSProperties = {
    padding: '10px 16px',
    borderRadius: '40px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    width: '300px',
    marginBottom: '20px',
  };

  const filterBarStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px',
  };

  const tabsStyle: React.CSSProperties = {
    display: 'flex',
    gap: '12px',
    marginBottom: '24px',
    borderBottom: '1px solid #e9ecef',
    paddingBottom: '12px',
    flexWrap: 'wrap',
  };

  const tabStyle = (active: boolean): React.CSSProperties => ({
    padding: '10px 24px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: active ? 600 : 400,
    color: active ? '#2c7da0' : '#6c757d',
    borderBottom: active ? '2px solid #2c7da0' : 'none',
    marginBottom: '-13px',
  });

  const formStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '20px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    marginBottom: '12px',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '13px',
    fontWeight: 500,
    color: '#495057',
    marginBottom: '6px',
    display: 'block',
  };

  const selectStyle: React.CSSProperties = {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    marginBottom: '12px',
    background: 'white',
  };

  const substanciaTagStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    padding: '6px 12px',
    borderRadius: '20px',
    background: '#e9ecef',
    fontSize: '12px',
    cursor: 'pointer',
    marginRight: '8px',
    marginBottom: '8px',
  };

  const substanciaTagSelectedStyle: React.CSSProperties = {
    ...substanciaTagStyle,
    background: '#2c7da0',
    color: 'white',
  };

  const grid2ColsStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <i
          className="fas fa-spinner fa-spin"
          style={{ fontSize: '40px', color: '#2c7da0' }}
        ></i>
        <p>Carregando exames...</p>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div>
        <h1 style={titleStyle}>
          <i
            className="fas fa-flask"
            style={{ marginRight: '12px', color: '#2c7da0' }}
          ></i>
          Exames Toxicológicos
        </h1>
        <p style={subtitleStyle}>
          Gestão de exames toxicológicos dos colaboradores
        </p>
      </div>

      {/* Cards de estatísticas */}
      <div style={statsGridStyle}>
        <div style={statCardStyle}>
          <div>Total de Exames</div>
          <div style={statNumberStyle}>{exames.length}</div>
        </div>
        <div style={statCardStyle}>
          <div>Exames Ativos</div>
          <div style={{ ...statNumberStyle, color: '#28a745' }}>
            {examesAtivos}
          </div>
        </div>
        <div style={statCardStyle}>
          <div>Próximos ao Vencimento</div>
          <div style={{ ...statNumberStyle, color: '#ffc107' }}>
            {examesProximos}
          </div>
        </div>
        <div style={statCardStyle}>
          <div>Exames Vencidos</div>
          <div style={{ ...statNumberStyle, color: '#dc3545' }}>
            {examesVencidos}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={tabsStyle}>
        <button
          style={tabStyle(activeTab === 'dashboard')}
          onClick={() => setActiveTab('dashboard')}
        >
          <i className="fas fa-chart-pie"></i> Dashboard
        </button>
        <button
          style={tabStyle(activeTab === 'lista')}
          onClick={() => setActiveTab('lista')}
        >
          <i className="fas fa-table"></i> Lista de Exames
        </button>
        <button
          style={tabStyle(activeTab === 'novo')}
          onClick={() => setActiveTab('novo')}
        >
          <i className="fas fa-plus-circle"></i> Novo Exame
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
            gap: '24px',
          }}
        >
          <div
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            <h3
              style={{
                fontSize: '16px',
                fontWeight: 600,
                marginBottom: '20px',
              }}
            >
              Status dos Exames
            </h3>
            {exames.length > 0 ? (
              <>
                <div style={{ marginBottom: '16px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>✅ Ativos</span>
                    <span>
                      {examesAtivos} (
                      {Math.round((examesAtivos / exames.length) * 100)}%)
                    </span>
                  </div>
                  <div
                    style={{
                      background: '#e9ecef',
                      borderRadius: '10px',
                      height: '8px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${(examesAtivos / exames.length) * 100}%`,
                        height: '100%',
                        background: '#28a745',
                        borderRadius: '10px',
                      }}
                    ></div>
                  </div>
                </div>
                <div style={{ marginBottom: '16px' }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>⚠️ Próximo ao Vencimento</span>
                    <span>
                      {examesProximos} (
                      {Math.round((examesProximos / exames.length) * 100)}%)
                    </span>
                  </div>
                  <div
                    style={{
                      background: '#e9ecef',
                      borderRadius: '10px',
                      height: '8px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${(examesProximos / exames.length) * 100}%`,
                        height: '100%',
                        background: '#ffc107',
                        borderRadius: '10px',
                      }}
                    ></div>
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}
                  >
                    <span>❌ Vencidos</span>
                    <span>
                      {examesVencidos} (
                      {Math.round((examesVencidos / exames.length) * 100)}%)
                    </span>
                  </div>
                  <div
                    style={{
                      background: '#e9ecef',
                      borderRadius: '10px',
                      height: '8px',
                      overflow: 'hidden',
                    }}
                  >
                    <div
                      style={{
                        width: `${(examesVencidos / exames.length) * 100}%`,
                        height: '100%',
                        background: '#dc3545',
                        borderRadius: '10px',
                      }}
                    ></div>
                  </div>
                </div>
              </>
            ) : (
              <p style={{ textAlign: 'center', color: '#6c757d' }}>
                Nenhum exame cadastrado
              </p>
            )}
          </div>

          <div
            style={{
              background: 'white',
              borderRadius: '20px',
              padding: '24px',
              boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
            }}
          >
            <h3
              style={{
                fontSize: '16px',
                fontWeight: 600,
                marginBottom: '20px',
              }}
            >
              Resultados dos Exames
            </h3>
            {exames.length > 0 ? (
              <div style={{ textAlign: 'center', padding: '20px' }}>
                <div
                  style={{
                    fontSize: '48px',
                    fontWeight: 700,
                    color: '#28a745',
                  }}
                >
                  {Math.round(
                    (exames.filter((e) => e.resultado === 'negativo').length /
                      exames.length) *
                      100
                  )}
                  %
                </div>
                <div style={{ color: '#6c757d' }}>Resultados Negativos</div>
              </div>
            ) : (
              <p style={{ textAlign: 'center', color: '#6c757d' }}>
                Nenhum exame cadastrado
              </p>
            )}
          </div>
        </div>
      )}

      {/* Lista Tab */}
      {activeTab === 'lista' && (
        <>
          <div style={filterBarStyle}>
            <input
              type="text"
              style={searchInputStyle}
              placeholder="🔍 Buscar por nome ou cargo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button style={buttonStyle} onClick={() => setActiveTab('novo')}>
              <i className="fas fa-plus-circle"></i> Novo Exame
            </button>
          </div>

          <div className="table-wrapper" style={{ overflowX: 'auto' }}>
            <table style={tableStyle} className="responsive-table">
              <thead>
                <tr>
                  <th style={thStyle}>Colaborador</th>
                  <th style={thStyle}>Cargo</th>
                  <th style={thStyle}>Tipo</th>
                  <th style={thStyle}>Data Coleta</th>
                  <th style={thStyle}>Validade</th>
                  <th style={thStyle}>Resultado</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {examesFiltrados.length === 0 ? (
                  <tr>
                    <td
                      colSpan={8}
                      style={{ textAlign: 'center', padding: '40px' }}
                    >
                      Nenhum exame encontrado
                    </td>
                  </tr>
                ) : (
                  examesFiltrados.map((exame) => {
                    const statusInfo = getStatusInfo(exame.status);
                    return (
                      <tr key={exame.id}>
                        <td data-label="Colaborador" style={tdStyle}>
                          <strong>{exame.funcionarioNome}</strong>
                        </td>
                        <td data-label="Cargo" style={tdStyle}>
                          {exame.cargo}
                        </td>
                        <td data-label="Tipo" style={tdStyle}>
                          {getTipoExameText(exame.tipoExame)}
                        </td>
                        <td data-label="Data Coleta" style={tdStyle}>
                          {new Date(exame.dataColeta).toLocaleDateString(
                            'pt-BR'
                          )}
                        </td>
                        <td data-label="Validade" style={tdStyle}>
                          {new Date(exame.dataValidade).toLocaleDateString(
                            'pt-BR'
                          )}
                        </td>
                        <td data-label="Resultado" style={tdStyle}>
                          <span
                            style={{
                              padding: '4px 12px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              background:
                                exame.resultado === 'negativo'
                                  ? '#d4edda'
                                  : '#f8d7da',
                              color:
                                exame.resultado === 'negativo'
                                  ? '#155724'
                                  : '#721c24',
                            }}
                          >
                            {exame.resultado === 'negativo'
                              ? 'Negativo'
                              : exame.resultado === 'positivo'
                              ? 'Positivo'
                              : 'Inconclusivo'}
                          </span>
                        </td>
                        <td data-label="Status" style={tdStyle}>
                          <span
                            style={{
                              padding: '4px 12px',
                              borderRadius: '20px',
                              fontSize: '12px',
                              background: statusInfo.bg,
                              color: statusInfo.color,
                            }}
                          >
                            {statusInfo.text}
                          </span>
                        </td>
                        <td data-label="Ações" style={tdStyle}>
                          <button
                            style={{
                              background: 'none',
                              border: 'none',
                              color: '#dc3545',
                              cursor: 'pointer',
                              fontSize: '16px',
                            }}
                            onClick={() => excluirExame(exame.id)}
                          >
                            <i className="fas fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Novo Exame Tab */}
      {activeTab === 'novo' && (
        <div style={formStyle}>
          <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>
            📋 Cadastrar Novo Exame Toxicológico
          </h3>

          <div style={grid2ColsStyle}>
            <div>
              <label style={labelStyle}>👤 Colaborador *</label>
              <select
                style={selectStyle}
                value={novoExame.funcionarioId}
                onChange={(e) => handleFuncionarioSelect(e.target.value)}
              >
                <option value="">-- Selecione um colaborador --</option>
                {employees.map((emp: any) => {
                  const empId = emp.id?.toString() || emp.codigo?.toString();
                  const empName = emp.name || emp.nome || 'Sem nome';
                  const empCargo = emp.cargo || 'Sem cargo';
                  return (
                    <option key={empId} value={empId}>
                      {empName} - {empCargo}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label style={labelStyle}>📋 Tipo de Exame *</label>
              <select
                style={selectStyle}
                value={novoExame.tipoExame}
                onChange={(e) =>
                  setNovoExame({
                    ...novoExame,
                    tipoExame: e.target.value as any,
                  })
                }
              >
                <option value="admissional">Admissional</option>
                <option value="periodico">Periódico</option>
                <option value="retorno">Retorno ao Trabalho</option>
                <option value="mudanca">Mudança de Função</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>📅 Data da Coleta *</label>
              <input
                type="date"
                style={inputStyle}
                value={novoExame.dataColeta}
                onChange={(e) =>
                  setNovoExame({ ...novoExame, dataColeta: e.target.value })
                }
              />
            </div>

            <div>
              <label style={labelStyle}>📅 Data da Emissão *</label>
              <input
                type="date"
                style={inputStyle}
                value={novoExame.dataEmissao}
                onChange={(e) =>
                  setNovoExame({ ...novoExame, dataEmissao: e.target.value })
                }
              />
            </div>
          </div>

          <div>
            <label style={labelStyle}>🔬 Substâncias Pesquisadas</label>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                marginBottom: '16px',
              }}
            >
              {substanciasLista.map((substancia) => (
                <span
                  key={substancia}
                  style={
                    novoExame.substancias.includes(substancia)
                      ? substanciaTagSelectedStyle
                      : substanciaTagStyle
                  }
                  onClick={() => handleSubstanciaToggle(substancia)}
                >
                  {substancia}
                  {novoExame.substancias.includes(substancia) && (
                    <span> ✓</span>
                  )}
                </span>
              ))}
            </div>
          </div>

          <div style={grid2ColsStyle}>
            <div>
              <label style={labelStyle}>📊 Resultado *</label>
              <select
                style={selectStyle}
                value={novoExame.resultado}
                onChange={(e) =>
                  setNovoExame({
                    ...novoExame,
                    resultado: e.target.value as any,
                  })
                }
              >
                <option value="negativo">Negativo</option>
                <option value="positivo">Positivo</option>
                <option value="inconclusivo">Inconclusivo</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>📎 Anexar Laudo (PDF) *</label>
              <input
                type="file"
                style={inputStyle}
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    setNovoExame({ ...novoExame, anexo: e.target.files[0] });
                  }
                }}
                accept=".pdf,.jpg,.png"
              />
              {novoExame.anexo && (
                <small
                  style={{
                    color: '#28a745',
                    display: 'block',
                    marginTop: '4px',
                  }}
                >
                  📄 Arquivo selecionado: {novoExame.anexo.name}
                </small>
              )}
            </div>
          </div>

          <div>
            <label style={labelStyle}>📝 Observações</label>
            <textarea
              style={{ ...inputStyle, minHeight: '80px' }}
              placeholder="Observações adicionais..."
              value={novoExame.observacoes}
              onChange={(e) =>
                setNovoExame({ ...novoExame, observacoes: e.target.value })
              }
            />
          </div>

          <div
            style={{
              display: 'flex',
              gap: '12px',
              justifyContent: 'flex-end',
              marginTop: '16px',
            }}
          >
            <button
              style={{ ...buttonStyle, background: '#6c757d' }}
              onClick={() => setActiveTab('lista')}
            >
              Cancelar
            </button>
            <button
              style={buttonStyle}
              onClick={cadastrarExame}
              disabled={uploading}
            >
              {uploading ? 'Salvando...' : 'Cadastrar Exame'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
