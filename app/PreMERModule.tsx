// app/PreMERModule.tsx
'use client';

import { useState, useRef, useEffect } from 'react';
import { supabase } from './lib/supabase';

interface PreMERModuleProps {
  styles?: any;
  employees?: any[];
}

export default function PreMERModule({
  styles = {},
  employees = [],
}: PreMERModuleProps) {
  // Estados do formulário
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [colaborador, setColaborador] = useState('');
  const [colaboradorId, setColaboradorId] = useState<string | null>(null);
  const [colaboradorCodigo, setColaboradorCodigo] = useState('');
  const [funcao, setFuncao] = useState('');
  const [frente, setFrente] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // Sinais vitais
  const [temperatura, setTemperatura] = useState('36.5');
  const [frequencia, setFrequencia] = useState('78');
  const [pressaoSistolica, setPressaoSistolica] = useState('120');
  const [pressaoDiastolica, setPressaoDiastolica] = useState('80');

  // Questões (1 a 9)
  const [questoes, setQuestoes] = useState({
    q1: false,
    q2: false,
    q3: false,
    q4: false,
    q5: false,
    q6: false,
    q7: false,
    q8: false,
    q9: false,
  });

  // Avaliador e assinaturas
  const [nomeAvaliador, setNomeAvaliador] = useState('');
  const [profissionalSaude, setProfissionalSaude] = useState<
    'sim' | 'nao' | null
  >(null);
  const [aptidao, setAptidao] = useState<'apto' | 'inapto' | null>(null);

  // Assinaturas digitais
  const [assinaturaAvaliador, setAssinaturaAvaliador] = useState<string>('');
  const [assinaturaMergulhador, setAssinaturaMergulhador] =
    useState<string>('');
  const [isDrawingAvaliador, setIsDrawingAvaliador] = useState(false);
  const [isDrawingMergulhador, setIsDrawingMergulhador] = useState(false);

  // Refs para os canvas de assinatura
  const canvasRefAvaliador = useRef<HTMLCanvasElement>(null);
  const canvasRefMergulhador = useRef<HTMLCanvasElement>(null);
  const ctxAvaliadorRef = useRef<CanvasRenderingContext2D | null>(null);
  const ctxMergulhadorRef = useRef<CanvasRenderingContext2D | null>(null);

  // ==================== ASSINATURAS ====================
  useEffect(() => {
    if (canvasRefAvaliador.current && !assinaturaAvaliador) {
      const canvas = canvasRefAvaliador.current;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const ctx = canvas.getContext('2d');

      if (ctx) {
        ctx.strokeStyle = '#1e4a6b';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctxAvaliadorRef.current = ctx;
      }
    }
  }, [assinaturaAvaliador]);

  useEffect(() => {
    if (canvasRefMergulhador.current && !assinaturaMergulhador) {
      const canvas = canvasRefMergulhador.current;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.strokeStyle = '#1e4a6b';
        ctx.lineWidth = 2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctxMergulhadorRef.current = ctx;
      }
    }
  }, [assinaturaMergulhador]);

  // Funções para desenhar no canvas (Avaliador)
  const startDrawingAvaliador = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    setIsDrawingAvaliador(true);
    const canvas = canvasRefAvaliador.current;
    if (!canvas) return;
    const ctx = ctxAvaliadorRef.current;
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault();
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const drawAvaliador = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingAvaliador) return;
    const canvas = canvasRefAvaliador.current;
    if (!canvas) return;
    const ctx = ctxAvaliadorRef.current;
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault();
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const endDrawingAvaliador = () => {
    setIsDrawingAvaliador(false);
    if (canvasRefAvaliador.current) {
      const dataUrl = canvasRefAvaliador.current.toDataURL();
      setAssinaturaAvaliador(dataUrl);
    }
  };

  // Funções para desenhar no canvas (Mergulhador)
  const startDrawingMergulhador = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    setIsDrawingMergulhador(true);
    const canvas = canvasRefMergulhador.current;
    if (!canvas) return;
    const ctx = ctxMergulhadorRef.current;
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault();
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const drawMergulhador = (
    e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>
  ) => {
    if (!isDrawingMergulhador) return;
    const canvas = canvasRefMergulhador.current;
    if (!canvas) return;
    const ctx = ctxMergulhadorRef.current;
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    let clientX, clientY;

    if ('touches' in e) {
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
      e.preventDefault();
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.lineTo(x, y);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const endDrawingMergulhador = () => {
    setIsDrawingMergulhador(false);
    if (canvasRefMergulhador.current) {
      const dataUrl = canvasRefMergulhador.current.toDataURL();
      setAssinaturaMergulhador(dataUrl);
    }
  };

  // Limpar assinaturas
  const clearSignatureAvaliador = () => {
    const canvas = canvasRefAvaliador.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setAssinaturaAvaliador('');
      }
    }
  };

  const clearSignatureMergulhador = () => {
    const canvas = canvasRefMergulhador.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        setAssinaturaMergulhador('');
      }
    }
  };

  // ==================== SELEÇÃO DE COLABORADOR ====================
  const handleEmployeeSelect = (employeeId: string) => {
    if (!employeeId) {
      setColaborador('');
      setColaboradorId(null);
      setColaboradorCodigo('');
      setFuncao('');
      setFrente('');
      return;
    }

    const employee = employees.find((e: any) => {
      const eId = e.id?.toString();
      const eCodigo = e.codigo?.toString();
      return eId === employeeId || eCodigo === employeeId;
    });

    if (employee) {
      setSelectedEmployeeId(employeeId);
      setColaborador(employee.name || employee.nome || '');
      setColaboradorId(employee.id?.toString() || null);
      setColaboradorCodigo(employee.codigo || '');
      setFuncao(employee.cargo || '');
      setFrente(employee.departamento || '');
    } else {
      alert('Colaborador não encontrado!');
    }
  };

  const handleQuestaoChange = (key: keyof typeof questoes) => {
    setQuestoes((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  // ==================== SALVAR NO SUPABASE ====================
  const handleSubmit = async () => {
    if (!colaborador) {
      alert('Selecione um colaborador primeiro!');
      return;
    }

    if (!nomeAvaliador) {
      alert('Preencha o nome do avaliador!');
      return;
    }

    if (!aptidao) {
      alert('Selecione a aptidão (APTO ou INAPTO)!');
      return;
    }

    setLoading(true);
    setSuccessMessage('');

    // Montar objeto com as questões respondidas
    const questoesRespondidas = {
      cardiovascular: questoes.q1,
      respiratorio: questoes.q2,
      ouvidos: questoes.q3,
      digestivo: questoes.q4,
      urinario: questoes.q5,
      sono: questoes.q6,
      emocional: questoes.q7,
      articular: questoes.q8,
      outras: questoes.q9,
    };

    const dadosAvaliacao = {
      colaborador_id: colaboradorId ? parseInt(colaboradorId) : null,
      colaborador_nome: colaborador,
      colaborador_codigo: colaboradorCodigo,
      funcao: funcao,
      frente_servico: frente,
      temperatura: parseFloat(temperatura),
      frequencia_cardíaca: parseInt(frequencia),
      pressao_sistolica: parseInt(pressaoSistolica),
      pressao_diastolica: parseInt(pressaoDiastolica),
      questoes: questoesRespondidas,
      nome_avaliador: nomeAvaliador,
      profissional_saude: profissionalSaude,
      aptidao: aptidao,
      assinatura_avaliador: assinaturaAvaliador,
      assinatura_mergulhador: assinaturaMergulhador,
    };

    try {
      const { error } = await supabase
        .from('pre_mer_avaliacoes')
        .insert([dadosAvaliacao]);

      if (error) {
        console.error('Erro ao salvar:', error);
        alert('Erro ao salvar avaliação: ' + error.message);
      } else {
        setSuccessMessage('✅ Avaliação Pré-MER salva com sucesso!');
        alert('Avaliação Pré-MER salva com sucesso!');

        // Limpar formulário após salvar (opcional)
        // resetForm();
      }
    } catch (err) {
      console.error('Erro:', err);
      alert('Erro ao salvar avaliação');
    } finally {
      setLoading(false);

      // Limpar mensagem após 3 segundos
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  // Reset do formulário
  const resetForm = () => {
    setTemperatura('36.5');
    setFrequencia('78');
    setPressaoSistolica('120');
    setPressaoDiastolica('80');
    setQuestoes({
      q1: false,
      q2: false,
      q3: false,
      q4: false,
      q5: false,
      q6: false,
      q7: false,
      q8: false,
      q9: false,
    });
    setNomeAvaliador('');
    setProfissionalSaude(null);
    setAptidao(null);
    setAssinaturaAvaliador('');
    setAssinaturaMergulhador('');
    clearSignatureAvaliador();
    clearSignatureMergulhador();
  };

  // ==================== ESTILOS ====================
  const containerStyle = {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '24px',
    background: '#f0f2f8',
    fontFamily: 'Inter, sans-serif',
  };

  const cardStyle = {
    background: 'white',
    borderRadius: '24px',
    boxShadow:
      '0 10px 25px -5px rgba(0,0,0,0.05), 0 8px 10px -6px rgba(0,0,0,0.02)',
    padding: '28px',
    marginBottom: '28px',
  };

  const headerCardStyle = {
    ...cardStyle,
    background: 'linear-gradient(135deg, #1e4a6b 0%, #2c7da0 100%)',
    color: 'white',
  };

  const gridStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '24px',
    marginBottom: '24px',
  };

  const vitalCardStyle = {
    background: 'white',
    borderRadius: '20px',
    padding: '20px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
    textAlign: 'center' as const,
    border: '1px solid #e9ecef',
  };

  const labelStyle = {
    fontSize: '13px',
    fontWeight: 600,
    textTransform: 'uppercase' as const,
    letterSpacing: '0.5px',
    color: '#6c757d',
    display: 'block',
    marginBottom: '8px',
  };

  const valueStyle = {
    fontSize: '32px',
    fontWeight: 700,
    color: '#1e4a6b',
    margin: '8px 0',
  };

  const checkIconStyle = {
    color: '#28a745',
    fontSize: '24px',
    marginLeft: '12px',
    verticalAlign: 'middle',
  };

  const questionCardStyle = {
    background: '#f8f9fa',
    borderRadius: '16px',
    padding: '20px',
    marginBottom: '12px',
    borderLeft: '4px solid #2c7da0',
  };

  const radioGroupStyle = {
    display: 'flex',
    gap: '24px',
    marginTop: '12px',
  };

  const radioLabelStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    cursor: 'pointer',
    fontSize: '15px',
  };

  const signatureGridStyle = {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    marginBottom: '24px',
  };

  const signatureBoxStyle = {
    border: '1px dashed #ced4da',
    borderRadius: '16px',
    padding: '16px',
    background: '#fef9e6',
    textAlign: 'center' as const,
  };

  const canvasStyle = {
    border: '1px solid #ced4da',
    borderRadius: '8px',
    background: 'white',
    cursor: 'crosshair',
    width: '100%',
    height: '150px',
    marginTop: '8px',
  };

  const buttonStyle = {
    background: '#2c7da0',
    color: 'white',
    border: 'none',
    padding: '14px 28px',
    borderRadius: '40px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    width: '100%',
    marginTop: '16px',
  };

  const aptidaoButtonStyle = (selected: boolean) => ({
    flex: 1,
    padding: '12px',
    borderRadius: '40px',
    border: '1px solid #ced4da',
    background: selected ? '#2c7da0' : 'white',
    color: selected ? 'white' : '#495057',
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center' as const,
  });

  const selectStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '12px',
    border: '1px solid #ced4da',
    fontSize: '16px',
    fontFamily: 'Inter, sans-serif',
    marginTop: '8px',
  };

  const successMessageStyle = {
    background: '#d4edda',
    color: '#155724',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '16px',
    textAlign: 'center' as const,
  };

  // ==================== RENDER ====================
  return (
    <div style={containerStyle}>
      {/* Cabeçalho com seleção de colaborador */}
      <div style={headerCardStyle}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '16px',
          }}
        >
          <div style={{ flex: 1 }}>
            <div
              style={{ fontSize: '14px', opacity: 0.8, marginBottom: '4px' }}
            >
              Avaliação Pré-Mergulho (Médico)
            </div>
            <label
              style={{
                fontSize: '14px',
                fontWeight: 500,
                display: 'block',
                marginBottom: '8px',
              }}
            >
              👨‍⚕️ Selecione o Colaborador:
            </label>
            <select
              style={selectStyle}
              value={selectedEmployeeId}
              onChange={(e) => handleEmployeeSelect(e.target.value)}
            >
              <option value="">-- Selecione um colaborador --</option>
              {employees && employees.length > 0 ? (
                employees.map((emp: any) => {
                  const empId = emp.id?.toString() || emp.codigo?.toString();
                  const empName = emp.name || emp.nome || 'Sem nome';
                  const empCargo = emp.cargo || 'Sem cargo';
                  return (
                    <option key={empId} value={empId}>
                      {empName} - {empCargo}
                    </option>
                  );
                })
              ) : (
                <option disabled value="">
                  Nenhum colaborador cadastrado
                </option>
              )}
            </select>
            {colaborador && (
              <>
                <h1
                  style={{
                    fontSize: '24px',
                    fontWeight: 700,
                    margin: '16px 0 8px',
                  }}
                >
                  {colaborador}
                </h1>
                <p style={{ margin: 0, opacity: 0.9 }}>
                  {funcao} • Frente: {frente}
                </p>
              </>
            )}
          </div>
          <div
            style={{
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '40px',
              padding: '8px 16px',
            }}
          >
            <i className="fas fa-id-card" style={{ marginRight: '8px' }}></i>{' '}
            Ficha nº {new Date().toISOString().slice(0, 10).replace(/-/g, '')}
            /001
          </div>
        </div>
      </div>

      {!colaborador ? (
        <div style={{ ...cardStyle, textAlign: 'center', padding: '60px' }}>
          <i
            className="fas fa-user-md"
            style={{ fontSize: '64px', color: '#2c7da0', marginBottom: '20px' }}
          ></i>
          <h3>Selecione um colaborador para iniciar a avaliação</h3>
          <p style={{ color: '#6c757d' }}>
            Apenas médicos têm acesso a este módulo.
          </p>
          {employees && employees.length === 0 && (
            <p style={{ color: '#dc3545', marginTop: '16px' }}>
              ⚠️ Nenhum colaborador encontrado. Cadastre colaboradores no módulo
              "Colaboradores" primeiro.
            </p>
          )}
        </div>
      ) : (
        <>
          {successMessage && (
            <div style={successMessageStyle}>
              <i className="fas fa-check-circle"></i> {successMessage}
            </div>
          )}

          {/* Sinais Vitais */}
          <div style={gridStyle}>
            <div style={vitalCardStyle}>
              <div style={labelStyle}>🌡️ Temperatura Corporal (°C)</div>
              <div style={valueStyle}>
                <input
                  type="number"
                  step="0.1"
                  value={temperatura}
                  onChange={(e) => setTemperatura(e.target.value)}
                  style={{
                    width: '100px',
                    textAlign: 'center',
                    fontSize: '28px',
                    border: 'none',
                    outline: 'none',
                    fontWeight: 700,
                    color: '#1e4a6b',
                  }}
                />
                <span style={{ fontSize: '18px' }}>°C</span>
                <i className="fas fa-check-circle" style={checkIconStyle}></i>
              </div>
              <div style={{ fontSize: '12px', color: '#6c757d' }}>
                Parâmetro: 36.1 - 36.9°C
              </div>
            </div>
            <div style={vitalCardStyle}>
              <div style={labelStyle}>💓 Frequência Cardíaca (BPM)</div>
              <div style={valueStyle}>
                <input
                  type="number"
                  value={frequencia}
                  onChange={(e) => setFrequencia(e.target.value)}
                  style={{
                    width: '80px',
                    textAlign: 'center',
                    fontSize: '28px',
                    border: 'none',
                    outline: 'none',
                    fontWeight: 700,
                    color: '#1e4a6b',
                  }}
                />
                <span style={{ fontSize: '18px' }}>bpm</span>
                <i className="fas fa-check-circle" style={checkIconStyle}></i>
              </div>
              <div style={{ fontSize: '12px', color: '#6c757d' }}>
                Parâmetro: 60 - 100 bpm
              </div>
            </div>
            <div style={vitalCardStyle}>
              <div style={labelStyle}>🩸 Pressão Arterial (mmHg)</div>
              <div style={valueStyle}>
                <input
                  type="number"
                  value={pressaoSistolica}
                  onChange={(e) => setPressaoSistolica(e.target.value)}
                  style={{
                    width: '70px',
                    textAlign: 'center',
                    fontSize: '28px',
                    border: 'none',
                    outline: 'none',
                    fontWeight: 700,
                    color: '#1e4a6b',
                  }}
                />
                <span style={{ fontSize: '24px' }}> / </span>
                <input
                  type="number"
                  value={pressaoDiastolica}
                  onChange={(e) => setPressaoDiastolica(e.target.value)}
                  style={{
                    width: '70px',
                    textAlign: 'center',
                    fontSize: '28px',
                    border: 'none',
                    outline: 'none',
                    fontWeight: 700,
                    color: '#1e4a6b',
                  }}
                />
                <i className="fas fa-check-circle" style={checkIconStyle}></i>
              </div>
              <div style={{ fontSize: '12px', color: '#6c757d' }}>
                Parâmetro: &lt; 130x85 mmHg
              </div>
            </div>
          </div>

          {/* Questões (Checklist) */}
          <div style={cardStyle}>
            <h3
              style={{
                fontSize: '20px',
                marginBottom: '20px',
                color: '#1e4a6b',
              }}
            >
              <i className="fas fa-clipboard-list"></i> Questionário de Saúde
            </h3>
            <div
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              {[
                {
                  key: 'q1',
                  text: 'Refere alguma queixa cardiovascular (Dispnéia, dor precordial, cansaço, tontura, palpitação)? A pressão arterial está alterada?',
                },
                {
                  key: 'q2',
                  text: 'Refere alguma queixa respiratória (Estado gripal, congestão nasal, rinite alérgica, dispnéia, tosse, cansaço, bronquite)?',
                },
                {
                  key: 'q3',
                  text: 'Refere algum problema nas orelhas (Zumbido, Dor, prurido, secreção, tonteira, vertigens e dificuldade para equalizar ouvido médio)?',
                },
                {
                  key: 'q4',
                  text: 'Apresenta alguma queixa digestiva (Azia, dor epigástrica em queimação, cólicas, diarreia, constipação intestinal)?',
                },
                {
                  key: 'q5',
                  text: 'Apresenta alguma queixa urinária (Ardência urinária, secreção uretral, cólica renal)?',
                },
                {
                  key: 'q6',
                  text: 'Refere alguma queixa na qualidade do sono e descanso adequado?',
                },
                {
                  key: 'q7',
                  text: 'Apresenta algum problema de ordem emocional ou familiar que possa desaconselhar o mergulho?',
                },
                {
                  key: 'q8',
                  text: 'Relata queixa de dores nas articulações ou alguma queixa que seja parecido com doença descompressiva?',
                },
                {
                  key: 'q9',
                  text: 'Relata alguma outra queixa de saúde não abordada acima?',
                },
              ].map((q) => (
                <div key={q.key} style={questionCardStyle}>
                  <div style={{ fontWeight: 500, marginBottom: '12px' }}>
                    {q.text}
                  </div>
                  <div style={radioGroupStyle}>
                    <label style={radioLabelStyle}>
                      <input
                        type="radio"
                        name={q.key}
                        checked={
                          questoes[q.key as keyof typeof questoes] === true
                        }
                        onChange={() =>
                          handleQuestaoChange(q.key as keyof typeof questoes)
                        }
                      />{' '}
                      Sim
                    </label>
                    <label style={radioLabelStyle}>
                      <input
                        type="radio"
                        name={q.key}
                        checked={
                          questoes[q.key as keyof typeof questoes] === false
                        }
                        onChange={() =>
                          handleQuestaoChange(q.key as keyof typeof questoes)
                        }
                      />{' '}
                      Não
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Informações complementares e recomendações */}
          <div style={cardStyle}>
            <h3
              style={{
                fontSize: '18px',
                marginBottom: '16px',
                color: '#1e4a6b',
              }}
            >
              <i className="fas fa-info-circle"></i> Orientações e Parecer
            </h3>
            <div
              style={{
                background: '#e6f3f9',
                borderRadius: '16px',
                padding: '20px',
                marginBottom: '20px',
              }}
            >
              <p style={{ marginBottom: '8px' }}>
                <strong>✅ Nota 1:</strong> A equipe de mergulho foi orientada
                em relação a alimentação saudável e em respeito de 1:30 (uma
                hora e trinta minutos) de intervalo entre as refeições
                principais.
              </p>
              <p style={{ marginBottom: '8px' }}>
                <strong>💧 Nota 2:</strong> Recomendação de ingestão de ao menos
                2L de água por dia, para melhor hidratação.
              </p>
              <p style={{ marginBottom: '0' }}>
                <strong>🚫 Nota 3:</strong> Orientar os funcionários sobre a não
                utilização de substâncias ilícitas e avisar ao supervisor e EMED
                em caso de uso indevido.
              </p>
            </div>
            <div style={{ marginBottom: '16px' }}>
              <div style={labelStyle}>
                👨‍⚕️ Nome do avaliador (Profissional de saúde/ EMED/DMT)
              </div>
              <input
                type="text"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '12px',
                  border: '1px solid #ced4da',
                }}
                value={nomeAvaliador}
                onChange={(e) => setNomeAvaliador(e.target.value)}
                placeholder="Digite o nome completo"
              />
            </div>
            <div style={{ marginBottom: '24px' }}>
              <div style={labelStyle}>Profissional de Saúde?</div>
              <div style={radioGroupStyle}>
                <label style={radioLabelStyle}>
                  <input
                    type="radio"
                    name="profSaude"
                    checked={profissionalSaude === 'sim'}
                    onChange={() => setProfissionalSaude('sim')}
                  />{' '}
                  Sim
                </label>
                <label style={radioLabelStyle}>
                  <input
                    type="radio"
                    name="profSaude"
                    checked={profissionalSaude === 'nao'}
                    onChange={() => setProfissionalSaude('nao')}
                  />{' '}
                  Não
                </label>
              </div>
            </div>
          </div>

          {/* Assinaturas Digitais */}
          <div style={cardStyle}>
            <div style={signatureGridStyle}>
              <div style={signatureBoxStyle}>
                <i
                  className="fas fa-signature"
                  style={{
                    fontSize: '24px',
                    marginBottom: '12px',
                    color: '#2c7da0',
                  }}
                ></i>
                <div style={labelStyle}>
                  Assinatura do profissional de saúde/ EMED/DMT
                </div>
                <canvas
                  ref={canvasRefAvaliador}
                  style={canvasStyle}
                  onMouseDown={startDrawingAvaliador}
                  onMouseMove={drawAvaliador}
                  onMouseUp={endDrawingAvaliador}
                  onMouseLeave={endDrawingAvaliador}
                  onTouchStart={startDrawingAvaliador}
                  onTouchMove={drawAvaliador}
                  onTouchEnd={endDrawingAvaliador}
                />
                <button
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#dc3545',
                    marginTop: '8px',
                    cursor: 'pointer',
                  }}
                  onClick={clearSignatureAvaliador}
                >
                  <i className="fas fa-eraser"></i> Limpar Assinatura
                </button>
              </div>
              <div style={signatureBoxStyle}>
                <i
                  className="fas fa-user-check"
                  style={{
                    fontSize: '24px',
                    marginBottom: '12px',
                    color: '#2c7da0',
                  }}
                ></i>
                <div style={labelStyle}>Assinatura do Mergulhador</div>
                <canvas
                  ref={canvasRefMergulhador}
                  style={canvasStyle}
                  onMouseDown={startDrawingMergulhador}
                  onMouseMove={drawMergulhador}
                  onMouseUp={endDrawingMergulhador}
                  onMouseLeave={endDrawingMergulhador}
                  onTouchStart={startDrawingMergulhador}
                  onTouchMove={drawMergulhador}
                  onTouchEnd={endDrawingMergulhador}
                />
                <button
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#dc3545',
                    marginTop: '8px',
                    cursor: 'pointer',
                  }}
                  onClick={clearSignatureMergulhador}
                >
                  <i className="fas fa-eraser"></i> Limpar Assinatura
                </button>
              </div>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <div style={labelStyle}>Aptidão do avaliador</div>
              <div style={{ display: 'flex', gap: '16px' }}>
                <button
                  style={aptidaoButtonStyle(aptidao === 'apto')}
                  onClick={() => setAptidao('apto')}
                >
                  ✅ APTO
                </button>
                <button
                  style={aptidaoButtonStyle(aptidao === 'inapto')}
                  onClick={() => setAptidao('inapto')}
                >
                  ❌ INAPTO
                </button>
              </div>
            </div>

            <div
              style={{
                background: '#fff3cd',
                borderRadius: '12px',
                padding: '16px',
                marginBottom: '24px',
              }}
            >
              <p style={{ margin: 0, fontSize: '14px' }}>
                <strong>
                  📞 Em caso de resposta afirmativa para as questões acima e/ou,
                  os dados avaliados estejam fora dos parâmetros fisiológicos
                  estabelecidos,
                </strong>{' '}
                o EMED/DMT/ profissional de saúde, deverá solicitar ao médico do
                trabalho/hiperbárico responsável uma avaliação.
                <br />
                <strong>Médico do trabalho/hiperbárico:</strong> +55 (21)
                99972-2799
              </p>
            </div>

            <button
              style={buttonStyle}
              onClick={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <i className="fas fa-spinner fa-spin"></i>
              ) : (
                <i className="fas fa-save"></i>
              )}{' '}
              {loading ? 'Salvando...' : 'Salvar Avaliação Pré-MER'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
