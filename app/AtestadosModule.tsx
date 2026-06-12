// app/AtestadosModule.tsx
'use client';

import { useState, useEffect } from 'react';

interface Atestado {
  id: string;
  funcionarioId: string;
  funcionarioNome: string;
  dataEnvio: string;
  dataInicio: string;
  dataFim: string;
  dias: number;
  motivo: string;
  anexoNome: string;
  anexoUrl: string;
  status: 'pendente' | 'aprovado' | 'rejeitado';
  parecer?: string;
}

interface Mensagem {
  id: string;
  atestadoId: string;
  remetente: string;
  remetenteTipo: 'funcionario' | 'gestora';
  mensagem: string;
  data: string;
}

interface UsuarioSimulado {
  id: string;
  nome: string;
  tipo: 'funcionario' | 'gestora';
  funcionarioId?: string;
}

interface AtestadosModuleProps {
  styles?: any;
  currentUser?: UsuarioSimulado;
}

export default function AtestadosModule({ styles = {}, currentUser }: AtestadosModuleProps) {
  // Estado do usuário logado (simulado)
  const [usuario, setUsuario] = useState<UsuarioSimulado>(() => {
    if (currentUser) return currentUser;
    // Simular usuário logado - você pode trocar para 'funcionario' ou 'gestora'
    const stored = localStorage.getItem('atestados_user');
    if (stored) return JSON.parse(stored);
    return { id: '1', nome: 'Funcionário Teste', tipo: 'funcionario', funcionarioId: 'func1' };
  });

  const [atestados, setAtestados] = useState<Atestado[]>([]);
  const [mensagens, setMensagens] = useState<Mensagem[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedAtestado, setSelectedAtestado] = useState<Atestado | null>(null);
  const [novaMensagem, setNovaMensagem] = useState('');
  const [newAtestado, setNewAtestado] = useState({
    dataInicio: new Date().toISOString().split('T')[0],
    dataFim: new Date().toISOString().split('T')[0],
    motivo: '',
    anexo: null as File | null,
  });

  // Carregar dados do localStorage
  useEffect(() => {
    const storedAtestados = localStorage.getItem('atestados');
    if (storedAtestados) {
      setAtestados(JSON.parse(storedAtestados));
    } else {
      // Dados mockados
      const mockAtestados: Atestado[] = [
        {
          id: '1',
          funcionarioId: 'func1',
          funcionarioNome: 'Carlos Silva',
          dataEnvio: '2024-05-20',
          dataInicio: '2024-05-21',
          dataFim: '2024-05-23',
          dias: 3,
          motivo: 'Febre e dor de cabeça',
          anexoNome: 'atestado_febre.pdf',
          anexoUrl: '#',
          status: 'aprovado',
          parecer: 'Atestado válido. Aprovado.'
        },
        {
          id: '2',
          funcionarioId: 'func2',
          funcionarioNome: 'Maria Oliveira',
          dataEnvio: '2024-05-22',
          dataInicio: '2024-05-22',
          dataFim: '2024-05-24',
          dias: 3,
          motivo: 'Problemas ortopédicos',
          anexoNome: 'atestado_ortopedia.pdf',
          anexoUrl: '#',
          status: 'pendente',
        },
        {
          id: '3',
          funcionarioId: 'func1',
          funcionarioNome: 'Carlos Silva',
          dataEnvio: '2024-05-25',
          dataInicio: '2024-05-26',
          dataFim: '2024-05-28',
          dias: 3,
          motivo: 'Dores nas costas',
          anexoNome: 'atestado_costas.pdf',
          anexoUrl: '#',
          status: 'rejeitado',
          parecer: 'Documento ilegível. Envie novamente.'
        },
      ];
      setAtestados(mockAtestados);
      localStorage.setItem('atestados', JSON.stringify(mockAtestados));
    }

    const storedMensagens = localStorage.getItem('atestados_mensagens');
    if (storedMensagens) {
      setMensagens(JSON.parse(storedMensagens));
    } else {
      const mockMensagens: Mensagem[] = [
        {
          id: '1',
          atestadoId: '1',
          remetente: 'Gestora Ana',
          remetenteTipo: 'gestora',
          mensagem: 'Atestado aprovado. Descanse e se cuide!',
          data: '2024-05-20T14:30:00'
        },
        {
          id: '2',
          atestadoId: '3',
          remetente: 'Carlos Silva',
          remetenteTipo: 'funcionario',
          mensagem: 'Bom dia, enviei o atestado novamente. Pode verificar?',
          data: '2024-05-26T09:15:00'
        },
        {
          id: '3',
          atestadoId: '3',
          remetente: 'Gestora Ana',
          remetenteTipo: 'gestora',
          mensagem: 'Recebido! Estou analisando.',
          data: '2024-05-26T10:00:00'
        },
      ];
      setMensagens(mockMensagens);
      localStorage.setItem('atestados_mensagens', JSON.stringify(mockMensagens));
    }
  }, []);

  // Salvar dados ao modificar
  useEffect(() => {
    if (atestados.length > 0) {
      localStorage.setItem('atestados', JSON.stringify(atestados));
    }
  }, [atestados]);

  useEffect(() => {
    if (mensagens.length > 0) {
      localStorage.setItem('atestados_mensagens', JSON.stringify(mensagens));
    }
  }, [mensagens]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setNewAtestado({ ...newAtestado, anexo: e.target.files[0] });
    }
  };

  const calcularDias = (inicio: string, fim: string): number => {
    const start = new Date(inicio);
    const end = new Date(fim);
    const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 3600 * 24));
    return diff + 1;
  };

  const enviarAtestado = () => {
    if (!newAtestado.motivo || !newAtestado.anexo) {
      alert('Preencha todos os campos e anexe o atestado');
      return;
    }

    const dias = calcularDias(newAtestado.dataInicio, newAtestado.dataFim);
    const novoId = Date.now().toString();
    const anexoUrl = URL.createObjectURL(newAtestado.anexo);

    const novoAtestado: Atestado = {
      id: novoId,
      funcionarioId: usuario.id,
      funcionarioNome: usuario.nome,
      dataEnvio: new Date().toISOString().split('T')[0],
      dataInicio: newAtestado.dataInicio,
      dataFim: newAtestado.dataFim,
      dias: dias,
      motivo: newAtestado.motivo,
      anexoNome: newAtestado.anexo.name,
      anexoUrl: anexoUrl,
      status: 'pendente',
    };

    setAtestados([novoAtestado, ...atestados]);
    setNewAtestado({
      dataInicio: new Date().toISOString().split('T')[0],
      dataFim: new Date().toISOString().split('T')[0],
      motivo: '',
      anexo: null,
    });
    setShowForm(false);
    alert('Atestado enviado com sucesso!');
  };

  const atualizarStatus = (id: string, status: 'aprovado' | 'rejeitado', parecer?: string) => {
    setAtestados(atestados.map(a => 
      a.id === id ? { ...a, status, parecer } : a
    ));
    alert(`Atestado ${status === 'aprovado' ? 'aprovado' : 'rejeitado'}!`);
  };

  const enviarMensagem = (atestadoId: string) => {
    if (!novaMensagem.trim()) return;

    const novaMensagemObj: Mensagem = {
      id: Date.now().toString(),
      atestadoId,
      remetente: usuario.nome,
      remetenteTipo: usuario.tipo,
      mensagem: novaMensagem,
      data: new Date().toISOString(),
    };

    setMensagens([novaMensagemObj, ...mensagens]);
    setNovaMensagem('');
  };

  const getMensagensDoAtestado = (atestadoId: string) => {
    return mensagens.filter(m => m.atestadoId === atestadoId).sort((a, b) => 
      new Date(a.data).getTime() - new Date(b.data).getTime()
    );
  };

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'aprovado': return '#28a745';
      case 'rejeitado': return '#dc3545';
      default: return '#ffc107';
    }
  };

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'aprovado': return '✅';
      case 'rejeitado': return '❌';
      default: return '⏳';
    }
  };

  const getStatusText = (status: string) => {
    switch(status) {
      case 'aprovado': return 'Aprovado';
      case 'rejeitado': return 'Rejeitado';
      default: return 'Pendente';
    }
  };

  const atestadosFiltrados = usuario.tipo === 'gestora' 
    ? atestados 
    : atestados.filter(a => a.funcionarioId === usuario.id);

  // Estilos
  const containerStyle: React.CSSProperties = {
    padding: '24px',
    background: '#f0f2f8',
    minHeight: '100vh',
  };

  const headerStyle: React.CSSProperties = {
    marginBottom: '24px',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '16px',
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

  const cardStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '20px',
    padding: '20px',
    marginBottom: '20px',
    boxShadow: '0 2px 8px rgba(0,0,0,0.05)',
    cursor: 'pointer',
    transition: 'all 0.2s',
  };

  const gridStyle: React.CSSProperties = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))',
    gap: '20px',
  };

  const formStyle: React.CSSProperties = {
    background: 'white',
    borderRadius: '20px',
    padding: '24px',
    marginBottom: '24px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
  };

  const inputStyle: React.CSSProperties = {
    width: '100%',
    padding: '12px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    fontSize: '14px',
    marginBottom: '16px',
  };

  const labelStyle: React.CSSProperties = {
    fontSize: '13px',
    fontWeight: 500,
    color: '#495057',
    marginBottom: '6px',
    display: 'block',
  };

  const chatContainerStyle: React.CSSProperties = {
    background: '#f8f9fa',
    borderRadius: '16px',
    padding: '16px',
    marginTop: '16px',
    maxHeight: '300px',
    overflowY: 'auto',
  };

  const messageStyle = (isGestora: boolean): React.CSSProperties => ({
    background: isGestora ? '#e3f2fd' : 'white',
    padding: '10px 14px',
    borderRadius: '12px',
    marginBottom: '8px',
    maxWidth: '80%',
    alignSelf: isGestora ? 'flex-start' : 'flex-end',
    border: '1px solid #e9ecef',
  });

  const statusBadgeStyle = (status: string): React.CSSProperties => ({
    display: 'inline-block',
    padding: '4px 12px',
    borderRadius: '20px',
    fontSize: '12px',
    fontWeight: 500,
    background: status === 'aprovado' ? '#d4edda' : status === 'rejeitado' ? '#f8d7da' : '#fff3cd',
    color: status === 'aprovado' ? '#155724' : status === 'rejeitado' ? '#721c24' : '#856404',
  });

  // Componente de chat
  const ChatModal = ({ atestado }: { atestado: Atestado }) => {
    const mensagensDoAtestado = getMensagensDoAtestado(atestado.id);
    const [inputMsg, setInputMsg] = useState('');

    const handleSend = () => {
      if (!inputMsg.trim()) return;
      const novaMsg: Mensagem = {
        id: Date.now().toString(),
        atestadoId: atestado.id,
        remetente: usuario.nome,
        remetenteTipo: usuario.tipo,
        mensagem: inputMsg,
        data: new Date().toISOString(),
      };
      setMensagens([novaMsg, ...mensagens]);
      setInputMsg('');
    };

    return (
      <div style={chatContainerStyle}>
        <div style={{ marginBottom: '12px', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <i className="fas fa-comments"></i> Chat - Atestado #{atestado.id.slice(-4)}
        </div>
        <div style={{ maxHeight: '200px', overflowY: 'auto', marginBottom: '12px' }}>
          {mensagensDoAtestado.map(msg => (
            <div key={msg.id} style={{ display: 'flex', justifyContent: msg.remetenteTipo === 'gestora' ? 'flex-start' : 'flex-end' }}>
              <div style={messageStyle(msg.remetenteTipo === 'gestora')}>
                <div style={{ fontSize: '11px', color: '#6c757d', marginBottom: '4px' }}>
                  {msg.remetente} - {new Date(msg.data).toLocaleString()}
                </div>
                <div style={{ fontSize: '13px' }}>{msg.mensagem}</div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            style={{ ...inputStyle, marginBottom: 0, flex: 1 }}
            placeholder="Digite sua mensagem..."
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          />
          <button style={{ ...buttonStyle, padding: '10px 16px' }} onClick={handleSend}>
            <i className="fas fa-paper-plane"></i>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={titleStyle}>
            <i className="fas fa-file-medical" style={{ marginRight: '12px', color: '#2c7da0' }}></i>
            Atestados Médicos
          </h1>
          <p style={subtitleStyle}>
            {usuario.tipo === 'gestora' 
              ? 'Gestão de atestados dos colaboradores' 
              : 'Envie seus atestados e acompanhe o status'}
          </p>
        </div>
        {usuario.tipo === 'funcionario' && (
          <button style={buttonStyle} onClick={() => setShowForm(!showForm)}>
            <i className="fas fa-plus-circle"></i> Novo Atestado
          </button>
        )}
      </div>

      {/* Seletor de usuário (para teste) */}
      <div style={{ ...cardStyle, padding: '12px', marginBottom: '20px', background: '#e6f3f9' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 500 }}>Modo de teste:</span>
          <button 
            style={{ ...buttonStyle, padding: '6px 16px', background: usuario.tipo === 'funcionario' ? '#2c7da0' : '#6c757d' }}
            onClick={() => {
              setUsuario({ id: '1', nome: 'Funcionário Teste', tipo: 'funcionario', funcionarioId: 'func1' });
              localStorage.setItem('atestados_user', JSON.stringify({ id: '1', nome: 'Funcionário Teste', tipo: 'funcionario', funcionarioId: 'func1' }));
            }}
          >
            👤 Funcionário
          </button>
          <button 
            style={{ ...buttonStyle, padding: '6px 16px', background: usuario.tipo === 'gestora' ? '#2c7da0' : '#6c757d' }}
            onClick={() => {
              setUsuario({ id: '2', nome: 'Gestora Ana', tipo: 'gestora' });
              localStorage.setItem('atestados_user', JSON.stringify({ id: '2', nome: 'Gestora Ana', tipo: 'gestora' }));
            }}
          >
            👩‍💼 Gestora
          </button>
          <span style={{ fontSize: '12px', color: '#6c757d' }}>
            Logado como: <strong>{usuario.nome}</strong> ({usuario.tipo === 'gestora' ? 'Gestora' : 'Funcionário'})
          </span>
        </div>
      </div>

      {/* Formulário de envio */}
      {showForm && usuario.tipo === 'funcionario' && (
        <div style={formStyle}>
          <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>📄 Enviar Novo Atestado</h3>
          <div>
            <label style={labelStyle}>📅 Data de Início do Afastamento</label>
            <input
              type="date"
              style={inputStyle}
              value={newAtestado.dataInicio}
              onChange={(e) => setNewAtestado({ ...newAtestado, dataInicio: e.target.value })}
            />
          </div>
          <div>
            <label style={labelStyle}>📅 Data de Fim do Afastamento</label>
            <input
              type="date"
              style={inputStyle}
              value={newAtestado.dataFim}
              onChange={(e) => setNewAtestado({ ...newAtestado, dataFim: e.target.value })}
            />
          </div>
          <div>
            <label style={labelStyle}>📋 Motivo / Diagnóstico</label>
            <textarea
              style={{ ...inputStyle, minHeight: '80px' }}
              placeholder="Descreva o motivo do afastamento..."
              value={newAtestado.motivo}
              onChange={(e) => setNewAtestado({ ...newAtestado, motivo: e.target.value })}
            />
          </div>
          <div>
            <label style={labelStyle}>📎 Anexar Atestado (PDF, imagem)</label>
            <input
              type="file"
              style={inputStyle}
              onChange={handleFileChange}
              accept=".pdf,.jpg,.png,.jpeg"
            />
          </div>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <button style={{ ...buttonStyle, background: '#6c757d' }} onClick={() => setShowForm(false)}>
              Cancelar
            </button>
            <button style={buttonStyle} onClick={enviarAtestado}>
              Enviar Atestado
            </button>
          </div>
        </div>
      )}

      {/* Lista de Atestados */}
      <div style={gridStyle}>
        {atestadosFiltrados.length === 0 ? (
          <div style={cardStyle}>
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <i className="fas fa-folder-open" style={{ fontSize: '48px', color: '#cbd5e0' }}></i>
              <p style={{ marginTop: '16px', color: '#6c757d' }}>Nenhum atestado encontrado</p>
            </div>
          </div>
        ) : (
          atestadosFiltrados.map(atestado => (
            <div key={atestado.id} style={cardStyle}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '16px' }}>{atestado.funcionarioNome}</div>
                  <div style={{ fontSize: '12px', color: '#6c757d' }}>Enviado em: {new Date(atestado.dataEnvio).toLocaleDateString('pt-BR')}</div>
                </div>
                <div style={statusBadgeStyle(atestado.status)}>
                  {getStatusIcon(atestado.status)} {getStatusText(atestado.status)}
                </div>
              </div>

              <div style={{ background: '#f8f9fa', borderRadius: '12px', padding: '12px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', fontSize: '13px' }}>
                  <span><strong>📅 Período:</strong> {new Date(atestado.dataInicio).toLocaleDateString('pt-BR')} até {new Date(atestado.dataFim).toLocaleDateString('pt-BR')}</span>
                  <span><strong>⏱️ Dias:</strong> {atestado.dias} dia(s)</span>
                </div>
                <div style={{ marginTop: '8px', fontSize: '13px' }}>
                  <strong>📋 Motivo:</strong> {atestado.motivo}
                </div>
                <div style={{ marginTop: '8px' }}>
                  <a href={atestado.anexoUrl} download style={{ color: '#2c7da0', textDecoration: 'none', fontSize: '13px' }}>
                    <i className="fas fa-download"></i> Baixar anexo: {atestado.anexoNome}
                  </a>
                </div>
              </div>

              {atestado.parecer && (
                <div style={{ background: '#e6f3f9', borderRadius: '10px', padding: '10px', marginBottom: '12px', fontSize: '13px' }}>
                  <strong>📝 Parecer:</strong> {atestado.parecer}
                </div>
              )}

              {/* Ações para gestora */}
              {usuario.tipo === 'gestora' && atestado.status === 'pendente' && (
                <div style={{ display: 'flex', gap: '12px', marginBottom: '12px' }}>
                  <button 
                    style={{ ...buttonStyle, background: '#28a745', padding: '8px 16px', fontSize: '12px' }}
                    onClick={() => {
                      const parecer = prompt('Digite um parecer (opcional):');
                      atualizarStatus(atestado.id, 'aprovado', parecer || 'Atestado aprovado.');
                    }}
                  >
                    ✅ Aprovar
                  </button>
                  <button 
                    style={{ ...buttonStyle, background: '#dc3545', padding: '8px 16px', fontSize: '12px' }}
                    onClick={() => {
                      const parecer = prompt('Digite o motivo da rejeição:');
                      if (parecer) atualizarStatus(atestado.id, 'rejeitado', parecer);
                    }}
                  >
                    ❌ Rejeitar
                  </button>
                </div>
              )}

              {/* Chat */}
              <ChatModal atestado={atestado} />
            </div>
          ))
        )}
      </div>
    </div>
  );
}