// // src/pages/SubMenu/SubMenu.jsx
// import React, { useState, useEffect } from "react";
// import { useNavigate, useLocation } from "react-router-dom";
// import { toast } from "react-toastify";
// import {
//   fetchFormBundle,
//   fetchProcessId,
// } from "../../services/entryService";
// import "./SubMenu.css";

// // ─── ICONS ──────────────────────────────────────────

// // const IconBack = () => (
// //   <svg
// //     width="16"
// //     height="16"
// //     fill="none"
// //     viewBox="0 0 24 24"
// //     stroke="currentColor"
// //     strokeWidth={2}
// //   >
// //     <path
// //       strokeLinecap="round"
// //       strokeLinejoin="round"
// //       d="M15 19l-7-7 7-7"
// //     />
// //   </svg>
// // );

// const IconSearch = () => (
//   <svg
//     width="14"
//     height="14"
//     fill="none"
//     viewBox="0 0 24 24"
//     stroke="currentColor"
//     strokeWidth={2}
//   >
//     <path
//       strokeLinecap="round"
//       strokeLinejoin="round"
//       d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
//     />
//   </svg>
// );

// // ─── COMPONENT ──────────────────────────────────────

// export default function SubMenu() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const [isLoading, setIsLoading] = useState(false);
//   const [searchQuery, setSearchQuery] = useState("");
//   const [filteredSubMenu, setFilteredSubMenu] = useState([]);

//   const { heading = "", subMenu = [] } = location.state || {};

//   // Sort and filter subMenu
//   const sortedSubMenu = [...subMenu].sort((a, b) => {
//     const seqA = a?.sequence ?? 0;
//     const seqB = b?.sequence ?? 0;
//     return seqA - seqB;
//   });

//   // Filter based on search
//   useEffect(() => {
//     if (!searchQuery.trim()) {
//       setFilteredSubMenu(sortedSubMenu);
//     } else {
//       const query = searchQuery.toLowerCase().trim();
//       const filtered = sortedSubMenu.filter((menu) => {
//         const title = (menu?.menuTitle || menu?.menuName || menu?.name || "").toLowerCase();
//         return title.includes(query);
//       });
//       setFilteredSubMenu(filtered);
//     }
//   }, [searchQuery, sortedSubMenu]);

//   const handleMenuItemTap = async (menu) => {
//     if (isLoading) return;
//     setIsLoading(true);

//     try {
//       const menuProcessId = menu?.process;
//       const workflowId = menu?.workflow;

//       if (!workflowId || !menuProcessId) {
//         toast.error("Invalid menu configuration");
//         return;
//       }

//       const apiProcessId = await fetchProcessId(workflowId.toString());

//       if (apiProcessId != null && String(menuProcessId) === String(apiProcessId)) {
//         const formBundle = await fetchFormBundle(String(apiProcessId), menu);

//         if (!formBundle) {
//           throw new Error("Failed to load form configuration");
//         }

//         navigate("/form-page", {
//           state: {
//             formData: formBundle.formData,
//             menuDetails: menu,
//             tableName: formBundle.tableName,
//             conditions: formBundle.conditions || [],
//           },
//         });
//       } else {
//         navigate("/second-form", {
//           state: {
//             menuDetails: menu,
//           },
//         });
//       }
//     } catch (error) {
//       console.error(error);
//       toast.error(error?.message || "Failed to load process");
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const clearSearch = () => {
//     setSearchQuery("");
//   };

//   const colors = ['#FF9800', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#06B6D4', '#F472B6'];

//   return (
//     <>
//       {isLoading && (
//         <div className="submenu-overlay">
//           <div className="submenu-overlay-spinner" />
//         </div>
//       )}

//       <div className="submenu-root">
//         {/* ─── TOP BAR ─── */}
//         <div className="submenu-topbar">
//           {/* <button className="submenu-back-btn" onClick={() => navigate(-1)}>
//             <IconBack />
//             <span>Back</span>
//           </button> */}
          
//           <div className="submenu-title-section">
//             <h1 className="submenu-heading">{heading}</h1>
//             <span className="submenu-count">
//               {filteredSubMenu.length} / {sortedSubMenu.length}
//             </span>
//           </div>

//           {/* Search */}
//           <div className="submenu-search">
//             <IconSearch />
//             <input
//               type="text"
//               placeholder="Search..."
//               value={searchQuery}
//               onChange={(e) => setSearchQuery(e.target.value)}
//               className="submenu-search-input"
//             />
//             {searchQuery && (
//               <button className="submenu-search-clear" onClick={clearSearch}>
//                 ✕
//               </button>
//             )}
//           </div>
//         </div>

//         {/* ─── PROCESS GRID ─── */}
//         <div className="submenu-grid">
//           {filteredSubMenu.length === 0 ? (
//             <div className="submenu-empty">
//               <span className="empty-icon">📋</span>
//               <span className="empty-text">
//                 {searchQuery ? "No matches found" : "No processes"}
//               </span>
//             </div>
//           ) : (
//             filteredSubMenu.map((menu, index) => {
//               const title = menu?.menuTitle || menu?.menuName || menu?.name || "Process";
//               const color = colors[index % colors.length];
//               const number = index + 1;

//               return (
//                 <div
//                   key={`${menu?.process}-${index}`}
//                   className="submenu-item"
//                   onClick={() => handleMenuItemTap(menu)}
//                 >
//                   <div className="submenu-item-number" style={{ background: `${color}15`, color }}>
//                     {number}
//                   </div>
//                   <div className="submenu-item-content">
//                     <div className="submenu-item-title">{title}</div>
//                     <div className="submenu-item-meta">Process #{number}</div>
//                     {/* <div className="submenu-item-meta">
//                       <span>#{number}</span>
//                       {menu?.workflow && (
//                         <span className="submenu-item-workflow">• WF: {menu.workflow}</span>
//                       )}
//                     </div> */}
//                   </div>
//                   <div className="submenu-item-arrow">→</div>
//                 </div>
//               );
//             })
//           )}
//         </div>
//       </div>
//     </>
//   );
// }






// src/pages/SubMenu/SubMenu.jsx
import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import {
  fetchFormBundle,
  fetchProcessId,
} from "../../services/entryService";
import "./SubMenu.css";

const IconBack = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path
      strokeLinecap="round"
      strokeLinejoin="round"
      d="M15 19l-7-7 7-7"
    />
  </svg>
);

