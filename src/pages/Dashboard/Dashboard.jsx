// import React, { useState, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import { useAuth } from '../../context/AuthContext';
// import { fetchFormBundle } from '../../services/formService';
// import './Dashboard.css';

// // Inline SVG icons
// const IconPerson = () => (
//   <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//   </svg>
// );

// const IconSearch = () => (
//   <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//   </svg>
// );

// const IconWorkflow = () => (
//   <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
//   </svg>
// );

// const IconChevron = () => (
//   <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
//   </svg>
// );

// const IconPhone = () => (
//   <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
//   </svg>
// );

// export default function Dashboard() {
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const [searchQuery, setSearchQuery] = useState('');
//   const [loadingProcess, setLoadingProcess] = useState(null); // tracks which card is loading

//   const loginInfo = user?.loginInfo || {};
//   const menuData = user?.menuData || [];

//   // Filter menu by search — mirrors Dart filteredMenu logic
//   const filteredMenu = menuData.filter((section) => {
//     const heading = (section.heading ?? '').toString().toLowerCase();
//     return heading.includes(searchQuery.toLowerCase());
//   });

//   // Navigate to form page — mirrors Dart _navigateToFormPage via FormService
//   const navigateToFormPage = useCallback(async (processId, menuItem) => {
//     setLoadingProcess(processId);
//     try {
//       const formBundle = await fetchFormBundle(processId, menuItem);
//       navigate('/form', {
//         state: {
//           formData: formBundle.formData,
//           menuDetails: menuItem,
//           tableName: formBundle.tableName,
//           conditions: formBundle.conditions,
//         },
//       });
//     } catch (err) {
//       toast.error(`Failed to load form: ${err.message}`);
//     } finally {
//       setLoadingProcess(null);
//     }
//   }, [navigate]);

//   // Navigate to submenu page — mirrors Dart SubMenuPage navigation
//   const navigateToSubMenu = useCallback((section) => {
//     navigate('/submenu', {
//       state: {
//         heading: section.heading ?? 'No Heading',
//         subMenu: section.children ?? [],
//       },
//     });
//   }, [navigate]);

// return (
//   <div className="dashboard-root fade-in">

//     {/* ================= USER STRIP ================= */}
//     <div className="dashboard-header">
//       <div className="dashboard-avatar">
//         <IconPerson />
//       </div>

//       <div className="dashboard-user-block">
//         <div className="dashboard-user-name">
//           {loginInfo.fullName || 'User'}
//         </div>

//         {loginInfo.mobileNo && (
//           <div className="dashboard-user-meta">
//             <IconPhone />
//             {loginInfo.mobileNo}
//           </div>
//         )}
//       </div>
//     </div>

//     {/* ================= SEARCH BAR ================= */}
//     <div className="dashboard-search-panel">
//       <IconSearch />
//       <input
//         type="text"
//         placeholder="Search workflows, modules, processes..."
//         value={searchQuery}
//         onChange={(e) => setSearchQuery(e.target.value)}
//       />
//     </div>

//     {/* ================= WORKFLOW SECTION ================= */}
//     <div className="dashboard-panel">

//       <div className="dashboard-panel-title">
//         Main Workflows
//       </div>

//       {filteredMenu.length === 0 ? (
//         <div className="dashboard-empty">
//           <div className="dashboard-empty-icon">📦</div>
//           No workflows found
//         </div>
//       ) : (
//         <div className="workflow-grid">
//           {filteredMenu.map((section, idx) => {
//             const heading = section.heading ?? 'No Heading';
//             const children = section.children ?? [];

//             return (
//               <div
//                 key={idx}
//                 className="workflow-tile"
//                 onClick={() => navigateToSubMenu(section)}
//               >
//                 <div className="workflow-icon">
//                   <IconWorkflow />
//                 </div>

//                 <div className="workflow-content">
//                   <div className="workflow-title">{heading}</div>
//                   <div className="workflow-sub">
//                     {children.length} processes
//                   </div>
//                 </div>

//                 <div className="workflow-arrow">
//                   <IconChevron />
//                 </div>
//               </div>
//             );
//           })}
//         </div>
//       )}

//     </div>
//   </div>
// );
// }



// // src/pages/Dashboard/Dashboard.jsx
// import React, { useState, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import { useAuth } from '../../context/AuthContext';
// import { fetchFormBundle } from '../../services/entryService';
// import './Dashboard.css';

// // ─── ICONS ──────────────────────────────────────────

// const IconPerson = () => (
//   <svg width="28" height="28" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
//   </svg>
// );

// const IconSearch = () => (
//   <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
//   </svg>
// );

// const IconWorkflow = () => (
//   <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
//   </svg>
// );

// const IconChevron = () => (
//   <svg width="18" height="18" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
//   </svg>
// );

// const IconPhone = () => (
//   <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
//   </svg>
// );

// const IconSparkles = () => (
//   <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.5 5.5L18 7.5l-2.5 2.5L18 12.5l-2.5 2.5L18 17.5l-2.5 2.5" />
//   </svg>
// );

// const IconTrending = () => (
//   <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
//     <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
//   </svg>
// );

