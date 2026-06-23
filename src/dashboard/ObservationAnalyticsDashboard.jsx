// src/dashboard/ObservationAnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from 'recharts';
import {
  AlertCircle, Activity, Clock, ArrowLeft,
  TrendingUp, X, RefreshCw, Filter
} from 'lucide-react';
import { getObservationData } from '../services/apiService';
import './CombinedDashboard.css';

// ─── Colors ──────────────────────────────────────────
const COLORS = ['#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899', '#14b8a6', '#f97316'];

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
const ObservationAnalyticsDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Filters
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedPlant, setSelectedPlant] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedObservation, setSelectedObservation] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedTypeofObservation, setSelectedTypeofObservation] = useState('all');

  const [activeTab, setActiveTab] = useState('overview');

  // Drill-down state
  const [drillDownState, setDrillDownState] = useState({ level: 'plant' });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKPIType, setSelectedKPIType] = useState(null);

  // ─── Fetch ─────────────────────────────────────────
  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await getObservationData();
      setData(result);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  // ─── Helpers ────────────────────────────────────────
  const getMonthYear = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Unknown';
    return `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
  };

  // ─── Filter Options ─────────────────────────────────
  const uniqueMonths = [...new Set(data.map(d => getMonthYear(d.Reportdate)))].sort();
  const uniquePlants = [...new Set(data.map(d => d.Dim2).filter(Boolean))];
  const uniqueDepartments = [...new Set(data.map(d => d.Dim3).filter(Boolean))];
  const uniqueObservations = [...new Set(data.map(d => d.Observation).filter(Boolean))];
  const uniqueCategories = [...new Set(data.map(d => d.Category).filter(Boolean))];
  const uniqueTypeofObservations = [...new Set(data.map(d => d.TypeofObservation).filter(Boolean))];

  // ─── Filtered Data ──────────────────────────────────
  const filteredData = data.filter(item => {
    const monthMatch = selectedMonth === 'all' || getMonthYear(item.Reportdate) === selectedMonth;
    const plantMatch = selectedPlant === 'all' || item.Dim2 === selectedPlant;
    const deptMatch = selectedDepartment === 'all' || item.Dim3 === selectedDepartment;
    const obsMatch = selectedObservation === 'all' || item.Observation === selectedObservation;
    const catMatch = selectedCategory === 'all' || item.Category === selectedCategory;
    const typeMatch = selectedTypeofObservation === 'all' || item.TypeofObservation === selectedTypeofObservation;
    return monthMatch && plantMatch && deptMatch && obsMatch && catMatch && typeMatch;
  });

  const resetFilters = () => {
    setSelectedMonth('all');
    setSelectedPlant('all');
    setSelectedDepartment('all');
    setSelectedObservation('all');
    setSelectedCategory('all');
    setSelectedTypeofObservation('all');
  };

  const activeFilters = [
    selectedMonth !== 'all' && { key: 'mo', label: 'Month', value: selectedMonth, reset: () => setSelectedMonth('all') },
    selectedPlant !== 'all' && { key: 'pl', label: 'Plant', value: selectedPlant, reset: () => setSelectedPlant('all') },
    selectedDepartment !== 'all' && { key: 'de', label: 'Dept', value: selectedDepartment, reset: () => setSelectedDepartment('all') },
    selectedObservation !== 'all' && { key: 'ob', label: 'Observation', value: selectedObservation, reset: () => setSelectedObservation('all') },
    selectedCategory !== 'all' && { key: 'ca', label: 'Category', value: selectedCategory, reset: () => setSelectedCategory('all') },
    selectedTypeofObservation !== 'all' && { key: 'ty', label: 'Type', value: selectedTypeofObservation, reset: () => setSelectedTypeofObservation('all') },
  ].filter(Boolean);

  // ─── Drill-down Logic ──────────────────────────────
  const getDrillDownData = () => {
    const { level, selectedPlant: sp, selectedDepartment: sd, selectedObservation: so, selectedCategory: sc, selectedOthersCategory: soc, selectedPriority: spr } = drillDownState;
    let w = filteredData;
    if (level === 'plant') {
      return Object.entries(w.reduce((a, i) => { const k = i.Dim2 || 'Unknown'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    if (level === 'department' && sp) {
      w = w.filter(i => i.Dim2 === sp);
      return Object.entries(w.reduce((a, i) => { const k = i.Dim3 || 'Unknown'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    if (level === 'observation' && sp && sd) {
      w = w.filter(i => i.Dim2 === sp && i.Dim3 === sd);
      return Object.entries(w.reduce((a, i) => { const k = i.Observation || 'Unknown'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    if (level === 'category' && sp && sd && so) {
      w = w.filter(i => i.Dim2 === sp && i.Dim3 === sd && i.Observation === so);
      return Object.entries(w.reduce((a, i) => { const k = i.Category || 'Unknown'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    if (level === 'others' && sp && sd && so && sc) {
      w = w.filter(i => i.Dim2 === sp && i.Dim3 === sd && i.Observation === so && i.Category === sc);
      return Object.entries(w.reduce((a, i) => { const k = i.OthersCategory || 'Not Specified'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    if (level === 'priority' && sp && sd && so && sc && soc) {
      w = w.filter(i => i.Dim2 === sp && i.Dim3 === sd && i.Observation === so && i.Category === sc && (i.OthersCategory || 'Not Specified') === soc);
      return Object.entries(w.reduce((a, i) => { const k = i.Priority || 'Unknown'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    if (level === 'status' && spr !== undefined) {
      w = w.filter(i => i.Dim2 === sp && i.Dim3 === sd && i.Observation === so && i.Category === sc && (i.OthersCategory || 'Not Specified') === soc && i.ObsPriority === spr);
      return Object.entries(w.reduce((a, i) => { const k = i.ObservationStatus || 'Unknown'; a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));
    }
    return [];
  };

  const handlePieClick = (d) => {
    const { level } = drillDownState;
    if (level === 'plant') setDrillDownState({ level: 'department', selectedPlant: d.name });
    else if (level === 'department') setDrillDownState({ ...drillDownState, level: 'observation', selectedDepartment: d.name });
    else if (level === 'observation') setDrillDownState({ ...drillDownState, level: 'category', selectedObservation: d.name });
    else if (level === 'category') setDrillDownState({ ...drillDownState, level: 'others', selectedCategory: d.name });
    else if (level === 'others') setDrillDownState({ ...drillDownState, level: 'priority', selectedOthersCategory: d.name });
    else if (level === 'priority') {
      const m = d.name.match(/(\d+)days/);
      setDrillDownState({ ...drillDownState, level: 'status', selectedPriority: m ? parseInt(m[1]) : undefined });
    }
  };

  const handleBackClick = () => {
    const { level } = drillDownState;
    if (level === 'department') setDrillDownState({ level: 'plant' });
    else if (level === 'observation') setDrillDownState({ level: 'department', selectedPlant: drillDownState.selectedPlant });
    else if (level === 'category') setDrillDownState({ level: 'observation', selectedPlant: drillDownState.selectedPlant, selectedDepartment: drillDownState.selectedDepartment });
    else if (level === 'others') setDrillDownState({ level: 'category', selectedPlant: drillDownState.selectedPlant, selectedDepartment: drillDownState.selectedDepartment, selectedObservation: drillDownState.selectedObservation });
    else if (level === 'priority') setDrillDownState({ level: 'others', selectedPlant: drillDownState.selectedPlant, selectedDepartment: drillDownState.selectedDepartment, selectedObservation: drillDownState.selectedObservation, selectedCategory: drillDownState.selectedCategory });
    else if (level === 'status') setDrillDownState({ level: 'priority', selectedPlant: drillDownState.selectedPlant, selectedDepartment: drillDownState.selectedDepartment, selectedObservation: drillDownState.selectedObservation, selectedCategory: drillDownState.selectedCategory, selectedOthersCategory: drillDownState.selectedOthersCategory });
  };

  const getDrillDownTitle = () => {
    const { level, selectedPlant: sp, selectedDepartment: sd, selectedObservation: so, selectedCategory: sc, selectedOthersCategory: soc } = drillDownState;
    if (level === 'plant') return 'Observations by Location';
    if (level === 'department') return `Departments in ${sp}`;
    if (level === 'observation') return `Observation Types in ${sd} (${sp})`;
    if (level === 'category') return `Categories for ${so}`;
    if (level === 'others') return `Other Categories for ${sc}`;
    if (level === 'priority') return `Priority Distribution for ${soc}`;
    if (level === 'status') return 'Status Distribution';
    return 'Drill-Down Analysis';
  };

  // ─── KPI Click ──────────────────────────────────────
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

  const modalObservationData = filteredData.filter((item) => {
    if (selectedKPIType === 'total') return true;
    if (selectedKPIType === 'open') return item.ObservationStatus === 'Open';
    if (selectedKPIType === 'closed') return item.ObservationStatus === 'Closed';
    if (selectedKPIType === 'pending') return item.PendingWith && item.PendingWith !== '';
    return false;
  });

  // ─── Analytics ──────────────────────────────────────
  const statusByPlantMonth = filteredData.reduce((acc, item) => {
    const month = getMonthYear(item.Reportdate);
    const plant = item.Dim2 || 'Unknown';
    const key = `${plant}_${month}`;
    if (!acc[key]) acc[key] = { plant, month, statuses: {}, pendingWith: {}, count: 0 };
    acc[key].count++;
    const sk = item.DocStatus || 'No Status';
    acc[key].statuses[sk] = (acc[key].statuses[sk] || 0) + 1;
    const pk = item.PendingWith || 'Unassigned';
    acc[key].pendingWith[pk] = (acc[key].pendingWith[pk] || 0) + 1;
    return acc;
  }, {});
  const statusPlantData = Object.values(statusByPlantMonth);

  const reduce = (key) =>
    Object.entries(filteredData.reduce((a, i) => { const k = String(i[key] || 'Unknown'); a[k] = (a[k] || 0) + 1; return a; }, {})).map(([name, value]) => ({ name, value }));

  const statusData = reduce('ObservationStatus');
  const typeData = reduce('TypeofObservation');
  const plantData = reduce('Dim2');
  const deptData = reduce('Dim3');
  const categoryData = reduce('Category');
  const priorityData = reduce('Priority');

  const monthlyTrend = Object.values(
    filteredData.reduce((acc, item) => {
      const month = getMonthYear(item.Reportdate);
      if (!acc[month]) acc[month] = { month, count: 0, open: 0, closed: 0 };
      acc[month].count++;
      if (item.ObservationStatus === 'Open') acc[month].open++;
      if (item.ObservationStatus === 'Closed') acc[month].closed++;
      return acc;
    }, {})
  ).sort((a, b) => new Date(a.month).getTime() - new Date(b.month).getTime());

  const observationByType = filteredData.reduce((acc, item) => {
    const plant = item.Dim2 || 'Unknown';
    const obsType = item.Observation || 'Unknown';
    if (!acc[plant]) acc[plant] = {};
    acc[plant][obsType] = (acc[plant][obsType] || 0) + 1;
    return acc;
  }, {});
  const observationByTypeData = Object.entries(observationByType).map(([plant, obs]) => ({ plant, ...obs }));
  const uniqueObsTypes = [...new Set(filteredData.map(d => d.Observation).filter(Boolean))];

  const advancedAnalytics = {
    overview: {
      totalObservations: filteredData.length,
      openObservations: filteredData.filter(i => i.ObservationStatus === 'Open').length,
      closedObservations: filteredData.filter(i => i.ObservationStatus === 'Closed').length,
      pendingApprovals: filteredData.filter(i => i.PendingWith && i.PendingWith !== '').length,
    }
  };

  // ─── Loading ─────────────────────────────────────────
  if (loading) return (
    <div className="loading-container">
      <RefreshCw className="spinner" />
      <p className="loading-text">Loading Observation Data…</p>
    </div>
  );

  if (error) return (
    <div className="error-container">
      <AlertCircle className="error-icon" />
      <p className="error-text">{error}</p>
      <button className="retry-btn" onClick={fetchData}>Retry</button>
    </div>
  );

  // ────────────────────────────────────────────────────
  return (
    <div className="observation-dashboard">

      {/* ─── FILTER CARD ─── */}
      <div className="filter-card">
        <div className="filter-header filter-header-purple">
          <Filter className="filter-icon" />
          <span className="filter-title">Data Filters</span>
        </div>
        <div className="filter-body">
          <div className="filter-grid">
            {[
              { label: 'Month', val: selectedMonth, set: setSelectedMonth, opts: uniqueMonths },
              { label: 'Location', val: selectedPlant, set: setSelectedPlant, opts: uniquePlants },
              { label: 'Department', val: selectedDepartment, set: setSelectedDepartment, opts: uniqueDepartments },
              { label: 'Observation', val: selectedObservation, set: setSelectedObservation, opts: uniqueObservations },
              { label: 'Category', val: selectedCategory, set: setSelectedCategory, opts: uniqueCategories },
              { label: 'Type', val: selectedTypeofObservation, set: setSelectedTypeofObservation, opts: uniqueTypeofObservations },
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
                <span className="filter-count">{filteredData.length} records found</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ─── KPI CARDS ─── */}
      <div className="kpi-grid">
        <KPICard
          label="Total Observations"
          value={advancedAnalytics.overview.totalObservations}
          gradient="gradient-blue"
          icon={<Activity className="kpi-icon" />}
          onClick={() => handleKPIClick('total')}
        />
        <KPICard
          label="Open Observations"
          value={advancedAnalytics.overview.openObservations}
          gradient="gradient-red"
          icon={<AlertCircle className="kpi-icon" />}
          onClick={() => handleKPIClick('open')}
        />
        <KPICard
          label="Closed Observations"
          value={advancedAnalytics.overview.closedObservations}
          gradient="gradient-green"
          icon={<TrendingUp className="kpi-icon" />}
          onClick={() => handleKPIClick('closed')}
        />
        <KPICard
          label="Pending Observations"
          value={advancedAnalytics.overview.pendingApprovals}
          gradient="gradient-amber"
          icon={<Clock className="kpi-icon" />}
          onClick={() => handleKPIClick('pending')}
        />
      </div>

      {/* ─── TABS ─── */}
      <div className="tabs-container">
        <div className="tabs-list">
          {['overview', 'drilldown', 'charts', 'status'].map(tab => (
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
                <SectionTitle>Monthly Observation Trend</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <LineChart data={monthlyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip content={<CustomTooltip />} />
                      <Legend />
                      <Line type="monotone" dataKey="count" name="Total" stroke="#3B82F6" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="open" name="Open" stroke="#EF4444" strokeWidth={2.5} />
                      <Line type="monotone" dataKey="closed" name="Closed" stroke="#10B981" strokeWidth={2.5} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Status Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie data={statusData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={110} paddingAngle={2} strokeWidth={0} labelLine={false}>
                        {statusData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="chart-grid-3">
              <div className="chart-card">
                <SectionTitle>Location-wise Observations</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={plantData} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis type="number" />
                      <YAxis type="category" dataKey="name" width={100} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                        {plantData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Priority Risk Mix</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie data={priorityData} dataKey="value" nameKey="name" innerRadius={60} outerRadius={100}>
                        {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Category Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={categoryData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                      <XAxis dataKey="name" />
                      <YAxis />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                        {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── DRILLDOWN TAB ─── */}
        {activeTab === 'drilldown' && (
          <div className="tab-content">
            <div className="chart-card">
              <div className="chart-header-with-action">
                <SectionTitle>{getDrillDownTitle()}</SectionTitle>
                {drillDownState.level !== 'plant' && (
                  <button className="back-btn-small" onClick={handleBackClick}>
                    <ArrowLeft size={12} /> Back
                  </button>
                )}
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={420}>
                  {(() => {
                    const data = getDrillDownData();
                    const level = drillDownState.level;

                    if (['plant', 'observation'].includes(level)) {
                      return (
                        <BarChart data={data} onClick={(state) => { if (state?.activeLabel) handlePieClick({ name: state.activeLabel }); }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis dataKey="name" />
                          <YAxis />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Bar>
                        </BarChart>
                      );
                    }

                    if (level === 'department') {
                      return (
                        <BarChart data={data} layout="vertical" onClick={(state) => { if (state?.activeLabel) handlePieClick({ name: state.activeLabel }); }}>
                          <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                          <XAxis type="number" />
                          <YAxis type="category" dataKey="name" width={120} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Bar>
                        </BarChart>
                      );
                    }

                    if (['category', 'priority'].includes(level)) {
                      return (
                        <PieChart>
                          <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={70} outerRadius={140} paddingAngle={3}>
                            {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip />
                          <Legend />
                        </PieChart>
                      );
                    }

                    return (
                      <PieChart>
                        <Pie data={data} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={140} paddingAngle={3} label={({ percent }) => `${(percent * 100).toFixed(0)}%`} onClick={handlePieClick}>
                          {data.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    );
                  })()}
                </ResponsiveContainer>
              </div>
              {drillDownState.level !== 'status' && (
                <p className="chart-tip"><strong>Tip:</strong> Click chart to drill deeper.</p>
              )}
            </div>
          </div>
        )}

        {/* ─── STATUS TAB ─── */}
        {activeTab === 'status' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Pending Observation Status — by Location &amp; Month</SectionTitle>
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Plant</th>
                      <th>Month</th>
                      <th>Count</th>
                      <th>Status</th>
                      <th>Pending With</th>
                    </tr>
                  </thead>
                  <tbody>
                    {statusPlantData.map((item, idx) => (
                      <tr key={idx}>
                        <td><strong>{item.plant}</strong></td>
                        <td>{item.month}</td>
                        <td><span className="badge badge-blue">{item.count}</span></td>
                        <td>
                          {Object.entries(item.statuses).map(([s, c]) => (
                            <span key={s} className={`status-tag ${s.toLowerCase().includes('open') ? 'status-open' : s.toLowerCase().includes('closed') ? 'status-closed' : 'status-default'}`}>
                              {s}: {c}
                            </span>
                          ))}
                        </td>
                        <td>
                          {Object.entries(item.pendingWith).map(([p, c]) => (
                            <span key={p} className="status-tag status-pending">
                              {p}: {c}
                            </span>
                          ))}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ─── CHARTS TAB ─── */}
        {activeTab === 'charts' && (
          <div className="tab-content">
            <div className="chart-grid-2">
              <div className="chart-card">
                <SectionTitle>Priority Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={priorityData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={3} strokeWidth={0}>
                        {priorityData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Observation Type Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={typeData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={100} paddingAngle={3} strokeWidth={0}>
                        {typeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Category Distribution</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={categoryData} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 11 }} angle={-20} textAnchor="end" height={60} />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={50}>
                      {categoryData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Observation Types by Location</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={observationByTypeData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="plant" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend />
                    {uniqueObsTypes.map((obs, i) => (
                      <Bar key={obs} dataKey={obs} stackId="a" fill={COLORS[i % COLORS.length]} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Monthly Observation Trend</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={monthlyTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="count" stroke="#8b5cf6" strokeWidth={2.5} />
                  </LineChart>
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

export default ObservationAnalyticsDashboard;