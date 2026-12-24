import React, { useEffect, useMemo, useState } from 'react';
import api, { errorMessage } from '../services/api';
import {
  PageHead,
  Notice,
  Empty,
  Modal,
  ConfirmModal,
  RippleButton,
  SpotlightCard,
} from '../components/Ui';
import {
  Plus,
  Search,
  Trash2,
  Copy,
  Check,
  Pencil,
  MapPin,
  Radio,
  LayoutGrid,
  List,
  Activity,
  Wrench,
  KeyRound,
  X,
  Droplets,
  LoaderCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const emptySite = { name: '', location: '', description: '' };
const emptyDevice = {
  siteId: '',
  name: '',
  deviceType: 'combined',
  flowThreshold: 30,
  minPressure: 0.5,
  status: 'active',
};

export function Sites() {
  const { user } = useAuth();
  const toast = useToast();
  const canWrite = ['admin', 'operator'].includes(user?.role);
  const canDelete = user?.role === 'admin';

  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [form, setForm] = useState(emptySite);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    api
      .get('/sites')
      .then((r) => setRows(r.data.sites))
      .catch((e) => setError(errorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((x) =>
        `${x.name} ${x.location} ${x.description || ''}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [rows, query]
  );

  const totalDevices = useMemo(
    () => rows.reduce((sum, s) => sum + Number(s.device_count || 0), 0),
    [rows]
  );

  const openCreate = () => {
    setEditing(null);
    setForm(emptySite);
    setError('');
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      name: row.name,
      location: row.location,
      description: row.description || '',
    });
    setError('');
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) await api.put(`/sites/${editing.id}`, form);
      else await api.post('/sites', form);
      setModal(false);
      toast?.success(editing ? 'Site details updated.' : 'Monitoring site registered.');
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/sites/${confirmId}`);
      setConfirmId(null);
      toast?.success('Site deleted.');
      await load();
    } catch (e) {
      toast?.error(errorMessage(e));
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHead
        kicker="WATER NETWORK LOCATIONS"
        title="Monitoring sites"
        description="Organise water infrastructure by facility, building, or service area."
        action={
          canWrite ? (
            <RippleButton className="primary" onClick={openCreate}>
              <Plus size={16} /> Add site
            </RippleButton>
          ) : null
        }
      />

      <Notice error={error} />

      <div className="mini-stats">
        <div className="mini-stat">
          <div className="mini-stat-icon">
            <MapPin size={18} />
          </div>
          <div>
            <b>{rows.length}</b>
            <span>Total sites</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon green">
            <Radio size={18} />
          </div>
          <div>
            <b>{totalDevices}</b>
            <span>Linked sensors</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon">
            <Droplets size={18} />
          </div>
          <div>
            <b>{rows.filter((r) => Number(r.device_count) > 0).length}</b>
            <span>Active locations</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon amber">
            <Activity size={18} />
          </div>
          <div>
            <b>{rows.filter((r) => Number(r.device_count) === 0).length}</b>
            <span>Awaiting sensors</span>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search sites by name or location…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="toolbar-right">
          <span className="count">{filtered.length} locations</span>
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={view === 'grid' ? 'active' : ''}
              onClick={() => setView('grid')}
              title="Card view"
              aria-label="Card view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={view === 'table' ? 'active' : ''}
              onClick={() => setView('table')}
              title="Table view"
              aria-label="Table view"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length ? (
        view === 'grid' ? (
          <div className="entity-grid">
            {filtered.map((x, idx) => (
              <SpotlightCard
                key={x.id}
                className="entity-card"
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className="entity-card-head">
                  <div className="entity-icon">
                    <MapPin size={20} />
                  </div>
                  <div className="table-actions">
                    {canWrite && (
                      <button
                        type="button"
                        className="iconbtn"
                        onClick={() => openEdit(x)}
                        title="Edit site"
                      >
                        <Pencil size={15} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="iconbtn danger"
                        onClick={() => setConfirmId(x.id)}
                        title="Delete site"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>
                <h3>{x.name}</h3>
                <div className="entity-sub">
                  <MapPin size={13} /> {x.location}
                </div>
                <p className="entity-desc">{x.description || 'No description provided for this site.'}</p>
                <div className="entity-metrics">
                  <div>
                    <small>Sensors</small>
                    <b>{x.device_count}</b>
                  </div>
                  <div>
                    <small>Created</small>
                    <b>{new Date(x.created_at).toLocaleDateString()}</b>
                  </div>
                </div>
              </SpotlightCard>
            ))}
          </div>
        ) : (
          <div className="panel">
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Site</th>
                    <th>Location</th>
                    <th>Devices</th>
                    <th>Created</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((x) => (
                    <tr key={x.id}>
                      <td>
                        <b>{x.name}</b>
                        <small>{x.description || 'No description'}</small>
                      </td>
                      <td>{x.location}</td>
                      <td>
                        <span className="mono">{x.device_count}</span>
                      </td>
                      <td>{new Date(x.created_at).toLocaleDateString()}</td>
                      <td>
                        <div className="table-actions">
                          {canWrite && (
                            <button
                              type="button"
                              className="iconbtn"
                              onClick={() => openEdit(x)}
                              title="Edit site"
                            >
                              <Pencil size={15} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="iconbtn danger"
                              onClick={() => setConfirmId(x.id)}
                              title="Delete site"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="panel">
          <Empty
            icon={MapPin}
            title={query ? 'No matching sites' : 'No sites registered'}
            detail={
              query
                ? 'Try another search term.'
                : 'Create a monitoring site to organise devices and incoming water readings.'
            }
            action={
              !query && canWrite ? (
                <RippleButton className="primary small" onClick={openCreate}>
                  <Plus size={14} /> Register first site
                </RippleButton>
              ) : null
            }
          />
        </div>
      )}

      {modal && (
        <Modal
          title={editing ? 'Edit monitoring site' : 'Register a monitoring site'}
          subtitle="Keep facilities organised for accurate telemetry grouping."
          close={() => setModal(false)}
        >
          <form className="formstack" onSubmit={submit}>
            <label>
              Site name
              <input
                required
                minLength="2"
                maxLength="120"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Main campus"
              />
            </label>
            <label>
              Location
              <input
                required
                maxLength="255"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="City, facility or address"
              />
            </label>
            <label>
              Description
              <textarea
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Optional operational notes"
              />
            </label>
            <Notice error={error} />
            <RippleButton type="submit" className="primary" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle size={15} className="spin" /> Saving…
                </>
              ) : editing ? (
                'Save changes'
              ) : (
                'Create site'
              )}
            </RippleButton>
          </form>
        </Modal>
      )}

      {confirmId !== null && (
        <ConfirmModal
          title="Delete monitoring site?"
          message="This will permanently remove the site along with all associated devices and readings. This action cannot be undone."
          confirmLabel="Delete site"
          onConfirm={confirmDelete}
          onClose={() => setConfirmId(null)}
          busy={busy}
        />
      )}
    </>
  );
}

export function Devices() {
  const { user } = useAuth();
  const toast = useToast();
  const canWrite = ['admin', 'operator'].includes(user?.role);
  const canDelete = user?.role === 'admin';

  const [rows, setRows] = useState([]);
  const [sites, setSites] = useState([]);
  const [query, setQuery] = useState('');
  const [view, setView] = useState('grid');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [confirmId, setConfirmId] = useState(null);
  const [key, setKey] = useState('');
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState(emptyDevice);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () =>
    Promise.all([api.get('/devices'), api.get('/sites')])
      .then(([a, b]) => {
        setRows(a.data.devices);
        setSites(b.data.sites);
      })
      .catch((e) => setError(errorMessage(e)));

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(
    () =>
      rows.filter((x) =>
        `${x.name} ${x.site_name} ${x.device_type} ${x.status}`
          .toLowerCase()
          .includes(query.toLowerCase())
      ),
    [rows, query]
  );

  const counts = useMemo(
    () => ({
      total: rows.length,
      active: rows.filter((d) => d.status === 'active').length,
      maintenance: rows.filter((d) => d.status === 'maintenance').length,
      inactive: rows.filter((d) => d.status === 'inactive').length,
    }),
    [rows]
  );

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyDevice, siteId: sites[0]?.id || '' });
    setError('');
    setModal(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    setForm({
      siteId: row.site_id,
      name: row.name,
      deviceType: row.device_type,
      flowThreshold: row.flow_threshold,
      minPressure: row.min_pressure,
      status: row.status,
    });
    setError('');
    setModal(true);
  };

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) {
        await api.put(`/devices/${editing.id}`, form);
        toast?.success('Sensor configuration updated.');
      } else {
        const r = await api.post('/devices', form);
        setKey(r.data.device.deviceKey);
        setCopied(false);
        toast?.success('Device registered. Copy its API key now!');
      }
      setModal(false);
      await load();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    setBusy(true);
    try {
      await api.delete(`/devices/${confirmId}`);
      setConfirmId(null);
      toast?.success('Device removed.');
      await load();
    } catch (e) {
      toast?.error(errorMessage(e));
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const copyKey = async () => {
    try {
      await navigator.clipboard.writeText(key);
      setCopied(true);
      toast?.success('API key copied to clipboard.');
      setTimeout(() => setCopied(false), 2200);
    } catch {
      toast?.error('Unable to copy automatically — please select and copy manually.');
    }
  };

  return (
    <>
      <PageHead
        kicker="WATER SENSOR NETWORK"
        title="Devices & sensors"
        description="Register flow meters and pressure sensors, tune leak thresholds, and monitor connectivity."
        action={
          canWrite ? (
            <RippleButton className="primary" onClick={openCreate} disabled={!sites.length}>
              <Plus size={16} /> Add device
            </RippleButton>
          ) : null
        }
      />

      <Notice error={error} />

      {key && (
        <div className="keybox">
          <div className="keybox-info">
            <b>
              <KeyRound size={16} /> New device API key — copy and store securely (shown once)
            </b>
            <code>{key}</code>
          </div>
          <div className="keybox-actions">
            <RippleButton className="secondary small" onClick={copyKey}>
              {copied ? <Check size={15} /> : <Copy size={15} />}
              {copied ? 'Copied!' : 'Copy key'}
            </RippleButton>
            <button
              type="button"
              className="iconbtn"
              onClick={() => setKey('')}
              aria-label="Dismiss API key"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      )}

      <div className="mini-stats">
        <div className="mini-stat">
          <div className="mini-stat-icon">
            <Radio size={18} />
          </div>
          <div>
            <b>{counts.total}</b>
            <span>Total sensors</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon green">
            <Activity size={18} />
          </div>
          <div>
            <b>{counts.active}</b>
            <span>Active</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon amber">
            <Wrench size={18} />
          </div>
          <div>
            <b>{counts.maintenance}</b>
            <span>Maintenance</span>
          </div>
        </div>
        <div className="mini-stat">
          <div className="mini-stat-icon rose">
            <Radio size={18} />
          </div>
          <div>
            <b>{counts.inactive}</b>
            <span>Inactive</span>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="searchbox">
          <Search size={16} />
          <input
            placeholder="Search devices, sites, or status…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="toolbar-right">
          <span className="count">{filtered.length} devices</span>
          <div className="view-toggle" role="group" aria-label="View mode">
            <button
              type="button"
              className={view === 'grid' ? 'active' : ''}
              onClick={() => setView('grid')}
              title="Card view"
              aria-label="Card view"
            >
              <LayoutGrid size={15} />
            </button>
            <button
              type="button"
              className={view === 'table' ? 'active' : ''}
              onClick={() => setView('table')}
              title="Table view"
              aria-label="Table view"
            >
              <List size={15} />
            </button>
          </div>
        </div>
      </div>

      {filtered.length ? (
        view === 'grid' ? (
          <div className="entity-grid">
            {filtered.map((x, idx) => (
              <SpotlightCard
                key={x.id}
                className="entity-card"
                style={{ animationDelay: `${idx * 0.04}s` }}
              >
                <div className="entity-card-head">
                  <div className="entity-icon">
                    <Radio size={20} />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className={`status ${x.status}`}>{x.status}</span>
                    {canWrite && (
                      <button
                        type="button"
                        className="iconbtn"
                        onClick={() => openEdit(x)}
                        title="Edit device"
                      >
                        <Pencil size={14} />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        type="button"
                        className="iconbtn danger"
                        onClick={() => setConfirmId(x.id)}
                        title="Delete device"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
                <h3>{x.name}</h3>
                <div className="entity-sub">
                  <MapPin size={13} /> {x.site_name}
                  <span className="id-chip" style={{ marginTop: 0, marginLeft: 'auto' }}>
                    AG-{String(x.id).padStart(4, '0')}
                  </span>
                </div>
                <div className="entity-metrics">
                  <div>
                    <small>Flow limit</small>
                    <b>{x.flow_threshold} L/min</b>
                  </div>
                  <div>
                    <small>Min pressure</small>
                    <b>{x.min_pressure} bar</b>
                  </div>
                </div>
                <div className="entity-card-foot">
                  <span style={{ textTransform: 'capitalize' }}>
                    {x.device_type.replaceAll('_', ' ')}
                  </span>
                  <span>
                    {x.last_seen
                      ? new Date(x.last_seen).toLocaleDateString()
                      : 'Never connected'}
                  </span>
                </div>
              </SpotlightCard>
            ))}
          </div>
        ) : (
          <div className="panel">
            <div className="tablewrap">
              <table>
                <thead>
                  <tr>
                    <th>Device</th>
                    <th>Site</th>
                    <th>Type</th>
                    <th>Flow limit</th>
                    <th>Min. pressure</th>
                    <th>Status</th>
                    <th>Last seen</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((x) => (
                    <tr key={x.id}>
                      <td>
                        <b>{x.name}</b>
                        <span className="id-chip">AG-{String(x.id).padStart(4, '0')}</span>
                      </td>
                      <td>{x.site_name}</td>
                      <td style={{ textTransform: 'capitalize' }}>
                        {x.device_type.replaceAll('_', ' ')}
                      </td>
                      <td>
                        <span className="mono">{x.flow_threshold}</span> L/min
                      </td>
                      <td>
                        <span className="mono">{x.min_pressure}</span> bar
                      </td>
                      <td>
                        <span className={`status ${x.status}`}>{x.status}</span>
                      </td>
                      <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                        {x.last_seen
                          ? new Date(x.last_seen).toLocaleString()
                          : 'Never connected'}
                      </td>
                      <td>
                        <div className="table-actions">
                          {canWrite && (
                            <button
                              type="button"
                              className="iconbtn"
                              onClick={() => openEdit(x)}
                              title="Edit device"
                            >
                              <Pencil size={15} />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              type="button"
                              className="iconbtn danger"
                              onClick={() => setConfirmId(x.id)}
                              title="Delete device"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )
      ) : (
        <div className="panel">
          <Empty
            icon={Radio}
            title={query ? 'No matching devices' : 'No devices connected'}
            detail={
              query
                ? 'Try another search term.'
                : sites.length
                ? 'Register your first sensor or meter to begin collecting telemetry.'
                : 'Create a monitoring site before registering a device.'
            }
          />
        </div>
      )}

      {modal && (
        <Modal
          title={editing ? 'Edit sensor configuration' : 'Register a water sensor'}
          subtitle="Thresholds automatically trigger AquaGuard leak alerts."
          close={() => setModal(false)}
        >
          <form className="formstack" onSubmit={submit}>
            <label>
              Monitoring site
              <select
                required
                value={form.siteId}
                onChange={(e) => setForm({ ...form, siteId: e.target.value })}
              >
                <option value="">Choose a site</option>
                {sites.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Device name
              <input
                required
                minLength="2"
                maxLength="120"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Main inlet flow meter"
              />
            </label>
            <label>
              Device type
              <select
                value={form.deviceType}
                onChange={(e) => setForm({ ...form, deviceType: e.target.value })}
              >
                <option value="combined">Combined flow + pressure</option>
                <option value="flow_meter">Flow meter</option>
                <option value="pressure_sensor">Pressure sensor</option>
                <option value="smart_meter">Smart meter</option>
              </select>
            </label>
            <div className="formrow">
              <label>
                High-flow threshold (L/min)
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  required
                  value={form.flowThreshold}
                  onChange={(e) => setForm({ ...form, flowThreshold: e.target.value })}
                />
              </label>
              <label>
                Minimum pressure (bar)
                <input
                  type="number"
                  min="0"
                  step="0.1"
                  required
                  value={form.minPressure}
                  onChange={(e) => setForm({ ...form, minPressure: e.target.value })}
                />
              </label>
            </div>
            {editing && (
              <label>
                Device status
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="active">Active</option>
                  <option value="maintenance">Maintenance</option>
                  <option value="inactive">Inactive</option>
                </select>
              </label>
            )}
            <Notice error={error} />
            <RippleButton type="submit" className="primary" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle size={15} className="spin" /> Saving…
                </>
              ) : editing ? (
                'Save configuration'
              ) : (
                'Register device'
              )}
            </RippleButton>
          </form>
        </Modal>
      )}

      {confirmId !== null && (
        <ConfirmModal
          title="Delete sensor device?"
          message="Deleting this device will remove all historical telemetry readings linked to it. This cannot be undone."
          confirmLabel="Delete device"
          onConfirm={confirmDelete}
          onClose={() => setConfirmId(null)}
          busy={busy}
        />
      )}
    </>
  );
}
