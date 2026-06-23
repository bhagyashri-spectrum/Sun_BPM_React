// // src/pages/Login/Login.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import { useAuth } from '../../context/AuthContext';
// import { loginApi, fetchGroupedMenus } from '../../services/authService';
// import './Login.css';

// // ─── ICONS ──────────────────────────────────────────

// const IconUser = () => (
//   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//     <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" strokeLinecap="round" strokeLinejoin="round"/>
//     <circle cx="12" cy="7" r="4" strokeLinecap="round" strokeLinejoin="round"/>
//   </svg>
// );

// const IconLock = () => (
//   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//     <rect x="3" y="11" width="18" height="11" rx="2" strokeLinecap="round" strokeLinejoin="round"/>
//     <path d="M7 11V7a5 5 0 0110 0v4" strokeLinecap="round" strokeLinejoin="round"/>
//   </svg>
// );

// const IconEye = () => (
//   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//     <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" strokeLinecap="round" strokeLinejoin="round"/>
//     <circle cx="12" cy="12" r="3" strokeLinecap="round" strokeLinejoin="round"/>
//   </svg>
// );

// const IconEyeOff = () => (
//   <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
//     <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" strokeLinecap="round" strokeLinejoin="round"/>
//     <path d="M1 1l22 22" strokeLinecap="round" strokeLinejoin="round"/>
//   </svg>
// );

// const IconShield = () => (
//   <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
//     <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" strokeLinecap="round" strokeLinejoin="round"/>
//     <path d="M9 12l2 2 4-4" strokeLinecap="round" strokeLinejoin="round"/>
//   </svg>
// );

// const IconSun = () => (
//   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
//     <circle cx="12" cy="12" r="5" strokeLinecap="round" strokeLinejoin="round"/>
//     <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" strokeLinecap="round" strokeLinejoin="round"/>
//   </svg>
// );

// // ─── COMPONENT ──────────────────────────────────────

// export default function Login() {
//   const navigate = useNavigate();
//   const { saveUser } = useAuth();
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const [showPassword, setShowPassword] = useState(false);
//   const [isLoading, setIsLoading] = useState(false);
//   const [errors, setErrors] = useState({});
//   const inputRef = useRef(null);

//   useEffect(() => {
//     if (inputRef.current) inputRef.current.focus();
//   }, []);

//   function validate() {
//     const errs = {};
//     if (!username.trim()) errs.username = 'Username is required';
//     if (!password.trim()) errs.password = 'Password is required';
//     setErrors(errs);
//     return Object.keys(errs).length === 0;
//   }

//   async function handleLogin(e) {
//     e.preventDefault();
//     if (!validate()) return;
//     setIsLoading(true);

//     try {
//       const jsonBody = await loginApi(username.trim(), password.trim());

//       const userData = {
//         username: username.trim(),
//         fullName: jsonBody.fullName ?? '',
//         mobileNo: jsonBody.mobileNo ?? '',
//         dimension1: jsonBody.dimension1 ?? '',
//         dimension2: jsonBody.dimension2 ?? '',
//         dimension3: jsonBody.dimension3 ?? jsonBody.dimention3 ?? '',
//         loginInfo: jsonBody,
//       };

//       localStorage.setItem('username', username.trim());
//       localStorage.setItem('fullName', jsonBody.fullName ?? '');
//       localStorage.setItem('mobileNo', jsonBody.mobileNo ?? '');
//       localStorage.setItem('dimension1', jsonBody.dimension1 ?? '');
//       localStorage.setItem('dimension2', jsonBody.dimension2 ?? '');
//       localStorage.setItem('dimension3', jsonBody.dimension3 ?? jsonBody.dimention3 ?? '');
//       localStorage.setItem('loginInfo', JSON.stringify(jsonBody));

//       const allowedMenus = jsonBody.allowedMenus ?? [];
//       let menuData;
//       try {
//         menuData = await fetchGroupedMenus(allowedMenus);
//       } catch (e) {
//         toast.error('Failed to fetch menu data');
//         setIsLoading(false);
//         return;
//       }

//       if (!menuData) {
//         toast.error('Failed to fetch menu data');
//         setIsLoading(false);
//         return;
//       }

//       localStorage.setItem('menuData', JSON.stringify(menuData));
//       saveUser({ ...userData, menuData });

//       toast.success('Login successful');
//       setTimeout(() => navigate('/dashboard', { replace: true }), 400);
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || 'Login failed');
//     } finally {
//       setIsLoading(false);
//     }
//   }

