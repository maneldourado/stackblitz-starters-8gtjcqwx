// app/components/RefeicaoModule.tsx
'use client';

import { useState } from 'react';
import { MealFile } from '../types';

interface RefeicaoModuleProps {
  styles: any;
}

export default function RefeicaoModule({ styles }: RefeicaoModuleProps) {
  const [mealFiles, setMealFiles] = useState<MealFile[]>([]);
  const [selectedMonth, setSelectedMonth] = useState('Janeiro');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) handleFileUpload(e.dataTransfer.files[0]);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) handleFileUpload(e.target.files[0]);
  };

  const handleFileUpload = (file: File) => {
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'];
    if (!allowedTypes.includes(file.type)) {
      alert('Tipo de arquivo não permitido.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('Arquivo muito grande. Máximo 10MB.');
      return;
    }
    const fileUrl = URL.createObjectURL(file);
    const newFile: MealFile = {
      id: Date.now().toString(),
      month: selectedMonth,
      fileName: file.name,
      fileUrl: fileUrl,
      uploadDate: new Date().toLocaleDateString('pt-BR'),
      fileSize: file.size,
      fileType: file.type
    };
    setMealFiles([...mealFiles, newFile]);
    setShowUploadModal(false);
    alert(`Arquivo "${file.name}" anexado!`);
  };

  const deleteMealFile = (id: string) => {
    if (confirm('Remover arquivo?')) setMealFiles(mealFiles.filter(f => f.id !== id));
  };

  const getFileIcon = (type: string): string => {
    if (type.includes('pdf')) return 'fa-file-pdf';
    if (type.includes('image')) return 'fa-file-image';
    if (type.includes('word')) return 'fa-file-word';
    if (type.includes('excel') || type.includes('sheet')) return 'fa-file-excel';
    return 'fa-file';
  };

  const getFileColor = (type: string): string => {
    if (type.includes('pdf')) return '#e74c3c';
    if (type.includes('image')) return '#2ecc71';
    if (type.includes('word')) return '#3498db';
    if (type.includes('excel') || type.includes('sheet')) return '#27ae60';
    return '#7f8c8d';
  };

  return (
    <div style={styles.refContainer}>
      <div style={styles.refHeader}>
        <div><h2 style={styles.refTitle}>🍽️ CONTROLE DE REFEIÇÃO</h2><p style={styles.refSubtitle}>Gestão de documentos e comprovantes de refeição</p></div>
        <button style={styles.refAddButton} onClick={() => setShowUploadModal(true)}><i className="fas fa-upload"></i> Anexar Arquivo</button>
      </div>

      <div style={styles.monthSelector}>
        <div style={styles.monthSelectorHeader}><i className="fas fa-calendar-alt"></i><span>Selecione o mês de referência</span></div>
        <div style={styles.monthGrid}>
          {months.map(month => (
            <button key={month} style={{...styles.monthButton, ...(selectedMonth === month ? styles.monthButtonActive : {})}} onClick={() => setSelectedMonth(month)}>
              {month}
            </button>
          ))}
        </div>
      </div>

      {showUploadModal && (
        <div style={styles.modalOverlay} onClick={() => setShowUploadModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div style={styles.modalHeader}><h3>Anexar Arquivo - {selectedMonth}</h3><button style={styles.modalClose} onClick={() => setShowUploadModal(false)}><i className="fas fa-times"></i></button></div>
            <div style={styles.modalBody}>
              <div style={{...styles.dropZone, ...(dragActive ? styles.dropZoneActive : {})}} onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}>
                <i className="fas fa-cloud-upload-alt" style={styles.dropZoneIcon}></i>
                <p>Arraste e solte seu arquivo aqui</p>
                <p style={styles.dropZoneSubtext}>ou</p>
                <label style={styles.dropZoneLabel}>Selecione um arquivo<input type="file" style={styles.fileInput} onChange={handleFileInput} accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx" /></label>
                <p style={styles.dropZoneInfo}>Formatos: PDF, JPEG, PNG, DOC, DOCX, XLS, XLSX (Max 10MB)</p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={styles.refFileList}>
        <div style={styles.fileListHeader}><div><i className="fas fa-folder-open"></i><span>Arquivos de {selectedMonth}</span></div><span style={styles.fileCount}>{mealFiles.filter(f => f.month === selectedMonth).length} arquivo(s)</span></div>
        {mealFiles.filter(f => f.month === selectedMonth).length === 0 ? (
          <div style={styles.emptyFiles}><i className="fas fa-inbox" style={styles.emptyIcon}></i><p>Nenhum arquivo anexado para {selectedMonth}</p><button style={styles.emptyButton} onClick={() => setShowUploadModal(true)}><i className="fas fa-plus"></i> Anexar arquivo</button></div>
        ) : (
          <div style={styles.filesGrid}>
            {mealFiles.filter(f => f.month === selectedMonth).map(file => (
              <div key={file.id} style={styles.fileCard}>
                <div style={styles.fileIcon}><i className={`fas ${getFileIcon(file.fileType)}`} style={{ color: getFileColor(file.fileType), fontSize: '40px' }}></i></div>
                <div style={styles.fileInfo}><div style={styles.fileName} title={file.fileName}>{file.fileName.length > 30 ? file.fileName.substring(0,27)+'...' : file.fileName}</div><div style={styles.fileMeta}><span>{formatFileSize(file.fileSize)}</span><span>•</span><span>{file.uploadDate}</span></div></div>
                <div style={styles.fileActions}>
                  <a href={file.fileUrl} download={file.fileName} style={styles.fileActionBtn} target="_blank" rel="noopener noreferrer"><i className="fas fa-download"></i></a>
                  <button style={styles.fileActionDelete} onClick={() => deleteMealFile(file.id)}><i className="fas fa-trash"></i></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div style={styles.refSummary}>
        <div style={styles.summaryHeader}><i className="fas fa-chart-line"></i><span>Resumo Anual</span></div>
        <div style={styles.summaryStats}>
          {months.map(month => {
            const count = mealFiles.filter(f => f.month === month).length;
            return (<div key={month} style={styles.summaryCard}><div style={styles.summaryMonth}>{month.substring(0,3)}</div><div style={styles.summaryCount}>{count}</div><div style={styles.summaryBar}><div style={{...styles.summaryBarFill, width: `${Math.min(100, count*20)}%`}}></div></div></div>);
          })}
        </div>
      </div>
    </div>
  );
}