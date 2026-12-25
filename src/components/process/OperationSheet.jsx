import { useEffect, useRef } from 'react';
import SpotlightCard from '../studio/SpotlightCard';
import TiltedCard from '../studio/TiltedCard';
import ShinyText from '../studio/ShinyText';
import WorkpieceVisualizer from '../studio/WorkpieceVisualizer';
import { ROW_STATUSES, getOperationStats } from '../../data/processOperations';

const STATUS_STYLE = Object.fromEntries(ROW_STATUSES.map((s) => [s.value, s]));

export default function OperationSheet({
  operation,
  prevOperation,
  nextOperation,
  prevStats,
  sheet,
  activeRowId,
  onSelectRow,
  onUpdateCell,
  onAddRow,
  onDuplicateRow,
  onDeleteRow,
  onUpdateSheetNote,
  onMarkAllPass,
  onNavigateStep,
  onExportCsv,
}) {
  const sheetRef = useRef(null);
  const rows = sheet?.rows || [];
  const activeRow = rows.find((row) => row.id === activeRowId) || rows[0] || null;
  const stats = getOperationStats(operation, sheet);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const node = sheetRef.current;
    if (!node) return undefined;
    let alive = true;
    let ctx;
    (async () => {
      const gsap = (await import('gsap')).default;
      if (!alive) return;
      ctx = gsap.context(() => {
        gsap.fromTo(
          '.proc-anim-in',
          { autoAlpha: 0, y: 18 },
          { autoAlpha: 1, y: 0, duration: 0.45, stagger: 0.055, ease: 'power3.out' },
        );
      }, node);
    })();
    return () => {
      alive = false;
      ctx?.revert();
    };
  }, [operation.id]);

  return (
    <div
      className="proc-sheet-view"
      ref={sheetRef}
      style={{
        '--op-accent': operation.accent,
        '--op-accent-alt': operation.accentAlt,
        '--op-phase-grad': operation.phase.grad,
        '--op-phase-soft': operation.phase.soft,
      }}
    >
      {/* Sheet Top Banner */}
      <div className="proc-sheet-header proc-anim-in">
        <div className="proc-sheet-title-wrap">
          <div className="proc-sheet-eyebrow">
            <span className="proc-step-pill" style={{ background: operation.phase.grad }}>
              {operation.code} · STEP {String(operation.step).padStart(2, '0')} / 14
            </span>
            <span className="proc-phase-tag">{operation.phase.name}</span>
            <span className="proc-sheet-tab-badge">Sheet: {operation.sheetName}</span>
          </div>
          <h2>{operation.title}</h2>
          <p className="proc-sheet-desc">{operation.summary}</p>
        </div>

        <div className="proc-sheet-actions">
          <button type="button" className="proc-btn proc-btn-soft" onClick={onMarkAllPass}>
            ✓ Mark Sheet QC Pass
          </button>
          <button type="button" className="proc-btn proc-btn-outline" onClick={onExportCsv}>
            ↓ Export Sheet CSV
          </button>
        </div>
      </div>

      {/* Handoff Strip from Previous Operation */}
      {prevOperation && (
        <div className="proc-handoff-bar proc-anim-in">
          <div className="proc-handoff-item">
            <span className="proc-handoff-label">Incoming from {prevOperation.code} ({prevOperation.shortTitle}):</span>
            <strong>{prevStats?.headlineSize || 'Not entered'}</strong>
            {prevStats?.totalOut > 0 && (
              <span className="proc-handoff-qty">{prevStats.totalOut} pcs out</span>
            )}
          </div>
          <button
            type="button"
            className="proc-handoff-jump"
            onClick={() => onNavigateStep(prevOperation.id)}
          >
            ← Open {prevOperation.code}
          </button>
        </div>
      )}

      {/* Visual Hero + Interactive Primary Size Entry + Live Blueprint */}
      <div className="proc-sheet-stage proc-anim-in">
        <TiltedCard className="proc-stage-photo-card" maxTilt={5} scaleOnHover={1.012}>
          <div className="proc-stage-photo-frame">
            <picture key={operation.id}>
              <source srcSet={`${operation.image}.webp`} type="image/webp" />
              <img
                src={`${operation.image}.jpg`}
                alt={operation.title}
                width={1280}
                height={720}
              />
            </picture>
            <div className="proc-stage-photo-scrim" />
            <div className="proc-stage-photo-overlay">
              <span className="proc-photo-code">
                <ShinyText text={`${operation.code} · ${operation.shortTitle.toUpperCase()}`} inverse />
              </span>
              <div className="proc-photo-live-chip">
                <span>CURRENT SPEC</span>
                <strong>{stats.headlineSize}</strong>
              </div>
            </div>
          </div>
        </TiltedCard>

        <SpotlightCard
          className="proc-stage-entry-card"
          spotlightColor={`${operation.accent}24`}
        >
          <div className="proc-entry-head">
            <div>
              <p className="proc-entry-kicker">{operation.promptLabel}</p>
              <h3>
                Quick Interactive Size Entry
                {activeRow?.lotNo ? <span> · Editing {activeRow.lotNo}</span> : null}
              </h3>
            </div>
            <span
              className="proc-status-chip"
              style={{
                color: STATUS_STYLE[stats.state]?.color || '#475569',
                background: STATUS_STYLE[stats.state]?.bg || '#f1f5f9',
              }}
            >
              {stats.state}
            </span>
          </div>

          {activeRow && (
            <div
              className={`proc-primary-inputs ${
                operation.primaryInputs.length === 3 ? 'is-three' : 'is-two'
              }`}
            >
              {operation.primaryInputs.map((input) => (
                <label className="proc-big-field" key={input.key}>
                  <span>{input.label}</span>
                  <div className="proc-big-input-wrap">
                    <input
                      type={
                        operation.columns.find((c) => c.key === input.key)?.type === 'number'
                          ? 'number'
                          : 'text'
                      }
                      step="any"
                      value={activeRow[input.key] ?? ''}
                      placeholder={input.placeholder}
                      onChange={(event) =>
                        onUpdateCell(operation.id, activeRow.id, input.key, event.target.value)
                      }
                    />
                    {input.unit && <em className="proc-big-unit">{input.unit}</em>}
                  </div>
                </label>
              ))}
            </div>
          )}

          <WorkpieceVisualizer operation={operation} activeRow={activeRow} />

          <div className="proc-sheet-mini-kpis">
            <div className="proc-mini-kpi">
              <span>Lot Rows</span>
              <strong>{stats.rowCount}</strong>
            </div>
            <div className="proc-mini-kpi">
              <span>Qty In</span>
              <strong>{stats.totalIn || '—'}</strong>
            </div>
            <div className="proc-mini-kpi">
              <span>Qty Out</span>
              <strong>{stats.totalOut || '—'}</strong>
            </div>
            <div className="proc-mini-kpi">
              <span>Stage Yield</span>
              <strong>{stats.yieldPct !== null ? `${stats.yieldPct}%` : '—'}</strong>
            </div>
          </div>
        </SpotlightCard>
      </div>

      {/* Interactive Spreadsheet Grid for This Operation */}
      <SpotlightCard
        className="proc-grid-card proc-anim-in"
        spotlightColor={`${operation.accent}14`}
      >
        <div className="proc-grid-toolbar">
          <div className="proc-grid-toolbar-left">
            <span className="proc-grid-dot" style={{ background: operation.accent }} />
            <h3>{operation.sheetName}</h3>
            <span className="proc-grid-hint">
              Click any cell to enter data · Click a row number to focus live blueprint
            </span>
          </div>
          <div className="proc-grid-toolbar-right">
            <button type="button" className="proc-btn proc-btn-accent" onClick={onAddRow}>
              + Add Lot Row
            </button>
          </div>
        </div>

        <div className="proc-table-scroll">
          <table className="proc-sheet-table">
            <thead>
              <tr>
                <th className="proc-col-idx">#</th>
                {operation.columns.map((col) => (
                  <th
                    key={col.key}
                    style={{ minWidth: col.width }}
                    className={col.highlight ? 'is-highlight-col' : ''}
                  >
                    {col.label}
                  </th>
                ))}
                <th className="proc-col-actions">Row</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => {
                const isSelected = activeRow && row.id === activeRow.id;
                const rowStatus = STATUS_STYLE[row.status] || STATUS_STYLE.Pending;
                return (
                  <tr
                    key={row.id}
                    className={isSelected ? 'is-row-active' : ''}
                    onClick={() => onSelectRow(row.id)}
                  >
                    <td className="proc-col-idx">
                      <button
                        type="button"
                        className="proc-row-selector"
                        onClick={() => onSelectRow(row.id)}
                        title="Focus row in live blueprint"
                      >
                        {rowIndex + 1}
                      </button>
                    </td>
                    {operation.columns.map((col) => (
                      <td
                        key={col.key}
                        className={`proc-cell ${col.highlight ? 'is-highlight-cell' : ''}`}
                      >
                        {col.type === 'select' ? (
                          <select
                            className="proc-cell-select"
                            value={row[col.key] || 'Pending'}
                            style={{
                              color: rowStatus.color,
                              backgroundColor: rowStatus.bg,
                            }}
                            onChange={(event) =>
                              onUpdateCell(operation.id, row.id, col.key, event.target.value)
                            }
                          >
                            {col.options.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            className="proc-cell-input"
                            type={col.type === 'number' ? 'number' : 'text'}
                            step="any"
                            value={row[col.key] ?? ''}
                            placeholder={col.placeholder}
                            onFocus={() => onSelectRow(row.id)}
                            onChange={(event) =>
                              onUpdateCell(operation.id, row.id, col.key, event.target.value)
                            }
                          />
                        )}
                      </td>
                    ))}
                    <td className="proc-col-actions">
                      <div className="proc-row-btns">
                        <button
                          type="button"
                          title="Duplicate row"
                          aria-label="Duplicate row"
                          onClick={(event) => {
                            event.stopPropagation();
                            onDuplicateRow(row.id);
                          }}
                        >
                          ⧉
                        </button>
                        <button
                          type="button"
                          title="Delete row"
                          aria-label="Delete row"
                          disabled={rows.length <= 1}
                          onClick={(event) => {
                            event.stopPropagation();
                            onDeleteRow(row.id);
                          }}
                        >
                          ×
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="proc-sheet-notes">
          <label htmlFor={`note-${operation.id}`}>
            Operation Sheet Notes / Machine Setup ({operation.code})
          </label>
          <textarea
            id={`note-${operation.id}`}
            rows={2}
            placeholder="Record wheel grit, coolant mix, fixture ID, or special handling instructions for this operation..."
            value={sheet?.sheetNote || ''}
            onChange={(event) => onUpdateSheetNote(operation.id, event.target.value)}
          />
        </div>
      </SpotlightCard>

      {/* Sequential Footer Nav */}
      <div className="proc-seq-footer proc-anim-in">
        {prevOperation ? (
          <button
            type="button"
            className="proc-seq-btn"
            onClick={() => onNavigateStep(prevOperation.id)}
          >
            <span>← Previous Operation</span>
            <strong>
              {prevOperation.code} · {prevOperation.title}
            </strong>
          </button>
        ) : (
          <button
            type="button"
            className="proc-seq-btn"
            onClick={() => onNavigateStep('overview')}
          >
            <span>← Back to Master View</span>
            <strong>00 · All 14 Operations</strong>
          </button>
        )}

        {nextOperation ? (
          <button
            type="button"
            className="proc-seq-btn is-next"
            style={{ background: nextOperation.phase.grad }}
            onClick={() => onNavigateStep(nextOperation.id)}
          >
            <span>Next Operation →</span>
            <strong>
              {nextOperation.code} · {nextOperation.title}
            </strong>
          </button>
        ) : (
          <button
            type="button"
            className="proc-seq-btn is-next"
            style={{ background: 'linear-gradient(135deg, #059669 0%, #0284c7 100%)' }}
            onClick={() => onNavigateStep('overview')}
          >
            <span>All 14 Steps Complete ✓</span>
            <strong>Review Master Process Dashboard</strong>
          </button>
        )}
      </div>
    </div>
  );
}
