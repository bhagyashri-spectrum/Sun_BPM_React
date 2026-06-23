// // src/components/Sidebar/Sidebar.jsx
// import React from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { toast } from "react-toastify";
// import { useAuth } from "../context/AuthContext";
// import { useTheme } from "../context/ThemeContext";
// import "./Sidebar.css";

// // ─── ICONS ──────────────────────────────────────────

// const IconDashboard = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
//     />
//   </svg>
// );

// const IconSettings = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
//     />
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//     />
//   </svg>
// );

// const IconAbout = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
//     />
//   </svg>
// );

// const IconMoon = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
//     />
//   </svg>
// );

// const IconSun = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
//     />
//   </svg>
// );

// const IconLogout = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
//     />
//   </svg>
// );

// const IconPerson = () => (
//   <svg
//     width="16"
//     height="16"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
//     />
//   </svg>
// );

// const IconChevron = () => (
//   <svg
//     width="14"
//     height="14"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={2}
//   >
//     <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
//   </svg>
// );

// // ─── WORKFLOW ICONS ──────────────────────────────────

// const IconUsers = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
//     />
//   </svg>
// );

// const IconClipboard = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
//     />
//   </svg>
// );

// const IconFileText = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
//     />
//   </svg>
// );

// const IconSettings2 = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
//     />
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//     />
//   </svg>
// );

// const IconCalendar = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
//     />
//   </svg>
// );

// const IconChart = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
//     />
//   </svg>
// );

// const IconInbox = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
//     />
//   </svg>
// );

// const IconChecklist = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
//     />
//   </svg>
// );

// const IconFolder = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
//     />
//   </svg>
// );

// const IconUpload = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
//     />
//   </svg>
// );

// const IconEye = () => (
//   <svg
//     width="18"
//     height="18"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={1.8}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
//     />
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
//     />
//   </svg>
// );

// // ─── ICON MAPPING ──────────────────────────────────

// const getWorkflowIcon = (heading) => {
//   const lowerHeading = heading?.toLowerCase() || "";

//   if (
//     lowerHeading.includes("user") ||
//     lowerHeading.includes("employee") ||
//     lowerHeading.includes("person") ||
//     lowerHeading.includes("hr")
//   ) {
//     return <IconUsers />;
//   }
//   if (
//     lowerHeading.includes("document") ||
//     lowerHeading.includes("file") ||
//     lowerHeading.includes("paper") ||
//     lowerHeading.includes("contract")
//   ) {
//     return <IconFileText />;
//   }
//   if (
//     lowerHeading.includes("calendar") ||
//     lowerHeading.includes("schedule") ||
//     lowerHeading.includes("event") ||
//     lowerHeading.includes("date")
//   ) {
//     return <IconCalendar />;
//   }
//   if (
//     lowerHeading.includes("chart") ||
//     lowerHeading.includes("report") ||
//     lowerHeading.includes("analytics") ||
//     lowerHeading.includes("dashboard")
//   ) {
//     return <IconChart />;
//   }
//   if (
//     lowerHeading.includes("inbox") ||
//     lowerHeading.includes("email") ||
//     lowerHeading.includes("message") ||
//     lowerHeading.includes("communication")
//   ) {
//     return <IconInbox />;
//   }
//   if (
//     lowerHeading.includes("check") ||
//     lowerHeading.includes("task") ||
//     lowerHeading.includes("todo") ||
//     lowerHeading.includes("approval")
//   ) {
//     return <IconChecklist />;
//   }
//   if (
//     lowerHeading.includes("folder") ||
//     lowerHeading.includes("directory") ||
//     lowerHeading.includes("storage")
//   ) {
//     return <IconFolder />;
//   }
//   if (
//     lowerHeading.includes("upload") ||
//     lowerHeading.includes("import") ||
//     lowerHeading.includes("export")
//   ) {
//     return <IconUpload />;
//   }
//   if (
//     lowerHeading.includes("view") ||
//     lowerHeading.includes("preview") ||
//     lowerHeading.includes("observation") ||
//     lowerHeading.includes("monitor")
//   ) {
//     return <IconEye />;
//   }
//   if (
//     lowerHeading.includes("setting") ||
//     lowerHeading.includes("configuration") ||
//     lowerHeading.includes("preferences")
//   ) {
//     return <IconSettings2 />;
//   }
//   // Default icon
//   return <IconClipboard />;
// };

// // ─── COMPONENT ──────────────────────────────────────

