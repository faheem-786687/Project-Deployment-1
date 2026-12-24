import React, { useEffect, useMemo, useState } from 'react';
import {
  PageHead,
  Notice,
  Empty,
  RippleButton,
  SpotlightCard,
} from '../components/Ui';
import api, { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  Download,
  RotateCcw,
  Droplets,
  Gauge,
  Activity,
  ChevronLeft,
  ChevronRight,
  BarChart3,
} from 'lucide-react';

export default function Readings() {
  const toast = useToast();
  const [rows, setRows] = useState([]);
  const [devices, setDevices] = useState([]);
  const [deviceId, setDeviceId] = useState('');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [err, setErr] = useState('');

  const totalPages = Math.max(1, Math.ceil(total / 20));

  const load = () =>
    api
      .get('/dashboard/readings', { params: { deviceId, from, to, page, limit: 20 } })
      .then((r) => {
        setRows(r.data.readings);
        setTotal(r.data.total);
        setErr('');
      })
      .catch((e) => setErr(errorMessage(e)));

  useEffect(() => {
    api
      .get('/devices')
      .then((r) => setDevices(r.data.devices))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [deviceId, from, to, page]);

  const stats = useMemo(() => {
    if (!rows.length) return { avgFlow: 0, peakFlow: 0, avgPressure: null };
    const flows = rows.map((r) => Number(r.flow_rate || 0));
    const pressures = rows
      .map((r) => r.pressure)
      .filter((p) => p !== null && p !== undefined && p !== '')
      .map(Number);
    return {
      avgFlow: flows.reduce((a, b) => a + b, 0) / flows.length,
      peakFlow: Math.max(...flows),
      avgPressure: pressures.length
        ? pressures.reduce((a, b) => a + b, 0) / pressures.length
        : null,
    };
  }, [rows]);

  const hasFilters = Boolean(deviceId || from || to);

  const resetFilters = () => {
    setDeviceId('');
    setFrom('');
    setTo('');
    setPage(1);
  };

  const csv = () => {
    const head = ['Device', 'Site', 'Flow rate L/min', 'Pressure bar', 'Total litres', 'Recorded at'];
    const lines = [
      head,
      ...rows.map((r) => [
        r.device_name,
        r.site_name,
        r.flow_rate,
        r.pressure,
        r.total_litres,
        r.recorded_at,
      ]),
    ]
      .map((a) => a.map((v) => `"${String(v ?? '').replaceAll('"', '""')}"`).join(','))
      .join('\n');
    const blob = new Blob([lines], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aquaguard-readings.csv';
    a.click();
    URL.revokeObjectURL(url);
    toast?.success(`Exported ${rows.length} readings to CSV.`);
  };

  return (
    <>
      <PageHead
        kicker="RESOURCE ANALYTICS"
        title="Water usage"
        description="Explore recorded telemetry, filter readings by sensor or date range, and export CSV reports."
        action={
          <RippleButton className="primary" onClick={csv} disabled={!rows.length}>
            <Download size={16} /> Export CSV
          </RippleButton>
        }
      />

      <Notice error={err} />

      <div className="mini-stats">
        <div className="mini-stat">
          <div className="mini-stat-icon">
            <BarChart3 size={18} />
          </div>
          <div>
            <b>{total.toLocaleString()}</b>
            <span>Total readings</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon green">
            <Activity size={18} />
          </div>
          <div>
            <b>{stats.avgFlow.toFixed(1)} L/m</b>
            <span>Page avg flow</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon amber">
            <Droplets size={18} />
          </div>
          <div>
            <b>{stats.peakFlow.toFixed(1)} L/m</b>
            <span>Page peak flow</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon">
            <Gauge size={18} />
          </div>
          <div>
            <b>{stats.avgPressure !== null ? `${stats.avgPressure.toFixed(2)} bar` : '—'}</b>
            <span>Page avg pressure</span>
          </div>
        </div>
      </div>

      <div className="filterpanel">
        <label>
          Device
          <select
            value={deviceId}
            onChange={(e) => {
              setDeviceId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All devices</option>
            {devices.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          From date
          <input
            type="date"
            value={from}
            onChange={(e) => {
              setFrom(e.target.value);
              setPage(1);
            }}
          />
        </label>
        <label>
          To date
          <input
            type="date"
            value={to}
            onChange={(e) => {
              setTo(e.target.value);
              setPage(1);
            }}
          />
        </label>
        {hasFilters && (
          <button type="button" className="secondary" onClick={resetFilters}>
            <RotateCcw size={15} /> Reset
          </button>
        )}
      </div>

      <SpotlightCard className="panel">
        {rows.length ? (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Device / site</th>
                  <th>Flow rate</th>
                  <th>Pressure</th>
                  <th>Cumulative meter</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const pct =
                    stats.peakFlow > 0
                      ? Math.min(100, Math.max(6, (Number(r.flow_rate || 0) / stats.peakFlow) * 100))
                      : 0;
                  return (
                    <tr key={r.id}>
                      <td>
                        <b>{r.device_name}</b>
                        <small>{r.site_name}</small>
                      </td>
                      <td>
                        <div className="reading-cell">
                          <span className="reading-value">
                            {r.flow_rate}
                            <small>L/min</small>
                          </span>
                          <div className="flow-mini-bar">
                            <span style={{ width: `${pct}%` }} />
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="mono">{r.pressure ?? '—'}</span> bar
                      </td>
                      <td>
                        <span className="mono">{r.total_litres ?? '—'}</span> L
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {new Date(r.recorded_at).toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <Empty
            icon={BarChart3}
            title="No readings match these filters"
            detail="Telemetry appears here automatically after a registered device posts data to AquaGuard."
            action={
              hasFilters ? (
                <button type="button" className="secondary small" onClick={resetFilters}>
                  Clear filters
                </button>
              ) : null
            }
          />
        )}

        <div className="pagination">
          <span>
            <b className="mono">{total.toLocaleString()}</b> total readings · Page{' '}
            <b className="mono">{page}</b> of <b className="mono">{totalPages}</b>
          </span>
          <div className="pagination-btns">
            <button
              type="button"
              className="secondary small"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              <ChevronLeft size={14} /> Previous
            </button>
            <button
              type="button"
              className="secondary small"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </SpotlightCard>
    </>
  );
}
