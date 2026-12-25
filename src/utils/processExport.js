import { PROCESS_OPERATIONS, getOperationStats } from '../data/processOperations';

function xmlEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
  return str;
}

function triggerDownload(content, filename, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Exports the entire 14-operation Work Order as a real multi-sheet Excel Workbook (.xls SpreadsheetML).
 * Creates 15 separate tabs: 00_Overview_Summary + 14 individual operation sheets!
 */
export function exportMultiSheetWorkbook(batch) {
  const summaryRows = PROCESS_OPERATIONS.map((op) => {
    const sheet = batch.sheets[op.id];
    const stats = getOperationStats(op, sheet);
    return [
      op.code,
      op.title,
      op.phase.name,
      stats.headlineSize,
      String(stats.rowCount),
      String(stats.totalIn || ''),
      String(stats.totalOut || ''),
      stats.state,
    ];
  });

  const makeRow = (cells, styleId) =>
    `<Row>${cells
      .map((cell) => {
        const isNum = typeof cell === 'number' && Number.isFinite(cell);
        const type = isNum ? 'Number' : 'String';
        const styleAttr = styleId ? ` ss:StyleID="${styleId}"` : '';
        return `<Cell${styleAttr}><Data ss:Type="${type}">${xmlEscape(cell)}</Data></Cell>`;
      })
      .join('')}</Row>`;

  const summarySheet = `
  <Worksheet ss:Name="00_Summary">
    <Table>
      ${makeRow(['ABRACERABRA — 14-OPERATION MANUFACTURING PROCESS TRAVELER'], 'Title')}
      ${makeRow(['Work Order', batch.workOrder, 'Material', batch.material, 'Target Spec', batch.targetSpec], 'Meta')}
      ${makeRow([''], '')}
      ${makeRow(['Step', 'Operation', 'Phase', 'Entered Size / Reading', 'Lots', 'Qty In', 'Qty Out', 'Status'], 'Header')}
      ${summaryRows.map((row) => makeRow(row, 'Cell')).join('\n      ')}
    </Table>
  </Worksheet>`;

  const opSheets = PROCESS_OPERATIONS.map((op) => {
    const sheet = batch.sheets[op.id] || { rows: [], sheetNote: '' };
    const headers = op.columns.map((col) => col.label);
    const dataRows = (sheet.rows || []).map((row) =>
      op.columns.map((col) => row[col.key] ?? ''),
    );
    return `
  <Worksheet ss:Name="${xmlEscape(op.sheetName.slice(0, 31))}">
    <Table>
      ${makeRow([`${op.code} · ${op.title}`, batch.workOrder, op.phase.name], 'Title')}
      ${makeRow(['Prompt', op.promptLabel, 'Notes', sheet.sheetNote || ''], 'Meta')}
      ${makeRow([''], '')}
      ${makeRow(headers, 'Header')}
      ${dataRows.map((row) => makeRow(row, 'Cell')).join('\n      ')}
    </Table>
  </Worksheet>`;
  }).join('\n');

  const workbookXml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
  xmlns:o="urn:schemas-microsoft-com:office:office"
  xmlns:x="urn:schemas-microsoft-com:office:excel"
  xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Title"><Font ss:Bold="1" ss:Size="13" ss:Color="#0F172A"/></Style>
    <Style ss:ID="Meta"><Font ss:Bold="1" ss:Size="10" ss:Color="#475569"/></Style>
    <Style ss:ID="Header">
      <Font ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#1E293B" ss:Pattern="Solid"/>
    </Style>
    <Style ss:ID="Cell"><Font ss:Size="10"/></Style>
  </Styles>
  ${summarySheet}
  ${opSheets}
</Workbook>`;

  const safeSlug = String(batch.workOrder || 'abracerabra-process')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);

  triggerDownload(
    workbookXml,
    `${safeSlug || 'abracerabra-process'}-14-sheets.xls`,
    'application/vnd.ms-excel;charset=utf-8',
  );
}

/** Exports a single operation's sheet as CSV. */
export function exportOperationCsv(op, batch) {
  const sheet = batch.sheets[op.id] || { rows: [] };
  const header = op.columns.map((col) => csvEscape(col.label)).join(',');
  const lines = (sheet.rows || []).map((row) =>
    op.columns.map((col) => csvEscape(row[col.key] ?? '')).join(','),
  );
  const csv = [header, ...lines].join('\r\n');
  triggerDownload(csv, `${op.sheetName}.csv`, 'text/csv;charset=utf-8');
}
