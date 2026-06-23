// src/dashboard/AuditAnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList,
} from 'recharts';
import {
  ClipboardList, RefreshCw, AlertTriangle, Filter, X,
  Database, Activity, TrendingUp,
} from 'lucide-react';
import { getAuditData } from '../services/apiService';
import './CombinedDashboard.css';

// ─── Colors ──────────────────────────────────────────
const COLORS = ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444', '#14B8A6', '#F97316'];

// ─── Custom Tooltip ──────────────────────────────────
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="custom-tooltip">
      <p className="tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }}>
          {p.name}: <span className="tooltip-value">{p.value}</span>
        </p>
      ))}
    </div>
  );
};

// ─── KPI Card ────────────────────────────────────────
const KPICard = ({ label, value, icon, gradient, onClick, trend }) => (
  <div 
    className={`kpi-card ${onClick ? 'clickable' : ''} ${gradient}`}
    onClick={() => {
      console.log('🖱️ KPI Clicked:', label);
      if (onClick) onClick();
    }}
    style={{ cursor: onClick ? 'pointer' : 'default' }}
  >
    <div className="kpi-card-content">
      <div>
        <p className="kpi-label">{label}</p>
        <p className="kpi-value">{value}</p>
        {trend && (
          <div className={`kpi-trend ${trend > 0 ? 'positive' : 'negative'}`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="kpi-icon-wrapper">{icon}</div>
    </div>
    <div className="kpi-glow" />
  </div>
);

const SectionTitle = ({ children }) => <h3 className="section-title">{children}</h3>;

// ─── MAIN COMPONENT ──────────────────────────────────
const AuditAnalyticsDashboard = () => {
  const [auditData, setAuditData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selPlant, setSelPlant] = useState('all');
  const [selDept, setSelDept] = useState('all');
  const [selStatus, setSelStatus] = useState('all');
  const [selMonth, setSelMonth] = useState('all');
  const [selFY, setSelFY] = useState('all');

  const [activeTab, setActiveTab] = useState('overview');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(null);

  // ─── Fetch ─────────────────────────────────────────
  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await getAuditData();
      setAuditData(result);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // ─── Filter Options ─────────────────────────────────
  const uniquePlants = [...new Set(auditData.map(d => d.Plant).filter(Boolean))];
  const uniqueDepts = [...new Set(auditData.map(d => d.Department).filter(Boolean))];
  const uniqueStatuses = [...new Set(auditData.map(d => d['Audit Status']).filter(Boolean))];
  const uniqueMonths = [...new Set(auditData.map(d => d.Month).filter(Boolean))];
  const uniqueFYs = [...new Set(auditData.map(d => d['Financial Year']).filter(Boolean))];

  // ─── Filtered Data ──────────────────────────────────
  const filteredData = auditData.filter(d =>
    (selPlant === 'all' || d.Plant === selPlant) &&
    (selDept === 'all' || d.Department === selDept) &&
    (selStatus === 'all' || d['Audit Status'] === selStatus) &&
    (selMonth === 'all' || d.Month === selMonth) &&
    (selFY === 'all' || d['Financial Year'] === selFY)
  );

  const resetFilters = () => {
    setSelPlant('all');
    setSelDept('all');
    setSelStatus('all');
    setSelMonth('all');
    setSelFY('all');
  };

  const activeFilters = [
    selFY !== 'all' && { key: 'fy', label: 'FY', value: selFY, reset: () => setSelFY('all') },
    selMonth !== 'all' && { key: 'mo', label: 'Month', value: selMonth, reset: () => setSelMonth('all') },
    selPlant !== 'all' && { key: 'pl', label: 'Plant', value: selPlant, reset: () => setSelPlant('all') },
    selDept !== 'all' && { key: 'de', label: 'Dept', value: selDept, reset: () => setSelDept('all') },
    selStatus !== 'all' && { key: 'st', label: 'Status', value: selStatus, reset: () => setSelStatus('all') },
  ].filter(Boolean);

  // ─── Analytics ──────────────────────────────────────
  const totalAudits = filteredData.length;
  const completedAudits = filteredData.filter(d => d['Audit Status'] === 'Completed').length;
  const inProgressAudits = filteredData.filter(d => d['Audit Status'] === 'In Progress').length;
  const plannedAudits = filteredData.filter(d => d['Audit Status'] === 'Planned').length;

  // ─── Chart Data ──────────────────────────────────────
  const statusData = [
    { name: 'Completed', value: completedAudits },
    { name: 'In Progress', value: inProgressAudits },
    { name: 'Planned', value: plannedAudits },
  ].filter(d => d.value > 0);

  const plantData = Object.entries(
    filteredData.reduce((acc, d) => {
      const key = d.Plant || 'Unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const deptData = Object.entries(
    filteredData.reduce((acc, d) => {
      const key = d.Department || 'Unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const monthlyTrend = Object.entries(
    filteredData.reduce((acc, d) => {
      const key = d.Month || 'Unknown';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([month, count]) => ({ month, count })).sort((a, b) => {
    const order = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return order.indexOf(a.month) - order.indexOf(b.month);
  });

  // ─── Modal ──────────────────────────────────────────
 const handleKPIClick = (type) => {
  console.log('🖱️ KPI Clicked:', type);
  setSelectedKPIType(type);
  setIsModalOpen(true);
};

const closeModal = () => {
  console.log('❌ Closing modal');
  setIsModalOpen(false);
  setSelectedKPIType(null);
};

  const modalData = filteredData.filter(d => {
    if (modalType === 'total') return true;
    if (modalType === 'completed') return d['Audit Status'] === 'Completed';
    if (modalType === 'inprogress') return d['Audit Status'] === 'In Progress';
    if (modalType === 'planned') return d['Audit Status'] === 'Planned';
    return false;
  });

  // ─── Loading ─────────────────────────────────────────
  if (loading) return (
    <div className="loading-container">
      <RefreshCw className="spinner" />
      <p className="loading-text">Loading Audit Analytics Data…</p>
    </div>
  );

  if (error) return (
    <div className="error-container">
      <AlertTriangle className="error-icon" />
      <p className="error-text">{error}</p>
      <button className="retry-btn" onClick={fetchData}>Retry</button>
    </div>
  );

  // ────────────────────────────────────────────────────
  return (
    <div className="audit-dashboard">

      {/* ─── FILTER CARD ─── */}
      <div className="filter-card">
        <div className="filter-header filter-header-purple">
          <Filter className="filter-icon" />
          <span className="filter-title">Data Filters</span>
        </div>
        <div className="filter-body">
          <div className="filter-grid">
            {[
              { label: 'Financial Year', val: selFY, set: setSelFY, opts: uniqueFYs },
              { label: 'Month', val: selMonth, set: setSelMonth, opts: uniqueMonths },
              { label: 'Plant', val: selPlant, set: setSelPlant, opts: uniquePlants },
              { label: 'Department', val: selDept, set: setSelDept, opts: uniqueDepts },
              { label: 'Status', val: selStatus, set: setSelStatus, opts: uniqueStatuses },
            ].map(f => (
              <div className="filter-item" key={f.label}>
                <label className="filter-label">{f.label}</label>
                <select value={f.val} onChange={e => f.set(e.target.value)} className="filter-select filter-select-purple">
                  <option value="all">All</option>
                  {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div className="filter-item filter-reset">
              <button className="reset-btn" onClick={resetFilters}>Reset Filters</button>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters active-filters-purple">
              <p className="active-filters-label">Active Filters</p>
              <div className="active-filters-list">
                {activeFilters.map(f => (
                  <span key={f.key} className="active-filter-chip active-filter-chip-purple">
                    {f.label}: {f.value}
                    <X className="filter-remove" onClick={f.reset} />
                  </span>
                ))}
                <span className="filter-count">{filteredData.length} audits found</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── KPI CARDS ─── */}
      <div className="kpi-grid">
        <KPICard
          label="Total Audits"
          value={totalAudits}
          gradient="gradient-purple"
          icon={<Database className="kpi-icon" />}
          onClick={() => handleKPIClick('total')}
        />
        <KPICard
          label="Completed"
          value={completedAudits}
          gradient="gradient-green"
          icon={<TrendingUp className="kpi-icon" />}
          onClick={() => handleKPIClick('completed')}
        />
        <KPICard
          label="In Progress"
          value={inProgressAudits}
          gradient="gradient-amber"
          icon={<Activity className="kpi-icon" />}
          onClick={() => handleKPIClick('inprogress')}
        />
        <KPICard
          label="Planned"
          value={plannedAudits}
          gradient="gradient-blue"
          icon={<ClipboardList className="kpi-icon" />}
          onClick={() => handleKPIClick('planned')}
        />
      </div>

      {/* ─── TABS ─── */}
      <div className="tabs-container">
        <div className="tabs-list">
          {['overview', 'plants', 'departments', 'trends'].map(tab => (
            <button
              key={tab}
              className={`tab-trigger ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* ─── OVERVIEW TAB ─── */}
        {activeTab === 'overview' && (
          <div className="tab-content">
            <div className="chart-grid-2">
              <div className="chart-card">
                <SectionTitle>Audit Status Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={65} outerRadius={110} paddingAngle={3} strokeWidth={0}>
                        {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Audit Type Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={plantData.slice(0, 8)} barCategoryGap="28%" margin={{ top: 16, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 11 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                      <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" name="Count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                        {plantData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        <LabelList dataKey="value" position="top" style={{ fontSize: 11, fill: '#374151' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Monthly Audit Trend</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={240}>
                  <LineChart data={monthlyTrend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 11 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="count" name="Audits" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── PLANTS TAB ─── */}
        {activeTab === 'plants' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Audits by Plant</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={360}>
                  <BarChart data={plantData} barCategoryGap="30%" margin={{ top: 20, right: 15, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 13 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Audits" radius={[4, 4, 0, 0]} maxBarSize={40}>
                      {plantData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      <LabelList dataKey="value" position="top" style={{ fontSize: 12, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Plant Distribution</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={plantData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} paddingAngle={2} strokeWidth={0} labelLine>
                      {plantData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => v} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── DEPARTMENTS TAB ─── */}
        {activeTab === 'departments' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Audits by Department</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={420}>
                  <BarChart data={deptData} layout="vertical" margin={{ top: 10, right: 55, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={130} interval={0} tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Audits" radius={[0, 6, 6, 0]}>
                      {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />)}
                      <LabelList dataKey="value" position="right" style={{ fontSize: 11, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Department Audit Share</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie data={deptData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} paddingAngle={2} strokeWidth={0} labelLine>
                      {deptData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v) => v} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── TRENDS TAB ─── */}
        {activeTab === 'trends' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Monthly Audit Trend</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={350}>
                  <LineChart data={monthlyTrend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 13 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="count" name="Audits" stroke="#8B5CF6" strokeWidth={2.5} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Year-on-Year Comparison</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={[{ year: '2024', count: totalAudits }]} barCategoryGap="35%" margin={{ top: 15, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="year" tick={{ fill: '#374151', fontSize: 12 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 11 }} axisLine={false} tickLine={false} width={65} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="count" name="Audits" fill="#8B5CF6" barSize={36} radius={[4, 4, 0, 0]}>
                      <LabelList dataKey="count" position="top" style={{ fontSize: 10, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>

     {/* ─── MODAL ─── */}
{isModalOpen && (
  <div className="modal-overlay">
    <div className="modal-content">
      <div className="modal-header">
        <h2 className="modal-title">
          {selectedKPIType === 'total' && 'Total Observations'}
          {selectedKPIType === 'open' && 'Open Observations'}
          {selectedKPIType === 'closed' && 'Closed Observations'}
          {selectedKPIType === 'pending' && 'Pending Observations'}
        </h2>
        <button className="modal-close" onClick={closeModal}>
          <X />
        </button>
      </div>
      <div className="modal-body">
        <table className="modal-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Date</th>
              <th>Plant</th>
              <th>Department</th>
              <th>Observation</th>
              <th>Category</th>
              <th>Status</th>
              <th>Pending With</th>
            </tr>
          </thead>
          <tbody>
            {modalObservationData.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '20px', color: '#6b7280' }}>
                  No records found
                </td>
              </tr>
            ) : (
              modalObservationData.map((item, index) => (
                <tr key={index}>
                  <td>{index + 1}</td>
                  <td>{item.Reportdate ? new Date(item.Reportdate).toLocaleDateString('en-GB') : '-'}</td>
                  <td>{item.Dim2}</td>
                  <td>{item.Dim3}</td>
                  <td>{item.Observation}</td>
                  <td>{item.Category}</td>
                  <td>
                    <span className={`status-tag ${item.ObservationStatus === 'Open' ? 'status-open' : 'status-closed'}`}>
                      {item.ObservationStatus}
                    </span>
                  </td>
                  <td>{item.PendingWith || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  </div>
)}

    </div>
  );
};

export default AuditAnalyticsDashboard;