// export default function Sidebar({
//   isOpen,
//   onToggle,
//   mobileOpen,
//   onMobileClose,
// }) {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const { user, clearUser } = useAuth();
//   const { theme, toggleTheme } = useTheme();

//   const fullName = user?.loginInfo?.fullName || user?.fullName || "Guest";
//   const mobileNo = user?.loginInfo?.mobileNo || "-";
//   const menuData = user?.menuData || [];

//   function handleLogout() {
//     clearUser();
//     toast.success("Logout successful!");
//     navigate("/login", { replace: true });
//   }

//   const navigateToSubMenu = (section) => {
//     navigate("/submenu", {
//       state: {
//         heading: section.heading ?? "No Heading",
//         subMenu: section.children ?? [],
//       },
//     });
//     if (mobileOpen) onMobileClose();
//   };

//   const staticNavItems = [
//     { label: "Dashboard", icon: <IconDashboard />, path: "/ESGDashboard" },
//     // { label: "Settings", icon: <IconSettings />, path: "/settings" },
//     // { label: "About", icon: <IconAbout />, path: "/about" },
//   ];

//   const colors = [
//     "#FF9800",
//     "#10B981",
//     "#3B82F6",
//     "#8B5CF6",
//     "#EC4899",
//     "#F59E0B",
//     "#06B6D4",
//     "#F472B6",
//   ];

//   return (
//     <>
//       {mobileOpen && (
//         <div className="sidebar-overlay" onClick={onMobileClose} />
//       )}

//       <aside
//         className={`sidebar ${!isOpen ? "closed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
//       >
//         {/* ─── HEADER ─── */}
//         <div className="sidebar-header" onClick={onToggle}>
//           <div className="sidebar-logo">
//             {/* Logo for OPEN sidebar - full logo with text */}
//             <img
//               src="/assets/Pristine-Logo.png"
//               alt="Sun BPM Logo"
//               className="sidebar-logo-img sidebar-logo-open"
//             />
//             {/* Logo for CLOSED sidebar - icon only */}
//             <img
//               src="/assets/Pri-Logo.png"
//               alt="Sun BPM"
//               className="sidebar-logo-img sidebar-logo-closed"
//             />
//           </div>
//         </div>

//         {/* ─── NAV ─── */}
//         <nav className="sidebar-nav">
//           {/* Workflow Modules from Dashboard */}
//           {menuData.length > 0 && (
//             <>
//               <div className="sidebar-divider" />
//               <div className="sidebar-nav-section">Workflows</div>

//               {menuData.map((section, idx) => {
//                 const heading = section.heading ?? "No Heading";
//                 const children = section.children ?? [];
//                 const color = colors[idx % colors.length];

//                 return (
//                   <button
//                     key={idx}
//                     className={`sidebar-nav-item sidebar-module-item ${location.pathname === "/submenu" && location.state?.heading === heading ? "active" : ""}`}
//                     onClick={() => navigateToSubMenu(section)}
//                     data-tip={!isOpen ? heading : undefined}
//                   >
//                     <span className="nav-icon" style={{ color: color }}>
//                       {getWorkflowIcon(heading)}
//                     </span>
//                     <span className="nav-label">{heading}</span>
//                     {/* <span className="module-badge">{children.length}</span> */}
//                   </button>
//                 );
//               })}
//             </>
//           )}
//           {/* Static Navigation Items */}
//            <div className="sidebar-nav-section">Main</div>
//           {staticNavItems.map((item) => (
//             <button
//               key={item.path}
//               className={`sidebar-nav-item ${location.pathname === item.path ? "active" : ""}`}
//               onClick={() => {
//                 navigate(item.path);
//                 if (mobileOpen) onMobileClose();
//               }}
//               data-tip={!isOpen ? item.label : undefined}
//             >
//               <span className="nav-icon">{item.icon}</span>
//               <span className="nav-label">{item.label}</span>
//             </button>
//           ))} 
//           <div className="sidebar-divider" />

//           {/* Theme Toggle */}
//           <div className="sidebar-nav-section">Preferences</div>
//           <button
//             className="sidebar-nav-item"
//             onClick={toggleTheme}
//             data-tip={
//               !isOpen ? (theme === "dark" ? "Light" : "Dark") : undefined
//             }
//           >
//             <span className="nav-icon">
//               {theme === "dark" ? <IconSun /> : <IconMoon />}
//             </span>
//             <span className="nav-label">
//               {theme === "dark" ? "Light Mode" : "Dark Mode"}
//             </span>
//           </button>
//         </nav>

