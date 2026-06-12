// app/VacinacaoModule.tsx
'use client';

import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface VacinaColaborador {
  colaboradorId: string;
  colaboradorNome: string;
  colaboradorCargo: string;
  vacinas: {
    covid: { dose1: boolean; dose2: boolean; reforco: boolean };
    febreAmarela: { dose: boolean };
    hepatiteB: { dose1: boolean; dose2: boolean; dose3: boolean };
    tetano: { ultimaDose: string; status: string };
    influenza: { ano: string; status: boolean };
  };
  statusGeral: 'completo' | 'andamento' | 'nao_vacinado';
}

interface VacinacaoModuleProps {
  employees?: any[];
  styles?: any;
}

export default function VacinacaoModule({
  employees = [],
  styles = {},
}: VacinacaoModuleProps) {
  const [activeTab, setActiveTab] = useState<
    'dashboard' | 'lista' | 'relatorios'
  >('dashboard');
  const [searchTerm, setSearchTerm] = useState('');
  const [colaboradoresVacina, setColaboradoresVacina] = useState<
    VacinaColaborador[]
  >([]);
  const [loading, setLoading] = useState(true);

  // Estado para o modal de registro
  const [showRegistroModal, setShowRegistroModal] = useState(false);
  const [selectedColaboradorId, setSelectedColaboradorId] = useState('');
  const [selectedColaboradorNome, setSelectedColaboradorNome] = useState('');
  const [selectedVacina, setSelectedVacina] = useState('');
  const [selectedDose, setSelectedDose] = useState('');
  const [dataAplicacao, setDataAplicacao] = useState(
    new Date().toISOString().split('T')[0]
  );

  // ==================== CARREGAR DADOS DE VACINAÇÃO ====================
  useEffect(() => {
    carregarDadosVacinacao();
  }, [employees]);

  const carregarDadosVacinacao = async () => {
    setLoading(true);

    const storedVacinas = localStorage.getItem('colaboradores_vacinas');
    let vacinasData = storedVacinas ? JSON.parse(storedVacinas) : {};

    if (Object.keys(vacinasData).length === 0 && employees.length > 0) {
      vacinasData = criarDadosMock(employees);
      localStorage.setItem(
        'colaboradores_vacinas',
        JSON.stringify(vacinasData)
      );
    }

    const dados = employees.map((emp: any) => {
      const vacinasColaborador = vacinasData[emp.id] || {};

      let statusGeral: 'completo' | 'andamento' | 'nao_vacinado' =
        'nao_vacinado';

      const covidCompleto =
        vacinasColaborador.covid?.dose1 && vacinasColaborador.covid?.dose2;
      const hepatiteCompleto =
        vacinasColaborador.hepatiteB?.dose1 &&
        vacinasColaborador.hepatiteB?.dose2 &&
        vacinasColaborador.hepatiteB?.dose3;
      const febreAmarela = vacinasColaborador.febreAmarela?.dose;
      const tetano = vacinasColaborador.tetano?.status === 'valido';

      if (covidCompleto && hepatiteCompleto && febreAmarela && tetano) {
        statusGeral = 'completo';
      } else if (
        vacinasColaborador.covid?.dose1 ||
        vacinasColaborador.hepatiteB?.dose1
      ) {
        statusGeral = 'andamento';
      } else {
        statusGeral = 'nao_vacinado';
      }

      return {
        colaboradorId: emp.id,
        colaboradorNome: emp.name || emp.nome,
        colaboradorCargo: emp.cargo,
        vacinas: vacinasColaborador,
        statusGeral,
      };
    });

    setColaboradoresVacina(dados);
    setLoading(false);
  };

  const criarDadosMock = (employees: any[]) => {
    const mock: any = {};
    employees.forEach((emp: any, index: number) => {
      const statusType = index % 3;
      mock[emp.id] = {
        covid: {
          dose1: statusType !== 2,
          dose2: statusType === 0,
          reforco: statusType === 0,
        },
        febreAmarela: { dose: statusType !== 2 },
        hepatiteB: {
          dose1: statusType !== 2,
          dose2: statusType === 0,
          dose3: statusType === 0,
        },
        tetano: {
          ultimaDose: '2023-01-15',
          status: statusType !== 2 ? 'valido' : 'vencido',
        },
        influenza: {
          ano: '2024',
          status: statusType !== 2,
        },
      };
    });
    return mock;
  };

  // ==================== FUNÇÃO PARA REGISTRAR VACINA ====================
  const registrarVacina = () => {
    console.log('Registrando vacina...');
    console.log('selectedColaboradorId:', selectedColaboradorId);
    console.log('selectedVacina:', selectedVacina);

    if (!selectedColaboradorId) {
      alert('Selecione um colaborador');
      return;
    }
    if (!selectedVacina) {
      alert('Selecione o tipo de vacina');
      return;
    }

    const storedVacinas = localStorage.getItem('colaboradores_vacinas');
    let vacinasData = storedVacinas ? JSON.parse(storedVacinas) : {};

    if (!vacinasData[selectedColaboradorId]) {
      vacinasData[selectedColaboradorId] = {};
    }

    // Registrar a vacina conforme o tipo
    switch (selectedVacina) {
      case 'covid':
        if (!vacinasData[selectedColaboradorId].covid) {
          vacinasData[selectedColaboradorId].covid = {
            dose1: false,
            dose2: false,
            reforco: false,
          };
        }
        if (selectedDose === 'dose1')
          vacinasData[selectedColaboradorId].covid.dose1 = true;
        if (selectedDose === 'dose2')
          vacinasData[selectedColaboradorId].covid.dose2 = true;
        if (selectedDose === 'reforco')
          vacinasData[selectedColaboradorId].covid.reforco = true;
        break;
      case 'febreAmarela':
        vacinasData[selectedColaboradorId].febreAmarela = { dose: true };
        break;
      case 'hepatiteB':
        if (!vacinasData[selectedColaboradorId].hepatiteB) {
          vacinasData[selectedColaboradorId].hepatiteB = {
            dose1: false,
            dose2: false,
            dose3: false,
          };
        }
        if (selectedDose === 'dose1')
          vacinasData[selectedColaboradorId].hepatiteB.dose1 = true;
        if (selectedDose === 'dose2')
          vacinasData[selectedColaboradorId].hepatiteB.dose2 = true;
        if (selectedDose === 'dose3')
          vacinasData[selectedColaboradorId].hepatiteB.dose3 = true;
        break;
      case 'tetano':
        vacinasData[selectedColaboradorId].tetano = {
          ultimaDose: dataAplicacao,
          status: 'valido',
        };
        break;
      case 'influenza':
        vacinasData[selectedColaboradorId].influenza = {
          ano: new Date().getFullYear().toString(),
          status: true,
        };
        break;
    }

    localStorage.setItem('colaboradores_vacinas', JSON.stringify(vacinasData));
    alert(`Vacina registrada com sucesso para ${selectedColaboradorNome}!`);

    setShowRegistroModal(false);
    setSelectedColaboradorId('');
    setSelectedColaboradorNome('');
    setSelectedVacina('');
    setSelectedDose('');
    carregarDadosVacinacao();
  };

  // ==================== FUNÇÕES DE EXPORTAÇÃO ====================
  const exportarExcel = () => {
    const dadosExportacao = colaboradoresVacina.map((item) => ({
      Colaborador: item.colaboradorNome,
      Cargo: item.colaboradorCargo,
      'COVID - 1ª Dose': item.vacinas.covid?.dose1 ? '✅' : '❌',
      'COVID - 2ª Dose': item.vacinas.covid?.dose2 ? '✅' : '❌',
      'COVID - Reforço': item.vacinas.covid?.reforco ? '✅' : '❌',
      'Febre Amarela': item.vacinas.febreAmarela?.dose ? '✅' : '❌',
      'Hepatite B':
        item.vacinas.hepatiteB?.dose1 &&
        item.vacinas.hepatiteB?.dose2 &&
        item.vacinas.hepatiteB?.dose3
          ? '✅ Completo'
          : '❌',
      Tétano: item.vacinas.tetano?.status === 'valido' ? '✅' : '❌',
      Influenza: item.vacinas.influenza?.status ? '✅' : '❌',
      'Status Geral':
        item.statusGeral === 'completo'
          ? 'Completo'
          : item.statusGeral === 'andamento'
          ? 'Em Andamento'
          : 'Não Vacinado',
    }));

    const ws = XLSX.utils.json_to_sheet(dadosExportacao);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Vacinação');
    XLSX.writeFile(
      wb,
      `vacinacao_${new Date().toISOString().split('T')[0]}.xlsx`
    );
    alert('Excel exportado com sucesso!');
  };

  const exportarPDF = () => {
    const doc = new jsPDF({ orientation: 'landscape' });

    doc.setFontSize(16);
    doc.text('Relatório de Vacinação', 14, 15);
    doc.setFontSize(10);
    doc.text(`Gerado em: ${new Date().toLocaleDateString('pt-BR')}`, 14, 25);
    doc.text(`Total de Colaboradores: ${colaboradoresVacina.length}`, 14, 32);

    const tableData = colaboradoresVacina.map((item) => [
      item.colaboradorNome,
      item.colaboradorCargo || '-',
      item.vacinas.covid?.dose1 ? '✅' : '❌',
      item.vacinas.covid?.dose2 ? '✅' : '❌',
      item.vacinas.febreAmarela?.dose ? '✅' : '❌',
      item.vacinas.hepatiteB?.dose1 &&
      item.vacinas.hepatiteB?.dose2 &&
      item.vacinas.hepatiteB?.dose3
        ? '✅'
        : '❌',
      item.statusGeral === 'completo'
        ? 'Completo'
        : item.statusGeral === 'andamento'
        ? 'Em Andamento'
        : 'Não Vacinado',
    ]);

    autoTable(doc, {
      head: [
        [
          'Colaborador',
          'Cargo',
          'COVID (1ª)',
          'COVID (2ª)',
          'Febre Amarela',
          'Hepatite B (3x)',
          'Status',
        ],
      ],
      body: tableData,
      startY: 40,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [44, 125, 160], textColor: 255 },
      alternateRowStyles: { fillColor: [240, 240, 240] },
    });

    doc.save(`vacinacao_${new Date().toISOString().split('T')[0]}.pdf`);
    alert('PDF exportado com sucesso!');
  };

  // ==================== ESTATÍSTICAS ====================
  const totalColaboradores = colaboradoresVacina.length;
  const vacinacaoCompleta = colaboradoresVacina.filter(
    (c) => c.statusGeral === 'completo'
  ).length;
  const emAndamento = colaboradoresVacina.filter(
    (c) => c.statusGeral === 'andamento'
  ).length;
  const naoVacinados = colaboradoresVacina.filter(
    (c) => c.statusGeral === 'nao_vacinado'
  ).length;

  const filteredColaboradores = colaboradoresVacina.filter(
    (c) =>
      c.colaboradorNome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.colaboradorCargo?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // ==================== ESTILOS ====================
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

  const searchInputStyle: React.CSSProperties = {
    padding: '10px 16px',
    borderRadius: '40px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    width: '300px',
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

  const buttonOutlineStyle: React.CSSProperties = {
    background: 'white',
    color: '#2c7da0',
    border: '1px solid #2c7da0',
    padding: '12px 24px',
    borderRadius: '12px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  };

  const filterBarStyle: React.CSSProperties = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    flexWrap: 'wrap',
    gap: '12px',
  };

  const modalOverlayStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  };

  const modalStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '24px',
    padding: '32px',
    maxWidth: '500px',
    width: '90%',
    maxHeight: '90vh',
    overflow: 'auto',
  };

  const selectStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    marginBottom: '16px',
  };

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '50px' }}>
        Carregando dados de vacinação...
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <h1 style={titleStyle}>
        <i
          className="fas fa-syringe"
          style={{ marginRight: '12px', color: '#2c7da0' }}
        ></i>
        Vacinação
      </h1>
      <p style={subtitleStyle}>Controle de vacinação dos colaboradores</p>

      {/* Cards de estatísticas */}
      <div style={statsGridStyle}>
        <div style={statCardStyle}>
          <div>Total de Colaboradores</div>
          <div style={statNumberStyle}>{totalColaboradores}</div>
        </div>
        <div style={statCardStyle}>
          <div>Vacinação Completa</div>
          <div style={{ ...statNumberStyle, color: '#28a745' }}>
            {vacinacaoCompleta}
          </div>
          <div style={{ fontSize: '12px' }}>
            (
            {totalColaboradores
              ? ((vacinacaoCompleta / totalColaboradores) * 100).toFixed(0)
              : 0}
            %)
          </div>
        </div>
        <div style={statCardStyle}>
          <div>Em Andamento</div>
          <div style={{ ...statNumberStyle, color: '#ffc107' }}>
            {emAndamento}
          </div>
        </div>
        <div style={statCardStyle}>
          <div>Não Vacinados</div>
          <div style={{ ...statNumberStyle, color: '#dc3545' }}>
            {naoVacinados}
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
          <i className="fas fa-table"></i> Lista de Colaboradores
        </button>
        <button
          style={tabStyle(activeTab === 'relatorios')}
          onClick={() => setActiveTab('relatorios')}
        >
          <i className="fas fa-file-alt"></i> Relatórios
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
              Status de Vacinação
            </h3>
            <div style={{ marginBottom: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  marginBottom: '8px',
                }}
              >
                <span>✅ Completo</span>
                <span>
                  {vacinacaoCompleta} (
                  {totalColaboradores
                    ? ((vacinacaoCompleta / totalColaboradores) * 100).toFixed(
                        0
                      )
                    : 0}
                  %)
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
                    width: `${
                      totalColaboradores
                        ? (vacinacaoCompleta / totalColaboradores) * 100
                        : 0
                    }%`,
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
                <span>🟡 Em Andamento</span>
                <span>
                  {emAndamento} (
                  {totalColaboradores
                    ? ((emAndamento / totalColaboradores) * 100).toFixed(0)
                    : 0}
                  %)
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
                    width: `${
                      totalColaboradores
                        ? (emAndamento / totalColaboradores) * 100
                        : 0
                    }%`,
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
                <span>🔴 Não Vacinados</span>
                <span>
                  {naoVacinados} (
                  {totalColaboradores
                    ? ((naoVacinados / totalColaboradores) * 100).toFixed(0)
                    : 0}
                  %)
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
                    width: `${
                      totalColaboradores
                        ? (naoVacinados / totalColaboradores) * 100
                        : 0
                    }%`,
                    height: '100%',
                    background: '#dc3545',
                    borderRadius: '10px',
                  }}
                ></div>
              </div>
            </div>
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
              Recomendações
            </h3>
            <ul style={{ margin: 0, paddingLeft: '20px' }}>
              <li style={{ marginBottom: '12px' }}>
                🔹 {naoVacinados} colaboradores não iniciaram o esquema vacinal
              </li>
              <li style={{ marginBottom: '12px' }}>
                🔹 {emAndamento} colaboradores precisam completar o calendário
              </li>
              <li style={{ marginBottom: '12px' }}>
                🔹 Campanha de Influenza deve ser realizada em Abril
              </li>
            </ul>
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
              placeholder="🔍 Buscar colaborador..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <div style={{ display: 'flex', gap: '12px' }}>
              <button style={buttonOutlineStyle} onClick={exportarExcel}>
                <i className="fas fa-file-excel"></i> Exportar Excel
              </button>
              <button style={buttonStyle} onClick={exportarPDF}>
                <i className="fas fa-file-pdf"></i> Exportar PDF
              </button>
              <button
                style={{ ...buttonStyle, background: '#28a745' }}
                onClick={() => setShowRegistroModal(true)}
              >
                <i className="fas fa-plus-circle"></i> Registrar Vacina
              </button>
            </div>
          </div>

          <div className="table-wrapper" style={{ overflowX: 'auto' }}>
            <table style={tableStyle} className="responsive-table">
              <thead>
                <tr>
                  <th style={thStyle}>Colaborador</th>
                  <th style={thStyle}>Cargo</th>
                  <th style={thStyle}>COVID</th>
                  <th style={thStyle}>Febre Amarela</th>
                  <th style={thStyle}>Hepatite B</th>
                  <th style={thStyle}>Tétano</th>
                  <th style={thStyle}>Influenza</th>
                  <th style={thStyle}>Status</th>
                  <th style={thStyle}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filteredColaboradores.length === 0 ? (
                  <tr>
                    <td
                      colSpan={9}
                      style={{ textAlign: 'center', padding: '40px' }}
                    >
                      Nenhum colaborador encontrado
                    </td>
                  </tr>
                ) : (
                  filteredColaboradores.map((item) => (
                    <tr key={item.colaboradorId}>
                      <td data-label="Colaborador" style={tdStyle}>
                        <strong>{item.colaboradorNome}</strong>
                      </td>
                      <td data-label="Cargo" style={tdStyle}>
                        {item.colaboradorCargo || '-'}
                      </td>
                      <td data-label="COVID" style={tdStyle}>
                        {item.vacinas.covid?.dose1 ? '✅' : '❌'} /{' '}
                        {item.vacinas.covid?.dose2 ? '✅' : '❌'}
                      </td>
                      <td data-label="Febre Amarela" style={tdStyle}>
                        {item.vacinas.febreAmarela?.dose ? '✅' : '❌'}
                      </td>
                      <td data-label="Hepatite B" style={tdStyle}>
                        {item.vacinas.hepatiteB?.dose1 &&
                        item.vacinas.hepatiteB?.dose2 &&
                        item.vacinas.hepatiteB?.dose3
                          ? '✅'
                          : item.vacinas.hepatiteB?.dose1
                          ? '🟡'
                          : '❌'}
                      </td>
                      <td data-label="Tétano" style={tdStyle}>
                        {item.vacinas.tetano?.status === 'valido' ? '✅' : '❌'}
                      </td>
                      <td data-label="Influenza" style={tdStyle}>
                        {item.vacinas.influenza?.status ? '✅' : '❌'}
                      </td>
                      <td data-label="Status" style={tdStyle}>
                        <span
                          style={{
                            padding: '4px 12px',
                            borderRadius: '20px',
                            fontSize: '12px',
                            background:
                              item.statusGeral === 'completo'
                                ? '#d4edda'
                                : item.statusGeral === 'andamento'
                                ? '#fff3cd'
                                : '#f8d7da',
                            color:
                              item.statusGeral === 'completo'
                                ? '#155724'
                                : item.statusGeral === 'andamento'
                                ? '#856404'
                                : '#721c24',
                          }}
                        >
                          {item.statusGeral === 'completo'
                            ? '✅ Completo'
                            : item.statusGeral === 'andamento'
                            ? '🟡 Parcial'
                            : '❌ Pendente'}
                        </span>
                      </td>
                      <td data-label="Ações" style={tdStyle}>
                        <button
                          style={{
                            background: 'none',
                            border: 'none',
                            color: '#2c7da0',
                            cursor: 'pointer',
                          }}
                          onClick={() => {
                            setSelectedColaboradorId(item.colaboradorId);
                            setSelectedColaboradorNome(item.colaboradorNome);
                            setShowRegistroModal(true);
                          }}
                          title="Registrar Vacina"
                        >
                          <i
                            className="fas fa-syringe"
                            style={{ fontSize: '18px' }}
                          ></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* Relatórios Tab */}
      {activeTab === 'relatorios' && (
        <div
          style={{
            background: 'white',
            borderRadius: '20px',
            padding: '32px',
            textAlign: 'center',
            boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
          }}
        >
          <i
            className="fas fa-file-alt"
            style={{ fontSize: '64px', color: '#2c7da0', marginBottom: '20px' }}
          ></i>
          <h3 style={{ marginBottom: '16px' }}>Exportação de Dados</h3>
          <p style={{ marginBottom: '32px', color: '#6c757d' }}>
            Gere relatórios completos em PDF ou Excel
          </p>

          <div
            style={{
              display: 'flex',
              gap: '20px',
              justifyContent: 'center',
              flexWrap: 'wrap',
            }}
          >
            <button
              onClick={exportarPDF}
              style={{ ...buttonStyle, background: '#dc3545' }}
            >
              <i className="fas fa-file-pdf"></i> Exportar PDF
            </button>
            <button
              onClick={exportarExcel}
              style={{ ...buttonStyle, background: '#28a745' }}
            >
              <i className="fas fa-file-excel"></i> Exportar Excel
            </button>
          </div>
        </div>
      )}

      {/* MODAL DE REGISTRO DE VACINA */}
      {showRegistroModal && (
        <div
          style={modalOverlayStyle}
          onClick={() => setShowRegistroModal(false)}
        >
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>
              <i className="fas fa-syringe"></i> Registrar Vacina
            </h2>

            <label
              style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}
            >
              Colaborador
            </label>
            <select
              style={selectStyle}
              value={selectedColaboradorId}
              onChange={(e) => {
                const empId = e.target.value;
                const emp = employees.find(
                  (emp) => emp.id === empId || emp.codigo === empId
                );
                setSelectedColaboradorId(empId);
                setSelectedColaboradorNome(emp?.name || emp?.nome || '');
              }}
            >
              <option value="">Selecione um colaborador</option>
              {employees.map((emp: any) => (
                <option key={emp.id || emp.codigo} value={emp.id || emp.codigo}>
                  {emp.name || emp.nome} - {emp.cargo || 'Sem cargo'}
                </option>
              ))}
            </select>

            <label
              style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}
            >
              Tipo de Vacina
            </label>
            <select
              style={selectStyle}
              value={selectedVacina}
              onChange={(e) => {
                setSelectedVacina(e.target.value);
                setSelectedDose('');
              }}
            >
              <option value="">Selecione o tipo</option>
              <option value="covid">COVID-19</option>
              <option value="febreAmarela">Febre Amarela</option>
              <option value="hepatiteB">Hepatite B</option>
              <option value="tetano">Tétano</option>
              <option value="influenza">Influenza</option>
            </select>

            {(selectedVacina === 'covid' || selectedVacina === 'hepatiteB') && (
              <>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '8px',
                    fontWeight: 500,
                  }}
                >
                  Dose
                </label>
                <select
                  style={selectStyle}
                  value={selectedDose}
                  onChange={(e) => setSelectedDose(e.target.value)}
                >
                  <option value="">Selecione a dose</option>
                  {selectedVacina === 'covid' && (
                    <>
                      <option value="dose1">1ª Dose</option>
                      <option value="dose2">2ª Dose</option>
                      <option value="reforco">Reforço</option>
                    </>
                  )}
                  {selectedVacina === 'hepatiteB' && (
                    <>
                      <option value="dose1">1ª Dose</option>
                      <option value="dose2">2ª Dose</option>
                      <option value="dose3">3ª Dose</option>
                    </>
                  )}
                </select>
              </>
            )}

            <label
              style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}
            >
              Data da Aplicação
            </label>
            <input
              type="date"
              style={selectStyle}
              value={dataAplicacao}
              onChange={(e) => setDataAplicacao(e.target.value)}
            />

            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end',
                marginTop: '20px',
              }}
            >
              <button
                style={{ ...buttonOutlineStyle, padding: '10px 20px' }}
                onClick={() => setShowRegistroModal(false)}
              >
                Cancelar
              </button>
              <button
                style={{ ...buttonStyle, padding: '10px 20px' }}
                onClick={registrarVacina}
              >
                Registrar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
