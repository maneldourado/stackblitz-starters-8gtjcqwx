// app/IMCModule.tsx
'use client';

import { useState, useMemo, useEffect } from 'react';
import * as XLSX from 'xlsx';
import { supabase } from './lib/supabase';

interface IMCModuleProps {
  employees: any[];
  calculateBMI: (weight: number, height: number) => number;
  getBMIClassification: (bmi: number) => string;
  styles: any;
}

export default function IMCModule({
  employees: initialEmployees,
  calculateBMI,
  getBMIClassification,
  styles,
}: IMCModuleProps) {
  const [employees, setEmployees] = useState<any[]>([]);
  const [colaboradores, setColaboradores] = useState<any[]>([]);
  const [colaboradoresFiltrados, setColaboradoresFiltrados] = useState<any[]>(
    []
  );
  const [importing, setImporting] = useState(false);
  const [showMapping, setShowMapping] = useState(false);
  const [showManualModal, setShowManualModal] = useState(false);
  const [fileData, setFileData] = useState<any>(null);
  const [selectedYear, setSelectedYear] = useState<number>(
    new Date().getFullYear()
  );

  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchColaborador, setSearchColaborador] = useState('');
  const [manualRecord, setManualRecord] = useState({
    colaboradorId: '',
    colaboradorNome: '',
    colaboradorCodigo: '',
    frenteServico: '',
    peso: '',
    altura: '',
    data: new Date().toISOString().split('T')[0],
  });
  const [columnMapping, setColumnMapping] = useState({
    codigo: 0,
    data: 1,
    peso: 3,
    altura: 4,
    empresa: 8,
  });

  // Carregar dados do Supabase com PAGINAÇÃO
  const loadFromSupabase = async () => {
    setLoading(true);
    try {
      let allData: any[] = [];
      let page = 0;
      const pageSize = 1000;
      let hasMore = true;

      console.log('🔄 Carregando registros IMC com paginação...');

      while (hasMore) {
        const { data, error } = await supabase
          .from('imc_records')
          .select('*')
          .range(page * pageSize, (page + 1) * pageSize - 1);

        if (error) throw error;

        if (data && data.length > 0) {
          allData = [...allData, ...data];
          console.log(
            `✅ Página ${page + 1}: ${data.length} registros (Total: ${
              allData.length
            })`
          );
          page++;
          hasMore = data.length === pageSize;
        } else {
          hasMore = false;
        }
      }

      console.log('📊 Total carregado (paginado):', allData.length);

      if (allData.length > 0) {
        const formattedData = allData.map((record: any) => ({
          id: record.id,
          codigo: record.codigo,
          dataRaw: record.data_raw,
          dataStr: record.data_str,
          ano: record.ano,
          mes: record.mes,
          mesNome: record.mes_nome,
          weight: record.peso,
          height: record.altura,
          company: record.empresa || record.frente_servico || '-',
        }));

        setEmployees(formattedData);

        const anos = [
          ...new Set(
            formattedData.filter((e: any) => e.ano > 0).map((e: any) => e.ano)
          ),
        ];
        if (anos.length > 0) {
          setSelectedYear(Math.max(...anos));
        }
      } else {
        setEmployees([]);
      }
    } catch (error) {
      console.error('Erro ao carregar do Supabase:', error);
    } finally {
      setLoading(false);
    }
  };

  // Carregar colaboradores da tabela colaboradores
  const loadColaboradores = async () => {
    try {
      const { data, error } = await supabase
        .from('colaboradores')
        .select('id, codigo, nome, altura, peso');

      if (error) throw error;

      if (data) {
        setColaboradores(data);
        setColaboradoresFiltrados(data);
      }
    } catch (error) {
      console.error('Erro ao carregar colaboradores:', error);
    }
  };

  useEffect(() => {
    loadFromSupabase();
    loadColaboradores();
  }, []);

  // Filtrar colaboradores pela busca
  useEffect(() => {
    if (searchColaborador.trim() === '') {
      setColaboradoresFiltrados(colaboradores);
    } else {
      const filtered = colaboradores.filter(
        (col) =>
          col.nome?.toLowerCase().includes(searchColaborador.toLowerCase()) ||
          col.codigo?.toLowerCase().includes(searchColaborador.toLowerCase())
      );
      setColaboradoresFiltrados(filtered);
    }
  }, [searchColaborador, colaboradores]);

  // Salvar registro manual de IMC
  const saveManualRecord = async () => {
    if (
      !manualRecord.colaboradorId ||
      !manualRecord.peso ||
      !manualRecord.altura
    ) {
      alert('Preencha todos os campos obrigatórios!');
      return;
    }

    const peso = parseFloat(manualRecord.peso);
    const altura = parseFloat(manualRecord.altura);

    if (isNaN(peso) || isNaN(altura) || peso <= 0 || altura <= 0) {
      alert('Peso e altura devem ser números válidos maiores que zero!');
      return;
    }

    const data = new Date(manualRecord.data);
    if (isNaN(data.getTime())) {
      alert('Data inválida!');
      return;
    }

    const meses = [
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ];
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = data.getMonth() + 1;
    const mesNome = meses[data.getMonth()];
    const ano = data.getFullYear();
    const dataStr = `${dia}/${String(mes).padStart(2, '0')}/${ano}`;

    const newRecord = {
      codigo: manualRecord.colaboradorCodigo,
      data_raw: data,
      data_str: dataStr,
      ano: ano,
      mes: data.getMonth(),
      mes_nome: mesNome,
      peso: peso,
      altura: altura,
      empresa: manualRecord.frenteServico || '-',
    };

    try {
      setSaving(true);
      const { error } = await supabase.from('imc_records').insert([newRecord]);

      if (error) throw error;

      alert('Registro de IMC adicionado com sucesso!');
      setShowManualModal(false);
      setManualRecord({
        colaboradorId: '',
        colaboradorNome: '',
        colaboradorCodigo: '',
        frenteServico: '',
        peso: '',
        altura: '',
        data: new Date().toISOString().split('T')[0],
      });
      setSearchColaborador('');
      await loadFromSupabase();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar o registro');
    } finally {
      setSaving(false);
    }
  };

  const handleColaboradorSelect = (colaboradorId: string) => {
    const selected = colaboradores.find((c) => c.id === colaboradorId);
    if (selected) {
      setManualRecord({
        ...manualRecord,
        colaboradorId: selected.id,
        colaboradorNome: selected.nome,
        colaboradorCodigo: selected.codigo,
        altura: selected.altura?.toString() || '',
        peso: selected.peso?.toString() || '',
      });
      setSearchColaborador('');
    }
  };

  const saveToSupabase = async (novosRegistros: any[]) => {
    if (novosRegistros.length === 0) return;
    setSaving(true);
    try {
      const batchSize = 500;
      for (let i = 0; i < novosRegistros.length; i += batchSize) {
        const batch = novosRegistros.slice(i, i + batchSize);
        const recordsToSave = batch.map((record) => ({
          codigo: record.codigo,
          data_raw: record.dataRaw,
          data_str: record.dataStr,
          ano: record.ano,
          mes: record.mes,
          mes_nome: record.mesNome,
          peso: record.weight,
          altura: record.height,
          empresa: record.company,
        }));

        const { error } = await supabase
          .from('imc_records')
          .insert(recordsToSave);
        if (error) throw error;
      }
    } catch (error) {
      console.error('Erro ao salvar no Supabase:', error);
      throw error;
    } finally {
      setSaving(false);
    }
  };

  const parseData = (
    value: any
  ): { dataStr: string; ano: number; mes: number; mesNome: string } | null => {
    if (!value) return null;
    let data: Date | null = null;
    if (typeof value === 'number') {
      try {
        const dateCode = XLSX.SSF.parse_date_code(value);
        if (dateCode) data = new Date(dateCode.y, dateCode.m - 1, dateCode.d);
      } catch (e) {}
    }
    if (typeof value === 'string' && !data) {
      data = new Date(value);
      if (isNaN(data.getTime())) data = null;
    }
    if (value instanceof Date && !data) data = value;
    if (!data && value && typeof value === 'object' && value.v) {
      data = new Date(value.v);
      if (isNaN(data.getTime())) data = null;
    }
    if (!data || isNaN(data.getTime())) return null;
    const meses = [
      'Jan',
      'Fev',
      'Mar',
      'Abr',
      'Mai',
      'Jun',
      'Jul',
      'Ago',
      'Set',
      'Out',
      'Nov',
      'Dez',
    ];
    const dia = String(data.getDate()).padStart(2, '0');
    const mes = data.getMonth() + 1;
    const mesNome = meses[data.getMonth()];
    const ano = data.getFullYear();
    return {
      dataStr: `${dia}/${String(mes).padStart(2, '0')}/${ano}`,
      ano,
      mes: data.getMonth(),
      mesNome,
    };
  };

  const toSafeString = (value: any): string => {
    if (value === undefined || value === null) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number') return value.toString();
    if (value instanceof Date) return value.toLocaleDateString('pt-BR');
    if (value && typeof value === 'object' && value.v !== undefined)
      return String(value.v);
    return String(value);
  };

  const toNumber = (value: any): number => {
    if (value === undefined || value === null) return 0;
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const num = parseFloat(value.replace(',', '.'));
      return isNaN(num) ? 0 : num;
    }
    if (value && typeof value === 'object' && value.v !== undefined) {
      const num = parseFloat(String(value.v).replace(',', '.'));
      return isNaN(num) ? 0 : num;
    }
    return 0;
  };

  const extractEmployee = (
    row: any,
    idx: number,
    map: typeof columnMapping
  ) => {
    const codigo = toSafeString(row[map.codigo]);
    const dataRaw = row[map.data];
    const dataInfo = parseData(dataRaw);
    const peso = toNumber(row[map.peso]);
    const altura = toNumber(row[map.altura]);
    const empresa = toSafeString(row[map.empresa]);
    if (peso === 0 || altura === 0) return null;
    if (!dataInfo) return null;
    return {
      id: `${Date.now()}_${idx}_${Math.random()}`,
      codigo: codigo || `EMP-${idx}`,
      dataRaw: dataRaw,
      dataStr: dataInfo.dataStr,
      ano: dataInfo.ano,
      mes: dataInfo.mes,
      mesNome: dataInfo.mesNome,
      weight: peso,
      height: altura,
      company: empresa || '-',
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
      console.log(`📄 Total de linhas na planilha: ${json.length - 1}`);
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
    const anosCount: Record<number, number> = {};
    for (let i = 0; i < rows.length; i++) {
      const emp = extractEmployee(rows[i], i, columnMapping);
      if (emp) {
        novos.push(emp);
        anosCount[emp.ano] = (anosCount[emp.ano] || 0) + 1;
      }
    }
    console.log('📊 Distribuição por ano (extraída):', anosCount);
    console.log(`✅ Registros válidos extraídos: ${novos.length}`);
    alert(
      `Extraídos ${novos.length} registros.\nDistribuição: ${JSON.stringify(
        anosCount
      )}`
    );
    if (novos.length === 0) {
      alert(
        'Nenhum registro válido encontrado. Verifique o mapeamento das colunas.'
      );
      return;
    }
    try {
      const { error: deleteError } = await supabase
        .from('imc_records')
        .delete()
        .neq('id', 0);
      if (deleteError) throw deleteError;
      console.log('🗑️ Tabela limpa');
      await saveToSupabase(novos);
      await loadFromSupabase();
      alert(`${novos.length} registros importados com sucesso!`);
    } catch (error) {
      console.error('Erro ao importar:', error);
      alert(`Erro ao salvar: ${(error as Error).message}`);
    }
    setShowMapping(false);
    setFileData(null);
  };

  const getPeso = (e: any) => e?.weight || 0;
  const getAlturaM = (e: any) => {
    const a = e?.height || 0;
    return a > 3 ? a / 100 : a;
  };
  const getIMC = (e: any) => {
    const p = getPeso(e),
      a = getAlturaM(e);
    return p && a ? calculateBMI(p, a) : 0;
  };
  const temDados = (e: any) => getIMC(e) > 0;

  const employeesByYearAndMonth = useMemo(() => {
    let filtered = employees.filter(
      (e) => e.ano === selectedYear && temDados(e)
    );
    if (selectedMonth !== null) {
      filtered = filtered.filter((e) => e.mes === selectedMonth);
    }
    return filtered;
  }, [employees, selectedYear, selectedMonth]);

  const anosDisponiveis = useMemo(() => {
    const anos = [
      ...new Set(employees.filter((e) => e.ano > 0).map((e) => e.ano)),
    ];
    return anos.sort((a, b) => b - a);
  }, [employees]);

  const contarMesesPorAno = () => {
    const cont = new Array(12).fill(0);
    const employeesByYear = employees.filter(
      (e) => e.ano === selectedYear && temDados(e)
    );
    employeesByYear.forEach((e) => {
      if (e.mes >= 0 && e.mes < 12) cont[e.mes]++;
    });
    return cont;
  };

  const fichasMesAno = contarMesesPorAno();
  const meses = [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez',
  ];
  const maxFichas = Math.max(...fichasMesAno, 1);

  const mesMaisRecente = useMemo(() => {
    const employeesComData = employees.filter(
      (e) => e.ano > 0 && e.mes >= 0 && temDados(e)
    );
    if (employeesComData.length === 0) return null;
    const maisRecente = employeesComData.reduce((latest, current) => {
      if (current.ano > latest.ano) return current;
      if (current.ano === latest.ano && current.mes > latest.mes)
        return current;
      return latest;
    });
    return { mesNome: meses[maisRecente.mes], ano: maisRecente.ano };
  }, [employees]);

  const aptosMesRecente = useMemo(() => {
    if (!mesMaisRecente) return 0;
    const mesIndex = meses.findIndex((m) => m === mesMaisRecente.mesNome);
    return employees.filter((e) => {
      if (!temDados(e)) return false;
      if (e.ano !== mesMaisRecente.ano) return false;
      if (e.mes !== mesIndex) return false;
      const imc = getIMC(e);
      return imc >= 18.5 && imc < 30;
    }).length;
  }, [employees, mesMaisRecente]);

  const total = employees.filter((e) => temDados(e)).length;
  const acima = employees.filter(
    (e) => getIMC(e) >= 25 && getIMC(e) > 0
  ).length;
  const normal = employees.filter(
    (e) => getIMC(e) >= 18.5 && getIMC(e) < 25
  ).length;
  const abaixo = employees.filter(
    (e) => getIMC(e) < 18.5 && getIMC(e) > 0
  ).length;
  const totalFichas = total;

  const handleMonthClick = (monthIndex: number) => {
    if (selectedMonth === monthIndex) {
      setSelectedMonth(null);
    } else {
      setSelectedMonth(monthIndex);
    }
  };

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
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 28,
            maxWidth: 500,
            width: '90%',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
        >
          <h2 style={{ marginBottom: 8, fontSize: 24, color: '#2c3e50' }}>
            📋 Mapear Colunas
          </h2>
          <p style={{ marginBottom: 24, fontSize: 14, color: '#7f8c8d' }}>
            Selecione qual coluna corresponde a cada informação:
          </p>
          {[
            { key: 'codigo', label: '🔢 Código' },
            { key: 'data', label: '📅 Data' },
            { key: 'peso', label: '⚖️ Peso (kg)' },
            { key: 'altura', label: '📏 Altura (cm)' },
            { key: 'empresa', label: '🏢 Empresa / Frente Serviço' },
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
                  borderRadius: 8,
                  border: '1px solid #ddd',
                  fontSize: 14,
                  background: '#f8f9fa',
                  cursor: 'pointer',
                }}
              >
                {fileData.headers.map((h: any, i: number) => (
                  <option key={i} value={i}>
                    {i}: {String(h || `Coluna ${String.fromCharCode(65 + i)}`)}
                  </option>
                ))}
              </select>
              {key === 'data' && (
                <p style={{ fontSize: 12, color: '#e67e22', marginTop: 4 }}>
                  💡 Esta coluna será usada para extrair mês e ano
                </p>
              )}
            </div>
          ))}
          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button
              onClick={processImport}
              disabled={saving}
              style={{
                flex: 1,
                padding: '12px',
                background: saving ? '#95a5a6' : '#3498db',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor: saving ? 'not-allowed' : 'pointer',
              }}
            >
              {saving ? '💾 Salvando...' : '✅ Confirmar Importação'}
            </button>
            <button
              onClick={() => {
                setShowMapping(false);
                setFileData(null);
              }}
              style={{
                flex: 1,
                padding: '12px',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: 8,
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

  // Substitua APENAS o ManualModal por este código:

  const ManualModal = () => {
    if (!showManualModal) return null;
    return (
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          zIndex: 1000,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            setShowManualModal(false);
            setSearchColaborador('');
          }
        }}
      >
        <div
          style={{
            background: 'white',
            borderRadius: 16,
            padding: 28,
            maxWidth: 550,
            width: '90%',
            maxHeight: '85vh',
            overflowY: 'auto',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}
        >
          <h2 style={{ marginBottom: 8, fontSize: 24, color: '#2c3e50' }}>
            ➕ Lançar IMC Manual
          </h2>
          <p style={{ marginBottom: 24, fontSize: 14, color: '#7f8c8d' }}>
            Selecione um colaborador e informe os dados:
          </p>

          {/* Busca de colaborador */}
          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                marginBottom: 6,
                fontWeight: 600,
                color: '#34495e',
              }}
            >
              🔍 Buscar Colaborador
            </label>
            <input
              type="text"
              placeholder="Digite nome ou código..."
              value={searchColaborador}
              onChange={(e) => setSearchColaborador(e.target.value)}
              autoComplete="off"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid #ddd',
                fontSize: 14,
                marginBottom: 8,
              }}
            />
            <div
              style={{
                maxHeight: 200,
                overflowY: 'auto',
                border: '1px solid #eee',
                borderRadius: 8,
              }}
            >
              {colaboradoresFiltrados.length === 0 ? (
                <div
                  style={{ padding: 20, textAlign: 'center', color: '#999' }}
                >
                  {searchColaborador
                    ? 'Nenhum colaborador encontrado'
                    : 'Digite para buscar'}
                </div>
              ) : (
                colaboradoresFiltrados.map((col) => (
                  <div
                    key={col.id}
                    onClick={() => handleColaboradorSelect(col.id)}
                    style={{
                      padding: '10px 12px',
                      cursor: 'pointer',
                      borderBottom: '1px solid #f0f0f0',
                      background:
                        manualRecord.colaboradorId === col.id
                          ? '#e6f3f9'
                          : 'white',
                      transition: 'background 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      if (manualRecord.colaboradorId !== col.id) {
                        e.currentTarget.style.background = '#f5f5f5';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (manualRecord.colaboradorId !== col.id) {
                        e.currentTarget.style.background = 'white';
                      }
                    }}
                  >
                    <div style={{ fontWeight: 500 }}>{col.nome}</div>
                    <div style={{ fontSize: 12, color: '#666' }}>
                      Código: {col.codigo}
                    </div>
                    {col.altura && (
                      <div style={{ fontSize: 11, color: '#999' }}>
                        Altura cadastrada: {col.altura} cm
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Informações do colaborador selecionado */}
          {manualRecord.colaboradorNome && (
            <div
              style={{
                marginBottom: 16,
                padding: 12,
                background: '#e6f3f9',
                borderRadius: 8,
              }}
            >
              <span style={{ fontSize: 13, color: '#2c7da0' }}>
                ✅ Colaborador selecionado:{' '}
                <strong>{manualRecord.colaboradorNome}</strong> (Cód:{' '}
                {manualRecord.colaboradorCodigo})
              </span>
            </div>
          )}

          <div style={{ marginBottom: 16 }}>
            <label
              style={{
                display: 'block',
                marginBottom: 6,
                fontWeight: 600,
                color: '#34495e',
              }}
            >
              📅 Data da Medição
            </label>
            <input
              type="date"
              value={manualRecord.data}
              onChange={(e) =>
                setManualRecord({ ...manualRecord, data: e.target.value })
              }
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid #ddd',
                fontSize: 14,
              }}
            />
          </div>

          <div
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}
          >
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                ⚖️ Peso (kg)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ex: 75.5"
                value={manualRecord.peso}
                onChange={(e) =>
                  setManualRecord({ ...manualRecord, peso: e.target.value })
                }
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #ddd',
                  fontSize: 14,
                }}
              />
            </div>
            <div>
              <label
                style={{
                  display: 'block',
                  marginBottom: 6,
                  fontWeight: 600,
                  color: '#34495e',
                }}
              >
                📏 Altura (cm)
              </label>
              <input
                type="number"
                step="0.1"
                placeholder="Ex: 175"
                value={manualRecord.altura}
                onChange={(e) =>
                  setManualRecord({ ...manualRecord, altura: e.target.value })
                }
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 8,
                  border: '1px solid #ddd',
                  fontSize: 14,
                }}
              />
            </div>
          </div>

          <div style={{ marginTop: 16 }}>
            <label
              style={{
                display: 'block',
                marginBottom: 6,
                fontWeight: 600,
                color: '#34495e',
              }}
            >
              🏢 Frente de Serviço / Empresa
            </label>
            <input
              type="text"
              placeholder="Ex: SM Continental, MER, etc."
              value={manualRecord.frenteServico}
              onChange={(e) =>
                setManualRecord({
                  ...manualRecord,
                  frenteServico: e.target.value,
                })
              }
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 8,
                border: '1px solid #ddd',
                fontSize: 14,
              }}
            />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button
              onClick={saveManualRecord}
              disabled={saving || !manualRecord.colaboradorId}
              style={{
                flex: 1,
                padding: '12px',
                background:
                  saving || !manualRecord.colaboradorId ? '#95a5a6' : '#27ae60',
                color: 'white',
                border: 'none',
                borderRadius: 8,
                fontSize: 14,
                fontWeight: 600,
                cursor:
                  saving || !manualRecord.colaboradorId
                    ? 'not-allowed'
                    : 'pointer',
              }}
            >
              {saving ? '💾 Salvando...' : '✅ Salvar IMC'}
            </button>
            <button
              onClick={() => {
                setShowManualModal(false);
                setSearchColaborador('');
                setManualRecord({
                  colaboradorId: '',
                  colaboradorNome: '',
                  colaboradorCodigo: '',
                  frenteServico: '',
                  peso: '',
                  altura: '',
                  data: new Date().toISOString().split('T')[0],
                });
              }}
              style={{
                flex: 1,
                padding: '12px',
                background: '#e74c3c',
                color: 'white',
                border: 'none',
                borderRadius: 8,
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
      <div style={{ textAlign: 'center', padding: '50px' }}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>⏳</div>
        <p>Carregando dados...</p>
      </div>
    );
  }

  return (
    <div style={styles.imcContainer}>
      <MappingModal />
      <ManualModal />

      {selectedMonth !== null && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            marginBottom: 10,
          }}
        >
          <button
            onClick={() => setSelectedMonth(null)}
            style={{
              background: '#6c757d',
              color: 'white',
              border: 'none',
              borderRadius: 20,
              padding: '5px 15px',
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            🔄 Limpar Filtro ({meses[selectedMonth]})
          </button>
        </div>
      )}

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 20,
              fontWeight: 600,
              color: '#2c3e50',
              margin: 0,
            }}
          >
            📊 Módulo IMC
          </h1>
          <p style={{ fontSize: 14, color: '#7f8c8d', margin: '4px 0 0 0' }}>
            Gestão de saúde ocupacional
          </p>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button
            onClick={() => setShowManualModal(true)}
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
              border: 'none',
              boxShadow: '0 4px 15px rgba(39,174,96,0.3)',
            }}
          >
            <span style={{ fontSize: 18 }}>➕</span>
            Lançar IMC Manual
          </button>
          <label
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
              boxShadow: '0 4px 15px rgba(102,126,234,0.3)',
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
        </div>
      </div>

      {employees.length === 0 && !showMapping && (
        <div
          style={{
            textAlign: 'center',
            padding: '80px 20px',
            background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
            borderRadius: 24,
            marginBottom: 20,
          }}
        >
          <span style={{ fontSize: 64, display: 'block', marginBottom: 16 }}>
            📊
          </span>
          <h2 style={{ color: '#2c3e50', marginBottom: 8 }}>
            Nenhum dado carregado
          </h2>
          <p style={{ color: '#7f8c8d', marginBottom: 16 }}>
            Clique no botão "Importar Planilha" ou "Lançar IMC Manual" para
            começar
          </p>
        </div>
      )}

      {employees.length > 0 && (
        <>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: 20,
              marginBottom: 24,
            }}
          >
            <div
              style={{
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                borderRadius: 16,
                padding: 20,
                color: 'white',
                boxShadow: '0 10px 40px rgba(102,126,234,0.3)',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 700 }}>{total}</div>
              <div style={{ fontSize: 14, opacity: 0.9 }}>
                Total de Colaboradores
              </div>
            </div>
            <div
              style={{
                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                borderRadius: 16,
                padding: 20,
                color: 'white',
                boxShadow: '0 10px 40px rgba(240,147,251,0.3)',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 700 }}>{acima}</div>
              <div style={{ fontSize: 14, opacity: 0.9 }}>Acima do Peso</div>
            </div>
            <div
              style={{
                background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                borderRadius: 16,
                padding: 20,
                color: 'white',
                boxShadow: '0 10px 40px rgba(79,172,254,0.3)',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 700 }}>{normal}</div>
              <div style={{ fontSize: 14, opacity: 0.9 }}>Peso Normal</div>
            </div>
            <div
              style={{
                background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                borderRadius: 16,
                padding: 20,
                color: 'white',
                boxShadow: '0 10px 40px rgba(250,112,154,0.3)',
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 700 }}>{abaixo}</div>
              <div style={{ fontSize: 14, opacity: 0.9 }}>Abaixo do Peso</div>
            </div>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 24,
              flexWrap: 'wrap',
              gap: 16,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                background: '#f8f9fa',
                padding: '8px 20px',
                borderRadius: 50,
              }}
            >
              <span style={{ fontSize: 14, color: '#7f8c8d' }}>📅 Ano:</span>
              <select
                value={selectedYear}
                onChange={(e) => {
                  setSelectedYear(parseInt(e.target.value));
                  setSelectedMonth(null);
                }}
                style={{
                  padding: '8px 16px',
                  borderRadius: 30,
                  border: '1px solid #ddd',
                  fontSize: 14,
                  background: 'white',
                  cursor: 'pointer',
                }}
              >
                {anosDisponiveis.map((ano) => (
                  <option key={ano} value={ano}>
                    {ano}
                  </option>
                ))}
              </select>
            </div>

            {mesMaisRecente && (
              <div
                style={{
                  background:
                    'linear-gradient(135deg, #27ae60 0%, #2ecc71 100%)',
                  borderRadius: 50,
                  padding: '8px 24px',
                  color: 'white',
                  boxShadow: '0 4px 15px rgba(39,174,96,0.3)',
                }}
              >
                <span style={{ fontSize: 13, opacity: 0.9 }}>
                  ✅ Aptos em {mesMaisRecente.mesNome}/{mesMaisRecente.ano}:
                </span>
                <span style={{ fontSize: 24, fontWeight: 700, marginLeft: 10 }}>
                  {aptosMesRecente}
                </span>
                <span style={{ fontSize: 13, marginLeft: 5 }}>
                  funcionários
                </span>
              </div>
            )}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
              flexWrap: 'wrap',
            }}
          >
            <h2
              style={{
                fontSize: 18,
                fontWeight: 600,
                color: '#2c3e50',
                margin: 0,
              }}
            >
              📊 N° DE FICHAS CLÍNICAS COM IMC
            </h2>
            <div
              style={{
                background: '#ecf0f1',
                borderRadius: 40,
                padding: '8px 20px',
              }}
            >
              <span style={{ fontSize: 28, fontWeight: 700, color: '#2c3e50' }}>
                {totalFichas}
              </span>
              <span style={{ fontSize: 14, color: '#7f8c8d', marginLeft: 8 }}>
                FICHAS
              </span>
            </div>
          </div>

          <div
            style={{
              background: 'white',
              borderRadius: 20,
              padding: 24,
              marginBottom: 24,
              boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            }}
          >
            <div
              style={{
                fontSize: 16,
                fontWeight: 600,
                marginBottom: 20,
                color: '#34495e',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>📈 FICHAS POR MÊS - {selectedYear}</span>
              {selectedMonth !== null && (
                <span
                  style={{
                    fontSize: 12,
                    color: '#2c7da0',
                    background: '#e6f3f9',
                    padding: '4px 12px',
                    borderRadius: 20,
                  }}
                >
                  Filtrado por: {meses[selectedMonth]}
                </span>
              )}
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-around',
                alignItems: 'flex-end',
                height: 200,
                gap: 8,
              }}
            >
              {meses.map((mes, i) => {
                const valor = fichasMesAno[i];
                const altura =
                  valor > 0 ? Math.min(140, (valor / maxFichas) * 120) : 8;
                const isSelected = selectedMonth === i;
                return (
                  <div
                    key={i}
                    onClick={() => handleMonthClick(i)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      flex: 1,
                      cursor: 'pointer',
                      transition: 'transform 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.05)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                    }}
                  >
                    <div
                      style={{
                        width: '100%',
                        height: 160,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'flex-end',
                      }}
                    >
                      <div
                        style={{
                          height: `${altura}px`,
                          background: `linear-gradient(180deg, ${
                            valor > 0
                              ? isSelected
                                ? '#e74c3c'
                                : '#3498db'
                              : '#ecf0f1'
                          } 0%, ${
                            valor > 0
                              ? isSelected
                                ? '#c0392b'
                                : '#2980b9'
                              : '#bdc3c7'
                          } 100%)`,
                          borderRadius: '8px 8px 4px 4px',
                          transition: 'height 0.3s, background 0.2s',
                          display: 'flex',
                          alignItems: 'flex-start',
                          justifyContent: 'center',
                          color: 'white',
                          fontSize: 12,
                          fontWeight: 600,
                          paddingTop: 4,
                          boxShadow: isSelected ? '0 0 0 2px #e74c3c' : 'none',
                        }}
                      >
                        <span style={{ display: 'block', textAlign: 'center' }}>
                          {valor}
                        </span>
                      </div>
                    </div>
                    <div
                      style={{
                        marginTop: 8,
                        fontSize: 12,
                        fontWeight: isSelected ? 700 : 500,
                        color: isSelected ? '#e74c3c' : '#7f8c8d',
                      }}
                    >
                      {mes}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            style={{
              background: 'white',
              borderRadius: 20,
              overflow: 'hidden',
              boxShadow: '0 2px 12px rgba(0,0,0,0.08)',
            }}
          >
            <div
              style={{
                padding: 20,
                borderBottom: '1px solid #ecf0f1',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <h3
                style={{
                  fontSize: 16,
                  fontWeight: 600,
                  color: '#2c3e50',
                  margin: 0,
                }}
              >
                📋 VARIAÇÃO IMC - {selectedYear}
                {selectedMonth !== null && ` • ${meses[selectedMonth]}`}
              </h3>
              <div style={{ fontSize: 12, color: '#95a5a6' }}>
                <span>🔄 {employeesByYearAndMonth.length} registros</span>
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
                        fontSize: 13,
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
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      Data
                    </th>
                    <th
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      Empresa / Frente
                    </th>
                    <th
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      Altura
                    </th>
                    <th
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      Peso
                    </th>
                    <th
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      IMC
                    </th>
                    <th
                      style={{
                        padding: '14px 16px',
                        textAlign: 'left',
                        fontSize: 13,
                        fontWeight: 600,
                        color: '#2c3e50',
                      }}
                    >
                      Classificação
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {employeesByYearAndMonth.slice(0, 100).map((emp, idx) => {
                    const bmi = getIMC(emp);
                    let badgeStyle = {
                      background: '#ecf0f1',
                      color: '#7f8c8d',
                    };
                    if (bmi >= 30)
                      badgeStyle = { background: '#f8d7da', color: '#721c24' };
                    else if (bmi >= 25)
                      badgeStyle = { background: '#fff3cd', color: '#856404' };
                    else if (bmi >= 18.5)
                      badgeStyle = { background: '#d4edda', color: '#155724' };

                    return (
                      <tr
                        key={emp.id}
                        style={{ borderBottom: '1px solid #ecf0f1' }}
                      >
                        <td
                          style={{
                            padding: '14px 16px',
                            fontSize: 13,
                            fontWeight: 500,
                            color: '#2c3e50',
                          }}
                        >
                          {emp.codigo}
                        </td>
                        <td
                          style={{
                            padding: '14px 16px',
                            fontSize: 13,
                            color: '#7f8c8d',
                          }}
                        >
                          {emp.dataStr || '-'}
                        </td>
                        <td
                          style={{
                            padding: '14px 16px',
                            fontSize: 13,
                            color: '#7f8c8d',
                          }}
                        >
                          {emp.company}
                        </td>
                        <td
                          style={{
                            padding: '14px 16px',
                            fontSize: 13,
                            color: '#7f8c8d',
                          }}
                        >
                          {emp.height} cm
                        </td>
                        <td
                          style={{
                            padding: '14px 16px',
                            fontSize: 13,
                            color: '#7f8c8d',
                          }}
                        >
                          {emp.weight} kg
                        </td>
                        <td
                          style={{
                            padding: '14px 16px',
                            fontSize: 15,
                            fontWeight: 600,
                            color: bmi >= 25 ? '#e74c3c' : '#2ecc71',
                          }}
                        >
                          {bmi > 0 ? bmi.toFixed(1) : '-'}
                        </td>
                        <td style={{ padding: '14px 16px' }}>
                          <span
                            style={{
                              display: 'inline-block',
                              padding: '4px 12px',
                              borderRadius: 20,
                              fontSize: 12,
                              fontWeight: 500,
                              background: badgeStyle.background,
                              color: badgeStyle.color,
                            }}
                          >
                            {bmi > 0
                              ? getBMIClassification(bmi)
                              : 'Não informado'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {employeesByYearAndMonth.length === 0 && (
                <div
                  style={{ textAlign: 'center', padding: 40, color: '#95a5a6' }}
                >
                  Nenhum registro encontrado para{' '}
                  {selectedMonth !== null ? meses[selectedMonth] : 'este ano'}.
                </div>
              )}
              {employeesByYearAndMonth.length > 100 && (
                <div
                  style={{
                    padding: 16,
                    textAlign: 'center',
                    color: '#7f8c8d',
                    fontSize: 13,
                  }}
                >
                  Exibindo 100 de {employeesByYearAndMonth.length} registros
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
