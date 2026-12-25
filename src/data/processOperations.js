/**
 * 14-step sequential ceramic/abrasive manufacturing process schema.
 * Each operation owns a dedicated interactive sheet, bespoke image, color theme,
 * primary interactive size entry controls, and multi-row spreadsheet columns.
 */

export const PROCESS_PHASES = [
  {
    id: 'prep',
    name: 'Receiving & Primary Cutting',
    short: 'Phase 01 · Cut',
    color: '#0284c7',
    soft: 'rgba(2, 132, 199, 0.12)',
    grad: 'linear-gradient(135deg, #0284c7 0%, #06b6d4 100%)',
  },
  {
    id: 'shape',
    name: 'Surface & Cylindrical Shaping',
    short: 'Phase 02 · Shape',
    color: '#f26422',
    soft: 'rgba(242, 100, 34, 0.13)',
    grad: 'linear-gradient(135deg, #ea580c 0%, #f59e0b 100%)',
  },
  {
    id: 'precision',
    name: 'Length Sizing, Drilling & Finish OD',
    short: 'Phase 03 · Precision',
    color: '#e11d48',
    soft: 'rgba(225, 29, 72, 0.12)',
    grad: 'linear-gradient(135deg, #e11d48 0%, #fb7185 100%)',
  },
  {
    id: 'finish',
    name: 'Final Length Grinding & Wash',
    short: 'Phase 04 · Finish',
    color: '#0d9488',
    soft: 'rgba(13, 148, 136, 0.13)',
    grad: 'linear-gradient(135deg, #0d9488 0%, #10b981 100%)',
  },
  {
    id: 'qa',
    name: 'Metrology, QC & Export Dispatch',
    short: 'Phase 05 · QC & Ship',
    color: '#4f46e5',
    soft: 'rgba(79, 70, 229, 0.13)',
    grad: 'linear-gradient(135deg, #4f46e5 0%, #d97706 100%)',
  },
];

const PHASE_BY_ID = Object.fromEntries(PROCESS_PHASES.map((phase) => [phase.id, phase]));

export const ROW_STATUSES = [
  { value: 'Pending', color: '#64748b', bg: '#f1f5f9' },
  { value: 'In Progress', color: '#0284c7', bg: '#e0f2fe' },
  { value: 'QC Pass', color: '#059669', bg: '#d1fae5' },
  { value: 'Hold / Rework', color: '#dc2626', bg: '#fee2e2' },
];