//   return (
//     <div className="login-container">
//       {/* ─── BACKGROUND WITH ORANGE ACCENTS ─── */}
//       <div className="login-bg">
//         <div className="bg-orb bg-orb-1"></div>
//         <div className="bg-orb bg-orb-2"></div>
//         <div className="bg-orb bg-orb-3"></div>
//         <div className="bg-orb bg-orb-4"></div>
        
//         {/* Floating particles with orange glow */}
//         <div className="particle p1">✦</div>
//         <div className="particle p2">◈</div>
//         <div className="particle p3">✦</div>
//         <div className="particle p4">◈</div>
//         <div className="particle p5">✦</div>
//         <div className="particle p6">◈</div>
//       </div>

//       {/* ─── LEFT: SOLUTIONS SHOWCASE ─── */}
//       <div className="login-left">
//         <div className="solutions-showcase">
//           <div className="showcase-header">
//             <div className="showcase-badge">✦ AI-Powered</div>
//             <h1 className="showcase-title">
//               <span className="highlight">ESG</span> · <span className="highlight">EHS</span> · 
//               <br />Sustainability
//             </h1>
//             <p className="showcase-subtitle">
//               Intelligent workflow automation for environmental, social, and governance excellence
//             </p>
//           </div>

//           <div className="solutions-grid">
//             <div className="sol-card">
//               <span className="sol-icon">🌿</span>
//               <div>
//                 <div className="sol-name">Environmental</div>
//                 <div className="sol-desc">Monitoring & compliance</div>
//               </div>
//             </div>
//             <div className="sol-card">
//               <span className="sol-icon">⚡</span>
//               <div>
//                 <div className="sol-name">Energy Optimization</div>
//                 <div className="sol-desc">Smart grid analytics</div>
//               </div>
//             </div>
//             <div className="sol-card">
//               <span className="sol-icon">🛡️</span>
//               <div>
//                 <div className="sol-name">Industrial Safety</div>
//                 <div className="sol-desc">Hazard detection</div>
//               </div>
//             </div>
//             <div className="sol-card">
//               <span className="sol-icon">📊</span>
//               <div>
//                 <div className="sol-name">ESG Analytics</div>
//                 <div className="sol-desc">Reporting & insights</div>
//               </div>
//             </div>
//             <div className="sol-card">
//               <span className="sol-icon">🤖</span>
//               <div>
//                 <div className="sol-name">AI Intelligence</div>
//                 <div className="sol-desc">Predictive automation</div>
//               </div>
//             </div>
//             <div className="sol-card">
//               <span className="sol-icon">♻️</span>
//               <div>
//                 <div className="sol-name">Waste Management</div>
//                 <div className="sol-desc">Circular economy</div>
//               </div>
//             </div>
//           </div>

//           <div className="showcase-stats">
//             <div className="stat">
//               <span className="stat-value">8</span>
//               <span className="stat-label">Active Workflows</span>
//             </div>
//             <div className="stat-divider"></div>
//             <div className="stat">
//               <span className="stat-value">12</span>
//               <span className="stat-label">ESG Metrics</span>
//             </div>
//             <div className="stat-divider"></div>
//             <div className="stat">
//               <span className="stat-value">4</span>
//               <span className="stat-label">EHS Incidents</span>
//             </div>
//           </div>

//           <div className="showcase-ai">
//             <span className="ai-icon">🤖</span>
//             <span className="ai-text">AI Assistant Online</span>
//             <span className="ai-dot"></span>
//           </div>
//         </div>
//       </div>

//       {/* ─── RIGHT: LOGIN CARD ─── */}
//       <div className="login-right">
//         <div className="login-card">
//           {/* Brand */}
//           <div className="brand">
//             <div className="brand-icon">☀</div>
//             <div>
//               <h1 className="brand-name">Sun BPM</h1>
//               <p className="brand-tag">AI Agentic Platform</p>
//             </div>
//           </div>

//           {/* Status */}
//           <div className="status">
//             <span className="status-dot"></span>
//             <span className="status-label">System Online</span>
//             <span className="status-version">v3.2.0</span>
//           </div>

//           {/* Divider */}
//           <div className="divider"><span>Sign In</span></div>

