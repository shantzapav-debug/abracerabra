import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import '../process.css';
import { useToast } from '../context/ToastContext';
import ClickSpark from '../components/studio/ClickSpark';
import ScrollRuler from '../components/studio/ScrollRuler';
import SpotlightCard from '../components/studio/SpotlightCard';
import TiltedCard from '../components/studio/TiltedCard';
import ShinyText from '../components/studio/ShinyText';
import OperationSheet from '../components/process/OperationSheet';
import {
  PROCESS_OPERATIONS,
  PROCESS_PHASES,
  ROW_STATUSES,
  createBlankBatch,
  createEmptyRow,
  createSampleBatch,
  getOperationStats,
} from '../data/processOperations';
import { exportMultiSheetWorkbook, exportOperationCsv } from '../utils/processExport';

const STORAGE_KEY = 'abracerabra_process_workbooks_v1';
const STATUS_STYLE = Object.fromEntries(ROW_STATUSES.map((s) => [s.value, s]));

function loadStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.batches) && parsed.batches.length > 0) {
        return parsed;
      }
    }
  } catch {
    /* ignore storage errors */
  }
  const sample = createSampleBatch();
  return {
    activeBatchId: sample.id,
    batches: [sample],
  };
}

export default function ProcessDashboard() {
  const { toast } = useToast();
  const [store, setStore] = useState(loadStore);
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' or operation.id
  const [phaseFilter, setPhaseFilter] = useState('all');
  const [activeRowByOp, setActiveRowByOp] = useState({});
  const overviewRef = useRef(null);

  useEffect(() => {
    const prevTitle = document.title;
    document.title = '14-Step Process Dashboard | Abracerabra';
    return () => {
      document.title = prevTitle;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      /* ignore quota errors */
    }
  }, [store]);

  const activeBatch = useMemo(
    () => store.batches.find((b) => b.id === store.activeBatchId) || store.batches[0],
    [store],
  );

  const activeOperation = useMemo(
    () => PROCESS_OPERATIONS.find((op) => op.id === activeTab) || null,
    [activeTab],
  );

  const activeStepIndex = activeOperation ? activeOperation.step - 1 : -1;

  const allStats = useMemo(() => {
    const map = {};
    PROCESS_OPERATIONS.forEach((op) => {
      map[op.id] = getOperationStats(op, activeBatch.sheets[op.id]);
    });
    return map;
  }, [activeBatch]);

  const summary = useMemo(() => {
    let completed = 0;
    let inProgress = 0;
    let holds = 0;
    let enteredCells = 0;
    PROCESS_OPERATIONS.forEach((op) => {
      const s = allStats[op.id];
      if (s.state === 'QC Pass') completed += 1;
      else if (s.state === 'In Progress') inProgress += 1;
      else if (s.state === 'Hold / Rework') holds += 1;
      if (s.filledPrimary > 0) enteredCells += 1;
    });
    const finalPacked = allStats['packing-dispatch']?.totalOut || 0;
    const cutPieces = allStats['length-cutting-diamond']?.totalOut || 0;
    const overallYield =
      cutPieces > 0 && finalPacked > 0
        ? Math.min(100, Math.round((finalPacked / cutPieces) * 1000) / 10)
        : null;

    return {
      completed,
      inProgress,
      holds,
      enteredCells,
      pct: Math.round((completed / PROCESS_OPERATIONS.length) * 100),
      finalPacked,
      overallYield,
      startSize: allStats['block-received']?.headlineSize || 'Not entered',
      endSize: allStats['caliper-gauge-inspection']?.headlineSize || 'Not entered',
    };
  }, [allStats]);

  // Entrance stagger on overview
  useEffect(() => {
    if (activeTab !== 'overview') return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const root = overviewRef.current;
    if (!root) return undefined;
    let alive = true;
    let ctx;
    (async () => {
      const gsap = (await import('gsap')).default;
      if (!alive) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.proc-flow-card',
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 0.48, stagger: 0.032, ease: 'power3.out' },
        );
      }, root);
    })();
    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [activeTab, phaseFilter]);

  const updateBatch = (updater) => {
    setStore((prev) => ({
      ...prev,
      batches: prev.batches.map((batch) =>
        batch.id === activeBatch.id ? updater(batch) : batch,
      ),
    }));
  };

  const handleMetaChange = (field, value) => {
    updateBatch((batch) => ({ ...batch, [field]: value }));
  };

  const handleUpdateCell = (opId, rowId, key, value) => {
    updateBatch((batch) => {
      const sheet = batch.sheets[opId] || { rows: [], sheetNote: '' };
      const rows = sheet.rows.map((row) =>
        row.id === rowId ? { ...row, [key]: value } : row,
      );
      return {
        ...batch,
        sheets: {
          ...batch.sheets,
          [opId]: { ...sheet, rows, updatedAt: new Date().toISOString() },
        },
      };
    });
  };

  const handleQuickSizeUpdate = (op, key, value) => {
    const sheet = activeBatch.sheets[op.id];
    const firstRow = sheet?.rows?.[0];
    if (!firstRow) return;
    handleUpdateCell(op.id, firstRow.id, key, value);
  };

  const handleAddRow = (op) => {
    const sheet = activeBatch.sheets[op.id] || { rows: [], sheetNote: '' };
    const nextRow = createEmptyRow(op, sheet.rows.length + 1);
    updateBatch((batch) => ({
      ...batch,
      sheets: {
        ...batch.sheets,
        [op.id]: {
          ...sheet,
          rows: [...sheet.rows, nextRow],
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    setActiveRowByOp((prev) => ({ ...prev, [op.id]: nextRow.id }));
    toast(`Added row #${sheet.rows.length + 1} to ${op.code}`, 'success');
  };

  const handleDuplicateRow = (op, rowId) => {
    const sheet = activeBatch.sheets[op.id];
    const source = sheet?.rows?.find((r) => r.id === rowId);
    if (!source) return;
    const copy = {
      ...source,
      id: `${op.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      lotNo: `${source.lotNo || op.code}-B`,
    };
    updateBatch((batch) => ({
      ...batch,
      sheets: {
        ...batch.sheets,
        [op.id]: {
          ...sheet,
          rows: [...sheet.rows, copy],
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    setActiveRowByOp((prev) => ({ ...prev, [op.id]: copy.id }));
    toast('Duplicated row', 'success');
  };

  const handleDeleteRow = (op, rowId) => {
    const sheet = activeBatch.sheets[op.id];
    if (!sheet || sheet.rows.length <= 1) return;
    const nextRows = sheet.rows.filter((r) => r.id !== rowId);
    updateBatch((batch) => ({
      ...batch,
      sheets: {
        ...batch.sheets,
        [op.id]: { ...sheet, rows: nextRows, updatedAt: new Date().toISOString() },
      },
    }));
    setActiveRowByOp((prev) => ({ ...prev, [op.id]: nextRows[0]?.id }));
  };

  const handleUpdateSheetNote = (opId, note) => {
    updateBatch((batch) => ({
      ...batch,
      sheets: {
        ...batch.sheets,
        [opId]: {
          ...(batch.sheets[opId] || { rows: [] }),
          sheetNote: note,
          updatedAt: new Date().toISOString(),
        },
      },
    }));
  };

  const handleMarkAllPass = (op) => {
    const sheet = activeBatch.sheets[op.id];
    if (!sheet) return;
    updateBatch((batch) => ({
      ...batch,
      sheets: {
        ...batch.sheets,
        [op.id]: {
          ...sheet,
          rows: sheet.rows.map((r) => ({ ...r, status: 'QC Pass' })),
          updatedAt: new Date().toISOString(),
        },
      },
    }));
    toast(`${op.code} marked QC Pass`, 'success');
  };

  const handleCreateNewBatch = () => {
    const nextNum = String(store.batches.length + 1).padStart(3, '0');
    const blank = createBlankBatch(`WO-2026-${nextNum} · New Ceramic Batch`);
    setStore((prev) => ({
      activeBatchId: blank.id,
      batches: [blank, ...prev.batches],
    }));
    setActiveTab('block-received');
    toast('Created blank 14-sheet work order', 'success');
  };

  const handleLoadSample = () => {
    const sample = createSampleBatch();
    sample.id = `wo-sample-${Date.now()}`;
    setStore((prev) => ({
      activeBatchId: sample.id,
      batches: [sample, ...prev.batches],
    }));
    setActiveTab('overview');
    toast('Loaded Alumina 14-step sample batch', 'success');
  };

  const handleNavigate = (tabId) => {
    setActiveTab(tabId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleOperations =
    phaseFilter === 'all'
      ? PROCESS_OPERATIONS
      : PROCESS_OPERATIONS.filter((op) => op.phaseId === phaseFilter);

  const activeAccent = activeOperation ? activeOperation.accent : '#f26422';

  return (
    <div className="proc-page" style={{ '--active-accent': activeAccent }}>
      <ClickSpark accentColor={activeAccent} sparkColor="#0f172a" />
      <ScrollRuler accentColor={activeAccent} />

      {/* Colorful Studio Header & Work Order Control Bar */}
      <section className="proc-hero">
        <div className="proc-hero-aurora" aria-hidden="true" />
        <div className="container proc-hero-inner">
          <div className="proc-hero-top">
            <nav className="proc-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span>/</span>
              <Link to="/manufacturing">Manufacturing</Link>
              <span>/</span>
              <strong>14-Step Process Studio</strong>
            </nav>
            <div className="proc-hero-controls">
              <select
                className="proc-batch-select"
                aria-label="Select work order"
                value={activeBatch.id}
                onChange={(event) =>
                  setStore((prev) => ({ ...prev, activeBatchId: event.target.value }))
                }
              >
                {store.batches.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.workOrder}
                  </option>
                ))}
              </select>
              <button type="button" className="proc-btn proc-btn-glass" onClick={handleCreateNewBatch}>
                + New Blank Batch
              </button>
              <button type="button" className="proc-btn proc-btn-glass" onClick={handleLoadSample}>
                ✦ Sample Batch
              </button>
              <button
                type="button"
                className="proc-btn proc-btn-primary"
                onClick={() => {
                  exportMultiSheetWorkbook(activeBatch);
                  toast('Exported 15-sheet Excel workbook (.xls)', 'success');
                }}
              >
                ↓ Export 15-Sheet Excel
              </button>
            </div>
          </div>

          <div className="proc-hero-main">
            <div>
              <p className="proc-eyebrow">
                <ShinyText text="ABRACERABRA · INTERACTIVE SEQUENTIAL PROCESS STUDIO" />
              </p>
              <h1>
                Block to Dispatch — <span>14 Live Operation Sheets</span>
              </h1>
              <p className="proc-hero-sub">
                Visual step-by-step manufacturing traveler with bespoke imagery, interactive size cells,
                live geometry blueprints, and one dedicated spreadsheet per operation.
              </p>
            </div>

            <div className="proc-wo-card">
              <label>
                <span>Work Order / Batch</span>
                <input
                  type="text"
                  value={activeBatch.workOrder}
                  onChange={(e) => handleMetaChange('workOrder', e.target.value)}
                />
              </label>
              <label>
                <span>Material Grade</span>
                <input
                  type="text"
                  value={activeBatch.material}
                  onChange={(e) => handleMetaChange('material', e.target.value)}
                />
              </label>
              <label>
                <span>Final Target Drawing Spec</span>
                <input
                  type="text"
                  value={activeBatch.targetSpec}
                  onChange={(e) => handleMetaChange('targetSpec', e.target.value)}
                />
              </label>
            </div>
          </div>

          {/* Colorful KPI Dashboard Strip */}
          <div className="proc-kpi-grid">
            <SpotlightCard className="proc-kpi-card kpi-cobalt" spotlightColor="rgba(2, 132, 199, 0.16)">
              <span className="proc-kpi-label">PROCESS COMPLETION</span>
              <div className="proc-kpi-value-row">
                <strong>
                  {summary.completed} / {PROCESS_OPERATIONS.length}
                </strong>
                <em>{summary.pct}% QC Pass</em>
              </div>
              <div className="proc-phase-bar" aria-hidden="true">
                {PROCESS_OPERATIONS.map((op) => {
                  const st = allStats[op.id]?.state;
                  return (
                    <button
                      key={op.id}
                      type="button"
                      title={`${op.code} ${op.title}: ${st}`}
                      className={`proc-phase-seg is-${st.toLowerCase().replace(/[^a-z]/g, '')}`}
                      style={{
                        background:
                          st === 'QC Pass'
                            ? op.accent
                            : st === 'In Progress'
                              ? op.accentAlt
                              : st === 'Hold / Rework'
                                ? '#dc2626'
                                : 'rgba(15, 23, 42, 0.12)',
                      }}
                      onClick={() => handleNavigate(op.id)}
                    />
                  );
                })}
              </div>
            </SpotlightCard>

            <SpotlightCard className="proc-kpi-card kpi-amber" spotlightColor="rgba(242, 100, 34, 0.16)">
              <span className="proc-kpi-label">DIMENSIONAL JOURNEY</span>
              <div className="proc-kpi-journey">
                <div>
                  <small>OP-01 Block</small>
                  <strong>{summary.startSize}</strong>
                </div>
                <span className="proc-journey-arrow">→</span>
                <div>
                  <small>OP-13 Caliper</small>
                  <strong>{summary.endSize}</strong>
                </div>
              </div>
            </SpotlightCard>

            <SpotlightCard className="proc-kpi-card kpi-emerald" spotlightColor="rgba(13, 148, 136, 0.16)">
              <span className="proc-kpi-label">DISPATCH READY & YIELD</span>
              <div className="proc-kpi-value-row">
                <strong>{summary.finalPacked ? `${summary.finalPacked} pcs` : '—'}</strong>
                <em>
                  {summary.overallYield !== null ? `${summary.overallYield}% ring yield` : `${summary.enteredCells}/14 sheets filled`}
                </em>
              </div>
              <p className="proc-kpi-sub">Auto-saved locally · Exportable to 15 Excel tabs</p>
            </SpotlightCard>

            <SpotlightCard className="proc-kpi-card kpi-indigo" spotlightColor="rgba(79, 70, 229, 0.16)">
              <span className="proc-kpi-label">LIVE STATUS SUMMARY</span>
              <div className="proc-kpi-pills">
                <span className="kpi-pill-pass">{summary.completed} Pass</span>
                <span className="kpi-pill-prog">{summary.inProgress} Active</span>
                <span className="kpi-pill-hold">{summary.holds} Hold</span>
              </div>
              <p className="proc-kpi-sub">
                {activeOperation
                  ? `Viewing ${activeOperation.code} · ${activeOperation.shortTitle}`
                  : 'Viewing 00 · Master Visual Pipeline'}
              </p>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Sticky 15-Sheet Workbook Tab Bar + Vishishta Tactile Tick Ruler */}
      <div className="proc-workbook-bar">
        <div className="container">
          <div className="proc-ruler-strip" aria-hidden="true">
            {Array.from({ length: 42 }).map((_, i) => {
              const target = activeStepIndex < 0 ? 0 : Math.round((activeStepIndex / 13) * 41);
              const dist = Math.abs(i - target);
              const cls =
                dist === 0
                  ? 'proc-tick is-active'
                  : dist <= 2
                    ? 'proc-tick is-near'
                    : 'proc-tick';
              return <span key={i} className={cls} />;
            })}
          </div>

          <div className="proc-sheet-tabs" role="tablist" aria-label="Operation Sheets">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'overview'}
              className={`proc-sheet-tab is-overview${activeTab === 'overview' ? ' is-active' : ''}`}
              onClick={() => handleNavigate('overview')}
            >
              <span className="tab-num">00</span>
              <span className="tab-label">Master Flow</span>
            </button>

            {PROCESS_OPERATIONS.map((op) => {
              const st = allStats[op.id];
              const isActive = activeTab === op.id;
              return (
                <button
                  key={op.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  className={`proc-sheet-tab${isActive ? ' is-active' : ''}`}
                  style={{ '--tab-color': op.accent }}
                  onClick={() => handleNavigate(op.id)}
                >
                  <span className="tab-dot" style={{ background: op.accent }} />
                  <span className="tab-num">{String(op.step).padStart(2, '0')}</span>
                  <span className="tab-label">{op.shortTitle}</span>
                  {st?.state === 'QC Pass' && <span className="tab-check" aria-label="QC Pass">✓</span>}
                  {st?.state === 'Hold / Rework' && <span className="tab-hold" aria-label="Hold">!</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area: Master Sequential Visual Pipeline OR Active Operation Sheet */}
      <section className="proc-workspace">
        <div className="container">
          {activeTab === 'overview' ? (
            <div ref={overviewRef}>
              <div className="proc-overview-head">
                <div>
                  <h2>Sequential Visual Process Map (01 → 14)</h2>
                  <p>
                    Enter sizes right inside any card or open its dedicated operation sheet for full multi-lot tracking.
                  </p>
                </div>
                <div className="proc-phase-filters" role="group" aria-label="Filter by phase">
                  <button
                    type="button"
                    className={`proc-filter-pill${phaseFilter === 'all' ? ' is-active' : ''}`}
                    onClick={() => setPhaseFilter('all')}
                  >
                    All 14 Operations
                  </button>
                  {PROCESS_PHASES.map((phase) => (
                    <button
                      key={phase.id}
                      type="button"
                      className={`proc-filter-pill${phaseFilter === phase.id ? ' is-active' : ''}`}
                      style={{ '--pill-color': phase.color }}
                      onClick={() => setPhaseFilter(phase.id)}
                    >
                      <span className="pill-swatch" style={{ background: phase.color }} />
                      {phase.short}
                    </button>
                  ))}
                </div>
              </div>

              <div className="proc-flow-grid">
                {visibleOperations.map((op) => {
                  const sheet = activeBatch.sheets[op.id];
                  const firstRow = sheet?.rows?.[0] || {};
                  const stats = allStats[op.id];
                  const statusTone = STATUS_STYLE[stats.state] || STATUS_STYLE.Pending;

                  return (
                    <div className="proc-flow-card-wrap" key={op.id}>
                      <SpotlightCard
                        className="proc-flow-card"
                        spotlightColor={`${op.accent}20`}
                        style={{ '--card-accent': op.accent, '--card-grad': op.phase.grad }}
                      >
                        <div className="proc-flow-top-bar" style={{ background: op.phase.grad }} />

                        <TiltedCard className="proc-flow-media-tilt" maxTilt={4.5} scaleOnHover={1.015}>
                          <button
                            type="button"
                            className="proc-flow-media"
                            onClick={() => handleNavigate(op.id)}
                            aria-label={`Open ${op.code} ${op.title} sheet`}
                          >
                            <picture>
                              <source srcSet={`${op.image}.webp`} type="image/webp" />
                              <img
                                src={`${op.image}.jpg`}
                                alt={op.title}
                                width={640}
                                height={360}
                                loading={op.step <= 4 ? 'eager' : 'lazy'}
                                decoding="async"
                              />
                            </picture>
                            <span className="proc-flow-step-badge" style={{ background: op.phase.grad }}>
                              {String(op.step).padStart(2, '0')}
                            </span>
                            <span
                              className="proc-flow-status-badge"
                              style={{ color: statusTone.color, background: statusTone.bg }}
                            >
                              {stats.state}
                            </span>
                          </button>
                        </TiltedCard>

                        <div className="proc-flow-body">
                          <div className="proc-flow-meta">
                            <span style={{ color: op.accent }}>{op.code}</span>
                            <span>{op.phase.short}</span>
                          </div>
                          <h3>{op.title}</h3>
                          <p className="proc-flow-prompt">{op.promptLabel}</p>

                          {/* Interactive Live Size Cells right on the card! */}
                          <div className="proc-inline-cells">
                            {op.primaryInputs.slice(0, 2).map((inp) => (
                              <label className="proc-inline-field" key={inp.key}>
                                <span>{inp.label}</span>
                                <input
                                  type={
                                    op.columns.find((c) => c.key === inp.key)?.type === 'number'
                                      ? 'number'
                                      : 'text'
                                  }
                                  step="any"
                                  value={firstRow[inp.key] ?? ''}
                                  placeholder={inp.placeholder}
                                  onChange={(event) =>
                                    handleQuickSizeUpdate(op, inp.key, event.target.value)
                                  }
                                />
                              </label>
                            ))}
                          </div>

                          <div className="proc-flow-footer">
                            <span className="proc-flow-qty">
                              {stats.rowCount} lot{stats.rowCount === 1 ? '' : 's'}
                              {stats.totalOut > 0 ? ` · ${stats.totalOut} pcs` : ''}
                            </span>
                            <button
                              type="button"
                              className="proc-open-sheet-btn"
                              style={{ color: op.accent }}
                              onClick={() => handleNavigate(op.id)}
                            >
                              Open Sheet →
                            </button>
                          </div>
                        </div>
                      </SpotlightCard>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            activeOperation && (
              <OperationSheet
                operation={activeOperation}
                prevOperation={activeStepIndex > 0 ? PROCESS_OPERATIONS[activeStepIndex - 1] : null}
                nextOperation={
                  activeStepIndex < PROCESS_OPERATIONS.length - 1
                    ? PROCESS_OPERATIONS[activeStepIndex + 1]
                    : null
                }
                prevStats={
                  activeStepIndex > 0
                    ? allStats[PROCESS_OPERATIONS[activeStepIndex - 1].id]
                    : null
                }
                sheet={activeBatch.sheets[activeOperation.id]}
                activeRowId={activeRowByOp[activeOperation.id]}
                onSelectRow={(rowId) =>
                  setActiveRowByOp((prev) => ({ ...prev, [activeOperation.id]: rowId }))
                }
                onUpdateCell={handleUpdateCell}
                onAddRow={() => handleAddRow(activeOperation)}
                onDuplicateRow={(rowId) => handleDuplicateRow(activeOperation, rowId)}
                onDeleteRow={(rowId) => handleDeleteRow(activeOperation, rowId)}
                onUpdateSheetNote={handleUpdateSheetNote}
                onMarkAllPass={() => handleMarkAllPass(activeOperation)}
                onNavigateStep={handleNavigate}
                onExportCsv={() => {
                  exportOperationCsv(activeOperation, activeBatch);
                  toast(`Exported ${activeOperation.sheetName}.csv`, 'success');
                }}
              />
            )
          )}
        </div>
      </section>
    </div>
  );
}