//         {/* ─── FOOTER ─── */}
//         <div className="sidebar-footer">
//           <div className="sidebar-user">
//             <div className="sidebar-avatar">
//               <IconPerson />
//             </div>
//             <div className="sidebar-user-info">
//               <div className="sidebar-user-name">{fullName}</div>
//               <div className="sidebar-user-role">{mobileNo}</div>
//             </div>
//           </div>

//           <button
//             className="sidebar-logout-btn"
//             onClick={handleLogout}
//             data-tip={!isOpen ? "Logout" : undefined}
//           >
//             <IconLogout />
//             <span className="sidebar-logout-label">Logout</span>
//           </button>
//         </div>
//       </aside>
//     </>
//   );
// }




// src/components/Sidebar/Sidebar.jsx
import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import "./Sidebar.css";

// ─── ICONS ──────────────────────────────────────────

const IconDashboard = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
    />
  </svg>
);

const IconSettings = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const IconAbout = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
    />
  </svg>
);

const IconMoon = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"
    />
  </svg>
);

const IconSun = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

const IconLogout = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
    />
  </svg>
);

const IconPerson = () => (
  <svg
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
    />
  </svg>
);

const IconChevron = () => (
  <svg
    width="14"
    height="14"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
  </svg>
);

// ─── WORKFLOW ICONS ──────────────────────────────────

const IconUsers = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
    />
  </svg>
);

const IconClipboard = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
    />
  </svg>
);

const IconFileText = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
    />
  </svg>
);

const IconSettings2 = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
  </svg>
);

const IconCalendar = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
    />
  </svg>
);

const IconChart = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
    />
  </svg>
);

const IconInbox = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
    />
  </svg>
);

const IconChecklist = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
    />
  </svg>
);

const IconFolder = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z"
    />
  </svg>
);

const IconUpload = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
    />
  </svg>
);

const IconEye = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={1.8}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
    />
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
    />
  </svg>
);

// ─── ICON MAPPING ──────────────────────────────────

const getWorkflowIcon = (heading) => {
  const lowerHeading = heading?.toLowerCase() || "";

  if (
    lowerHeading.includes("user") ||
    lowerHeading.includes("employee") ||
    lowerHeading.includes("person") ||
    lowerHeading.includes("hr")
  ) {
    return <IconUsers />;
  }
  if (
    lowerHeading.includes("document") ||
    lowerHeading.includes("file") ||
    lowerHeading.includes("paper") ||
    lowerHeading.includes("contract")
  ) {
    return <IconFileText />;
  }
  if (
    lowerHeading.includes("calendar") ||
    lowerHeading.includes("schedule") ||
    lowerHeading.includes("event") ||
    lowerHeading.includes("date")
  ) {
    return <IconCalendar />;
  }
  if (
    lowerHeading.includes("chart") ||
    lowerHeading.includes("report") ||
    lowerHeading.includes("analytics") ||
    lowerHeading.includes("dashboard")
  ) {
    return <IconChart />;
  }
  if (
    lowerHeading.includes("inbox") ||
    lowerHeading.includes("email") ||
    lowerHeading.includes("message") ||
    lowerHeading.includes("communication")
  ) {
    return <IconInbox />;
  }
  if (
    lowerHeading.includes("check") ||
    lowerHeading.includes("task") ||
    lowerHeading.includes("todo") ||
    lowerHeading.includes("approval")
  ) {
    return <IconChecklist />;
  }
  if (
    lowerHeading.includes("folder") ||
    lowerHeading.includes("directory") ||
    lowerHeading.includes("storage")
  ) {
    return <IconFolder />;
  }
  if (
    lowerHeading.includes("upload") ||
    lowerHeading.includes("import") ||
    lowerHeading.includes("export")
  ) {
    return <IconUpload />;
  }
  if (
    lowerHeading.includes("view") ||
    lowerHeading.includes("preview") ||
    lowerHeading.includes("observation") ||
    lowerHeading.includes("monitor")
  ) {
    return <IconEye />;
  }
  if (
    lowerHeading.includes("setting") ||
    lowerHeading.includes("configuration") ||
    lowerHeading.includes("preferences")
  ) {
    return <IconSettings2 />;
  }
  // Default icon
  return <IconClipboard />;
};

// ─── COMPONENT ──────────────────────────────────────

