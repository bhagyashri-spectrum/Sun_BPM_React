// src/dashboard/IncidentAnalyticsDashboard.jsx
import React, { useState, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, LabelList,
  AreaChart, Area,
} from 'recharts';
import {
  AlertCircle, TrendingUp, Activity, Filter, X, RefreshCw, ArrowLeft,
} from 'lucide-react';
import { getIncidentData } from '../services/apiService';
import { strings } from '../services/strings';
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

const SectionTitle = ({ children }) => (
  <h3 className="section-title">{children}</h3>
);

// ─── MAIN COMPONENT ──────────────────────────────────
const IncidentAnalyticsDashboard = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [employeeCategoryData, setEmployeeCategoryData] = useState([]);

  // Filters
  const [selectedMonth, setSelectedMonth] = useState('all');
  const [selectedPlantFilter, setSelectedPlantFilter] = useState('all');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedCategoryType, setSelectedCategoryType] = useState('all');
  const [selectedIncidentType, setSelectedIncidentType] = useState('all');
  const [selectedFinancialYear, setSelectedFinancialYear] = useState('all');
  const [selectedIncidentDrill, setSelectedIncidentDrill] = useState(null);

  const [activeTab, setActiveTab] = useState('overview');
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedKPIType, setSelectedKPIType] = useState(null);

  // ─── Fetch Functions ───────────────────────────────
  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await getIncidentData();
      const mappedData = result.map((item) => ({
        'Incident Date': item.Incidentdate,
        'Incident Time': item.IncidentTime,
        'Incident Location': item.Dim1 || '',
        'Reported By': item.ReportedBy,
        Plant: item.Dim2,
        Department: item.Dim3,
        Section: item.Dim4,
        'Incident Type': item.IncidentType,
        'Injury Type': item.LeadAssign || 'None',
        'Incident Description': item.IncidentDescription,
        'Immediate Action': item.ImmediateAction,
        'Financial Year': item.AccidentCategory || 'Unknown',
        'Incident Status': item.UAUCStatus || 'Open',
        CategoryType: item.CategoryType,
        FinancialLoss: item.FinancialLoss || 0,
        Category1: item.Category1 || 'Unknown',
        Category2: item.Category2 || 'Unknown',
      }));
      setData(mappedData);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployeeCategoryData = async () => {
    try {
      const res = await fetch(`${strings.localhost}/incident-employee-category`);
      const result = await res.json();
      setEmployeeCategoryData(result);
    } catch (err) {
      console.error('Employee Category API error:', err);
    }
  };

  useEffect(() => {
    fetchData();
    fetchEmployeeCategoryData();
  }, []);

  // ─── Helpers ────────────────────────────────────────
  const getMonthYear = (dateString) => {
    if (!dateString) return 'Unknown';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Unknown';
    return `${date.toLocaleString('default', { month: 'short' })} ${date.getFullYear()}`;
  };

  // ─── Filter Options ─────────────────────────────────
  const uniqueMonths = [...new Set(data.map(i => getMonthYear(i['Incident Date'])))];
  const uniquePlants = [...new Set(data.map(i => i.Plant).filter(Boolean))];
  const uniqueDepartments = [...new Set(data.map(i => i.Department).filter(Boolean))];
  const uniqueStatuses = [...new Set(data.map(i => i['Incident Status']).filter(Boolean))];
  const uniqueIncidentTypes = [...new Set(data.map(i => i['Incident Type']).filter(Boolean))];

  // ─── Filtered Data ──────────────────────────────────
  const filteredData = data.filter(item => {
    const monthMatch = selectedMonth === 'all' || getMonthYear(item['Incident Date']) === selectedMonth;
    const plantMatch = selectedPlantFilter === 'all' || item.Plant === selectedPlantFilter;
    const deptMatch = selectedDepartment === 'all' || item.Department === selectedDepartment;
    const statusMatch = selectedStatus === 'all' || item['Incident Status'] === selectedStatus;
    const catMatch = selectedCategoryType === 'all' || item.CategoryType === selectedCategoryType;
    const incTypeMatch = selectedIncidentType === 'all' || item['Incident Type'] === selectedIncidentType;
    const fyMatch = selectedFinancialYear === 'all' || item['Financial Year'] === selectedFinancialYear;
    return monthMatch && plantMatch && deptMatch && statusMatch && catMatch && incTypeMatch && fyMatch;
  });

  const handleResetFilters = () => {
    setSelectedFinancialYear('all');
    setSelectedMonth('all');
    setSelectedPlantFilter('all');
    setSelectedDepartment('all');
    setSelectedIncidentType('all');
    setSelectedCategoryType('all');
    setSelectedStatus('all');
  };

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

  const modalIncidentData = filteredData.filter((item) => {
    if (selectedKPIType === 'total') return true;
    if (selectedKPIType === 'open') return item['Incident Status']?.toLowerCase() === 'open';
    if (selectedKPIType === 'closed') return item['Incident Status']?.toLowerCase() === 'closed';
    return false;
  });

  // ─── Active Filters ─────────────────────────────────
  const activeFilters = [
    selectedFinancialYear !== 'all' && { key: 'fy', label: 'FY', value: selectedFinancialYear, reset: () => setSelectedFinancialYear('all') },
    selectedMonth !== 'all' && { key: 'mo', label: 'Month', value: selectedMonth, reset: () => setSelectedMonth('all') },
    selectedPlantFilter !== 'all' && { key: 'pl', label: 'Plant', value: selectedPlantFilter, reset: () => setSelectedPlantFilter('all') },
    selectedDepartment !== 'all' && { key: 'de', label: 'Dept', value: selectedDepartment, reset: () => setSelectedDepartment('all') },
    selectedIncidentType !== 'all' && { key: 'it', label: 'Incident Type', value: selectedIncidentType, reset: () => setSelectedIncidentType('all') },
    selectedCategoryType !== 'all' && { key: 'ct', label: 'Category', value: selectedCategoryType, reset: () => setSelectedCategoryType('all') },
    selectedStatus !== 'all' && { key: 'st', label: 'Status', value: selectedStatus, reset: () => setSelectedStatus('all') },
  ].filter(Boolean);

  // ─── KPI Calculations ──────────────────────────────
  const totalIncidents = filteredData.length;
  const openIncidents = filteredData.filter(i => i['Incident Status']?.toLowerCase() === 'open').length;
  const closedIncidents = filteredData.filter(i => i['Incident Status']?.toLowerCase() === 'closed').length;

  // ─── Chart Data ──────────────────────────────────────
  const reduce = (key) =>
    Object.entries(filteredData.reduce((a, i) => {
      const k = i[key] || 'Unknown';
      a[k] = (a[k] || 0) + 1;
      return a;
    }, {})).map(([name, value]) => ({ name, value }));

  const incidentTypeData = reduce('Incident Type');
  const categoryTypeData = reduce('CategoryType');
  const injuryTypeData = reduce('Injury Type');
  const plantData = reduce('Plant');
  const departmentData = reduce('Department');
  const sectionData = reduce('Section');

  const injuryTypeByIncident = Object.entries(
    filteredData
      .filter(i => !selectedIncidentDrill || i['Incident Type'] === selectedIncidentDrill)
      .reduce((acc, item) => {
        const key = item['Injury Type'] || 'Unknown';
        acc[key] = (acc[key] || 0) + 1;
        return acc;
      }, {})
  ).map(([name, value]) => ({ name, value }));

  const handleIncidentTypeClick = (data) => {
    setSelectedIncidentDrill(data.name);
  };

  const handleBackFromDrill = () => {
    setSelectedIncidentDrill(null);
  };

  const statusData = [
    { name: 'Open', value: openIncidents },
    { name: 'Closed', value: closedIncidents },
  ];

  const monthlyTrend = Object.entries(
    filteredData.reduce((a, i) => {
      const m = getMonthYear(i['Incident Date']);
      a[m] = (a[m] || 0) + 1;
      return a;
    }, {})
  ).map(([month, count]) => ({ month, count }));

  // ─── Employee Category Chart Data ──────────────────
  const employeeCategoryChartData = Object.values(
    employeeCategoryData.reduce((acc, item) => {
      const plant = item.Dim2 || 'Unknown';
      const category = item.CategoryOfEmployee || 'Others';
      if (!acc[plant]) acc[plant] = { plant };
      acc[plant][category] = (acc[plant][category] || 0) + 1;
      return acc;
    }, {})
  );

  const employeeCategories = Array.from(
    new Set(employeeCategoryData.map(i => i.CategoryOfEmployee || 'Others'))
  );

  const employeeCategoryPieData = Object.entries(
    employeeCategoryData.reduce((acc, item) => {
      const key = item.CategoryOfEmployee || 'Others';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  // ─── Loading ─────────────────────────────────────────
  if (loading) return (
    <div className="loading-container">
      <RefreshCw className="spinner" />
      <p className="loading-text">Loading Incident Analytics Data…</p>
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
    <div className="incident-dashboard">

      {/* ─── FILTER CARD ─── */}
      <div className="filter-card">
        <div className="filter-header">
          <Filter className="filter-icon" />
          <span className="filter-title">Data Filters</span>
        </div>
        <div className="filter-body">
          <div className="filter-grid">
            {[
              { label: 'Month', val: selectedMonth, set: setSelectedMonth, opts: uniqueMonths },
              { label: 'Location', val: selectedPlantFilter, set: setSelectedPlantFilter, opts: uniquePlants },
              { label: 'Department', val: selectedDepartment, set: setSelectedDepartment, opts: uniqueDepartments },
              { label: 'Incident Type', val: selectedIncidentType, set: setSelectedIncidentType, opts: uniqueIncidentTypes },
              { label: 'Status', val: selectedStatus, set: setSelectedStatus, opts: uniqueStatuses },
            ].map(f => (
              <div className="filter-item" key={f.label}>
                <label className="filter-label">{f.label}</label>
                <select
                  value={f.val}
                  onChange={e => f.set(e.target.value)}
                  className="filter-select"
                >
                  <option value="all">All</option>
                  {f.opts.map(o => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
            ))}
            <div className="filter-item filter-reset">
              <button onClick={handleResetFilters} className="reset-btn">Reset Filters</button>
            </div>
          </div>

          {activeFilters.length > 0 && (
            <div className="active-filters">
              <p className="active-filters-label">Active Filters</p>
              <div className="active-filters-list">
                {activeFilters.map(f => (
                  <span key={f.key} className="active-filter-chip">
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
          label="Total Incidents"
          value={totalIncidents}
          gradient="gradient-blue"
          icon={<Activity className="kpi-icon" />}
          onClick={() => handleKPIClick('total')}
        />
        <KPICard
          label="Open Incidents"
          value={openIncidents}
          gradient="gradient-red"
          icon={<AlertCircle className="kpi-icon" />}
          onClick={() => handleKPIClick('open')}
        />
        <KPICard
          label="Closed Incidents"
          value={closedIncidents}
          gradient="gradient-green"
          icon={<TrendingUp className="kpi-icon" />}
          onClick={() => handleKPIClick('closed')}
        />
      </div>

      {/* ─── TABS ─── */}
      <div className="tabs-container">
        <div className="tabs-list">
          {['overview', 'plant', 'department', 'incident', 'monthly', 'employee'].map(tab => (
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
                <SectionTitle>Incident Type Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={incidentTypeData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={110}
                        paddingAngle={3}
                        strokeWidth={0}
                      >
                        {incidentTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Category Type Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={categoryTypeData} barCategoryGap="28%" margin={{ top: 16, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 11 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                      <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" name="Count" radius={[4, 4, 0, 0]} maxBarSize={42}>
                        {categoryTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        <LabelList dataKey="value" position="top" style={{ fontSize: 11, fill: '#374151' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="chart-grid-2">
              <div className="chart-card">
                <SectionTitle>Injury Type Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={injuryTypeData} barCategoryGap="28%" margin={{ top: 16, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 11 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} angle={-10} textAnchor="end" height={50} />
                      <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} width={35} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="value" name="Count" radius={[4, 4, 0, 0]} maxBarSize={40}>
                        {injuryTypeData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                        <LabelList dataKey="value" position="top" style={{ fontSize: 11, fill: '#374151' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Incident Status</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={110}
                        paddingAngle={4}
                        strokeWidth={0}
                        label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                        labelLine
                      >
                        <Cell fill="#ef4444" />
                        <Cell fill="#10b981" />
                      </Pie>
                      <Tooltip content={<CustomTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Monthly Incident Trend (Overview)</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={monthlyTrend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="aRed" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                        <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 11 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 10 }} axisLine={false} tickLine={false} width={30} />
                    <Tooltip content={<CustomTooltip />} />
                    <Area type="monotone" dataKey="count" name="Incidents" stroke="#ef4444" fill="url(#aRed)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── PLANT TAB ─── */}
        {activeTab === 'plant' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Incidents by Location</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={380}>
                  <BarChart data={plantData} barCategoryGap="30%" margin={{ top: 20, right: 15, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: '#374151', fontSize: 13 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} width={35} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Incidents" radius={[4, 4, 0, 0]} maxBarSize={42}>
                      {plantData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      <LabelList dataKey="value" position="top" style={{ fontSize: 12, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Location Share Distribution</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={plantData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={110}
                      paddingAngle={2}
                      strokeWidth={0}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      labelLine
                    >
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

        {/* ─── DEPARTMENT TAB ─── */}
        {activeTab === 'department' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Incidents by Department</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={420}>
                  <BarChart data={departmentData} layout="vertical" margin={{ top: 10, right: 55, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={130} interval={0} tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Incidents" radius={[0, 6, 6, 0]}>
                      {departmentData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />)}
                      <LabelList dataKey="value" position="right" style={{ fontSize: 11, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card">
              <SectionTitle>Incidents by Section</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={360}>
                  <BarChart data={sectionData} layout="vertical" margin={{ top: 10, right: 55, left: 10, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                    <XAxis type="number" tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={150} interval={0} tick={{ fill: '#374151', fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value" name="Incidents" radius={[0, 6, 6, 0]}>
                      {sectionData.map((_, i) => <Cell key={i} fill={COLORS[(i + 2) % COLORS.length]} fillOpacity={0.85} />)}
                      <LabelList dataKey="value" position="right" style={{ fontSize: 11, fill: '#374151' }} />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── INCIDENT TYPE TAB ─── */}
        {activeTab === 'incident' && (
          <div className="tab-content">
            <div className="chart-card">
              <div className="chart-header-with-action">
                <SectionTitle>
                  {selectedIncidentDrill
                    ? `Injury Type for ${selectedIncidentDrill}`
                    : 'Incidents by Type — Distribution'}
                </SectionTitle>
                {selectedIncidentDrill && (
                  <button className="back-btn-small" onClick={handleBackFromDrill}>
                    <ArrowLeft size={12} /> Back
                  </button>
                )}
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={380}>
                  <PieChart>
                    <Pie
                      data={selectedIncidentDrill ? injuryTypeByIncident : incidentTypeData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={150}
                      paddingAngle={2}
                      strokeWidth={0}
                      onClick={!selectedIncidentDrill ? handleIncidentTypeClick : undefined}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(1)}%`}
                    >
                      {(selectedIncidentDrill ? injuryTypeByIncident : incidentTypeData).map((_, i) => (
                        <Cell key={i} fill={COLORS[i % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v) => [`${v}`, 'Count']} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <p className="chart-tip">
                {selectedIncidentDrill
                  ? "Showing injury type distribution for the selected incident type. Click 'Back' to return."
                  : 'Click on any incident type segment to drill down into its injury type distribution.'}
              </p>
            </div>
          </div>
        )}

        {/* ─── MONTHLY TREND TAB ─── */}
        {activeTab === 'monthly' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Monthly Incident Trend</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={360}>
                  <LineChart data={monthlyTrend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: '#374151', fontSize: 13 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} angle={-25} textAnchor="end" height={60} />
                    <YAxis tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} width={50} />
                    <Tooltip content={<CustomTooltip />} />
                    <Line type="monotone" dataKey="count" name="Incidents" stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4, fill: '#3b82f6' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {/* ─── EMPLOYEE CATEGORY TAB ─── */}
        {activeTab === 'employee' && (
          <div className="tab-content">
            <div className="chart-card">
              <SectionTitle>Employee Category by Plant</SectionTitle>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={380}>
                  <BarChart data={employeeCategoryChartData} barCategoryGap="30%" barGap={4} margin={{ top: 20, right: 15, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" vertical={false} />
                    <XAxis dataKey="plant" tick={{ fill: '#374151', fontSize: 13 }} axisLine={{ stroke: '#e5e7eb' }} tickLine={false} />
                    <YAxis tick={{ fill: '#374151', fontSize: 12 }} axisLine={false} tickLine={false} width={35} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                    {employeeCategories.map((cat, index) => (
                      <Bar key={cat} dataKey={cat} stackId="a" fill={COLORS[index % COLORS.length]} name={cat} radius={[4, 4, 0, 0]} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-grid-2">
              <div className="chart-card">
                <SectionTitle>Employee Category Distribution</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={employeeCategoryPieData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={65}
                        outerRadius={105}
                        paddingAngle={3}
                      >
                        {employeeCategoryPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip />
                      <Legend wrapperStyle={{ fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="chart-card">
                <SectionTitle>Plant-wise Employee Count — Horizontal</SectionTitle>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart
                      data={employeeCategoryChartData.map(p => ({
                        plant: p.plant,
                        total: (p['On Roll employee'] || 0) + (p['Contract Employee'] || 0) + (p['Others'] || 0)
                      }))}
                      layout="vertical"
                      margin={{ top: 5, right: 40, left: 10, bottom: 5 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" horizontal={false} />
                      <XAxis type="number" tick={{ fill: '#374151', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <YAxis type="category" dataKey="plant" width={80} tick={{ fill: '#374151', fontSize: 11 }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="total" name="Total Employees" radius={[0, 5, 5, 0]}>
                        {employeeCategoryChartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} fillOpacity={0.85} />)}
                        <LabelList dataKey="total" position="right" style={{ fontSize: 11, fill: '#374151' }} />
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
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

export default IncidentAnalyticsDashboard;