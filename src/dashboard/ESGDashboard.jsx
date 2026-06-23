// src/dashboard/ESGDashboard.jsx
import React, { useState, useEffect, useMemo, lazy, Suspense } from 'react';
import { 
  Search, 
  ChevronDown, 
  AlertCircle, 
  RefreshCw,
  LayoutDashboard,
  TrendingUp,
  Users,
  Leaf,
  Zap,
  Droplets,
  Trash2,
  ClipboardList,
  Eye,
  Activity,
  Filter
} from 'lucide-react';
import { getIncidentData, getObservationData, getAuditData } from '../services/apiService';
import './ESGDashboard.css';

// ─── Import all module dashboards ────────────────────
import IncidentAnalyticsDashboard from './IncidentAnalyticsDashboard';
import ObservationAnalyticsDashboard from './ObservationAnalyticsDashboard';
import AuditAnalyticsDashboard from './AuditAnalyticsDashboard';

// ─── Module Configurations ────────────────────────────

const MODULES = {
  incident: {
    id: 'incident',
    name: 'Incident Analytics',
    icon: AlertCircle,
    iconColor: '#EF4444',
    bgColor: '#FEE2E2',
    category: 'Safety',
    description: 'Track and analyze workplace incidents',
    component: IncidentAnalyticsDashboard, // ✅ Added component reference
    kpiFields: ['total', 'open', 'closed'],
  },
  observation: {
    id: 'observation',
    name: 'Observation Analytics',
    icon: Eye,
    iconColor: '#8B5CF6',
    bgColor: '#EDE9FE',
    category: 'Safety',
    description: 'Monitor safety observations and trends',
    component: ObservationAnalyticsDashboard, // ✅ Added component reference
    kpiFields: ['total', 'open', 'closed', 'pending'],
  },
  audit: {
    id: 'audit',
    name: 'Audit Analytics',
    icon: ClipboardList,
    iconColor: '#F59E0B',
    bgColor: '#FEF3C7',
    category: 'Compliance',
    description: 'Track audit performance and compliance',
    component: AuditAnalyticsDashboard, // ✅ Added component reference
    kpiFields: ['total', 'completed', 'inprogress', 'planned'],
  },
//   energy: {
//     id: 'energy',
//     name: 'Energy Analytics',
//     icon: Zap,
//     iconColor: '#F97316',
//     bgColor: '#FFEDD5',
//     category: 'Energy',
//     description: 'Monitor energy consumption and efficiency',
//     // component: EnergyAnalyticsDashboard, // Add when available
//     kpiFields: ['total', 'consumption', 'savings'],
//   },
//   water: {
//     id: 'water',
//     name: 'Water Analytics',
//     icon: Droplets,
//     iconColor: '#3B82F6',
//     bgColor: '#DBEAFE',
//     category: 'Resources',
//     description: 'Track water usage and conservation',
//     // component: WaterAnalyticsDashboard, // Add when available
//     kpiFields: ['withdrawal', 'discharge', 'consumption'],
//   },
//   waste: {
//     id: 'waste',
//     name: 'Waste Analytics',
//     icon: Trash2,
//     iconColor: '#10B981',
//     bgColor: '#D1FAE5',
//     category: 'Waste',
//     description: 'Monitor waste generation and disposal',
//     // component: WasteAnalyticsDashboard, // Add when available
//     kpiFields: ['generated', 'recovered', 'disposed'],
//   },
};

// ─── Loading Fallback ──────────────────────────────────
const ModuleLoader = () => (
  <div className="module-loader">
    <RefreshCw className="module-loader-spinner" />
    <span>Loading module...</span>
  </div>
);

