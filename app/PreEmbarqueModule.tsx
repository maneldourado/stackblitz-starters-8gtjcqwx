// app/PreEmbarqueModule.tsx
'use client';

interface PreEmbarqueRecord {
  id: string;
  codigo: string;
  nome: string;
  cargo: string;
  dataExame: string;
  mesReferencia: string;
  peso: number;
  altura: number;
  circunferencia: number;
  frenteServico: string;
  status: string;
}

interface PreEmbarqueModuleProps {
  preEmbarqueRecords: PreEmbarqueRecord[];
  setPreEmbarqueRecords: (value: any) => void;
  showPreEmbarqueForm: boolean;
  setShowPreEmbarqueForm: (value: boolean) => void;
  multipleEmployees: boolean;
  setMultipleEmployees: (value: boolean) => void;
  preEmbarqueList: any[];
  setPreEmbarqueList: (value: any) => void;
  newPreEmbarque: any;
  setNewPreEmbarque: (value: any) => void;
  addPreEmbarqueRecord: () => void;
  confirmAllPreEmbarque: () => void;
  removeFromTempList: (id: string) => void;
  deletePreEmbarqueRecord: (id: string) => void;
  calculateBMI: (weight: number, height: number) => number;
  getPreEmbarqueStatus: (bmi: number) => string;
  styles: any;
}