// // ─── COMPONENT ──────────────────────────────────────

// export default function Dashboard() {
//   const navigate = useNavigate();
//   const { user } = useAuth();
//   const [searchQuery, setSearchQuery] = useState('');
//   const [loadingProcess, setLoadingProcess] = useState(null);

//   const loginInfo = user?.loginInfo || {};
//   const menuData = user?.menuData || [];

//   const filteredMenu = menuData.filter((section) => {
//     const heading = (section.heading ?? '').toString().toLowerCase();
//     return heading.includes(searchQuery.toLowerCase());
//   });

//   const navigateToFormPage = useCallback(async (processId, menuItem) => {
//     setLoadingProcess(processId);
//     try {
//       const formBundle = await fetchFormBundle(processId, menuItem);
//       navigate('/form-page', {
//         state: {
//           formData: formBundle.formData,
//           menuDetails: menuItem,
//           tableName: formBundle.tableName,
//           conditions: formBundle.conditions,
//         },
//       });
//     } catch (err) {
//       toast.error(`Failed to load form: ${err.message}`);
//     } finally {
//       setLoadingProcess(null);
//     }
//   }, [navigate]);

//   const navigateToSubMenu = useCallback((section) => {
//     navigate('/submenu', {
//       state: {
//         heading: section.heading ?? 'No Heading',
//         subMenu: section.children ?? [],
//       },
//     });
//   }, [navigate]);

//   return (
//     <div className="dashboard-root fade-in">
//       {/* ─── TOP SECTION: USER GREETING ─── */}
//       <div className="dashboard-greeting">
//         <div className="greeting-left">
//           <div className="greeting-avatar">
//             <IconPerson />
//             <span className="greeting-status"></span>
//           </div>
//           <div className="greeting-text">
//             <h1 className="greeting-title">
//               Welcome back, <span className="greeting-name">{loginInfo.fullName || 'User'}</span>
//             </h1>
//             <p className="greeting-sub">
//               <IconSparkles />
//               {loginInfo.mobileNo && (
//                 <span className="greeting-phone">
//                   <IconPhone /> {loginInfo.mobileNo}
//                 </span>
//               )}
//               <span className="greeting-badge">● System Online</span>
//             </p>
//           </div>
//         </div>
//         <div className="greeting-right">
//           <div className="greeting-stats">
//             <div className="stat-item">
//               <span className="stat-number">{menuData.length}</span>
//               <span className="stat-label">Modules</span>
//             </div>
//             <div className="stat-divider"></div>
//             <div className="stat-item">
//               <span className="stat-number">
//                 {menuData.reduce((acc, m) => acc + (m.children?.length || 0), 0)}
//               </span>
//               <span className="stat-label">Processes</span>
//             </div>
//           </div>
//         </div>
//       </div>

//       {/* ─── SEARCH BAR ─── */}
//       <div className="dashboard-search">
//         <div className="search-icon">
//           <IconSearch />
//         </div>
//         <input
//           type="text"
//           className="search-input"
//           placeholder="Search workflows, modules, processes..."
//           value={searchQuery}
//           onChange={(e) => setSearchQuery(e.target.value)}
//         />
//         {searchQuery && (
//           <button 
//             className="search-clear"
//             onClick={() => setSearchQuery('')}
//           >
//             ✕
//           </button>
//         )}
//       </div>

//       {/* ─── WORKFLOW GRID ─── */}
//       <div className="dashboard-workflows">
//         <div className="workflows-header">
//           <h2 className="workflows-title">
//             <IconWorkflow />
//             Main Workflows
//           </h2>
//           <span className="workflows-count">
//             {filteredMenu.length} {filteredMenu.length === 1 ? 'module' : 'modules'}
//           </span>
//         </div>

//         {filteredMenu.length === 0 ? (
//           <div className="workflows-empty">
//             <div className="empty-icon">🔍</div>
//             <h3 className="empty-title">No workflows found</h3>
//             <p className="empty-desc">Try adjusting your search or check back later</p>
//           </div>
//         ) : (
//           <div className="workflow-grid">
//             {filteredMenu.map((section, idx) => {
//               const heading = section.heading ?? 'No Heading';
//               const children = section.children ?? [];
//               const colors = ['#FF9800', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B'];
//               const color = colors[idx % colors.length];

//               return (
//                 <div
//                   key={idx}
//                   className="workflow-card"
//                   onClick={() => navigateToSubMenu(section)}
//                   style={{ '--card-accent': color }}
//                 >
//                   <div className="workflow-card-header">
//                     <div className="workflow-card-icon" style={{ background: `${color}15`, color: color }}>
//                       <IconWorkflow />
//                     </div>
//                     <span className="workflow-card-badge" style={{ background: `${color}10`, color: color }}>
//                       {children.length}
//                     </span>
//                   </div>
//                   <div className="workflow-card-body">
//                     <h3 className="workflow-card-title">{heading}</h3>
//                     <p className="workflow-card-desc">
//                       {children.length} {children.length === 1 ? 'process' : 'processes'} available
//                     </p>
//                   </div>
//                   <div className="workflow-card-footer">
//                     <span className="workflow-card-action">
//                       Open <IconChevron />
//                     </span>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>

