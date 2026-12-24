import React, { useEffect, useMemo, useState } from 'react';
import { PageHead, Notice, Empty, RippleButton, SpotlightCard } from '../components/Ui';
import api, { errorMessage } from '../services/api';
import { AlertTriangle, CheckCircle2, Clock, Radio, MapPin, ShieldCheck, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const STATUS_TABS = [
  ['', 'All'],
  ['open', 'Open'],
  ['acknowledged', 'Acknowledged'],
  ['resolved', 'Resolved'],
];

function timeAgo(iso) {
  const diff = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

export default function Alerts() {
  const { user } = useAuth();
  const toast = useToast();
  const canRespond = ['admin', 'operator'].includes(user?.role);

  const [allRows, setAllRows] = useState([]);
  const [status, setStatus] = useState('');
  const [err, setErr] = useState('');
  const [busyId, setBusyId] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get('/alerts');
      setAllRows(r.data.alerts || []);
      setErr('');
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const counts = useMemo(() => {
    return {
      '': allRows.length,
      open: allRows.filter((a) => a.status === 'open').length,
      acknowledged: allRows.filter((a) => a.status === 'acknowledged').length,
      resolved: allRows.filter((a) => a.status === 'resolved').length,
    };
  }, [allRows]);

  const rows = useMemo(
    () => (status ? allRows.filter((a) => a.status === status) : allRows),
    [allRows, status]
  );

  const update = async (id, nextStatus) => {
    setBusyId(id);
    try {
      await api.patch(`/alerts/${id}/status`, { status: nextStatus });
      toast?.success(`Alert marked as ${nextStatus}.`);
      await load();
    } catch (e) {
      toast?.error(errorMessage(e));
      setErr(errorMessage(e));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <PageHead
        kicker="EVENT MANAGEMENT"
        badge={counts.open > 0 ? `${counts.open} OPEN` : 'CLEAR'}
        title="Leakage alerts"
        description="Review threshold violations, triage priority incidents, and track resolution status."
        action={
          <RippleButton className="secondary" onClick={load} disabled={loading}>
            <RefreshCw size={15} className={loading ? 'spin' : ''} /> Refresh
          </RippleButton>
        }
      />

      <Notice error={err} />

      <div className="toolbar">
        <div className="segmented" role="tablist" aria-label="Filter alerts by status">
          {STATUS_TABS.map(([val, label]) => (
            <button
              key={val || 'all'}
              type="button"
              role="tab"
              aria-selected={status === val}
              className={`seg-btn ${status === val ? 'active' : ''}`}
              onClick={() => setStatus(val)}
            >
              {label}
              <span className="seg-count">{counts[val]}</span>
            </button>
          ))}
        </div>
        <span className="count">{rows.length} events shown</span>
      </div>

      <div className="alertlist">
        {rows.length ? (
          rows.map((a, idx) => (
            <SpotlightCard
              className={`alertrow sev-${a.severity}`}
              key={a.id}
              style={{ animationDelay: `${idx * 0.04}s` }}
            >
              <div className={`alertsymbol ${a.severity}`}>
                <AlertTriangle size={20} />
                {a.status === 'open' && (a.severity === 'high' || a.severity === 'critical') && (
                  <span className="alert-beacon" aria-hidden="true" />
                )}
              </div>

              <div className="alertbody">
                <div className="alerttitle">{a.message}</div>
                <div className="alertmeta">
                  <span>
                    <Radio size={13} /> {a.device_name}
                  </span>
                  <span>
                    <MapPin size={13} /> {a.site_name}
                  </span>
                  <span title={new Date(a.created_at).toLocaleString()}>
                    <Clock size={13} /> {timeAgo(a.created_at)}
                  </span>
                </div>
                <div className="alerttags">
                  <span className={`severity ${a.severity}`}>{a.severity}</span>
                  <span className={`status ${a.status}`}>{a.status}</span>
                  <span className="alert-type-chip">{a.alert_type.replaceAll('_', ' ')}</span>
                </div>
              </div>

              {canRespond && (
                <div className="alertactions">
                  {a.status === 'open' && (
                    <RippleButton
                      className="secondary small"
                      disabled={busyId === a.id}
                      onClick={() => update(a.id, 'acknowledged')}
                    >
                      Acknowledge
                    </RippleButton>
                  )}
                  {a.status !== 'resolved' && (
                    <RippleButton
                      className="primary small"
                      disabled={busyId === a.id}
                      onClick={() => update(a.id, 'resolved')}
                    >
                      <CheckCircle2 size={14} /> Resolve
                    </RippleButton>
                  )}
                </div>
              )}
            </SpotlightCard>
          ))
        ) : (
          <div className="panel">
            <Empty
              icon={ShieldCheck}
              title={status ? `No ${status} alerts` : 'All clear — no alerts found'}
              detail="Threshold-based alerts will appear here automatically when incoming sensor readings indicate abnormal flow or pressure."
            />
          </div>
        )}
      </div>
    </>
  );
}