export default function Sidebar({
  isOpen,
  onToggle,
  mobileOpen,
  onMobileClose,
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, clearUser } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const fullName = user?.loginInfo?.fullName || user?.fullName || "Guest";
  const mobileNo = user?.loginInfo?.mobileNo || "-";
  const menuData = user?.menuData || [];

  function handleLogout() {
    clearUser();
    toast.success("Logout successful!");
    navigate("/login", { replace: true });
  }

  const navigateToSubMenu = (section) => {
    navigate("/submenu", {
      state: {
        heading: section.heading ?? "No Heading",
        subMenu: section.children ?? [],
      },
    });
    if (mobileOpen) onMobileClose();
  };

  const staticNavItems = [
    { label: "Dashboard", icon: <IconDashboard />, path: "/ESGDashboard" },
  ];

  const colors = [
    "#FF9800",
    "#10B981",
    "#3B82F6",
    "#8B5CF6",
    "#EC4899",
    "#F59E0B",
    "#06B6D4",
    "#F472B6",
  ];

  // ─── ✅ FILTER DUPLICATE MODULE NAMES ──────────────
  // Create a Map to keep only unique headings
  const uniqueModules = new Map();
  
  menuData.forEach((section) => {
    const heading = section.heading ?? "No Heading";
    // Only add if heading doesn't already exist in the map
    if (!uniqueModules.has(heading)) {
      uniqueModules.set(heading, section);
    }
  });

  // Convert back to array
  const uniqueMenuData = Array.from(uniqueModules.values());

  return (
    <>
      {mobileOpen && (
        <div className="sidebar-overlay" onClick={onMobileClose} />
      )}

      <aside
        className={`sidebar ${!isOpen ? "closed" : ""} ${mobileOpen ? "mobile-open" : ""}`}
      >
        {/* ─── HEADER ─── */}
        <div className="sidebar-header" onClick={onToggle}>
          <div className="sidebar-logo">
            {/* Logo for OPEN sidebar - full logo with text */}
            <img
              src="/assets/Pristine-Logo.png"
              alt="Sun BPM Logo"
              className="sidebar-logo-img sidebar-logo-open"
            />
            {/* Logo for CLOSED sidebar - icon only */}
            <img
              src="/assets/Pri-Logo.png"
              alt="Sun BPM"
              className="sidebar-logo-img sidebar-logo-closed"
            />
          </div>
        </div>

        {/* ─── NAV ─── */}
        <nav className="sidebar-nav">
          {/* Workflow Modules from Dashboard - Now with unique filtering */}
          {uniqueMenuData.length > 0 && (
            <>
              <div className="sidebar-divider" />
              <div className="sidebar-nav-section">Workflows</div>

              {uniqueMenuData.map((section, idx) => {
                const heading = section.heading ?? "No Heading";
                const children = section.children ?? [];
                const color = colors[idx % colors.length];

                return (
                  <button
                    key={`${heading}-${idx}`}
                    className={`sidebar-nav-item sidebar-module-item ${location.pathname === "/submenu" && location.state?.heading === heading ? "active" : ""}`}
                    onClick={() => navigateToSubMenu(section)}
                    data-tip={!isOpen ? heading : undefined}
                  >
                    <span className="nav-icon" style={{ color: color }}>
                      {getWorkflowIcon(heading)}
                    </span>
                    <span className="nav-label">{heading}</span>
                    {/* <span className="module-badge">{children.length}</span> */}
                  </button>
                );
              })}
            </>
          )}
          {/* Static Navigation Items */}
          <div className="sidebar-nav-section">Main</div>
          {staticNavItems.map((item) => (
            <button
              key={item.path}
              className={`sidebar-nav-item ${location.pathname === item.path ? "active" : ""}`}
              onClick={() => {
                navigate(item.path);
                if (mobileOpen) onMobileClose();
              }}
              data-tip={!isOpen ? item.label : undefined}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </button>
          ))} 
          <div className="sidebar-divider" />

          {/* Theme Toggle */}
          <div className="sidebar-nav-section">Preferences</div>
          <button
            className="sidebar-nav-item"
            onClick={toggleTheme}
            data-tip={
              !isOpen ? (theme === "dark" ? "Light" : "Dark") : undefined
            }
          >
            <span className="nav-icon">
              {theme === "dark" ? <IconSun /> : <IconMoon />}
            </span>
            <span className="nav-label">
              {theme === "dark" ? "Light Mode" : "Dark Mode"}
            </span>
          </button>
        </nav>

        {/* ─── FOOTER ─── */}
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">
              <IconPerson />
            </div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">{fullName}</div>
              <div className="sidebar-user-role">{mobileNo}</div>
            </div>
          </div>

          <button
            className="sidebar-logout-btn"
            onClick={handleLogout}
            data-tip={!isOpen ? "Logout" : undefined}
          >
            <IconLogout />
            <span className="sidebar-logout-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}