export const PROCESS_OPERATIONS = [
  {
    step: 1,
    code: 'OP-01',
    id: 'block-received',
    sheetName: '01_Block_Received',
    title: 'Block Received',
    shortTitle: 'Block Received',
    phaseId: 'prep',
    accent: '#0284c7',
    accentAlt: '#38bdf8',
    image: '/media/process/op-01',
    geometry: 'block',
    summary: 'Log incoming raw ceramic or abrasive blocks, material grade, batch lot, and incoming block dimensions.',
    promptLabel: 'Enter the Size (L × W × H mm)',
    primaryInputs: [
      { key: 'size', label: 'Block Size (mm)', placeholder: 'e.g. 200 × 120 × 60', unit: 'mm' },
      { key: 'material', label: 'Material Grade', placeholder: 'e.g. 99.5% Alumina', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Batch / Lot #', type: 'text', placeholder: 'BLK-2401', width: '118px' },
      { key: 'size', label: 'Block Size (mm)', type: 'text', placeholder: '200 × 120 × 60', highlight: true, width: '165px' },
      { key: 'material', label: 'Material Grade', type: 'text', placeholder: '99.5% Alumina', width: '140px' },
      { key: 'qtyIn', label: 'Blocks Recd', type: 'number', placeholder: '10', width: '96px' },
      { key: 'qtyOut', label: 'Accepted', type: 'number', placeholder: '10', width: '92px' },
      { key: 'operator', label: 'Received By', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Incoming check notes', width: '175px' },
    ],
  },
  {
    step: 2,
    code: 'OP-02',
    id: 'waterjet-cutting',
    sheetName: '02_Waterjet_Cutting',
    title: 'Waterjet Cutting',
    shortTitle: 'Waterjet Cut',
    phaseId: 'prep',
    accent: '#0891b2',
    accentAlt: '#22d3ee',
    image: '/media/process/op-02',
    geometry: 'waterjet',
    summary: 'Rough-cut raw blocks into working slabs or square blanks using high-pressure abrasive waterjet.',
    promptLabel: 'Enter the Cut Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'Waterjet Cut Size (mm)', placeholder: 'e.g. 62 × 62 × 180', unit: 'mm' },
      { key: 'kerf', label: 'Kerf / Pressure', placeholder: 'e.g. 1.2 mm / 3800 bar', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot / Piece #', type: 'text', placeholder: 'WJ-01', width: '110px' },
      { key: 'size', label: 'Cut Size (mm)', type: 'text', placeholder: '62 × 62 × 180', highlight: true, width: '160px' },
      { key: 'kerf', label: 'Kerf / Bar', type: 'text', placeholder: '1.2 mm', width: '125px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '10', width: '88px' },
      { key: 'qtyOut', label: 'Blanks Out', type: 'number', placeholder: '30', width: '96px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Edge taper / notes', width: '170px' },
    ],
  },
  {
    step: 3,
    code: 'OP-03',
    id: 'diamond-wheel-cutting',
    sheetName: '03_Diamond_Wheel_Cut',
    title: 'Diamond Wheel Cutting',
    shortTitle: 'Diamond Cut',
    phaseId: 'prep',
    accent: '#2563eb',
    accentAlt: '#60a5fa',
    image: '/media/process/op-03',
    geometry: 'diamond-cut',
    summary: 'Precision-section waterjet blanks to near-net square bars using metal-bonded diamond wheels.',
    promptLabel: 'Enter the Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'Diamond Cut Size (mm)', placeholder: 'e.g. 58 × 58 × 176', unit: 'mm' },
      { key: 'bladeSpec', label: 'Wheel Spec / Grit', placeholder: 'e.g. D126 Resin/Metal', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot / Bar #', type: 'text', placeholder: 'DW-01', width: '110px' },
      { key: 'size', label: 'Cut Size (mm)', type: 'text', placeholder: '58 × 58 × 176', highlight: true, width: '160px' },
      { key: 'bladeSpec', label: 'Wheel Spec', type: 'text', placeholder: 'D126 / 2.0mm', width: '130px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '30', width: '88px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '30', width: '88px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Chipping / coolant check', width: '170px' },
    ],
  },
  {
    step: 4,
    code: 'OP-04',
    id: 'end-surface-grinding',
    sheetName: '04_End_Surface_Grind',
    title: 'End Surface Grinding',
    shortTitle: 'End Surface',
    phaseId: 'shape',
    accent: '#ea580c',
    accentAlt: '#fb923c',
    image: '/media/process/op-04',
    geometry: 'end-grind',
    summary: 'True up reference end faces square and flat before cylindrical shaping and centerless passes.',
    promptLabel: 'Enter the Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'End-Ground Size (mm)', placeholder: 'e.g. 56 × 56 × 172', unit: 'mm' },
      { key: 'flatness', label: 'Flatness / Squareness', placeholder: 'e.g. ±0.02 mm', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot #', type: 'text', placeholder: 'EG-01', width: '105px' },
      { key: 'size', label: 'Ground Size (mm)', type: 'text', placeholder: '56 × 56 × 172', highlight: true, width: '160px' },
      { key: 'flatness', label: 'Flatness (±mm)', type: 'text', placeholder: '±0.02', width: '125px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '30', width: '88px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '30', width: '88px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Reference datum notes', width: '170px' },
    ],
  },
  {
    step: 5,
    code: 'OP-05',
    id: 'square-to-round',
    sheetName: '05_Square_To_Round',
    title: 'Convert Square to Round',
    shortTitle: 'Square → Round',
    phaseId: 'shape',
    accent: '#f26422',
    accentAlt: '#f59e0b',
    image: '/media/process/op-05',
    geometry: 'square-to-round',
    summary: 'Turn and cylindrically grind square ceramic bars into round rods — enter both Square Size and Target Round Size.',
    promptLabel: 'Enter Square Size & Round Size (mm)',
    primaryInputs: [
      { key: 'squareSize', label: 'Enter Square Size (mm)', placeholder: 'e.g. 56', unit: 'mm □' },
      { key: 'roundSize', label: 'Enter Round Size Ø (mm)', placeholder: 'e.g. 53.0', unit: 'mm Ø' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot / Rod #', type: 'text', placeholder: 'SR-01', width: '105px' },
      { key: 'squareSize', label: 'Square Size (mm)', type: 'number', placeholder: '56', highlight: true, width: '140px' },
      { key: 'roundSize', label: 'Round Size Ø (mm)', type: 'number', placeholder: '53.0', highlight: true, width: '148px' },
      { key: 'length', label: 'Rod Length (mm)', type: 'number', placeholder: '172', width: '125px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '30', width: '84px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '29', width: '84px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '110px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Concentricity / stock removal', width: '165px' },
    ],
  },
  {
    step: 6,
    code: 'OP-06',
    id: 'centerless-grinding-rough',
    sheetName: '06_Centerless_Grind_1',
    title: 'Centerless Grinding (Stage 1)',
    shortTitle: 'Centerless #1',
    phaseId: 'shape',
    accent: '#d97706',
    accentAlt: '#fbbf24',
    image: '/media/process/op-06',
    geometry: 'centerless-1',
    summary: 'Rough and semi-finish outer diameter on centerless grinder to establish uniform cylindricity before slicing.',
    promptLabel: 'Enter the OD Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'Centerless OD Size (mm)', placeholder: 'e.g. 50.80', unit: 'mm Ø' },
      { key: 'tolerance', label: 'Tolerance (±mm)', placeholder: 'e.g. ±0.05', unit: 'mm' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot #', type: 'text', placeholder: 'CG1-01', width: '105px' },
      { key: 'size', label: 'OD Size (mm)', type: 'text', placeholder: '50.80', highlight: true, width: '145px' },
      { key: 'tolerance', label: 'Tolerance (±mm)', type: 'text', placeholder: '±0.05', width: '125px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '29', width: '88px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '29', width: '88px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Pass count / wheel dress', width: '170px' },
    ],
  },
  {
    step: 7,
    code: 'OP-07',
    id: 'length-cutting-diamond',
    sheetName: '07_Length_Cut_Diamond',
    title: 'Length Cutting (Diamond Wheel)',
    shortTitle: 'Length Cut',
    phaseId: 'precision',
    accent: '#e11d48',
    accentAlt: '#fb7185',
    image: '/media/process/op-07',
    geometry: 'length-cut',
    summary: 'Slice centerless-ground ceramic rods into exact piece lengths using a thin precision diamond cut-off wheel.',
    promptLabel: 'Enter the Cut Length Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'Cut Length Size (mm)', placeholder: 'e.g. 26.20', unit: 'mm L' },
      { key: 'bladeSpec', label: 'Diamond Blade Spec', placeholder: 'e.g. 1.0 mm Thin Rim', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot #', type: 'text', placeholder: 'LC-01', width: '105px' },
      { key: 'size', label: 'Cut Length (mm)', type: 'text', placeholder: '26.20', highlight: true, width: '145px' },
      { key: 'bladeSpec', label: 'Blade Spec', type: 'text', placeholder: '1.0mm Thin Rim', width: '130px' },
      { key: 'qtyIn', label: 'Rods In', type: 'number', placeholder: '29', width: '88px' },
      { key: 'qtyOut', label: 'Pieces Out', type: 'number', placeholder: '170', width: '96px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Kerf allowance notes', width: '170px' },
    ],
  },
  {
    step: 8,
    code: 'OP-08',
    id: 'drilling',
    sheetName: '08_Drilling',
    title: 'Drilling',
    shortTitle: 'Drilling',
    phaseId: 'precision',
    accent: '#be123c',
    accentAlt: '#f43f5e',
    image: '/media/process/op-08',
    geometry: 'drilling',
    summary: 'Core-drill concentric internal bores or through-holes in ceramic parts with CNC diamond core tooling.',
    promptLabel: 'Enter the Bore / Drill Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'Drill / Bore Ø Size (mm)', placeholder: 'e.g. 32.00', unit: 'mm ID' },
      { key: 'depth', label: 'Drill Depth / Through', placeholder: 'e.g. Through (26.2 mm)', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot #', type: 'text', placeholder: 'DR-01', width: '105px' },
      { key: 'size', label: 'Drill Size Ø (mm)', type: 'text', placeholder: '32.00', highlight: true, width: '150px' },
      { key: 'depth', label: 'Depth / Type', type: 'text', placeholder: 'Through', width: '125px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '170', width: '88px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '166', width: '88px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Exit edge chip check', width: '170px' },
    ],
  },
  {
    step: 9,
    code: 'OP-09',
    id: 'centerless-grinding-finish',
    sheetName: '09_Centerless_Grind_2',
    title: 'Centerless Grinding (Finish)',
    shortTitle: 'Centerless #2',
    phaseId: 'precision',
    accent: '#db2777',
    accentAlt: '#f472b6',
    image: '/media/process/op-09',
    geometry: 'centerless-2',
    summary: 'Final tight-tolerance OD centerless pass after drilling to achieve final diameter, roundness, and Ra finish.',
    promptLabel: 'Enter the Finish OD Size (mm)',
    primaryInputs: [
      { key: 'size', label: 'Finish OD Size (mm)', placeholder: 'e.g. 50.00 ±0.01', unit: 'mm Ø' },
      { key: 'surfaceRa', label: 'Surface Finish (Ra)', placeholder: 'e.g. 0.4 µm', unit: 'µm' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot #', type: 'text', placeholder: 'CG2-01', width: '105px' },
      { key: 'size', label: 'Finish OD (mm)', type: 'text', placeholder: '50.00 ±0.01', highlight: true, width: '150px' },
      { key: 'surfaceRa', label: 'Finish (Ra)', type: 'text', placeholder: '0.4 µm', width: '115px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '166', width: '88px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '164', width: '88px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Roundness / taper note', width: '170px' },
    ],
  },
  {
    step: 10,
    code: 'OP-10',
    id: 'length-surface-grinding',
    sheetName: '10_Length_Surf_Grind',
    title: 'Length Surface Grinding',
    shortTitle: 'Length Grind',
    phaseId: 'finish',
    accent: '#0d9488',
    accentAlt: '#2dd4bf',
    image: '/media/process/op-10',
    geometry: 'length-grind',
    summary: 'Precision surface-grind both end faces to final drawing length and micron-level parallelism.',
    promptLabel: 'Final Length & Parallelism',
    primaryInputs: [
      { key: 'size', label: 'Final Length (mm)', placeholder: 'e.g. 25.00 ±0.01', unit: 'mm L' },
      { key: 'parallelism', label: 'Parallelism (mm)', placeholder: 'e.g. ≤ 0.010 mm', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Lot #', type: 'text', placeholder: 'LSG-01', width: '105px' },
      { key: 'size', label: 'Final Length (mm)', type: 'text', placeholder: '25.00', highlight: true, width: '150px' },
      { key: 'parallelism', label: 'Parallelism', type: 'text', placeholder: '0.008 mm', width: '120px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '164', width: '88px' },
      { key: 'qtyOut', label: 'Qty Out', type: 'number', placeholder: '162', width: '88px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'End-face finish notes', width: '170px' },
    ],
  },
  {
    step: 11,
    code: 'OP-11',
    id: 'washing',
    sheetName: '11_Washing',
    title: 'Washing',
    shortTitle: 'Washing',
    phaseId: 'finish',
    accent: '#059669',
    accentAlt: '#34d399',
    image: '/media/process/op-11',
    geometry: 'washing',
    summary: 'Ultrasonic and deionized rinse cleaning to remove grinding slurry, coolant residue, and micro-particles.',
    promptLabel: 'Wash Bath & Drying Verification',
    primaryInputs: [
      { key: 'washMethod', label: 'Wash Method', placeholder: 'e.g. Ultrasonic + DI Rinse', unit: '' },
      { key: 'cycleTime', label: 'Temp & Cycle', placeholder: 'e.g. 55°C / 15 min', unit: '' },
    ],
    columns: [
      { key: 'lotNo', label: 'Basket / Lot #', type: 'text', placeholder: 'WSH-01', width: '115px' },
      { key: 'washMethod', label: 'Wash Method', type: 'text', placeholder: 'Ultrasonic + DI', highlight: true, width: '155px' },
      { key: 'cycleTime', label: 'Temp / Cycle', type: 'text', placeholder: '55°C / 15m', width: '120px' },
      { key: 'qtyIn', label: 'Qty In', type: 'number', placeholder: '162', width: '88px' },
      { key: 'qtyOut', label: 'Clean Out', type: 'number', placeholder: '162', width: '92px' },
      { key: 'operator', label: 'Operator', type: 'text', placeholder: 'Operator', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Remarks', type: 'text', placeholder: 'Oven dry / residue-free', width: '170px' },
    ],
  },
  {
    step: 12,
    code: 'OP-12',
    id: 'visual-inspection',
    sheetName: '12_Visual_Inspection',
    title: 'Visual Inspection',
    shortTitle: 'Visual QC',
    phaseId: 'qa',
    accent: '#4f46e5',
    accentAlt: '#818cf8',
    image: '/media/process/op-12',
    geometry: 'visual-qc',
    summary: '100% illuminated magnifier inspection for edge chips, hairline cracks, stains, and surface uniformity.',
    promptLabel: 'Visual QC Pass & Defect Summary',
    primaryInputs: [
      { key: 'defectCheck', label: 'Inspection Result', placeholder: 'e.g. Zero Cracks / Edge Clean', unit: '' },
      { key: 'rejectedQty', label: 'Rejected / Scrap Qty', placeholder: 'e.g. 2', unit: 'pcs' },
    ],
    columns: [
      { key: 'lotNo', label: 'Inspection Lot', type: 'text', placeholder: 'VIS-01', width: '115px' },
      { key: 'defectCheck', label: 'Visual Check', type: 'text', placeholder: '10x LED Pass', highlight: true, width: '155px' },
      { key: 'qtyIn', label: 'Checked', type: 'number', placeholder: '162', width: '88px' },
      { key: 'qtyOut', label: 'Passed', type: 'number', placeholder: '160', width: '88px' },
      { key: 'rejectedQty', label: 'Rejected', type: 'number', placeholder: '2', width: '88px' },
      { key: 'operator', label: 'QC Inspector', type: 'text', placeholder: 'Inspector', width: '115px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
      { key: 'notes', label: 'Defect Notes', type: 'text', placeholder: 'Minor edge chip count', width: '170px' },
    ],
  },
  {
    step: 13,
    code: 'OP-13',
    id: 'caliper-gauge-inspection',
    sheetName: '13_Caliper_Gauge_QC',
    title: 'Inspection with Caliper & Gauge',
    shortTitle: 'Caliper & Gauge',
    phaseId: 'qa',
    accent: '#7c3aed',
    accentAlt: '#a78bfa',
    image: '/media/process/op-13',
    geometry: 'metrology',
    summary: 'Dimensional verification with calibrated digital vernier caliper, micrometer, and Go / No-Go plug & ring gauges.',
    promptLabel: 'Caliper & Gauge Readings (mm)',
    primaryInputs: [
      { key: 'caliperOd', label: 'Measured OD (mm)', placeholder: 'e.g. 50.004', unit: 'mm Ø' },
      { key: 'boreId', label: 'Measured ID / Bore (mm)', placeholder: 'e.g. 32.008', unit: 'mm ID' },
      { key: 'lengthMm', label: 'Measured Length (mm)', placeholder: 'e.g. 25.002', unit: 'mm L' },
    ],
    columns: [
      { key: 'lotNo', label: 'Sample / Lot', type: 'text', placeholder: 'QC-01', width: '105px' },
      { key: 'caliperOd', label: 'OD (mm)', type: 'text', placeholder: '50.004', highlight: true, width: '110px' },
      { key: 'boreId', label: 'ID / Bore (mm)', type: 'text', placeholder: '32.008', highlight: true, width: '120px' },
      { key: 'lengthMm', label: 'Length (mm)', type: 'text', placeholder: '25.002', highlight: true, width: '115px' },
      { key: 'gaugeResult', label: 'Go / No-Go', type: 'text', placeholder: 'GO Pass', width: '112px' },
      { key: 'qtyIn', label: 'Checked', type: 'number', placeholder: '160', width: '82px' },
      { key: 'qtyOut', label: 'Certified', type: 'number', placeholder: '160', width: '86px' },
      { key: 'operator', label: 'Metrologist', type: 'text', placeholder: 'QA Eng', width: '108px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '126px' },
    ],
  },
  {
    step: 14,
    code: 'OP-14',
    id: 'packing-dispatch',
    sheetName: '14_Packing_Dispatch',
    title: 'Packing for Dispatch',
    shortTitle: 'Packing & Ship',
    phaseId: 'qa',
    accent: '#b45309',
    accentAlt: '#f59e0b',
    image: '/media/process/op-14',
    geometry: 'packing',
    summary: 'Foam-tray cushioning, desiccant sealing, export crating, weight logging, and final QA dispatch release.',
    promptLabel: 'Packing & Dispatch Release',
    primaryInputs: [
      { key: 'boxCount', label: 'Boxes / Crates', placeholder: 'e.g. 4 Foam Boxes (1 Crate)', unit: '' },
      { key: 'grossWeight', label: 'Gross Weight (kg)', placeholder: 'e.g. 28.4', unit: 'kg' },
    ],
    columns: [
      { key: 'lotNo', label: 'Dispatch Ref', type: 'text', placeholder: 'DSP-2026-01', width: '122px' },
      { key: 'boxCount', label: 'Boxes / Crates', type: 'text', placeholder: '4 Boxes / 1 Crate', highlight: true, width: '145px' },
      { key: 'grossWeight', label: 'Gross Wt (kg)', type: 'text', placeholder: '28.4', highlight: true, width: '115px' },
      { key: 'packingType', label: 'Packing Spec', type: 'text', placeholder: 'Foam + Desiccant', width: '140px' },
      { key: 'qtyIn', label: 'Ready Qty', type: 'number', placeholder: '160', width: '88px' },
      { key: 'qtyOut', label: 'Packed Qty', type: 'number', placeholder: '160', width: '94px' },
      { key: 'operator', label: 'Packed By', type: 'text', placeholder: 'Dispatch', width: '110px' },
      { key: 'status', label: 'Status', type: 'select', options: ROW_STATUSES.map((s) => s.value), width: '130px' },
    ],
  },
].map((op) => ({
  ...op,
  phase: PHASE_BY_ID[op.phaseId],
}));

export function createEmptyRow(op, index = 1) {
  const row = { id: `${op.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}` };
  op.columns.forEach((col) => {
    if (col.key === 'lotNo') {
      row[col.key] = `${op.code.replace('OP-', 'L')}-${String(index).padStart(2, '0')}`;
    } else if (col.key === 'status') {
      row[col.key] = 'Pending';
    } else {
      row[col.key] = '';
    }
  });
  return row;
}

export function createBlankBatch(name = 'WO-2026-001 · Alumina Ceramic Ring') {
  const sheets = {};
  PROCESS_OPERATIONS.forEach((op) => {
    sheets[op.id] = {
      rows: [createEmptyRow(op, 1)],
      sheetNote: '',
      updatedAt: null,
    };
  });
  return {
    id: `wo-${Date.now()}`,
    workOrder: name,
    customer: 'Export B2B Order',
    material: '99.5% High-Purity Alumina (Al₂O₃)',
    targetSpec: 'OD 50.00 × ID 32.00 × L 25.00 mm',
    createdAt: new Date().toISOString(),
    sheets,
  };
}

export function createSampleBatch() {
  const sampleRows = {
    'block-received': [
      { id: 's1-1', lotNo: 'BLK-901A', size: '200 × 120 × 60', material: '99.5% Alumina', qtyIn: '10', qtyOut: '10', operator: 'Ramesh K.', status: 'QC Pass', notes: 'Density 3.92 g/cm³, zero cracks' },
      { id: 's1-2', lotNo: 'BLK-901B', size: '200 × 120 × 60', material: '99.5% Alumina', qtyIn: '6', qtyOut: '6', operator: 'Ramesh K.', status: 'QC Pass', notes: 'Matched kiln batch #44' },
    ],
    'waterjet-cutting': [
      { id: 's2-1', lotNo: 'WJ-01', size: '62 × 62 × 180', kerf: '1.2 mm / 3800 bar', qtyIn: '16', qtyOut: '32', operator: 'Suresh M.', status: 'QC Pass', notes: 'Clean abrasive garnet cut' },
    ],
    'diamond-wheel-cutting': [
      { id: 's3-1', lotNo: 'DW-01', size: '58 × 58 × 176', bladeSpec: 'D126 Metal Bond', qtyIn: '32', qtyOut: '32', operator: 'Prakash N.', status: 'QC Pass', notes: 'Squareness verified' },
    ],
    'end-surface-grinding': [
      { id: 's4-1', lotNo: 'EG-01', size: '56 × 56 × 172', flatness: '±0.015', qtyIn: '32', qtyOut: '31', operator: 'Prakash N.', status: 'QC Pass', notes: '1 bar chipped on corner' },
    ],
    'square-to-round': [
      { id: 's5-1', lotNo: 'SR-01', squareSize: '56', roundSize: '53.0', length: '172', qtyIn: '31', qtyOut: '30', operator: 'Manjunath R.', status: 'QC Pass', notes: 'Smooth concentric conversion' },
      { id: 's5-2', lotNo: 'SR-02', squareSize: '56', roundSize: '52.8', length: '172', qtyIn: '10', qtyOut: '10', operator: 'Manjunath R.', status: 'In Progress', notes: 'Second shift rod batch' },
    ],
    'centerless-grinding-rough': [
      { id: 's6-1', lotNo: 'CG1-01', size: '50.80', tolerance: '±0.04', qtyIn: '30', qtyOut: '30', operator: 'Kiran B.', status: 'QC Pass', notes: '3 thru-feed passes' },
    ],
    'length-cutting-diamond': [
      { id: 's7-1', lotNo: 'LC-01', size: '26.20', bladeSpec: '1.0mm Thin Rim', qtyIn: '30', qtyOut: '174', operator: 'Arun V.', status: 'QC Pass', notes: '6 rings per rod average' },
    ],
    drilling: [
      { id: 's8-1', lotNo: 'DR-01', size: '32.00', depth: 'Through (26.2 mm)', qtyIn: '174', qtyOut: '168', operator: 'Deepak S.', status: 'QC Pass', notes: 'Flood coolant diamond core' },
    ],
    'centerless-grinding-finish': [
      { id: 's9-1', lotNo: 'CG2-01', size: '50.00', surfaceRa: '0.35 µm', qtyIn: '168', qtyOut: '166', operator: 'Kiran B.', status: 'QC Pass', notes: 'Final OD ±0.008 mm held' },
    ],
    'length-surface-grinding': [
      { id: 's10-1', lotNo: 'LSG-01', size: '25.00', parallelism: '0.007 mm', qtyIn: '166', qtyOut: '164', operator: 'Prakash N.', status: 'QC Pass', notes: 'Both faces rotary lapped' },
    ],
    washing: [
      { id: 's11-1', lotNo: 'WSH-01', washMethod: 'Ultrasonic + DI Rinse', cycleTime: '55°C / 15 min', qtyIn: '164', qtyOut: '164', operator: 'Lakshmi D.', status: 'QC Pass', notes: 'Oven dried at 90°C, spotless' },
    ],
    'visual-inspection': [
      { id: 's12-1', lotNo: 'VIS-01', defectCheck: '10× LED Magnifier Pass', qtyIn: '164', qtyOut: '161', rejectedQty: '3', operator: 'Anitha P.', status: 'QC Pass', notes: '3 micro-chips segregated' },
    ],
    'caliper-gauge-inspection': [
      { id: 's13-1', lotNo: 'QC-01', caliperOd: '50.004', boreId: '32.006', lengthMm: '25.002', gaugeResult: 'GO Pass', qtyIn: '161', qtyOut: '160', operator: 'Anitha P.', status: 'QC Pass', notes: 'Calibrated Mitutoyo #MT-04' },
    ],
    'packing-dispatch': [
      { id: 's14-1', lotNo: 'DSP-2601', boxCount: '4 Foam Boxes / 1 Crate', grossWeight: '28.4', packingType: 'Die-cut EVA + Desiccant', qtyIn: '160', qtyOut: '160', operator: 'Ramesh K.', status: 'QC Pass', notes: 'Export invoice & COA enclosed' },
    ],
  };

  const sheets = {};
  PROCESS_OPERATIONS.forEach((op) => {
    sheets[op.id] = {
      rows: sampleRows[op.id] || [createEmptyRow(op, 1)],
      sheetNote: '',
      updatedAt: new Date().toISOString(),
    };
  });

  return {
    id: 'wo-sample-alumina',
    workOrder: 'WO-2026-104 · 99.5% Alumina Ring',
    customer: 'Precision Export Lot (Bengaluru Plant)',
    material: '99.5% High-Purity Alumina (Al₂O₃)',
    targetSpec: 'OD 50.00 × ID 32.00 × L 25.00 mm',
    createdAt: new Date().toISOString(),
    sheets,
  };
}

/** Extract the headline size summary string for an operation sheet. */
export function getOperationHeadlineSize(op, sheet) {
  const rows = sheet?.rows || [];
  const firstFilled = rows.find((row) =>
    op.primaryInputs.some((inp) => String(row[inp.key] || '').trim().length > 0),
  );
  if (!firstFilled) return 'Not entered';

  if (op.id === 'square-to-round') {
    const sq = String(firstFilled.squareSize || '').trim();
    const rd = String(firstFilled.roundSize || '').trim();
    if (sq && rd) return `□ ${sq} → Ø ${rd} mm`;
    if (sq) return `□ ${sq} mm`;
    if (rd) return `Ø ${rd} mm`;
    return 'Not entered';
  }

  if (op.id === 'caliper-gauge-inspection') {
    const od = String(firstFilled.caliperOd || '').trim();
    const id = String(firstFilled.boreId || '').trim();
    const len = String(firstFilled.lengthMm || '').trim();
    const parts = [];
    if (od) parts.push(`OD ${od}`);
    if (id) parts.push(`ID ${id}`);
    if (len) parts.push(`L ${len}`);
    return parts.length ? `${parts.join(' · ')} mm` : 'Not entered';
  }

  const primary = op.primaryInputs[0];
  const val = String(firstFilled[primary.key] || '').trim();
  if (!val) return 'Not entered';
  return primary.unit && !val.toLowerCase().includes(primary.unit.toLowerCase())
    ? `${val} ${primary.unit}`
    : val;
}

/** Compute operation status & completion metrics from its rows. */
export function getOperationStats(op, sheet) {
  const rows = sheet?.rows || [];
  let totalIn = 0;
  let totalOut = 0;
  let passedRows = 0;
  let holdRows = 0;
  let inProgressRows = 0;
  let filledPrimary = 0;

  rows.forEach((row) => {
    const qIn = Number(row.qtyIn);
    const qOut = Number(row.qtyOut);
    if (Number.isFinite(qIn) && qIn > 0) totalIn += qIn;
    if (Number.isFinite(qOut) && qOut > 0) totalOut += qOut;
    if (row.status === 'QC Pass') passedRows += 1;
    else if (row.status === 'Hold / Rework') holdRows += 1;
    else if (row.status === 'In Progress') inProgressRows += 1;
    if (op.primaryInputs.some((inp) => String(row[inp.key] || '').trim().length > 0)) {
      filledPrimary += 1;
    }
  });

  let state = 'Pending';
  if (holdRows > 0) state = 'Hold / Rework';
  else if (rows.length > 0 && passedRows === rows.length && filledPrimary > 0) state = 'QC Pass';
  else if (inProgressRows > 0 || passedRows > 0 || filledPrimary > 0) state = 'In Progress';

  const yieldPct = totalIn > 0 ? Math.min(999, Math.round((totalOut / totalIn) * 1000) / 10) : null;

  return {
    rowCount: rows.length,
    totalIn,
    totalOut,
    yieldPct,
    state,
    filledPrimary,
    headlineSize: getOperationHeadlineSize(op, sheet),
  };
}