export default function PreEmbarqueModule({
  preEmbarqueRecords,
  setPreEmbarqueRecords,
  showPreEmbarqueForm,
  setShowPreEmbarqueForm,
  multipleEmployees,
  setMultipleEmployees,
  preEmbarqueList,
  setPreEmbarqueList,
  newPreEmbarque,
  setNewPreEmbarque,
  addPreEmbarqueRecord,
  confirmAllPreEmbarque,
  removeFromTempList,
  deletePreEmbarqueRecord,
  calculateBMI,
  getPreEmbarqueStatus,
  styles,
}: PreEmbarqueModuleProps) {
  return (
    <div>
      {/* Header */}
      <div style={styles.funcionariosHeader}>
        <div>
          <h2 style={styles.funcionariosTitle}>🚢 PRÉ-EMBARQUE</h2>
          <p style={styles.funcionariosSubtitle}>
            Registro de exames admissionais e periódicos
          </p>
        </div>
        <button
          style={styles.addButton}
          onClick={() => setShowPreEmbarqueForm(!showPreEmbarqueForm)}
        >
          <i className="fas fa-plus-circle"></i> Novo Registro
        </button>
      </div>

      {/* Formulário */}
      {showPreEmbarqueForm && (
        <div style={styles.formCard}>
          <h3 style={styles.formTitle}>📝 Novo Exame Pré-Embarque</h3>

          <div style={styles.formGroup}>
            <label style={styles.formLabel}>
              MODO DE CADASTRO
              <span style={styles.formLabelRequired}>*</span>
            </label>
            <div style={styles.regimeButtons}>
              <button
                type="button"
                style={{
                  ...styles.regimeBtn,
                  ...(!multipleEmployees ? styles.regimeBtnActive : {}),
                }}
                onClick={() => setMultipleEmployees(false)}
              >
                👤 Único Colaborador
              </button>
              <button
                type="button"
                style={{
                  ...styles.regimeBtn,
                  ...(multipleEmployees ? styles.regimeBtnActive : {}),
                }}
                onClick={() => setMultipleEmployees(true)}
              >
                👥 Múltiplos Colaboradores
              </button>
            </div>
          </div>

          {!multipleEmployees ? (
            // Formulário para um colaborador
            <div style={styles.formGrid}>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>CÓDIGO</label>
                <input
                  type="text"
                  style={styles.formInput}
                  placeholder="Digite o código"
                  value={newPreEmbarque.codigo}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      codigo: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>NOME COMPLETO</label>
                <input
                  type="text"
                  style={styles.formInput}
                  placeholder="Digite o nome"
                  value={newPreEmbarque.nome}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      nome: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>CARGO</label>
                <input
                  type="text"
                  style={styles.formInput}
                  placeholder="Digite o cargo"
                  value={newPreEmbarque.cargo}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      cargo: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>FRENTE DE SERVIÇO</label>
                <input
                  type="text"
                  style={styles.formInput}
                  placeholder="Ex: FSPO TAMANDARÉ"
                  value={newPreEmbarque.frenteServico}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      frenteServico: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>DATA DO EXAME</label>
                <input
                  type="date"
                  style={styles.formInput}
                  value={newPreEmbarque.dataExame}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      dataExame: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>PESO (kg)</label>
                <input
                  type="number"
                  step="0.1"
                  style={styles.formInput}
                  placeholder="Ex: 70.5"
                  value={newPreEmbarque.peso}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      peso: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>ALTURA (m)</label>
                <input
                  type="number"
                  step="0.01"
                  style={styles.formInput}
                  placeholder="Ex: 1.75"
                  value={newPreEmbarque.altura}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      altura: e.target.value,
                    })
                  }
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>CIRCUNFERÊNCIA (cm)</label>
                <input
                  type="number"
                  step="0.1"
                  style={styles.formInput}
                  placeholder="Ex: 85.5"
                  value={newPreEmbarque.circunferencia}
                  onChange={(e) =>
                    setNewPreEmbarque({
                      ...newPreEmbarque,
                      circunferencia: e.target.value,
                    })
                  }
                />
              </div>
            </div>
          ) : (
            // Formulário para múltiplos colaboradores
            <div>
              <div style={styles.formGroup}>
                <label style={styles.formLabel}>
                  LISTA DE COLABORADORES (um por linha)
                </label>
                <textarea
                  style={{ ...styles.formInput, minHeight: '150px' }}
                  placeholder="Código - Nome - Cargo&#10;Ex: 001 - João Silva - Mergulhador&#10;002 - Maria Santos - Técnico"
                  value={preEmbarqueList.map(item => `${item.codigo} - ${item.nome} - ${item.cargo}`).join('\n')}
                  onChange={(e) => {
                    const linhas = e.target.value.split('\n');
                    const novosItens = linhas
                      .filter(linha => linha.trim())
                      .map(linha => {
                        const partes = linha.split(' - ');
                        return {
                          id: Date.now() + Math.random(),
                          codigo: partes[0]?.trim() || '',
                          nome: partes[1]?.trim() || '',
                          cargo: partes[2]?.trim() || '',
                          dataExame: newPreEmbarque.dataExame,
                          peso: newPreEmbarque.peso,
                          altura: newPreEmbarque.altura,
                          circunferencia: newPreEmbarque.circunferencia,
                          frenteServico: newPreEmbarque.frenteServico,
                        };
                      });
                    setPreEmbarqueList(novosItens);
                  }}
                />
              </div>

              {preEmbarqueList.length > 0 && (
                <div style={styles.tableContainer}>
                  <table style={styles.employeeTable}>
                    <thead>
                      <tr>
                        <th>Código</th>
                        <th>Nome</th>
                        <th>Cargo</th>
                        <th>Ações</th>
                      </tr>
                    </thead>
                    <tbody>
                      {preEmbarqueList.map((item) => (
                        <tr key={item.id}>
                          <td>{item.codigo}</td>
                          <td>{item.nome}</td>
                          <td>{item.cargo}</td>
                          <td>
                            <button
                              style={styles.deleteBtn}
                              onClick={() => removeFromTempList(item.id)}
                            >
                              Remover
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <div style={styles.formButtons}>
            <button
              style={styles.cancelBtn}
              onClick={() => {
                setShowPreEmbarqueForm(false);
                setMultipleEmployees(false);
                setPreEmbarqueList([]);
              }}
            >
              Cancelar
            </button>
            <button
              style={styles.saveBtn}
              onClick={multipleEmployees ? confirmAllPreEmbarque : addPreEmbarqueRecord}
            >
              Salvar Registro
            </button>
          </div>
        </div>
      )}

      {/* Tabela de registros */}
      <div style={styles.tableContainer}>
        <table style={styles.employeeTable}>
          <thead>
            <tr>
              <th>Data</th>
              <th>Código</th>
              <th>Nome</th>
              <th>Cargo</th>
              <th>Frente</th>
              <th>Peso</th>
              <th>Altura</th>
              <th>IMC</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {preEmbarqueRecords.length === 0 ? (
              <tr>
                <td colSpan={10} style={styles.noDataCell}>
                  Nenhum registro de pré-embarque encontrado
                </td>
              </tr>
            ) : (
              preEmbarqueRecords.map((record) => {
                const imc = calculateBMI(record.peso, record.altura);
                return (
                  <tr key={record.id}>
                    <td>{new Date(record.dataExame).toLocaleDateString('pt-BR')}</td>
                    <td><strong>{record.codigo}</strong></td>
                    <td>{record.nome}</td>
                    <td>{record.cargo}</td>
                    <td>{record.frenteServico}</td>
                    <td>{record.peso} kg</td>
                    <td>{record.altura} m</td>
                    <td>{imc.toFixed(1)}</td>
                    <td>
                      <span
                        style={{
                          padding: '4px 12px',
                          borderRadius: '20px',
                          fontSize: '12px',
                          background:
                            record.status === 'Normal'
                              ? '#d4edda'
                              : record.status === 'Sobrepeso'
                              ? '#fff3cd'
                              : '#f8d7da',
                          color:
                            record.status === 'Normal'
                              ? '#155724'
                              : record.status === 'Sobrepeso'
                              ? '#856404'
                              : '#721c24',
                        }}
                      >
                        {record.status}
                      </span>
                    </td>
                    <td>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => deletePreEmbarqueRecord(record.id)}
                      >
                        Excluir
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}