// app/PressaoModule.tsx
'use client';

interface PressaoModuleProps {
  bloodPressureRecords: any[];
  filteredPressureRecords: any[];
  searchTerm: string;
  setSearchTerm: (value: string) => void;
  showPressureForm: boolean;
  setShowPressureForm: (value: boolean) => void;
  newPressureRecord: any;
  setNewPressureRecord: (value: any) => void;
  employees: any[];
  employeeSearchTerm: string;
  setEmployeeSearchTerm: (value: string) => void;
  showEmployeeDropdown: boolean;
  setShowEmployeeDropdown: (value: boolean) => void;
  addBloodPressureRecord: () => void;
  deletePressureRecord: (id: string) => void;
  styles: any;
}

export default function PressaoModule({
  bloodPressureRecords,
  filteredPressureRecords,
  searchTerm,
  setSearchTerm,
  showPressureForm,
  setShowPressureForm,
  newPressureRecord,
  setNewPressureRecord,
  employees,
  employeeSearchTerm,
  setEmployeeSearchTerm,
  showEmployeeDropdown,
  setShowEmployeeDropdown,
  addBloodPressureRecord,
  deletePressureRecord,
  styles,
}: PressaoModuleProps) {
  return (
    <div style={styles.pressureContainer}>
      <div style={styles.pressureHeader}>
        <div>
          <h2 style={styles.pressureTitle}>📊 CONTROLE DE PRESSÃO ARTERIAL</h2>
          <p style={styles.pressureSubtitle}>Registro e monitoramento de aferições diárias</p>
        </div>
        <button
          style={styles.pressureAddButton}
          onClick={() => setShowPressureForm(!showPressureForm)}
        >
          <i className="fas fa-plus-circle"></i> Nova Medição
        </button>
      </div>

      <div style={styles.searchContainer}>
        <div style={styles.searchBox}>
          <i className="fas fa-search" style={styles.searchIcon}></i>
          <input
            type="text"
            placeholder="Pesquisar por nome do colaborador..."
            style={styles.searchInput}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          {searchTerm && (
            <button
              style={styles.clearSearchBtn}
              onClick={() => setSearchTerm('')}
            >
              <i className="fas fa-times"></i>
            </button>
          )}
        </div>
        <div style={styles.resultsCount}>
          {filteredPressureRecords.length} registro(s) encontrado(s)
        </div>
      </div>

      {showPressureForm && (
        <div style={styles.pressureFormCard}>
          <div style={styles.pressureFormHeader}>
            <i className="fas fa-stethoscope" style={styles.pressureFormIcon}></i>
            <h3>Registrar Nova Medição</h3>
          </div>
          <div style={styles.pressureFormGrid}>
            <div style={styles.formGroupFull}>
              <label style={styles.formLabel}>📅 DATA DA MEDIÇÃO</label>
              <input
                type="date"
                style={styles.formInput}
                value={newPressureRecord.date}
                onChange={(e) =>
                  setNewPressureRecord({ ...newPressureRecord, date: e.target.value })
                }
              />
            </div>
            <div style={styles.formGroupFull}>
              <label style={styles.formLabel}>🏭 FRENTE DE SERVIÇO *</label>
              <input
                type="text"
                placeholder="Digite a frente de serviço"
                style={styles.formInput}
                value={newPressureRecord.workFront}
                onChange={(e) =>
                  setNewPressureRecord({ ...newPressureRecord, workFront: e.target.value })
                }
              />
            </div>
            <div style={styles.formGroupFull}>
              <label style={styles.formLabel}>👤 PESQUISAR COLABORADOR *</label>
              <div style={styles.employeeSearchContainer}>
                <div style={styles.employeeSearchBox}>
                  <i className="fas fa-search" style={styles.employeeSearchIcon}></i>
                  <input
                    type="text"
                    placeholder="Digite o nome do colaborador para buscar..."
                    style={styles.employeeSearchInput}
                    value={employeeSearchTerm}
                    onChange={(e) => {
                      setEmployeeSearchTerm(e.target.value);
                      setShowEmployeeDropdown(true);
                    }}
                    onFocus={() => setShowEmployeeDropdown(true)}
                  />
                  {employeeSearchTerm && (
                    <button
                      style={styles.employeeSearchClear}
                      onClick={() => {
                        setEmployeeSearchTerm('');
                        setNewPressureRecord({ ...newPressureRecord, employeeId: '' });
                      }}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  )}
                </div>
                {showEmployeeDropdown && employeeSearchTerm && (
                  <div style={styles.employeeDropdown}>
                    {employees.filter((e) =>
                      e.name.toLowerCase().includes(employeeSearchTerm.toLowerCase())
                    ).length === 0 ? (
                      <div style={styles.employeeDropdownEmpty}>
                        <i className="fas fa-user-slash"></i> Nenhum colaborador encontrado
                      </div>
                    ) : (
                      employees
                        .filter((e) =>
                          e.name.toLowerCase().includes(employeeSearchTerm.toLowerCase())
                        )
                        .map((emp) => (
                          <div
                            key={emp.id}
                            style={styles.employeeDropdownItem}
                            onClick={() => {
                              setNewPressureRecord({ ...newPressureRecord, employeeId: emp.id });
                              setEmployeeSearchTerm(emp.name);
                              setShowEmployeeDropdown(false);
                            }}
                          >
                            <div>
                              <strong>{emp.name}</strong>
                              <div style={styles.employeeDropdownCargo}>
                                {emp.cargo} - Cód: {emp.codigo}
                              </div>
                            </div>
                            <i className="fas fa-chevron-right" style={styles.employeeDropdownIcon}></i>
                          </div>
                        ))
                    )}
                  </div>
                )}
              </div>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>🌡️ TEMPERATURA (°C)</label>
              <input
                type="number"
                step="0.1"
                placeholder="36.5"
                style={styles.formInput}
                value={newPressureRecord.temperature}
                onChange={(e) =>
                  setNewPressureRecord({ ...newPressureRecord, temperature: e.target.value })
                }
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>💓 PRESSÃO SISTÓLICA</label>
              <input
                type="number"
                placeholder="120"
                style={styles.formInput}
                value={newPressureRecord.systolic}
                onChange={(e) =>
                  setNewPressureRecord({ ...newPressureRecord, systolic: e.target.value })
                }
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>💓 PRESSÃO DIASTÓLICA</label>
              <input
                type="number"
                placeholder="80"
                style={styles.formInput}
                value={newPressureRecord.diastolic}
                onChange={(e) =>
                  setNewPressureRecord({ ...newPressureRecord, diastolic: e.target.value })
                }
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.formLabel}>💓 FREQUÊNCIA CARDÍACA (bpm)</label>
              <input
                type="number"
                placeholder="72"
                style={styles.formInput}
                value={newPressureRecord.heartRate}
                onChange={(e) =>
                  setNewPressureRecord({ ...newPressureRecord, heartRate: e.target.value })
                }
              />
            </div>
            <div style={styles.pressureFormActions}>
              <button
                style={styles.pressureCancelBtn}
                onClick={() => setShowPressureForm(false)}
              >
                Cancelar
              </button>
              <button
                style={styles.pressureSaveBtn}
                onClick={addBloodPressureRecord}
              >
                Salvar Medição
              </button>
            </div>
          </div>
        </div>
      )}

      <div style={styles.pressureTableContainer}>
        <div style={styles.tableWrapper}>
          <table style={styles.pressureTable}>
            <thead>
              <tr>
                <th style={styles.pressureTableTh}>Data</th>
                <th style={styles.pressureTableTh}>FRENTE DE SERVIÇO</th>
                <th style={styles.pressureTableTh}>Nome</th>
                <th style={styles.pressureTableTh}>Função</th>
                <th style={styles.pressureTableTh}>Temperatura</th>
                <th style={styles.pressureTableTh}>Pressão Arterial</th>
                <th style={styles.pressureTableTh}>Frequência Cardíaca</th>
                <th style={styles.pressureTableTh}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {filteredPressureRecords.length === 0 ? (
                <tr>
                  <td colSpan={8} style={styles.noDataCell}>
                    {searchTerm
                      ? 'Nenhum registro encontrado para esta busca.'
                      : 'Nenhum registro de pressão arterial. Clique em "Nova Medição" para adicionar.'}
                  </td>
                </tr>
              ) : (
                filteredPressureRecords.map((record: any) => (
                  <tr key={record.id}>
                    <td style={styles.pressureTableTd}>{record.date}</td>
                    <td style={styles.pressureTableTd}>
                      <strong>{record.workFront}</strong>
                    </td>
                    <td style={styles.employeeNameCell}>{record.employeeName}</td>
                    <td style={styles.pressureTableTd}>{record.employeeCargo}</td>
                    <td style={styles.pressureTableTd}>
                      {record.temperature > 0 ? `${record.temperature}°C` : '-'}
                    </td>
                    <td style={styles.pressureValue}>
                      {record.systolic > 0 && record.diastolic > 0
                        ? `${record.systolic}×${record.diastolic}`
                        : '-'}
                    </td>
                    <td style={styles.pressureTableTd}>
                      {record.heartRate > 0 ? `${record.heartRate} bpm` : '-'}
                    </td>
                    <td style={styles.pressureTableTd}>
                      <button
                        style={styles.deleteBtn}
                        onClick={() => deletePressureRecord(record.id)}
                      >
                        <i className="fas fa-trash"></i>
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