// ─── KPI Card Component ──────────────────────────────
const KPICard = ({ label, value, icon, color, bgColor, onClick, trend }) => (
  <div className="kpi-card" onClick={onClick}>
    <div className="kpi-card-left">
      <div className="kpi-icon" style={{ background: bgColor, color: color }}>
        {icon}
      </div>
      <div>
        <p className="kpi-label">{label}</p>
        <p className="kpi-value">{value}</p>
      </div>
    </div>
    {trend && (
      <div className={`kpi-trend ${trend > 0 ? 'positive' : 'negative'}`}>
        {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
      </div>
    )}
  </div>
);

// ─── Module Card Component ────────────────────────────
const ModuleCard = ({ module, isActive, onClick }) => {
  const Icon = module.icon;
  return (
    <div 
      className={`module-card ${isActive ? 'active' : ''}`}
      onClick={onClick}
    >
      <div className="module-card-icon" style={{ background: module.bgColor, color: module.iconColor }}>
        <Icon size={20} />
      </div>
      <div className="module-card-info">
        <span className="module-card-name">{module.name}</span>
        <span className="module-card-category">{module.category}</span>
      </div>
      {isActive && <div className="module-card-active-indicator" />}
    </div>
  );
};

// ─── MAIN COMPONENT ────────────────────────────────────
const ESGDashboard = () => {
  const [activeModule, setActiveModule] = useState('observation');
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [moduleData, setModuleData] = useState({});
  const [error, setError] = useState(null);

  // ─── Fetch Module Data ──────────────────────────────
  const fetchModuleData = async (moduleId) => {
    setIsLoading(true);
    setError(null);
    try {
      let data = [];
      switch (moduleId) {
        case 'incident':
          data = await getIncidentData();
          break;
        case 'observation':
          data = await getObservationData();
          break;
        case 'audit':
          data = await getAuditData();
          break;
        default:
          data = [];
      }
      console.log(`📊 ${moduleId} Data:`, data.length, 'records');
      setModuleData(prev => ({ ...prev, [moduleId]: data }));
    } catch (err) {
      setError(err.message || 'Failed to load module data');
      console.error('Fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // ─── Load initial module ─────────────────────────────
  useEffect(() => {
    fetchModuleData(activeModule);
  }, [activeModule]);

  // ─── Filter Modules ──────────────────────────────────
  const filteredModules = useMemo(() => {
    if (!searchQuery) return Object.values(MODULES);
    return Object.values(MODULES).filter(m => 
      m.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [searchQuery]);

  // ─── Get Active Module Config ───────────────────────
  const activeModuleConfig = MODULES[activeModule];
  const activeModuleData = moduleData[activeModule] || [];

  // ─── Get Active Module Component ────────────────────
  const ActiveComponent = activeModuleConfig?.component;

  // ─── Calculate KPIs ──────────────────────────────────
  const calculateKPIs = (data, moduleId) => {
    switch (moduleId) {
      case 'incident':
        const open = data.filter(d => d['Incident Status']?.toLowerCase() === 'open').length;
        const closed = data.filter(d => d['Incident Status']?.toLowerCase() === 'closed').length;
        return { total: data.length, open, closed, trend: data.length > 0 ? 12 : 0 };
      case 'observation':
        const obsOpen = data.filter(d => d.ObservationStatus === 'Open' || d.ObservationStatus === 'open').length;
        const obsClosed = data.filter(d => d.ObservationStatus === 'Closed' || d.ObservationStatus === 'closed').length;
        const pending = data.filter(d => d.PendingWith && d.PendingWith !== '').length;
        return { total: data.length, open: obsOpen, closed: obsClosed, pending, trend: data.length > 0 ? 8 : 0 };
      case 'audit':
        const completed = data.filter(d => d['Audit Status'] === 'Completed' || d.AuditStatus === 'Completed').length;
        const inprogress = data.filter(d => d['Audit Status'] === 'In Progress' || d.AuditStatus === 'In Progress').length;
        const planned = data.filter(d => d['Audit Status'] === 'Planned' || d.AuditStatus === 'Planned').length;
        return { total: data.length, completed, inprogress, planned, trend: data.length > 0 ? 15 : 0 };
      default:
        return { total: data.length };
    }
  };

  const kpis = calculateKPIs(activeModuleData, activeModule);

  // ─── Module KPI Config ──────────────────────────────
  const getKPIItems = (moduleId, kpis) => {
    const configs = {
      incident: [
        { label: 'Total Incidents', value: kpis.total, icon: <AlertCircle size={20} />, key: 'total' },
        { label: 'Open', value: kpis.open, icon: <Activity size={20} />, key: 'open' },
        { label: 'Closed', value: kpis.closed, icon: <TrendingUp size={20} />, key: 'closed' },
      ],
      observation: [
        { label: 'Total Observations', value: kpis.total, icon: <Eye size={20} />, key: 'total' },
        { label: 'Open', value: kpis.open, icon: <Activity size={20} />, key: 'open' },
        { label: 'Closed', value: kpis.closed, icon: <TrendingUp size={20} />, key: 'closed' },
        { label: 'Pending', value: kpis.pending, icon: <AlertCircle size={20} />, key: 'pending' },
      ],
      audit: [
        { label: 'Total Audits', value: kpis.total, icon: <ClipboardList size={20} />, key: 'total' },
        { label: 'Completed', value: kpis.completed, icon: <TrendingUp size={20} />, key: 'completed' },
        { label: 'In Progress', value: kpis.inprogress, icon: <Activity size={20} />, key: 'inprogress' },
        { label: 'Planned', value: kpis.planned, icon: <ClipboardList size={20} />, key: 'planned' },
      ],
    };
    return configs[moduleId] || configs.incident;
  };

  const kpiItems = getKPIItems(activeModule, kpis);

  // ─── Handle Module Change ────────────────────────────
  const handleModuleChange = (moduleId) => {
    if (moduleId !== activeModule) {
      setActiveModule(moduleId);
    }
  };

  // ─── Handle Refresh ──────────────────────────────────
  const handleRefresh = () => {
    fetchModuleData(activeModule);
  };

  // ─── Get Module Icon ─────────────────────────────────
  const getModuleIcon = (moduleId) => {
    const mod = MODULES[moduleId];
    return mod ? <mod.icon size={18} /> : null;
  };

  // ────────────────────────────────────────────────────
  return (
    <div className="esg-dashboard">

      {/* ─── HEADER ─── */}
      <div className="dashboard-header">
        <div className="dashboard-header-left">
          <LayoutDashboard className="header-icon" />
          <div>
            <h1 className="dashboard-title">EHS & ESG Analytics</h1>
            <p className="dashboard-subtitle">
              {activeModuleConfig?.description || 'Monitor your sustainability metrics'}
            </p>
          </div>
        </div>
        <div className="dashboard-header-right">
          <button className="header-btn refresh-btn" onClick={handleRefresh}>
            <RefreshCw size={18} className={isLoading ? 'spinning' : ''} />
            <span>Refresh</span>
          </button>
          {/* <button className="header-btn filter-btn">
            <Filter size={18} />
            <span>Filter</span>
          </button> */}
        </div>
      </div>

      {/* ─── MODULE SELECTOR ─── */}
      <div className="module-selector">
        <div className="module-selector-left">
          <div className="module-dropdown-wrapper">
            <button className="module-dropdown-trigger">
              <span className="module-dropdown-icon" style={{ color: activeModuleConfig?.iconColor }}>
                {getModuleIcon(activeModule)}
              </span>
              <span className="module-dropdown-label">{activeModuleConfig?.name}</span>
              <ChevronDown size={16} />
            </button>
            <div className="module-dropdown-menu">
              {filteredModules.map(mod => (
                <div 
                  key={mod.id}
                  className={`module-dropdown-item ${mod.id === activeModule ? 'active' : ''}`}
                  onClick={() => handleModuleChange(mod.id)}
                >
                  <span className="module-dropdown-item-icon" style={{ color: mod.iconColor }}>
                    <mod.icon size={16} />
                  </span>
                  <div>
                    <div className="module-dropdown-item-name">{mod.name}</div>
                    <div className="module-dropdown-item-category">{mod.category}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="module-category-badge">
            <span className="badge" style={{ background: activeModuleConfig?.bgColor, color: activeModuleConfig?.iconColor }}>
              {activeModuleConfig?.category}
            </span>
          </div>
        </div>

        {/* <div className="module-selector-right">
          <div className="search-wrapper">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div> */}
      </div>

      {/* ─── MODULE QUICK CARDS ─── */}
      <div className="module-quick-grid">
        {Object.values(MODULES).slice(0, 6).map(mod => (
          <div 
            key={mod.id}
            className={`quick-module-card ${mod.id === activeModule ? 'active' : ''}`}
            onClick={() => handleModuleChange(mod.id)}
          >
            <div className="quick-module-icon" style={{ background: mod.bgColor, color: mod.iconColor }}>
              <mod.icon size={18} />
            </div>
            <div className="quick-module-info">
              <span className="quick-module-name">{mod.name}</span>
              <span className="quick-module-count">
                {moduleData[mod.id]?.length || 0}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ─── KPI ROW ─── */}
      {/* <div className="kpi-grid">
        {kpiItems.map((kpi, index) => (
          <KPICard
            key={index}
            label={kpi.label}
            value={kpi.value}
            icon={kpi.icon}
            color={activeModuleConfig?.iconColor}
            bgColor={activeModuleConfig?.bgColor}
            trend={kpis.trend}
          />
        ))}
      </div> */}

      {/* ─── MAIN CONTENT ─── */}
      {isLoading ? (
        <ModuleLoader />
      ) : error ? (
        <div className="error-state">
          <AlertCircle size={40} className="error-state-icon" />
          <p className="error-state-text">{error}</p>
          <button className="error-state-btn" onClick={handleRefresh}>Retry</button>
        </div>
      ) : (
        <div className="module-content">
          <div className="module-content-header">
            <div className="module-content-title">
              <span className="module-content-icon" style={{ color: activeModuleConfig?.iconColor }}>
                {getModuleIcon(activeModule)}
              </span>
              <h2>{activeModuleConfig?.name}</h2>
              <span className="module-content-count">
                {activeModuleData.length} records
              </span>
            </div>
            <div className="module-content-actions">
              <button className="export-btn">📊 Export</button>
            </div>
          </div>

          {/* ─── ✅ RENDER THE ACTIVE MODULE COMPONENT ─── */}
          <div className="module-content-body">
            {ActiveComponent ? (
              <ActiveComponent />
            ) : (
              <div className="chart-placeholder">
                <div className="chart-placeholder-content">
                  <div className="chart-placeholder-icon">📊</div>
                  <p className="chart-placeholder-text">
                    {activeModuleConfig?.name} dashboard coming soon
                  </p>
                  <p className="chart-placeholder-sub">
                    Charts, tables, and insights for {activeModuleConfig?.name}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ─── FOOTER ─── */}
      <div className="dashboard-footer">
        <span>© 2024 Pristine IT-Code Pvt Ltd</span>
        <span className="footer-divider">|</span>
        <span className="footer-status">
          <span className="status-dot" />
          System Online
        </span>
        <span className="footer-divider">|</span>
        <span>v3.2.0</span>
      </div>
    </div>
  );
};

export default ESGDashboard;