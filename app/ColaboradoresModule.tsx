// app/ColaboradoresModule.tsx
'use client';

import { useState, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from './lib/supabase';

interface Colaborador {
  id: number;
  codigo: string;
  nome: string;
  cpf: string;
  admissao: string;
  data_nascimento: string;
  cargo: string;
  departamento: string;
  regime: string;
  email: string;
  altura: number;
  peso: number;
  pressao_sistolica: number;
  pressao_diastolica: number;
}

export default function ColaboradoresModule() {
  const [employees, setEmployees] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showEmployeeForm, setShowEmployeeForm] = useState(false);
  const [importing, setImporting] = useState(false);
  const [showMapping, setShowMapping] = useState(false);
  const [fileData, setFileData] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [newEmployee, setNewEmployee] = useState({
    codigo: '',
    nome: '',
    cpf: '',
    admissao: '',
    data_nascimento: '',
    cargo: '',
    departamento: '',
    regime: 'onshore',
    email: '',
    altura: '',
    peso: '',
    pressao_sistolica: '',
    pressao_diastolica: '',
  });
  const [columnMapping, setColumnMapping] = useState({
    codigo: 0,
    nome: 1,
    admissao: 2,
    nascimento: 3,
    cargo: 6,
    departamento: 7,
    regime: 8,
    email: 10,
  });

  // Carregar colaboradores do Supabase
  useEffect(() => {
    loadEmployees();
  }, []);

  const loadEmployees = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const { data, error } = await supabase
        .from('colaboradores')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro detalhado:', error);
        throw new Error(`Erro ao carregar: ${error.message}`);
      }
      setEmployees(data || []);
    } catch (error: any) {
      console.error('Erro ao carregar colaboradores:', error);
      setErrorMessage(error.message || 'Erro ao carregar dados do banco');
    } finally {
      setLoading(false);
    }
  };

  const addEmployee = async () => {
    if (!newEmployee.nome || !newEmployee.codigo) {
      alert('Preencha o código e nome do colaborador!');
      return;
    }

    try {
      const employeeToSave = {
        codigo: newEmployee.codigo,
        nome: newEmployee.nome,
        cpf: newEmployee.cpf || null,
        admissao: newEmployee.admissao || null,
        data_nascimento: newEmployee.data_nascimento || null,
        cargo: newEmployee.cargo || null,
        departamento: newEmployee.departamento || null,
        regime: newEmployee.regime,
        email: newEmployee.email || null,
        altura: parseFloat(newEmployee.altura) || null,
        peso: parseFloat(newEmployee.peso) || null,
        pressao_sistolica: newEmployee.pressao_sistolica
          ? parseInt(newEmployee.pressao_sistolica)
          : null,
        pressao_diastolica: newEmployee.pressao_diastolica
          ? parseInt(newEmployee.pressao_diastolica)
          : null,
      };

      const { data, error } = await supabase
        .from('colaboradores')
        .insert([employeeToSave])
        .select();

      if (error) {
        console.error('Erro detalhado ao inserir:', error);
        throw new Error(error.message);
      }

      console.log('Colaborador inserido:', data);
      await loadEmployees();

      setNewEmployee({
        codigo: '',
        nome: '',
        cpf: '',
        admissao: '',
        data_nascimento: '',
        cargo: '',
        departamento: '',
        regime: 'onshore',
        email: '',
        altura: '',
        peso: '',
        pressao_sistolica: '',
        pressao_diastolica: '',
      });
      setShowEmployeeForm(false);
      alert('Colaborador adicionado com sucesso!');
    } catch (error: any) {
      console.error('Erro ao adicionar colaborador:', error);
      alert(`Erro ao salvar: ${error.message}`);
    }
  };

  const deleteEmployee = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este colaborador?')) return;

    try {
      const { error } = await supabase
        .from('colaboradores')
        .delete()
        .eq('id', id);

      if (error) throw error;
      await loadEmployees();
      alert('Colaborador excluído com sucesso!');
    } catch (error: any) {
      console.error('Erro ao excluir colaborador:', error);
      alert(`Erro ao excluir: ${error.message}`);
    }
  };

  // Funções de conversão para importação
  const toSafeString = (value: any): string => {
    if (value === undefined || value === null) return '';
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number') return value.toString();
    if (value instanceof Date) return value.toLocaleDateString('pt-BR');
    if (value && typeof value === 'object' && value.v !== undefined)
      return String(value.v);
    return String(value);
  };

  const toDateISO = (value: any): string => {
    if (!value) return '';

    if (typeof value === 'number') {
      try {
        const date = XLSX.SSF.parse_date_code(value);
        if (date) {
          return `${date.y}-${String(date.m).padStart(2, '0')}-${String(
            date.d
          ).padStart(2, '0')}`;
        }
      } catch (e) {}
    }

    if (typeof value === 'string') {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
      }
      return value;
    }

    if (value instanceof Date && !isNaN(value.getTime())) {
      return value.toISOString().split('T')[0];
    }

    return '';
  };

  const extractEmployee = (
    row: any,
    idx: number,
    map: typeof columnMapping
  ) => {
    const codigo = toSafeString(row[map.codigo]);
    const nome = toSafeString(row[map.nome]);
    const admissaoRaw = row[map.admissao];
    const nascimentoRaw = row[map.nascimento];
    const cargo = toSafeString(row[map.cargo]);
    const departamento = toSafeString(row[map.departamento]);
    const regimeRaw = toSafeString(row[map.regime]);
    const email = toSafeString(row[map.email]);

    if (!nome || !codigo) return null;

    let regime = 'onshore';
    if (regimeRaw.toUpperCase() === 'OFFSHORE') regime = 'offshore';

    return {
      codigo,
      nome,
      cpf: null,
      admissao: toDateISO(admissaoRaw) || null,
      data_nascimento: toDateISO(nascimentoRaw) || null,
      cargo,
      departamento,
      regime,
      email: email || null,
      altura: null,
      peso: null,
      pressao_sistolica: null,
      pressao_diastolica: null,
    };
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImporting(true);
    try {
      const data = await file.arrayBuffer();
      const wb = XLSX.read(data);
      const ws = wb.Sheets[wb.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      if (!json || json.length < 2) throw new Error('Planilha vazia');
      setFileData({ headers: json[0], rows: json.slice(1) });
      setShowMapping(true);
    } catch (err) {
      alert('Erro ao ler planilha');
    } finally {
      setImporting(false);
      e.target.value = '';
    }
  };

  const processImport = async () => {
    if (!fileData) return;
    const { rows } = fileData;
    const novos: any[] = [];
    rows.forEach((row: any, i: number) => {
      const emp = extractEmployee(row, i, columnMapping);
      if (emp) novos.push(emp);
    });

    if (novos.length === 0) {
      alert('Nenhum registro válido encontrado.');
      return;
    }

    try {
      const { error } = await supabase.from('colaboradores').insert(novos);

      if (error) throw error;

      await loadEmployees();
      alert(`${novos.length} colaboradores importados com sucesso!`);
      setShowMapping(false);
      setFileData(null);
    } catch (error: any) {
      console.error('Erro ao importar colaboradores:', error);
      alert(`Erro ao salvar: ${error.message}`);
    }
  };

  // Estatísticas
  const totalOnshore = employees.filter(
    (e: any) => e.regime === 'onshore'
  ).length;
  const totalOffshore = employees.filter(
    (e: any) => e.regime === 'offshore'
  ).length;

  const MappingModal = () => {
    if (!showMapping || !fileData) return null;
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          backdropFilter: 'blur(4px)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            background: 'white',
            borderRadius: 24,
            padding: 32,
            maxWidth: 600,
            width: '90%',
            maxHeight: '85vh',
            overflow: 'auto',
            boxShadow: '0 25px 50px rgba(0,0,0,0.3)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 8,
            }}
          >
            <span style={{ fontSize: 28 }}>📋</span>
            <h2
              style={{
                fontSize: 24,
                fontWeight: 700,
                color: '#2c3e50',
                margin: 0,
              }}
            >
              Mapear Colunas
            </h2>
          </div>
          <p style={{ marginBottom: 24, fontSize: 14, color: '#7f8c8d' }}>
            Selecione qual coluna corresponde a cada informação do colaborador:
          </p>

          {[
            { key: 'codigo', label: '🔢 Código', default: 0 },
            { key: 'nome', label: '👤 Nome Completo', default: 1 },
            { key: 'admissao', label: '📅 Data de Admissão', default: 2 },
            { key: 'nascimento', label: '🎂 Data de Nascimento', default: 3 },
            { key: 'cargo', label: '💼 Cargo', default: 6 },
            { key: 'departamento', label: '🏢 Departamento', default: 7 },
            {
              key: 'regime',
              label: '⚓ Regime (OFFSHORE/ONSHORE)',
              default: 8,
            },
            { key: 'email', label: '📧 E-mail', default: 10 },
          ].map(({ key, label }) => (
            <div key={key} style={{ marginBottom: 16 }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                {label}
              </label>
              <select
                value={columnMapping[key as keyof typeof columnMapping]}
                onChange={(e) =>
                  setColumnMapping({
                    ...columnMapping,
                    [key]: parseInt(e.target.value),
                  })
                }
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                  background: '#f8f9fa',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                }}
              >
                {fileData.headers.map((h: any, i: number) => (
                  <option key={i} value={i}>
                    {i}: {String(h || `Coluna ${String.fromCharCode(65 + i)}`)}
                  </option>
                ))}
              </select>
            </div>
          ))}

          <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
            <button
              onClick={processImport}
              style={{
                flex: 1,
                padding: '14px',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'transform 0.2s',
              }}
            >
              ✅ Confirmar Importação
            </button>
            <button
              onClick={() => {
                setShowMapping(false);
                setFileData(null);
              }}
              style={{
                flex: 1,
                padding: '14px',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: 12,
                fontSize: 14,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              ❌ Cancelar
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          height: '400px',
        }}
      >
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>⏳</div>
          <p>Carregando colaboradores...</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <MappingModal />

      {/* Header principal */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 28,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 26,
              fontWeight: 700,
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              backgroundClip: 'text',
              WebkitBackgroundClip: 'text',
              color: 'transparent',
              margin: 0,
            }}
          >
            👥 COLABORADORES
          </h1>
          <p style={{ fontSize: 14, color: '#7f8c8d', marginTop: 4 }}>
            Gestão completa do quadro de funcionários
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <label
            style={{
              background: 'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 50,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 14,
              fontWeight: 600,
              boxShadow: '0 4px 15px rgba(39,174,96,0.3)',
              transition: 'transform 0.2s',
            }}
          >
            <span style={{ fontSize: 18 }}>📂</span>
            {importing ? 'Importando...' : 'Importar Planilha'}
            <input
              type="file"
              accept=".xlsx,.xls,.csv"
              onChange={handleFileUpload}
              style={{ display: 'none' }}
              disabled={importing}
            />
          </label>
          <button
            onClick={() => setShowEmployeeForm(!showEmployeeForm)}
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '12px 24px',
              borderRadius: 50,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              fontSize: 14,
              fontWeight: 600,
              border: 'none',
              boxShadow: '0 4px 15px rgba(102,126,234,0.3)',
              transition: 'transform 0.2s',
            }}
          >
            <span style={{ fontSize: 18 }}>➕</span>
            {showEmployeeForm ? 'Fechar Formulário' : 'Novo Colaborador'}
          </button>
        </div>
      </div>

      {errorMessage && (
        <div
          style={{
            background: '#fee',
            border: '1px solid #fcc',
            borderRadius: 12,
            padding: 16,
            marginBottom: 20,
            color: '#c0392b',
            fontSize: 14,
          }}
        >
          ⚠️ {errorMessage}
        </div>
      )}

      {/* Cards de estatísticas */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
          gap: 20,
          marginBottom: 28,
        }}
      >
        <div
          style={{
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            borderRadius: 20,
            padding: 24,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -20,
              right: -20,
              fontSize: 80,
              opacity: 0.1,
            }}
          >
            👥
          </div>
          <div style={{ fontSize: 42, fontWeight: 700, marginBottom: 4 }}>
            {employees.length}
          </div>
          <div style={{ fontSize: 14, opacity: 0.9 }}>
            Total de Colaboradores
          </div>
        </div>
        <div
          style={{
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            borderRadius: 20,
            padding: 24,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -20,
              right: -20,
              fontSize: 80,
              opacity: 0.1,
            }}
          >
            🌊
          </div>
          <div style={{ fontSize: 42, fontWeight: 700, marginBottom: 4 }}>
            {totalOffshore}
          </div>
          <div style={{ fontSize: 14, opacity: 0.9 }}>Offshore</div>
        </div>
        <div
          style={{
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            borderRadius: 20,
            padding: 24,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -20,
              right: -20,
              fontSize: 80,
              opacity: 0.1,
            }}
          >
            🏢
          </div>
          <div style={{ fontSize: 42, fontWeight: 700, marginBottom: 4 }}>
            {totalOnshore}
          </div>
          <div style={{ fontSize: 14, opacity: 0.9 }}>Onshore</div>
        </div>
        <div
          style={{
            background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
            borderRadius: 20,
            padding: 24,
            color: 'white',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              position: 'absolute',
              top: -20,
              right: -20,
              fontSize: 80,
              opacity: 0.1,
            }}
          >
            📅
          </div>
          <div style={{ fontSize: 42, fontWeight: 700, marginBottom: 4 }}>
            {
              new Set(
                employees
                  .map((e: any) => e.admissao?.split('-')[0])
                  .filter(Boolean)
              ).size
            }
          </div>
          <div style={{ fontSize: 14, opacity: 0.9 }}>Anos de admissão</div>
        </div>
      </div>

      {/* Formulário de cadastro */}
      {showEmployeeForm && (
        <div
          style={{
            background: 'white',
            borderRadius: 24,
            padding: 32,
            marginBottom: 28,
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 24,
            }}
          >
            <span style={{ fontSize: 28 }}>📝</span>
            <div>
              <h2
                style={{
                  fontSize: 20,
                  fontWeight: 700,
                  color: '#2c3e50',
                  margin: 0,
                }}
              >
                Cadastrar Novo Colaborador
              </h2>
              <p style={{ fontSize: 13, color: '#7f8c8d', marginTop: 4 }}>
                Preencha todas as informações abaixo
              </p>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: 20,
            }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                CÓDIGO <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Ex: 001"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.codigo}
                onChange={(e) =>
                  setNewEmployee({ ...newEmployee, codigo: e.target.value })
                }
              />
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                NOME COMPLETO <span style={{ color: '#e74c3c' }}>*</span>
              </label>
              <input
                type="text"
                placeholder="Digite o nome completo"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.nome}
                onChange={(e) =>
                  setNewEmployee({ ...newEmployee, nome: e.target.value })
                }
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                CPF
              </label>
              <input
                type="text"
                placeholder="000.000.000-00"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.cpf}
                onChange={(e) =>
                  setNewEmployee({ ...newEmployee, cpf: e.target.value })
                }
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                DATA DE ADMISSÃO
              </label>
              <input
                type="date"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.admissao}
                onChange={(e) =>
                  setNewEmployee({ ...newEmployee, admissao: e.target.value })
                }
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                DATA DE NASCIMENTO
              </label>
              <input
                type="date"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.data_nascimento}
                onChange={(e) =>
                  setNewEmployee({
                    ...newEmployee,
                    data_nascimento: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                CARGO
              </label>
              <input
                type="text"
                placeholder="Ex: Mergulhador"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.cargo}
                onChange={(e) =>
                  setNewEmployee({ ...newEmployee, cargo: e.target.value })
                }
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                DEPARTAMENTO
              </label>
              <input
                type="text"
                placeholder="Ex: Operações"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.departamento}
                onChange={(e) =>
                  setNewEmployee({
                    ...newEmployee,
                    departamento: e.target.value,
                  })
                }
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                REGIME
              </label>
              <div style={{ display: 'flex', gap: 12 }}>
                <button
                  type="button"
                  onClick={() =>
                    setNewEmployee({ ...newEmployee, regime: 'offshore' })
                  }
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: 10,
                    border: '1px solid #e0e0e0',
                    background:
                      newEmployee.regime === 'offshore'
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : '#f8f9fa',
                    color:
                      newEmployee.regime === 'offshore' ? 'white' : '#34495e',
                    cursor: 'pointer',
                    fontWeight: 500,
                  }}
                >
                  🌊 OFFSHORE
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setNewEmployee({ ...newEmployee, regime: 'onshore' })
                  }
                  style={{
                    flex: 1,
                    padding: '12px',
                    borderRadius: 10,
                    border: '1px solid #e0e0e0',
                    background:
                      newEmployee.regime === 'onshore'
                        ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
                        : '#f8f9fa',
                    color:
                      newEmployee.regime === 'onshore' ? 'white' : '#34495e',
                    cursor: 'pointer',
                    fontWeight: 500,
                  }}
                >
                  🏢 ONSHORE
                </button>
              </div>
            </div>
            <div style={{ gridColumn: 'span 2' }}>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                E-MAIL
              </label>
              <input
                type="email"
                placeholder="colaborador@empresa.com"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: 10,
                  border: '1px solid #e0e0e0',
                  fontSize: 14,
                }}
                value={newEmployee.email}
                onChange={(e) =>
                  setNewEmployee({ ...newEmployee, email: e.target.value })
                }
              />
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 12,
              marginTop: 28,
              paddingTop: 20,
              borderTop: '1px solid #ecf0f1',
            }}
          >
            <button
              onClick={() => setShowEmployeeForm(false)}
              style={{
                padding: '12px 24px',
                borderRadius: 10,
                border: '1px solid #ddd',
                background: '#f8f9fa',
                color: '#7f8c8d',
                cursor: 'pointer',
                fontWeight: 500,
              }}
            >
              Cancelar
            </button>
            <button
              onClick={addEmployee}
              style={{
                padding: '12px 28px',
                borderRadius: 10,
                border: 'none',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                color: 'white',
                cursor: 'pointer',
                fontWeight: 600,
              }}
            >
              ✅ Salvar Colaborador
            </button>
          </div>
        </div>
      )}

      {/* Tabela de colaboradores */}
      <div
        style={{
          background: 'white',
          borderRadius: 24,
          overflow: 'hidden',
          boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
        }}
      >
        <div
          style={{
            padding: '20px 24px',
            borderBottom: '1px solid #ecf0f1',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ fontSize: 20 }}>📋</span>
            <h3
              style={{
                fontSize: 16,
                fontWeight: 600,
                color: '#2c3e50',
                margin: 0,
              }}
            >
              LISTA DE COLABORADORES
            </h3>
          </div>
          <div style={{ display: 'flex', gap: 16 }}>
            <div style={{ fontSize: 13, color: '#7f8c8d' }}>
              👥 Total:{' '}
              <strong style={{ color: '#2c3e50' }}>{employees.length}</strong>
            </div>
            <div style={{ fontSize: 13, color: '#7f8c8d' }}>
              🌊 Offshore:{' '}
              <strong style={{ color: '#3498db' }}>{totalOffshore}</strong>
            </div>
            <div style={{ fontSize: 13, color: '#7f8c8d' }}>
              🏢 Onshore:{' '}
              <strong style={{ color: '#2ecc71' }}>{totalOnshore}</strong>
            </div>
          </div>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr
                style={{
                  background: '#f8f9fa',
                  borderBottom: '2px solid #ecf0f1',
                }}
              >
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Código
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Nome
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Cargo
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Departamento
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Regime
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  E-mail
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Admissão
                </th>
                <th
                  style={{
                    padding: '14px 16px',
                    textAlign: 'left',
                    fontSize: 12,
                    fontWeight: 600,
                    color: '#2c3e50',
                  }}
                >
                  Ações
                </th>
              </tr>
            </thead>
            <tbody>
              {employees.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    style={{
                      padding: '60px 20px',
                      textAlign: 'center',
                      color: '#95a5a6',
                      background: '#fafafa',
                    }}
                  >
                    <span
                      style={{
                        fontSize: 48,
                        display: 'block',
                        marginBottom: 16,
                      }}
                    >
                      👥
                    </span>
                    Nenhum colaborador cadastrado. Importe uma planilha ou
                    clique em "Novo Colaborador".
                  </td>
                </tr>
              ) : (
                employees.map((emp: any, idx: number) => (
                  <tr
                    key={emp.id}
                    style={{
                      borderBottom: '1px solid #ecf0f1',
                      transition: 'background 0.2s',
                      background: idx % 2 === 0 ? '#fff' : '#fafafa',
                    }}
                  >
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      {emp.codigo}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#34495e',
                      }}
                    >
                      {emp.nome}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#7f8c8d',
                      }}
                    >
                      {emp.cargo || '-'}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#7f8c8d',
                      }}
                    >
                      {emp.departamento || '-'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <span
                        style={{
                          display: 'inline-block',
                          padding: '4px 12px',
                          borderRadius: 20,
                          fontSize: 11,
                          fontWeight: 600,
                          background:
                            emp.regime === 'offshore'
                              ? 'linear-gradient(135deg, #667eea20 0%, #764ba220 100%)'
                              : '#e8f5e9',
                          color:
                            emp.regime === 'offshore' ? '#667eea' : '#2ecc71',
                        }}
                      >
                        {emp.regime === 'offshore'
                          ? '🌊 OFFSHORE'
                          : '🏢 ONSHORE'}
                      </span>
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 12,
                        color: '#7f8c8d',
                      }}
                    >
                      {emp.email || '-'}
                    </td>
                    <td
                      style={{
                        padding: '14px 16px',
                        fontSize: 13,
                        color: '#7f8c8d',
                      }}
                    >
                      {emp.admissao || '-'}
                    </td>
                    <td style={{ padding: '14px 16px' }}>
                      <button
                        onClick={() => deleteEmployee(emp.id)}
                        style={{
                          padding: '6px 14px',
                          borderRadius: 20,
                          border: 'none',
                          background: '#fee',
                          color: '#e74c3c',
                          cursor: 'pointer',
                          fontSize: 12,
                          fontWeight: 500,
                          transition: 'all 0.2s',
                        }}
                      >
                        🗑️ Excluir
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