//           {/* Form */}
//           <form onSubmit={handleLogin} noValidate>
//             <div className="field">
//               <label className="label">
//                 <IconUser />
//                 <span>Username</span>
//               </label>
//               <div className={`input-wrap ${errors.username ? 'error' : ''}`}>
//                 <input
//                   ref={inputRef}
//                   type="text"
//                   className="input"
//                   placeholder="Enter your username"
//                   value={username}
//                   onChange={(e) => {
//                     setUsername(e.target.value);
//                     if (errors.username) setErrors((p) => ({ ...p, username: '' }));
//                   }}
//                   autoComplete="username"
//                   disabled={isLoading}
//                 />
//                 {errors.username && <span className="error">{errors.username}</span>}
//               </div>
//             </div>

//             <div className="field">
//               <label className="label">
//                 <IconLock />
//                 <span>Password</span>
//               </label>
//               <div className={`input-wrap ${errors.password ? 'error' : ''}`}>
//                 <input
//                   type={showPassword ? 'text' : 'password'}
//                   className="input"
//                   placeholder="Enter your password"
//                   value={password}
//                   onChange={(e) => {
//                     setPassword(e.target.value);
//                     if (errors.password) setErrors((p) => ({ ...p, password: '' }));
//                   }}
//                   autoComplete="current-password"
//                   disabled={isLoading}
//                 />
//                 <button
//                   type="button"
//                   className="eye"
//                   onClick={() => setShowPassword((s) => !s)}
//                   tabIndex={-1}
//                 >
//                   {showPassword ? <IconEye /> : <IconEyeOff />}
//                 </button>
//                 {errors.password && <span className="error">{errors.password}</span>}
//               </div>
//             </div>

//             <button type="submit" className="submit" disabled={isLoading}>
//               {isLoading ? (
//                 <>
//                   <span className="spinner" />
//                   <span>Signing in...</span>
//                 </>
//               ) : (
//                 <>
//                   <span>Sign In</span>
//                   <span className="arrow">→</span>
//                 </>
//               )}
//             </button>
//           </form>

//           {/* Footer */}
//           <div className="footer">
//             <span className="footer-secure">
//               <IconShield /> Secured
//             </span>
//             <span className="footer-brand">Pristine IT-Code Pvt Ltd</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }


// src/pages/Login/Login.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { loginApi, fetchGroupedMenus } from '../../services/authService';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  Shield,
  LogIn,
  Sparkles,
  Zap,
  Leaf,
  ShieldCheck,
  ClipboardList,
  Recycle,
  AlertTriangle,
  Eye as EyeIcon,
  BarChart3,
  Sun,
  FileText,
  Scan,
  Users,
  Building2,
  Cloud,
  Droplet,
  Factory,
  Microscope,
  Heart,
  Award,
  TrendingUp,
  Globe
} from 'lucide-react';
import './Login.css';

// ─── COMPONENT ──────────────────────────────────────