export default function SubMenu() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoading, setIsLoading] = useState(false);
  const [heading, setHeading] = useState("");
  const [subMenu, setSubMenu] = useState([]);
  const [sortedSubMenu, setSortedSubMenu] = useState([]);
  
  // 🔥 FIX: Use useRef to prevent infinite loop
  const hasInitialized = useRef(false);

  // 🔥 FIX: Initialize once when location.state changes
  useEffect(() => {
    // Prevent re-initialization if already done
    if (hasInitialized.current) return;
    
    const { heading = "", subMenu = [] } = location.state || {};
    
    setHeading(heading);
    setSubMenu(subMenu);
    
    const sorted = [...subMenu].sort((a, b) => {
      const seqA = a?.sequence ?? 0;
      const seqB = b?.sequence ?? 0;
      return seqA - seqB;
    });
    
    setSortedSubMenu(sorted);
    hasInitialized.current = true;
    
    // 🔥 Clean up when component unmounts
    return () => {
      hasInitialized.current = false;
    };
  }, [location.state]); // ✅ Only runs when location.state changes

  // 🔥 Alternative: If you need to reset when location.state changes, use this pattern
  useEffect(() => {
    // Reset when location.state changes
    if (location.state) {
      const { heading = "", subMenu = [] } = location.state || {};
      
      setHeading(heading);
      setSubMenu(subMenu);
      
      const sorted = [...subMenu].sort((a, b) => {
        const seqA = a?.sequence ?? 0;
        const seqB = b?.sequence ?? 0;
        return seqA - seqB;
      });
      
      setSortedSubMenu(sorted);
    }
  }, [location.state?.heading, location.state?.subMenu]); // ✅ Depend on specific values

  const handleMenuItemTap = async (menu) => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const menuProcessId = menu?.process;
      const workflowId = menu?.workflow;

      if (!workflowId || !menuProcessId) {
        toast.error("Invalid menu configuration");
        return;
      }

      const apiProcessId = await fetchProcessId(workflowId.toString());

      if (apiProcessId != null && String(menuProcessId) === String(apiProcessId)) {
        const formBundle = await fetchFormBundle(String(apiProcessId), menu);

        if (!formBundle) {
          throw new Error("Failed to load form configuration");
        }

        navigate("/form-page", {
          state: {
            formData: formBundle.formData,
            menuDetails: menu,
            tableName: formBundle.tableName,
            conditions: formBundle.conditions || [],
          },
        });
      } else {
        navigate("/second-form", {
          state: {
            menuDetails: menu,
          },
        });
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Failed to load process");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {isLoading && (
        <div className="submenu-overlay">
          <div className="submenu-overlay-spinner" />
        </div>
      )}

      <div className="submenu-root">
        {/* ─── TOP BAR ─── */}
        <div className="submenu-topbar">
          <button className="submenu-back-btn" onClick={() => navigate(-1)}>
            <IconBack />
            <span>Back</span>
          </button>
          <div className="submenu-title-section">
            <h1 className="submenu-heading">{heading}</h1>
            <span className="submenu-count">{sortedSubMenu.length} processes</span>
          </div>
        </div>

        {/* ─── PROCESS GRID ─── */}
        <div className="submenu-grid">
          {sortedSubMenu.length === 0 ? (
            <div className="submenu-empty">
              <span className="empty-icon">📋</span>
              <span className="empty-text">No processes found</span>
            </div>
          ) : (
            sortedSubMenu.map((menu, index) => {
              const title = menu?.menuTitle || menu?.menuName || menu?.name || "Untitled Process";
              const colors = ['#FF9800', '#10B981', '#3B82F6', '#8B5CF6', '#EC4899', '#F59E0B', '#06B6D4', '#F472B6'];
              const color = colors[index % colors.length];
              const number = index + 1;

              return (
                <div
                  key={`${menu?.process}-${index}`}
                  className="submenu-item"
                  onClick={() => handleMenuItemTap(menu)}
                >
                  <div className="submenu-item-number" style={{ background: `${color}15`, color }}>
                    {number}
                  </div>
                  <div className="submenu-item-content">
                    <div className="submenu-item-title">{title}</div>
                    <div className="submenu-item-meta">Process #{number}</div>
                  </div>
                  <div className="submenu-item-arrow">→</div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </>
  );
}