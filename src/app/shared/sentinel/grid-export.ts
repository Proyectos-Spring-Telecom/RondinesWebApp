import { Workbook } from 'exceljs';
import { saveAs } from 'file-saver';
import { jsPDF } from 'jspdf';
import { exportDataGrid as exportExcel } from 'devextreme/excel_exporter';
import { exportDataGrid as exportPdf } from 'devextreme/pdf_exporter';

function nombreArchivo(base: string, ext: string): string {
  const f = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${base}_${f.getFullYear()}-${p(f.getMonth() + 1)}-${p(f.getDate())}_${p(f.getHours())}${p(f.getMinutes())}.${ext}`;
}

/** Exporta la vista actual de un dx-data-grid a Excel (.xlsx). */
export async function exportarGridExcel(grid: any, titulo: string): Promise<void> {
  const libro = new Workbook();
  const hoja = libro.addWorksheet(titulo.slice(0, 30));
  hoja.addRow([`Rondines · ${titulo}`]).font = { bold: true, size: 14, color: { argb: 'FF681330' } };
  hoja.addRow([`Generado: ${new Date().toLocaleString('es-MX')}`]).font = { italic: true, size: 10 };
  hoja.addRow([]);
  await exportExcel({
    component: grid,
    worksheet: hoja,
    topLeftCell: { row: 4, column: 1 },
    autoFilterEnabled: true,
    customizeCell: ({ gridCell, excelCell }: any) => {
      if (gridCell?.rowType === 'header') {
        excelCell.font = { bold: true, color: { argb: 'FFFFFFFF' } };
        excelCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF681330' } };
      }
    },
  });
  // Pie institucional
  const ultima = hoja.rowCount + 2;
  hoja.getCell(ultima, 1).value = 'Rondines · Plataforma De Gestión De Seguridad Privada · Spring Telecom';
  hoja.getCell(ultima, 1).font = { italic: true, size: 9, color: { argb: 'FF7D8893' } };
  hoja.headerFooter.oddFooter = '&LRondines · Spring Telecom&RPágina &P De &N';
  const buffer = await libro.xlsx.writeBuffer();
  saveAs(new Blob([buffer], { type: 'application/octet-stream' }), nombreArchivo(titulo.replace(/\s+/g, '_'), 'xlsx'));
}

/** Exporta la vista actual de un dx-data-grid a PDF horizontal. */
export async function exportarGridPdf(grid: any, titulo: string): Promise<void> {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'letter' });
  doc.setFillColor(104, 19, 48);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 56, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text(`Rondines · ${titulo}`, 32, 34);
  doc.setFontSize(9);
  doc.text(`Generado: ${new Date().toLocaleString('es-MX')}`, doc.internal.pageSize.getWidth() - 32, 34, { align: 'right' });
  doc.setTextColor(28, 37, 46);
  await exportPdf({
    jsPDFDocument: doc as any,
    component: grid,
    topLeft: { x: 0, y: 50 },
    margin: { top: 70, bottom: 40, left: 32, right: 32 },
    customizeCell: ({ gridCell, pdfCell }: any) => {
      if (gridCell?.rowType === 'header') {
        pdfCell.backgroundColor = '#681330';
        pdfCell.textColor = '#FFFFFF';
        pdfCell.font = { style: 'bold' };
      }
    },
  });
  // Pie de página institucional con número de página
  const total = doc.getNumberOfPages();
  const ancho = doc.internal.pageSize.getWidth();
  const alto = doc.internal.pageSize.getHeight();
  for (let i = 1; i <= total; i++) {
    doc.setPage(i);
    doc.setDrawColor(104, 19, 48);
    doc.setLineWidth(1.5);
    doc.line(32, alto - 30, ancho - 32, alto - 30);
    doc.setFontSize(8);
    doc.setTextColor(125, 136, 147);
    doc.text('Rondines · Plataforma De Gestión De Seguridad Privada · Spring Telecom', 32, alto - 16);
    doc.text(`Página ${i} De ${total}`, ancho - 32, alto - 16, { align: 'right' });
  }
  doc.save(nombreArchivo(titulo.replace(/\s+/g, '_'), 'pdf'));
}