//       {/* ─── QUICK STATS ─── */}
//       <div className="dashboard-quick-stats">
//         <div className="quick-stat">
//           <span className="quick-stat-icon">⚡</span>
//           <div>
//             <div className="quick-stat-value">
//               {menuData.reduce((acc, m) => acc + (m.children?.length || 0), 0)}
//             </div>
//             <div className="quick-stat-label">Total Processes</div>
//           </div>
//         </div>
//         <div className="quick-stat">
//           <span className="quick-stat-icon">📋</span>
//           <div>
//             <div className="quick-stat-value">{menuData.length}</div>
//             <div className="quick-stat-label">Active Modules</div>
//           </div>
//         </div>
//         <div className="quick-stat">
//           <span className="quick-stat-icon">✅</span>
//           <div>
//             <div className="quick-stat-value">—</div>
//             <div className="quick-stat-label">Tasks Completed</div>
//           </div>
//         </div>
//         <div className="quick-stat">
//           <span className="quick-stat-icon">🤖</span>
//           <div>
//             <div className="quick-stat-value">Online</div>
//             <div className="quick-stat-label">AI Assistant</div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

















// src/pages/Dashboard/Dashboard.jsx
import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../../context/AuthContext';
import { fetchFormBundle } from '../../services/entryService';
import './Dashboard.css';

// ─── ICONS ──────────────────────────────────────────

const IconPerson = () => (
  <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
  </svg>
);

const IconSearch = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const IconWorkflow = () => (
  <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
  </svg>
);

const IconChevron = () => (
  <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

const IconPhone = () => (
  <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
  </svg>
);

// ─── COMPONENT ──────────────────────────────────────

export default function Dashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingProcess, setLoadingProcess] = useState(null);

  const loginInfo = user?.loginInfo || {};
  const menuData = user?.menuData || [];

  const filteredMenu = menuData.filter((section) => {
    const heading = (section.heading ?? '').toString().toLowerCase();
    return heading.includes(searchQuery.toLowerCase());
  });

  const navigateToFormPage = useCallback(async (processId, menuItem) => {
    setLoadingProcess(processId);
    try {
      const formBundle = await fetchFormBundle(processId, menuItem);
      navigate('/form-page', {
        state: {
          formData: formBundle.formData,
          menuDetails: menuItem,
          tableName: formBundle.tableName,
          conditions: formBundle.conditions,
        },
      });
    } catch (err) {
      toast.error(`Failed to load form: ${err.message}`);
    } finally {
      setLoadingProcess(null);
    }
  }, [navigate]);

  const navigateToSubMenu = useCallback((section) => {
    navigate('/submenu', {
      state: {
        heading: section.heading ?? 'No Heading',
        subMenu: section.children ?? [],
      },
    });
  }, [navigate]);

  const totalProcesses = menuData.reduce((acc, m) => acc + (m.children?.length || 0), 0);

  return (
    <div className="dashboard-root">
      {/* ─── TOP BAR: User + Stats ─── */}
      <div className="dashboard-topbar">
        <div className="topbar-left">
          <div className="user-avatar">
            <IconPerson />
          </div>
          <div className="user-info">
            <span className="user-name">{loginInfo.fullName || 'User'}</span>
            {loginInfo.mobileNo && (
              <span className="user-phone">
                <IconPhone /> {loginInfo.mobileNo}
              </span>
            )}
          </div>
          <span className="status-dot"></span>
          <span className="status-text">Online</span>
        </div>
        <div className="topbar-right">
          <div className="topbar-stat">
            <span className="stat-num">{menuData.length}</span>
            <span className="stat-lbl">Modules</span>
          </div>
          <div className="topbar-stat">
            <span className="stat-num">{totalProcesses}</span>
            <span className="stat-lbl">Processes</span>
          </div>
        </div>
      </div>

      {/* ─── SEARCH ─── */}
      <div className="dashboard-search">
        <IconSearch />
        <input
          type="text"
          placeholder="Search workflows..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="search-clear" onClick={() => setSearchQuery('')}>✕</button>
        )}
        <span className="search-count">{filteredMenu.length}</span>
      </div>

      {/* ─── WORKFLOW GRID ─── */}
      <div className="dashboard-grid">
        {filteredMenu.length === 0 ? (
          <div className="empty-state">
            <span className="empty-icon">🔍</span>
            <span className="empty-text">No workflows found</span>
          </div>
        ) : (
          filteredMenu.map((section, idx) => {
            const heading = section.heading ?? 'No Heading';
            const children = section.children ?? [];
            const colors = ['#FF9800', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B'];
            const color = colors[idx % colors.length];

            return (
              <div
                key={idx}
                className="grid-item"
                onClick={() => navigateToSubMenu(section)}
              >
                <div className="item-icon" style={{ background: `${color}15`, color }}>
                  <IconWorkflow />
                </div>
                <div className="item-content">
                  <div className="item-title">{heading}</div>
                  <div className="item-meta">{children.length} processes</div>
                </div>
                <div className="item-arrow">
                  <IconChevron />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}