export default function Login() {
  const navigate = useNavigate();
  const { saveUser } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const inputRef = useRef(null);

  // EHS Modules (Operational Safety, Health & Environment)
  const ehsModules = [
    { id: 'incident', label: 'Incident Management', icon: AlertTriangle, color: '#EF4444', desc: 'Accidents, near misses, injuries' },
    { id: 'observation', label: 'Observation Management', icon: EyeIcon, color: '#3B82F6', desc: 'Safety & hazard observations' },
    { id: 'audit', label: 'Audit Management', icon: ClipboardList, color: '#8B5CF6', desc: 'Safety & compliance audits' },
    // { id: 'safety', label: 'Industrial Safety', icon: ShieldCheck, color: '#F59E0B', desc: 'Safety compliance & controls' },
    // { id: 'waste', label: 'Waste Management', icon: Recycle, color: '#10B981', desc: 'Waste tracking & reduction' },
    // { id: 'energy', label: 'Energy Optimization', icon: Zap, color: '#F97316', desc: 'Energy efficiency analytics' },
  ];

  // ESG Modules (Strategic & Reporting)
  const esgModules = [
    { id: 'esg', label: 'ESG Reporting', icon: BarChart3, color: '#22C55E', desc: 'Sustainability & carbon emissions' },
    { id: 'governance', label: 'Governance & Risk', icon: Shield, color: '#6C5CE7', desc: 'Corporate governance & controls' },
    { id: 'social', label: 'Social Responsibility', icon: Users, color: '#EC4899', desc: 'Social impact & community' },
    { id: 'environmental', label: 'Environmental Monitoring', icon: Leaf, color: '#10B981', desc: 'Emissions & compliance' },
  ];

  // AI Features
  const aiFeatures = [
    { label: 'AI Document Extraction', icon: Scan, color: '#8B5CF6', desc: 'Extract data from documents' },
    // { label: 'AI Photo Analysis', icon: FileText, color: '#3B82F6', desc: 'Analyze images for insights' },
  ];

  useEffect(() => {
    if (inputRef.current) inputRef.current.focus();
  }, []);

  function validate() {
    const errs = {};
    if (!username.trim()) errs.username = 'Username is required';
    if (!password.trim()) errs.password = 'Password is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleLogin(e) {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);

    try {
      const jsonBody = await loginApi(username.trim(), password.trim());

      const userData = {
        username: username.trim(),
        fullName: jsonBody.fullName ?? '',
        mobileNo: jsonBody.mobileNo ?? '',
        dimension1: jsonBody.dimension1 ?? '',
        dimension2: jsonBody.dimension2 ?? '',
        dimension3: jsonBody.dimension3 ?? jsonBody.dimention3 ?? '',
        loginInfo: jsonBody,
      };

      localStorage.setItem('username', username.trim());
      localStorage.setItem('fullName', jsonBody.fullName ?? '');
      localStorage.setItem('mobileNo', jsonBody.mobileNo ?? '');
      localStorage.setItem('dimension1', jsonBody.dimension1 ?? '');
      localStorage.setItem('dimension2', jsonBody.dimension2 ?? '');
      localStorage.setItem('dimension3', jsonBody.dimension3 ?? jsonBody.dimention3 ?? '');
      localStorage.setItem('loginInfo', JSON.stringify(jsonBody));

      const allowedMenus = jsonBody.allowedMenus ?? [];
      let menuData;
      try {
        menuData = await fetchGroupedMenus(allowedMenus);
      } catch (e) {
        toast.error('Failed to fetch menu data');
        setIsLoading(false);
        return;
      }

      if (!menuData) {
        toast.error('Failed to fetch menu data');
        setIsLoading(false);
        return;
      }

      localStorage.setItem('menuData', JSON.stringify(menuData));
      saveUser({ ...userData, menuData });

      toast.success('Login successful');
      setTimeout(() => navigate('/ESGDashboard', { replace: true }), 400);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="login-container">
      {/* ─── BACKGROUND ─── */}
      <div className="login-bg">
        <div className="bg-orb bg-orb-1"></div>
        <div className="bg-orb bg-orb-2"></div>
        <div className="bg-orb bg-orb-3"></div>
        <div className="bg-orb bg-orb-4"></div>
        <div className="bg-orb bg-orb-5"></div>
      </div>

      {/* ─── LEFT: MODULES SHOWCASE ─── */}
      <div className="login-left">
        <div className="modules-showcase">
          <div className="showcase-header">
            {/* <div className="showcase-badge">
              <Sparkles size={12} />
              AI-Powered Platform
            </div> */}
            
            {/* ─── PRISTINE LOGO ─── */}
            <div className="showcase-logo">
              {/* <img
                src="/assets/SunBPM logo 2.png"
                alt="Pristine IT-Code"
                className="company-logo"
              /> */}
              <div className="showcase-title-wrapper">
                <h1 className="showcase-title">
                  <span className="highlight">Pristine SunBpm</span>
                  <br />
                  <span className="showcase-sub">Enterprise Workflow Automation</span>
                </h1>
              </div>
            </div>
            <p className="showcase-desc">
              Streamline EHS, ESG, and CSR operations with intelligent incident, observation, and audit management
            </p>
          </div>

          {/* ─── EHS MODULES ─── */}
          <div className="module-section">
            <div className="module-section-header">
              <ShieldCheck size={16} />
              <span>EHS Modules</span>
              <span className="module-count">{ehsModules.length}</span>
            </div>
            <div className="modules-grid">
              {ehsModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div key={mod.id} className="module-card" style={{ borderColor: `${mod.color}25` }}>
                    <div className="module-icon" style={{ background: `${mod.color}15`, color: mod.color }}>
                      <Icon size={16} />
                    </div>
                    <div className="module-info">
                      <div className="module-name">{mod.label}</div>
                      <div className="module-desc">{mod.desc}</div>
                    </div>
                    <div className="module-dot" style={{ background: mod.color }}></div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ─── ESG MODULES ─── */}
          {/* <div className="module-section">
            <div className="module-section-header">
              <Globe size={16} />
              <span>ESG & CSR Modules</span>
              <span className="module-count">{esgModules.length}</span>
            </div>
            <div className="modules-grid">
              {esgModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div key={mod.id} className="module-card" style={{ borderColor: `${mod.color}25` }}>
                    <div className="module-icon" style={{ background: `${mod.color}15`, color: mod.color }}>
                      <Icon size={16} />
                    </div>
                    <div className="module-info">
                      <div className="module-name">{mod.label}</div>
                      <div className="module-desc">{mod.desc}</div>
                    </div>
                    <div className="module-dot" style={{ background: mod.color }}></div>
                  </div>
                );
              })}
            </div>
          </div> */}

          {/* ─── AI FEATURES ─── */}
          <div className="ai-features">
            <div className="module-section-header">
              <Sparkles size={16} />
              <span>AI Intelligence</span>
              <span className="feature-badge">NEW</span>
            </div>
            <div className="ai-grid">
              {aiFeatures.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <div key={idx} className="ai-card" style={{ borderColor: `${feature.color}25` }}>
                    <div className="ai-icon" style={{ background: `${feature.color}15`, color: feature.color }}>
                      <Icon size={16} />
                    </div>
                    <div className="ai-info">
                      <div className="ai-name">{feature.label}</div>
                      <div className="ai-desc">{feature.desc}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ─── FOOTER STATS ─── */}
          <div className="showcase-footer">
            <div className="showcase-stat">
              <span className="stat-number">50+</span>
              <span className="stat-label">ESG, EHS & CSR Modules</span>
            </div>
            <div className="showcase-stat">
              <span className="stat-number">AI</span>
              <span className="stat-label">Document & Photo Extraction</span>
            </div>
            <div className="showcase-stat">
              <span className="stat-number">100%</span>
              <span className="stat-label">Compliance Ready</span>
            </div>
          </div>
        </div>
      </div>

      {/* ─── RIGHT: LOGIN CARD ─── */}
      <div className="login-right">
        <div className="login-card">
          <div className="brand">
            {/* <div className="brand-icon">
              <Sun size={22} />
            </div> */}
            <div className='maincont'>
               <img
                src="/assets/hettichLogo1.jpg"
                alt="Pristine IT-Code"
                className="company-logo1"
              />
              {/* <p className="brand-tag">Dynamic Workflow Platform</p> */}
            </div>
          </div>

          <div className="status">
            <span className="status-dot"></span>
            <span className="status-label">System Online</span>
          </div>

          <div className="divider"><span>Sign In</span></div>

          <form onSubmit={handleLogin} noValidate>
            <div className="field">
              <label className="label">
                <User size={16} />
                <span>Username</span>
              </label>
              <div className={`input-wrap ${errors.username ? 'error' : ''}`}>
                <input
                  ref={inputRef}
                  type="text"
                  className="input"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    if (errors.username) setErrors((p) => ({ ...p, username: '' }));
                  }}
                  autoComplete="username"
                  disabled={isLoading}
                />
                {errors.username && <span className="error">{errors.username}</span>}
              </div>
            </div>

            <div className="field">
              <label className="label">
                <Lock size={16} />
                <span>Password</span>
              </label>
              <div className={`input-wrap ${errors.password ? 'error' : ''}`}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="input"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((p) => ({ ...p, password: '' }));
                  }}
                  autoComplete="current-password"
                  disabled={isLoading}
                />
                <button
                  type="button"
                  className="eye"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                >
                  {showPassword ? <Eye size={18} /> : <EyeOff size={18} />}
                </button>
                {errors.password && <span className="error">{errors.password}</span>}
              </div>
            </div>

            <button type="submit" className="submit" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="spinner" />
                  <span>Signing in...</span>
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  <span>Sign In</span>
                  <span className="arrow">→</span>
                </>
              )}
            </button>
          </form>

          <div className="footer">
            <span className="footer-secure">
              <Shield size={14} /> Secured By
            </span>
             <div className='maincont'>
            
              {/* <p className="brand-tag">Dynamic Workflow Platform</p> */}
            </div>
            {/* <span className="footer-brand">Pristine IT-Code Pvt Ltd</span> */}
               <img
                src="/assets/SunBPM logo 2.png"
                alt="Pristine IT-Code"
                className="company-logo"
              />
          </div>
        </div>
      </div>
    </div>
  );
}