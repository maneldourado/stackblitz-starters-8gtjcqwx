// app/CertificadosModule.tsx
'use client';

import { useState } from 'react';

interface Certificado {
  id: string;
  nome: string;
  data: string;
  tipo: string;
  url: string;
  file?: File;
}

interface EquipamentoSobressalente {
  id: string;
  nome: string;
  certificadoCalibracao: string;
  certificadoUrl?: string;
  certificadoFile?: File;
  dataCalibragem: string;
  dataProximaCalibracao: string;
  status: 'em dia' | 'vencido' | 'proximo';
}

interface FrenteServico {
  id: string;
  nome: string;
  certificados: Certificado[];
}

interface CertificadosModuleProps {
  styles?: any;
}

export default function CertificadosModule({
  styles = {},
}: CertificadosModuleProps) {
  const [frentesServico, setFrentesServico] = useState<FrenteServico[]>([
    { id: '1', nome: 'FSPO TAMANDARÉ', certificados: [] },
    { id: '2', nome: 'FSPO ITAGUAÍ', certificados: [] },
    { id: '3', nome: 'BASE ALMIRANTE', certificados: [] },
    { id: '4', nome: 'BASE CABIÚNAS', certificados: [] },
  ]);
  const [selectedFrente, setSelectedFrente] = useState<string>('');
  const [showUploadForm, setShowUploadForm] = useState(false);
  const [showNovaFrenteForm, setShowNovaFrenteForm] = useState(false);
  const [novaFrenteNome, setNovaFrenteNome] = useState('');
  const [novoCertificado, setNovoCertificado] = useState({
    nome: '',
    tipo: '',
    data: new Date().toISOString().split('T')[0],
    file: null as File | null,
  });

  // Estado para equipamentos sobressalentes
  const [equipamentos, setEquipamentos] = useState<EquipamentoSobressalente[]>(
    []
  );
  const [showEquipamentoForm, setShowEquipamentoForm] = useState(false);
  const [novoEquipamento, setNovoEquipamento] = useState({
    nome: '',
    certificadoCalibracao: '',
    certificadoFile: null as File | null,
    dataCalibragem: new Date().toISOString().split('T')[0],
    dataProximaCalibracao: '',
  });

  const tiposCertificado = [
    'Manômetro',
    'Válvula de Segurança',
    'Cilindro de Mergulho',
    'Compressor',
    'Detector de Gás',
    'EPI',
    'Equipamento de Emergência',
    'Outros',
  ];

  const adicionarNovaFrente = () => {
    if (!novaFrenteNome.trim()) {
      alert('Digite o nome da frente de serviço');
      return;
    }
    const novaFrente: FrenteServico = {
      id: Date.now().toString(),
      nome: novaFrenteNome,
      certificados: [],
    };
    setFrentesServico([...frentesServico, novaFrente]);
    setNovaFrenteNome('');
    setShowNovaFrenteForm(false);
    alert('Frente de serviço adicionada com sucesso!');
  };

  const excluirFrente = (id: string) => {
    if (confirm('Tem certeza que deseja excluir esta frente de serviço?')) {
      setFrentesServico(frentesServico.filter((f) => f.id !== id));
      if (selectedFrente === id) {
        setSelectedFrente('');
      }
    }
  };

  const handleUpload = () => {
    if (!selectedFrente) {
      alert('Selecione uma frente de serviço');
      return;
    }
    if (!novoCertificado.nome || !novoCertificado.file) {
      alert('Preencha o nome do certificado e selecione o arquivo');
      return;
    }

    const novoId = Date.now().toString();
    const url = URL.createObjectURL(novoCertificado.file);

    const certificado: Certificado = {
      id: novoId,
      nome: novoCertificado.nome,
      tipo: novoCertificado.tipo,
      data: novoCertificado.data,
      url: url,
      file: novoCertificado.file,
    };

    setFrentesServico(
      frentesServico.map((frente) =>
        frente.id === selectedFrente
          ? { ...frente, certificados: [...frente.certificados, certificado] }
          : frente
      )
    );

    setNovoCertificado({
      nome: '',
      tipo: '',
      data: new Date().toISOString().split('T')[0],
      file: null,
    });
    setShowUploadForm(false);
    alert('Certificado anexado com sucesso!');
  };

  const handleDeleteCertificado = (frenteId: string, certificadoId: string) => {
    if (confirm('Tem certeza que deseja excluir este certificado?')) {
      setFrentesServico(
        frentesServico.map((frente) =>
          frente.id === frenteId
            ? {
                ...frente,
                certificados: frente.certificados.filter(
                  (c) => c.id !== certificadoId
                ),
              }
            : frente
        )
      );
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNovoCertificado({ ...novoCertificado, file: e.target.files[0] });
    }
  };

  const handleCertificadoFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    if (e.target.files && e.target.files[0]) {
      setNovoEquipamento({
        ...novoEquipamento,
        certificadoFile: e.target.files[0],
      });
    }
  };

  // Funções para equipamentos sobressalentes
  const adicionarEquipamento = () => {
    if (
      !novoEquipamento.nome ||
      !novoEquipamento.certificadoCalibracao ||
      !novoEquipamento.dataProximaCalibracao
    ) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    const dataCalibragem = novoEquipamento.dataCalibragem;
    const dataProxima = novoEquipamento.dataProximaCalibracao;
    const hoje = new Date();
    const proximaCalibracao = new Date(dataProxima);
    const diasParaVencer = Math.ceil(
      (proximaCalibracao.getTime() - hoje.getTime()) / (1000 * 3600 * 24)
    );

    let status: 'em dia' | 'vencido' | 'proximo' = 'em dia';
    if (proximaCalibracao < hoje) {
      status = 'vencido';
    } else if (diasParaVencer <= 30) {
      status = 'proximo';
    }

    let certificadoUrl = '';
    if (novoEquipamento.certificadoFile) {
      certificadoUrl = URL.createObjectURL(novoEquipamento.certificadoFile);
    }

    const novoEquip: EquipamentoSobressalente = {
      id: Date.now().toString(),
      nome: novoEquipamento.nome,
      certificadoCalibracao: novoEquipamento.certificadoCalibracao,
      certificadoUrl: certificadoUrl,
      certificadoFile: novoEquipamento.certificadoFile,
      dataCalibragem: dataCalibragem,
      dataProximaCalibracao: dataProxima,
      status,
    };

    setEquipamentos([...equipamentos, novoEquip]);
    setNovoEquipamento({
      nome: '',
      certificadoCalibracao: '',
      certificadoFile: null,
      dataCalibragem: new Date().toISOString().split('T')[0],
      dataProximaCalibracao: '',
    });
    setShowEquipamentoForm(false);
    alert('Equipamento cadastrado com sucesso!');
  };

  const excluirEquipamento = (id: string) => {
    if (confirm('Tem certeza que deseja excluir este equipamento?')) {
      setEquipamentos(equipamentos.filter((e) => e.id !== id));
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'em dia':
        return '#28a745';
      case 'vencido':
        return '#dc3545';
      case 'proximo':
        return '#ffc107';
      default:
        return '#6c757d';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'em dia':
        return '✅ Em dia';
      case 'vencido':
        return '❌ Vencido';
      case 'proximo':
        return '⚠️ Próximo ao vencimento';
      default:
        return status;
    }
  };

  const totalCertificados = frentesServico.reduce(
    (acc, frente) => acc + frente.certificados.length,
    0
  );

  // Estilos
  const containerStyle = {
    padding: '24px',
    background: '#f0f2f8',
    minHeight: '100vh',
  };

  const headerStyle = {
    marginBottom: '32px',
  };

  const titleStyle = {
    fontSize: '28px',
    fontWeight: 700,
    color: '#1e4a6b',
    marginBottom: '8px',
  };

  const subtitleStyle = {
    color: '#6c757d',
    fontSize: '14px',
  };

  const statsGridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '32px',
  };

  const statCardStyle = {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    textAlign: 'center' as const,
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  };

  const statNumberStyle = {
    fontSize: '32px',
    fontWeight: 700,
    color: '#2c7da0',
  };

  const mainGridStyle = {
    display: 'grid',
    gridTemplateColumns: '300px 1fr',
    gap: '24px',
    marginBottom: '32px',
  };

  const sidebarStyle = {
    background: 'white',
    borderRadius: '16px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    height: 'fit-content',
  };

  const contentStyle = {
    background: 'white',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
  };

  const sectionTitleStyle = {
    fontSize: '18px',
    fontWeight: 600,
    color: '#1e4a6b',
    marginBottom: '16px',
    paddingBottom: '12px',
    borderBottom: '2px solid #e9ecef',
  };

  const frenteItemStyle = (isSelected: boolean) => ({
    padding: '12px',
    marginBottom: '8px',
    borderRadius: '12px',
    cursor: 'pointer',
    background: isSelected ? '#e6f3f9' : 'transparent',
    color: isSelected ? '#1e4a6b' : '#495057',
    fontWeight: isSelected ? 600 : 400,
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  });

  const tableStyle = {
    width: '100%',
    borderCollapse: 'collapse' as const,
  };

  const thStyle = {
    textAlign: 'left' as const,
    padding: '12px',
    borderBottom: '2px solid #e9ecef',
    color: '#6c757d',
    fontWeight: 600,
    fontSize: '13px',
  };

  const tdStyle = {
    padding: '12px',
    borderBottom: '1px solid #e9ecef',
    verticalAlign: 'middle' as const,
  };

  const buttonStyle = {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '10px 20px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: 500,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
  };

  const buttonSmallStyle = {
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    fontSize: '16px',
    padding: '4px 8px',
  };

  const deleteButtonStyle = {
    background: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '6px 12px',
    borderRadius: '6px',
    cursor: 'pointer',
    fontSize: '12px',
  };

  const uploadFormStyle = {
    background: '#f8f9fa',
    borderRadius: '12px',
    padding: '20px',
    marginTop: '20px',
  };

  const inputStyle = {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #ced4da',
    marginBottom: '12px',
    fontSize: '14px',
  };

  const selectStyle = {
    width: '100%',
    padding: '10px',
    borderRadius: '8px',
    border: '1px solid #ced4da',
    marginBottom: '12px',
    fontSize: '14px',
  };

  const badgeStyle = (tipo: string) => ({
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 500,
    background:
      tipo === 'Manômetro'
        ? '#e3f2fd'
        : tipo === 'Cilindro de Mergulho'
        ? '#e8f5e9'
        : tipo === 'EPI'
        ? '#fff3e0'
        : '#f3e5f5',
    color:
      tipo === 'Manômetro'
        ? '#1565c0'
        : tipo === 'Cilindro de Mergulho'
        ? '#2e7d32'
        : tipo === 'EPI'
        ? '#ef6c00'
        : '#6a1b9a',
  });

  const equipamentoTableStyle = {
    width: '100%',
    borderCollapse: 'collapse' as const,
    marginTop: '16px',
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>
          <i
            className="fas fa-certificate"
            style={{ marginRight: '12px', color: '#2c7da0' }}
          ></i>
          Certificados de Calibração
        </h1>
        <p style={subtitleStyle}>Sistema de Gestão de Saúde Ocupacional</p>
      </div>

      {/* Cards de estatísticas */}
      <div style={statsGridStyle}>
        <div style={statCardStyle}>
          <i
            className="fas fa-building"
            style={{ fontSize: '32px', color: '#2c7da0' }}
          ></i>
          <div style={statNumberStyle}>{frentesServico.length}</div>
          <div>Frentes de Serviço</div>
        </div>
        <div style={statCardStyle}>
          <i
            className="fas fa-file-alt"
            style={{ fontSize: '32px', color: '#2c7da0' }}
          ></i>
          <div style={statNumberStyle}>{totalCertificados}</div>
          <div>Total de Certificados</div>
        </div>
        <div style={statCardStyle}>
          <i
            className="fas fa-tools"
            style={{ fontSize: '32px', color: '#2c7da0' }}
          ></i>
          <div style={statNumberStyle}>{equipamentos.length}</div>
          <div>Equipamentos Sobressalentes</div>
        </div>
      </div>

      <div style={mainGridStyle}>
        {/* Sidebar - Frentes de Serviço */}
        <div style={sidebarStyle}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px',
            }}
          >
            <label
              style={{ fontSize: '14px', fontWeight: 600, color: '#495057' }}
            >
              🏭 Frentes de Serviço
            </label>
            <button
              style={{ ...buttonSmallStyle, color: '#2c7da0' }}
              onClick={() => setShowNovaFrenteForm(!showNovaFrenteForm)}
              title="Adicionar frente"
            >
              <i
                className="fas fa-plus-circle"
                style={{ fontSize: '20px' }}
              ></i>
            </button>
          </div>

          {showNovaFrenteForm && (
            <div
              style={{
                marginBottom: '16px',
                padding: '12px',
                background: '#f8f9fa',
                borderRadius: '8px',
              }}
            >
              <input
                type="text"
                style={inputStyle}
                placeholder="Nome da frente de serviço"
                value={novaFrenteNome}
                onChange={(e) => setNovaFrenteNome(e.target.value)}
              />
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  style={{
                    ...buttonStyle,
                    padding: '6px 12px',
                    fontSize: '12px',
                  }}
                  onClick={adicionarNovaFrente}
                >
                  Salvar
                </button>
                <button
                  style={{ ...deleteButtonStyle, background: '#6c757d' }}
                  onClick={() => setShowNovaFrenteForm(false)}
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {frentesServico.map((frente) => (
            <div
              key={frente.id}
              style={frenteItemStyle(selectedFrente === frente.id)}
            >
              <div
                style={{ flex: 1, cursor: 'pointer' }}
                onClick={() => setSelectedFrente(frente.id)}
              >
                <i
                  className="fas fa-hard-hat"
                  style={{ marginRight: '8px' }}
                ></i>
                <span>{frente.nome}</span>
                <span
                  style={{
                    marginLeft: '8px',
                    fontSize: '12px',
                    background: '#e9ecef',
                    padding: '2px 6px',
                    borderRadius: '12px',
                  }}
                >
                  {frente.certificados.length}
                </span>
              </div>
              <button
                style={{ ...buttonSmallStyle, color: '#dc3545' }}
                onClick={() => excluirFrente(frente.id)}
                title="Excluir frente"
              >
                <i className="fas fa-trash"></i>
              </button>
            </div>
          ))}
        </div>

        {/* Conteúdo principal - Certificados da frente selecionada */}
        <div style={contentStyle}>
          {!selectedFrente ? (
            <div style={{ textAlign: 'center', padding: '60px 20px' }}>
              <i
                className="fas fa-folder-open"
                style={{ fontSize: '64px', color: '#cbd5e0' }}
              ></i>
              <p style={{ marginTop: '16px', color: '#6c757d' }}>
                Selecione uma frente de serviço para visualizar os certificados
              </p>
            </div>
          ) : (
            <>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '24px',
                }}
              >
                <div>
                  <h2
                    style={{
                      fontSize: '20px',
                      fontWeight: 600,
                      color: '#1e4a6b',
                    }}
                  >
                    {frentesServico.find((f) => f.id === selectedFrente)?.nome}
                  </h2>
                  <p style={{ fontSize: '14px', color: '#6c757d' }}>
                    {
                      frentesServico.find((f) => f.id === selectedFrente)
                        ?.certificados.length
                    }{' '}
                    certificado(s)
                  </p>
                </div>
                <button
                  style={buttonStyle}
                  onClick={() => setShowUploadForm(!showUploadForm)}
                >
                  <i className="fas fa-plus-circle"></i> Anexar Certificado
                </button>
              </div>

              {showUploadForm && (
                <div style={uploadFormStyle}>
                  <h3
                    style={{
                      fontSize: '16px',
                      fontWeight: 600,
                      marginBottom: '16px',
                    }}
                  >
                    <i className="fas fa-upload"></i> Novo Certificado
                  </h3>
                  <input
                    type="text"
                    style={inputStyle}
                    placeholder="Nome do equipamento / Certificado"
                    value={novoCertificado.nome}
                    onChange={(e) =>
                      setNovoCertificado({
                        ...novoCertificado,
                        nome: e.target.value,
                      })
                    }
                  />
                  <select
                    style={selectStyle}
                    value={novoCertificado.tipo}
                    onChange={(e) =>
                      setNovoCertificado({
                        ...novoCertificado,
                        tipo: e.target.value,
                      })
                    }
                  >
                    <option value="">Selecione o tipo</option>
                    {tiposCertificado.map((tipo) => (
                      <option key={tipo} value={tipo}>
                        {tipo}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    style={inputStyle}
                    value={novoCertificado.data}
                    onChange={(e) =>
                      setNovoCertificado({
                        ...novoCertificado,
                        data: e.target.value,
                      })
                    }
                  />
                  <input
                    type="file"
                    style={inputStyle}
                    onChange={handleFileChange}
                    accept=".pdf,.jpg,.png,.doc,.docx"
                  />
                  <div
                    style={{
                      display: 'flex',
                      gap: '12px',
                      justifyContent: 'flex-end',
                    }}
                  >
                    <button
                      style={{ ...buttonStyle, background: '#6c757d' }}
                      onClick={() => setShowUploadForm(false)}
                    >
                      Cancelar
                    </button>
                    <button style={buttonStyle} onClick={handleUpload}>
                      Salvar Certificado
                    </button>
                  </div>
                </div>
              )}

              {frentesServico.find((f) => f.id === selectedFrente)?.certificados
                .length === 0 ? (
                <div style={{ textAlign: 'center', padding: '60px 20px' }}>
                  <i
                    className="fas fa-file-alt"
                    style={{ fontSize: '48px', color: '#cbd5e0' }}
                  ></i>
                  <p style={{ marginTop: '16px', color: '#6c757d' }}>
                    Nenhum certificado anexado
                  </p>
                  <button
                    style={{ ...buttonStyle, marginTop: '16px' }}
                    onClick={() => setShowUploadForm(true)}
                  >
                    <i className="fas fa-plus-circle"></i> Anexar primeiro
                    certificado
                  </button>
                </div>
              ) : (
                <table style={tableStyle}>
                  <thead>
                    <tr>
                      <th style={thStyle}>Equipamento</th>
                      <th style={thStyle}>Tipo</th>
                      <th style={thStyle}>Data</th>
                      <th style={thStyle}>Arquivo</th>
                      <th style={thStyle}>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {frentesServico
                      .find((f) => f.id === selectedFrente)
                      ?.certificados.map((cert) => (
                        <tr key={cert.id}>
                          <td style={tdStyle}>
                            <strong>{cert.nome}</strong>
                          </td>
                          <td style={tdStyle}>
                            <span style={badgeStyle(cert.tipo)}>
                              {cert.tipo || 'Geral'}
                            </span>
                          </td>
                          <td style={tdStyle}>
                            {new Date(cert.data).toLocaleDateString('pt-BR')}
                          </td>
                          <td style={tdStyle}>
                            <a
                              href={cert.url}
                              download={cert.file?.name}
                              style={{
                                color: '#2c7da0',
                                textDecoration: 'none',
                              }}
                            >
                              <i className="fas fa-download"></i> Download
                            </a>
                          </td>
                          <td style={tdStyle}>
                            <button
                              style={deleteButtonStyle}
                              onClick={() =>
                                handleDeleteCertificado(selectedFrente, cert.id)
                              }
                            >
                              <i className="fas fa-trash"></i> Excluir
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              )}
            </>
          )}
        </div>
      </div>

      {/* Tabela de Equipamentos Sobressalentes */}
      <div style={contentStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '20px',
          }}
        >
          <h3 style={sectionTitleStyle}>
            <i className="fas fa-microchip"></i> Equipamentos Sobressalentes
          </h3>
          <button
            style={buttonStyle}
            onClick={() => setShowEquipamentoForm(!showEquipamentoForm)}
          >
            <i className="fas fa-plus-circle"></i> Cadastrar Equipamento
          </button>
        </div>

        {showEquipamentoForm && (
          <div style={uploadFormStyle}>
            <h3
              style={{
                fontSize: '16px',
                fontWeight: 600,
                marginBottom: '16px',
              }}
            >
              <i className="fas fa-plus"></i> Novo Equipamento Sobressalente
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '12px',
              }}
            >
              <input
                type="text"
                style={inputStyle}
                placeholder="Nome do equipamento *"
                value={novoEquipamento.nome}
                onChange={(e) =>
                  setNovoEquipamento({
                    ...novoEquipamento,
                    nome: e.target.value,
                  })
                }
              />
              <div>
                <input
                  type="text"
                  style={inputStyle}
                  placeholder="Certificado de Calibração *"
                  value={novoEquipamento.certificadoCalibracao}
                  onChange={(e) =>
                    setNovoEquipamento({
                      ...novoEquipamento,
                      certificadoCalibracao: e.target.value,
                    })
                  }
                />
                <input
                  type="file"
                  style={inputStyle}
                  onChange={handleCertificadoFileChange}
                  accept=".pdf,.jpg,.png,.doc,.docx"
                />
              </div>
              <input
                type="date"
                style={inputStyle}
                value={novoEquipamento.dataCalibragem}
                onChange={(e) =>
                  setNovoEquipamento({
                    ...novoEquipamento,
                    dataCalibragem: e.target.value,
                  })
                }
              />
              <input
                type="date"
                style={inputStyle}
                placeholder="Data da próxima calibração *"
                value={novoEquipamento.dataProximaCalibracao}
                onChange={(e) =>
                  setNovoEquipamento({
                    ...novoEquipamento,
                    dataProximaCalibracao: e.target.value,
                  })
                }
              />
            </div>
            <div
              style={{
                display: 'flex',
                gap: '12px',
                justifyContent: 'flex-end',
                marginTop: '12px',
              }}
            >
              <button
                style={{ ...buttonStyle, background: '#6c757d' }}
                onClick={() => setShowEquipamentoForm(false)}
              >
                Cancelar
              </button>
              <button style={buttonStyle} onClick={adicionarEquipamento}>
                Salvar Equipamento
              </button>
            </div>
          </div>
        )}

        {equipamentos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <i
              className="fas fa-tools"
              style={{ fontSize: '48px', color: '#cbd5e0' }}
            ></i>
            <p style={{ marginTop: '16px', color: '#6c757d' }}>
              Nenhum equipamento sobressalente cadastrado
            </p>
            <button
              style={{ ...buttonStyle, marginTop: '16px' }}
              onClick={() => setShowEquipamentoForm(true)}
            >
              <i className="fas fa-plus-circle"></i> Cadastrar primeiro
              equipamento
            </button>
          </div>
        ) : (
          <table style={equipamentoTableStyle}>
            <thead>
              <tr>
                <th style={thStyle}>Equipamento</th>
                <th style={thStyle}>Certificado de Calibração</th>
                <th style={thStyle}>Data da Calibragem</th>
                <th style={thStyle}>Data da Próxima Calibração</th>
                <th style={thStyle}>Status</th>
                <th style={thStyle}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {equipamentos.map((equip) => (
                <tr key={equip.id}>
                  <td style={tdStyle}>
                    <strong>{equip.nome}</strong>
                  </td>
                  <td style={tdStyle}>
                    {equip.certificadoUrl ? (
                      <a
                        href={equip.certificadoUrl}
                        download
                        style={{ color: '#2c7da0', textDecoration: 'none' }}
                      >
                        <i className="fas fa-file-pdf"></i>{' '}
                        {equip.certificadoCalibracao}
                      </a>
                    ) : (
                      equip.certificadoCalibracao
                    )}
                  </td>
                  <td style={tdStyle}>
                    {new Date(equip.dataCalibragem).toLocaleDateString('pt-BR')}
                  </td>
                  <td style={tdStyle}>
                    {new Date(equip.dataProximaCalibracao).toLocaleDateString(
                      'pt-BR'
                    )}
                  </td>
                  <td style={tdStyle}>
                    <span
                      style={{
                        color: getStatusColor(equip.status),
                        fontWeight: 500,
                      }}
                    >
                      {getStatusText(equip.status)}
                    </span>
                  </td>
                  <td style={tdStyle}>
                    <button
                      style={deleteButtonStyle}
                      onClick={() => excluirEquipamento(equip.id)}
                    >
                      <i className="fas fa-trash"></i> Excluir
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
