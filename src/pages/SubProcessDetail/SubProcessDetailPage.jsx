// // src/pages/SubProcessDetailPage/SubProcessDetailPage.jsx

// import React, { useEffect, useMemo, useState } from "react";

// import { useLocation, useNavigate } from "react-router-dom";
// import { logDebug } from "../../utils/debug";
// import axios from "axios";
// import SubProcessFormWidget from "./SubProcessFormWidget";
// import SubProcessGridWidget from "./SubProcessGridWidget";
// import SubProcessMainPage from "./SubProcessMainPage";
// import { transformSubProcess } from "../../utils/transformSubProcess";
// import "../SubProcessDetail/SubProcessDetailPage.css";
// const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";
// // 🎯 UPDATE YOUR IMPORTS TO INCLUDE THE DOCK UTILITIES:
// import {
//   fetchDocuments, // 🚀 Add this named import
//   getDocumentViewUrl, // 🚀 Add this named import
// } from "../../services/entryService";
// // =========================================================
// // COMPONENT
// // =========================================================
// console.log("📥 LOCATION STATE:", location.state);
// export default function SubProcessDetailPage() {
//   const location = useLocation();

//   const navigate = useNavigate();

//   //   const menuDetails = location.state?.menuDetails;
//   // =======================================================
//   // STATE FROM NAVIGATION
//   // =======================================================

//   const [pageState, setPageContext] = useState(() => {
//     const initial = location.state || {};
//     return {
//       subProcessData: initial.subProcessData || {},
//       menuDetails: initial.menuDetails || {},
//       formForm: initial.formForm || null,
//       gridForm: initial.gridForm || null,
//       formStructure: initial.formStructure || [],
//     };
//   });

//   // Dynamic constants unpacked from our component state layer instead of route context
//   const { subProcessData, menuDetails, formForm, gridForm, formStructure } =
//     pageState;
//   function getHeadingFromFormId(formId) {
//     for (const form of formStructure || []) {
//       const fields = form?.Fields;

//       if (Array.isArray(fields)) {
//         for (const field of fields) {
//           if (String(field?.form) === String(formId)) {
//             return field?.divSectionHeadDesc || formId;
//           }
//         }
//       }
//     }

//     return formId;
//   }
//   useEffect(() => {
//     const handlePopStateRefresh = () => {
//       // Handles page focus checks cleanly if native windows reload events get triggered
//       if (window.refreshGridData === true) {
//         console.log(
//           "⚡ Window refresh signal captured! Reloading active data rows...",
//         );
//         window.refreshGridData = false;
//         reloadSubProcessData();
//         loadDocuments();
//       }
//     };

//     window.addEventListener("pageshow", handlePopStateRefresh);
//     return () => {
//       window.removeEventListener("pageshow", handlePopStateRefresh);
//     };
//   }, [location.pathname]);
//   async function loadDocuments() {
//     try {
//       setIsDocumentsLoading(true);

//       const primaryKeyName = menuDetails?.primaryKeyName?.toString() || "";
//       const docId = menuDetails?.primaryKeyValue?.toString() || "";

//       if (!primaryKeyName || !docId) {
//         return;
//       }

//       // 🎯 THE PARITY FIX: Use the imported function matching Dart's structure precisely
//       const result = await fetchDocuments({
//         primaryKeyName,
//         docId,
//       });

//       setDocuments(result);
//     } catch (e) {
//       console.error("❌ DOCUMENT LOAD ERROR:", e);
//     } finally {
//       setIsDocumentsLoading(false);
//     }
//   }
//   async function reloadSubProcessData() {
//     let response = null;

//     try {
//       const processId =
//         menuDetails?.process?.toString() ||
//         menuDetails?.processId?.toString() ||
//         subProcessData?.processId?.toString() ||
//         "";

//       const primaryKeyName =
//         menuDetails?.primaryKeyName?.toString() || "IncidentID";

//       const primaryKeyValue =
//         menuDetails?.primaryKeyValue?.toString() ||
//         menuDetails?.primaryKeyvalue?.toString() ||
//         menuDetails?.docId?.toString() ||
//         subProcessData?.mainProcessTables?.IncidentProcessing?.[0]?.IncidentID?.toString() ||
//         subProcessData?.mainProcessTables?.IncidentEntry?.[0]?.IncidentID?.toString() ||
//         "";

//       console.log("🔄 REFRESHING SUBPROCESS DATA", {
//         processId,
//         primaryKeyName,
//         primaryKeyValue,
//       });

//       if (!processId || !primaryKeyValue) {
//         console.warn("Missing refresh parameters");
//         return null;
//       }

//       response = await axios.get(
//         `${BASE_URL}/api/subProcess/getSubProcessData`,
//         {
//           params: {
//             processId,
//             primaryKeyName,
//             primaryKeyValue,
//           },
//         },
//       );

//       console.log("📥 REFRESH RESPONSE", response.data);

//       if (response.status === 200 && response.data?.subProcessData) {
//         const freshSubProcessData = response.data;

//         console.log("📥 NEW GRID DATA", freshSubProcessData.subProcessData);

//         setPageContext((prev) => ({
//           ...prev,

//           // replace whole object
//           subProcessData: {
//             ...freshSubProcessData,
//           },
//         }));

//         // force grid remount
//         setGridRefreshKey(Date.now());

//         console.log(
//           "✅ GRID COUNT AFTER REFRESH",
//           freshSubProcessData.subProcessData.length,
//         );
//       }

//       return response.data;
//     } catch (error) {
//       console.error("❌ reloadSubProcessData ERROR", error);

//       return null;
//     }
//   }
//   // =======================================================
//   // STATES
//   // =======================================================

//   const [nextFormData, setNextFormData] = useState(null);

//   const [isNextFormLoading, setIsNextFormLoading] = useState(true);

//   const [nextFormError, setNextFormError] = useState(null);
//   const [documents, setDocuments] = useState([]);
//   const [isDocumentsLoading, setIsDocumentsLoading] = useState(false);
//   const [gridRefreshKey, setGridRefreshKey] = useState(Date.now());

//   // =======================================================
//   // SUB PROCESS LIST
//   // =======================================================
//   const subProcessList = useMemo(() => {
//     return subProcessData?.subProcessData || [];
//   }, [subProcessData]);

//   console.log("📊 CURRENT subProcessList", subProcessList);
//   // =======================================================
//   // INIT
//   // =======================================================

//   useEffect(() => {
//     loadNextForm();
//     loadDocuments();
//   }, []);

//   logDebug("📥 DETAIL PAGE LOCATION STATE", location.state);
//   logDebug("📥 subProcessData", subProcessData);
//   logDebug("📥 menuDetails", menuDetails);
//   // =======================================================
//   // LOAD NEXT FORM
//   // =======================================================

//   async function loadNextForm() {
//     try {
//       setIsNextFormLoading(true);

//       setNextFormError(null);

//       const processId =
//         menuDetails?.process?.toString() ||
//         menuDetails?.processId?.toString() ||
//         "";
//       console.log("🚀 Fetching next form...");

//       console.log("ProcessId:", processId);

//       if (!processId) {
//         throw new Error("ProcessId is empty");
//       }

//       // ==================================================
//       // 1️⃣ FETCH FORM STRUCTURE
//       // ==================================================

//       const response = await fetchNextForm(processId);

//       console.log("📦 FULL NEXT FORM RESPONSE:", response);

//       // ==================================================
//       // 2️⃣ FETCH CONDITIONS
//       // ==================================================

//       let conditions = [];

//       try {
//         const condResponse = await axios.get(
//           `${BASE_URL}/form-structure/${processId}/conditions`,
//         );

//         if (Array.isArray(condResponse.data)) {
//           conditions = condResponse.data;
//         }
//       } catch (err) {
//         console.error("Condition API failed:", err);
//       }

//       console.log("✅ Conditions Count:", conditions.length);

//       // ==================================================
//       // 3️⃣ MERGE DATA
//       // ==================================================

//       const mergedData = {
//         ...response,
//         conditions,
//       };

//       // ==================================================
//       // 4️⃣ SAVE
//       // ==================================================

//       setNextFormData(mergedData);

//       console.log("📦 Fields length:", response?.Fields?.length);
//     } catch (error) {
//       console.error("❌ Next Form Error:", error);

//       setNextFormError(error.message);
//     } finally {
//       setIsNextFormLoading(false);
//     }
//   }
//   logDebug("📦 subProcessList RAW", subProcessList);
//   logDebug("📦 nextFormData", nextFormData);
//   // =======================================================
//   // FETCH NEXT FORM
//   // =======================================================

//   async function fetchNextForm(processId) {
//     const response = await axios.get(
//       `${BASE_URL}/form-structure/form/${processId}`,
//     );

//     const decoded = response.data;

//     // =====================================================
//     // ARRAY RESPONSE
//     // =====================================================

//     if (Array.isArray(decoded) && decoded.length) {
//       const validForm =
//         decoded.find(
//           (form) =>
//             Array.isArray(form?.Fields) &&
//             form.Fields.some((f) => f?.formField),
//         ) || decoded[decoded.length - 1];

//       return validForm;
//     }

//     // =====================================================
//     // OBJECT RESPONSE
//     // =====================================================

//     if (decoded && typeof decoded === "object") {
//       return decoded;
//     }

//     throw new Error("Unexpected API response format");
//   }
//   // Open your src/pages/SubProcessDetailPage/SubProcessDetailPage.jsx
//   // Make sure this hook looks exactly like this:

//   useEffect(() => {
//     if (location.state?.refresh) {
//       console.log(
//         "🔄 Grid modification timestamp detected! Executing data refetch...",
//       );

//       // Clear out the refresh token value instantly so it won't repeatedly loop on hot-reloads
//       navigate(location.pathname, {
//         state: {
//           ...location.state,
//           refresh: null, // Wipes out token cleanly
//         },
//         replace: true,
//       });

//       // ⚡ Trigger Refetch APIs
//       reloadSubProcessData();
//       loadDocuments();
//     }
//   }, [location.state?.refresh, navigate]); // 🚀 Explicitly listen to the refresh changing instance

//   // =======================================================
//   // UI
//   // =======================================================

//   return (
//     <div className="spd-page">
//       {/* ================================================= */}
//       {/* HEADER */}
//       {/* ================================================= */}

//       <div className="spd-header">
//         <button className="erp-back-btn" onClick={() => navigate(-1)}>
//           ← Back
//         </button>

//         <h1 className="spd-title">Sub-Process Details</h1>
//       </div>
//       <div className="spd-scroll">
//         {/* ================================================= */}
//         {/* SUB PROCESS SECTION */}
//         {/* ================================================= */}
//         {/* ================================================= */}
//         {/* SUB PROCESS DYNAMIC MATRIX CARDS SECTION */}
//         {/* ================================================= */}

//         {subProcessList.length > 0 ? (
//           subProcessList.flatMap((sub, subIndex) => {
//             const currentSubId = sub?.subProcessId?.toString() || "";
//             const category = (sub?.category || "").toString().toUpperCase();
//             const addFlag = sub?.gridAddFlag === "Y";
//             const editFlag = sub?.gridEditFlag === "Y";
//             const deleteFlag = sub?.gridDeleteFlag === "Y";
//             const tables = sub?.tables || {};

//             // 🎯 THE CRITICAL FIX:
//             // Scan your backend nextFormData fields metadata layout list to isolate
//             // the exact row tracking matching the active 'subProcessId' (e.g. "SP000380")
//             // and extract its true field label from 'divSectionHeadDesc'
//             let calculatedHeading = getHeadingFromFormId(currentSubId);
//             if (nextFormData && Array.isArray(nextFormData.Fields)) {
//               const matchedFieldMeta = nextFormData.Fields.find(
//                 (f) =>
//                   f &&
//                   f.form?.toString() === currentSubId &&
//                   f.divSectionHeadDesc,
//               );
//               if (matchedFieldMeta) {
//                 calculatedHeading = matchedFieldMeta.divSectionHeadDesc;
//               } else {
//                 // Suffix fallback matching your backup route expressions
//                 calculatedHeading =
//                   sub?.heading ||
//                   sub?.SubprocessName ||
//                   menuDetails?.menuTitle ||
//                   "Details";
//               }
//             } else {
//               calculatedHeading =
//                 sub?.heading ||
//                 sub?.SubprocessName ||
//                 menuDetails?.menuTitle ||
//                 "Details";
//             }

//             return Object.entries(tables).map(
//               ([tableName, records], tableIndex) => {
//                 const safeRecords = Array.isArray(records) ? records : [];
//                 let fields = [];

//                 if (safeRecords.length > 0) {
//                   // 🎯 DYNAMIC HIDDEN KEYS: Extracts column targets directly from table configuration parameters
//                   const keysToHide = (sub?.primaryKeys || []).map((pk) => {
//                     if (typeof pk === "string" && pk.includes(":")) {
//                       return pk.split(":")[0].toLowerCase().trim();
//                     }
//                     return String(pk).toLowerCase().trim();
//                   });

//                   // Enforce base global fallback catchers case-insensitively
//                   keysToHide.push("incidentid", "srno");

//                   // Compute dynamic keys
//                   fields = Object.keys(safeRecords[0]).filter((key) => {
//                     const normalizedKey = key.toLowerCase().trim();
//                     return !keysToHide.includes(normalizedKey);
//                   });
//                 }

//                 // 🎯 CONTAINER HIDDEN LOGIC: If all columns are primary keys (filtered out) or table is empty, do not render wrapper elements
//                 if (fields.length === 0 || safeRecords.length === 0) {
//                   console.log(
//                     `ℹ️ Skipping rendering for empty/identity-only card: ${tableName}`,
//                   );
//                   return null;
//                 }

//                 const transformedSub = {
//                   tableName,
//                   records: safeRecords,
//                   fields,
//                   primaryKeys: sub?.primaryKeys || [],
//                   heading: calculatedHeading,
//                   Fields: [],
//                 };

//                 return (
//                   <div
//                     key={`${subIndex}-${tableName}-${tableIndex}`}
//                     className="spd-card"
//                   >
//                     {/* ===================== */}
//                     {/* FORM SECTION COMPONENT */}
//                     {/* ===================== */}
//                     {category === "F" && (
//                       <>
//                         <div className="spd-action-wrap">
//                           {addFlag && <button className="spd-btn">Add</button>}
//                           {editFlag && (
//                             <button className="spd-btn">Edit</button>
//                           )}
//                           {deleteFlag && (
//                             <button className="spd-btn danger">Delete</button>
//                           )}
//                         </div>
//                         <SubProcessFormWidget sub={transformedSub} />
//                       </>
//                     )}

//                     {/* ===================== */}
//                     {/* GRID SECTION COMPONENT */}
//                     {/* ===================== */}
//                     {category === "G" && (
//                       <SubProcessGridWidget
//                         key={`${tableName}_${JSON.stringify(safeRecords)}_${gridRefreshKey}`}
//                         sub={transformedSub}
//                         editFlag={editFlag}
//                         deleteFlag={deleteFlag}
//                         addFlag={addFlag}
//                         formId={currentSubId}
//                         conditions={nextFormData?.conditions || []}
//                         onRefresh={reloadSubProcessData}
//                       />
//                     )}
//                   </div>
//                 );
//               },
//             );
//           })
//         ) : nextFormData ? null : (
//           <div className="spd-empty">
//             {subProcessData?.message || "No SubProcess Data Found"}
//           </div>
//         )}

//         {isDocumentsLoading ? (
//           <div className="spd-loader-wrap">
//             <div className="spd-loader" />
//           </div>
//         ) : documents.length > 0 ? (
//           <div className="spd-card">
//             <h3>Documents</h3>

//             <div className="spd-doc-list">
//               {documents.map((doc, index) => {
//                 const documentName = doc?.documentName || "Unknown Document";

//                 const documentKey = doc?.documentKey || "";

//                 const imageUrl = `${BASE_URL}/api/document/view/${documentKey}`;

//                 return (
//                   <div key={index} className="spd-doc-row">
//                     <span>{documentName}</span>

//                     <div>
//                       <button
//                         onClick={() =>
//                           navigate("/document-viewer", {
//                             state: {
//                               imageUrl,
//                               fileName: documentName,
//                             },
//                           })
//                         }
//                       >
//                         View
//                       </button>

//                       <button onClick={() => window.open(imageUrl, "_blank")}>
//                         Download
//                       </button>
//                     </div>
//                   </div>
//                 );
//               })}
//             </div>
//           </div>
//         ) : null}
//         {/* ================================================= */}
//         {/* NEXT FORM REGISTRATION */}
//         {/* ================================================= */}
//         <div className="spd-card">
//           <div className="spd-next-form spd-card">
//             {isNextFormLoading ? (
//               <div className="spd-loader-wrap">
//                 <div className="spd-loader" />
//               </div>
//             ) : nextFormError ? (
//               <div className="spd-error">{nextFormError}</div>
//             ) : nextFormData ? (
//               <SubProcessMainPage
//                 key={JSON.stringify(nextFormData)}
//                 formData={{
//                   Fields:
//                     nextFormData?.Fields || nextFormData?.Form?.Fields || [],
//                   SubprocessName:
//                     nextFormData?.SubprocessName ||
//                     nextFormData?.Form?.SubprocessName ||
//                     "",
//                 }}
//                 menuDetails={menuDetails}
//                 conditions={nextFormData?.conditions || []}
//                 formBundleData={{
//                   ...nextFormData,
//                   mainProcessTables: subProcessData?.mainProcessTables,
//                 }}
//               />
//             ) : (
//               <div className="spd-empty">No next form available</div>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// src/pages/SubProcessDetailPage/SubProcessDetailPage.jsx

import React, { useEffect, useMemo, useState } from "react";

import { useLocation, useNavigate } from "react-router-dom";
import { logDebug } from "../../utils/debug";
import axios from "axios";
import SubProcessFormWidget from "./SubProcessFormWidget";
import SubProcessGridWidget from "./SubProcessGridWidget";
import SubProcessMainPage from "./SubProcessMainPage";
import { transformSubProcess } from "../../utils/transformSubProcess";
import "../SubProcessDetail/SubProcessDetailPage.css";
const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";
// 🎯 UPDATE YOUR IMPORTS TO INCLUDE THE DOCK UTILITIES:
import {
  fetchDocuments, // 🚀 Add this named import
  getDocumentViewUrl, // 🚀 Add this named import
} from "../../services/entryService";
import { Plus } from "lucide-react";
// =========================================================
// COMPONENT
// =========================================================
console.log("📥 LOCATION STATE:", location.state);
export default function SubProcessDetailPage() {
  const location = useLocation();

  const navigate = useNavigate();

  //   const menuDetails = location.state?.menuDetails;
  // =======================================================
  // STATE FROM NAVIGATION
  // =======================================================
  const [isAddLoading, setIsAddLoading] = useState(false);

  const [pageState, setPageContext] = useState(() => {
    const initial = location.state || {};
    return {
      subProcessData: initial.subProcessData || {},
      menuDetails: initial.menuDetails || {},
      formForm: initial.formForm || null,
      gridForm: initial.gridForm || null,
      formStructure: Array.isArray(initial.formStructure)
        ? initial.formStructure
        : [],
      // formStructure: initial.formStructure || [],
    };
  });

  // Dynamic constants unpacked from our component state layer instead of route context
  const { subProcessData, menuDetails, formForm, gridForm, formStructure } =
    pageState;
  function getHeadingFromFormId(formId) {
    // 🔥 FIX: Ensure formStructure is an array
    const structure = Array.isArray(formStructure) ? formStructure : [];

    for (const form of structure) {
      const fields = form?.Fields;
      if (Array.isArray(fields)) {
        for (const field of fields) {
          if (String(field?.form) === String(formId)) {
            return field?.divSectionHeadDesc || formId;
          }
        }
      }
    }
    return formId;
  }
  useEffect(() => {
    const handlePopStateRefresh = () => {
      // Handles page focus checks cleanly if native windows reload events get triggered
      if (window.refreshGridData === true) {
        console.log(
          "⚡ Window refresh signal captured! Reloading active data rows...",
        );
        window.refreshGridData = false;
        reloadSubProcessData();
        loadDocuments();
      }
    };

    window.addEventListener("pageshow", handlePopStateRefresh);
    return () => {
      window.removeEventListener("pageshow", handlePopStateRefresh);
    };
  }, [location.pathname]);
  async function loadDocuments() {
    try {
      setIsDocumentsLoading(true);

      const primaryKeyName = menuDetails?.primaryKeyName?.toString() || "";
      const docId = menuDetails?.primaryKeyValue?.toString() || "";

      if (!primaryKeyName || !docId) {
        return;
      }

      // 🎯 THE PARITY FIX: Use the imported function matching Dart's structure precisely
      const result = await fetchDocuments({
        primaryKeyName,
        docId,
      });

      setDocuments(result);
    } catch (e) {
      console.error("❌ DOCUMENT LOAD ERROR:", e);
    } finally {
      setIsDocumentsLoading(false);
    }
  }
  async function reloadSubProcessData() {
    let response = null;

    try {
      const processId =
        menuDetails?.process?.toString() ||
        menuDetails?.processId?.toString() ||
        subProcessData?.processId?.toString() ||
        "";

      const primaryKeyName =
        menuDetails?.primaryKeyName?.toString() || "IncidentID";

      const primaryKeyValue =
        menuDetails?.primaryKeyValue?.toString() ||
        menuDetails?.primaryKeyvalue?.toString() ||
        menuDetails?.docId?.toString() ||
        subProcessData?.mainProcessTables?.IncidentProcessing?.[0]?.IncidentID?.toString() ||
        subProcessData?.mainProcessTables?.IncidentEntry?.[0]?.IncidentID?.toString() ||
        "";

      console.log("🔄 REFRESHING SUBPROCESS DATA", {
        processId,
        primaryKeyName,
        primaryKeyValue,
      });

      if (!processId || !primaryKeyValue) {
        console.warn("Missing refresh parameters");
        return null;
      }

      response = await axios.get(
        `${BASE_URL}/api/subProcess/getSubProcessData`,
        {
          params: {
            processId,
            primaryKeyName,
            primaryKeyValue,
          },
        },
      );

      console.log("📥 REFRESH RESPONSE", response.data);

      if (response.status === 200 && response.data?.subProcessData) {
        const freshSubProcessData = response.data;

        console.log("📥 NEW GRID DATA", freshSubProcessData.subProcessData);

        setPageContext((prev) => ({
          ...prev,

          // replace whole object
          subProcessData: {
            ...freshSubProcessData,
          },
        }));

        // force grid remount
        setGridRefreshKey(Date.now());

        console.log(
          "✅ GRID COUNT AFTER REFRESH",
          freshSubProcessData.subProcessData.length,
        );
      }

      return response.data;
    } catch (error) {
      console.error("❌ reloadSubProcessData ERROR", error);

      return null;
    }
  }

  // src/pages/SubProcessDetailPage/SubProcessDetailPage.jsx
  // Add or update this useEffect

  useEffect(() => {
    const handleRefresh = () => {
      console.log("🔍 Checking refresh flag...");
      console.log("window.refreshGridData:", window.refreshGridData);

      if (window.refreshGridData === true) {
        console.log("⚡ Refresh signal detected!");
        window.refreshGridData = false;

        // Force refresh with a small delay
        setTimeout(() => {
          reloadSubProcessData();
          loadDocuments();
        }, 200);
      }
    };

    // Listen for focus and visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        handleRefresh();
      }
    };

    window.addEventListener("focus", handleRefresh);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    // Also check on mount
    handleRefresh();

    return () => {
      window.removeEventListener("focus", handleRefresh);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);
  // =======================================================
  // STATES
  // =======================================================

  const [nextFormData, setNextFormData] = useState(null);

  const [isNextFormLoading, setIsNextFormLoading] = useState(true);

  const [nextFormError, setNextFormError] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [isDocumentsLoading, setIsDocumentsLoading] = useState(false);
  const [gridRefreshKey, setGridRefreshKey] = useState(Date.now());

  // =======================================================
  // SUB PROCESS LIST
  // =======================================================
  const subProcessList = useMemo(() => {
    return subProcessData?.subProcessData || [];
  }, [subProcessData]);

  console.log("📊 CURRENT subProcessList", subProcessList);
  // =======================================================
  // INIT
  // =======================================================

  useEffect(() => {
    loadNextForm();
    loadDocuments();
  }, []);

  logDebug("📥 DETAIL PAGE LOCATION STATE", location.state);
  logDebug("📥 subProcessData", subProcessData);
  logDebug("📥 menuDetails", menuDetails);
  // =======================================================
  // LOAD NEXT FORM
  // =======================================================

  async function loadNextForm() {
    try {
      setIsNextFormLoading(true);

      setNextFormError(null);

      const processId =
        menuDetails?.process?.toString() ||
        menuDetails?.processId?.toString() ||
        "";
      console.log("🚀 Fetching next form...");

      console.log("ProcessId:", processId);

      if (!processId) {
        throw new Error("ProcessId is empty");
      }

      // ==================================================
      // 1️⃣ FETCH FORM STRUCTURE
      // ==================================================

      const response = await fetchNextForm(processId);

      console.log("📦 FULL NEXT FORM RESPONSE:", response);

      // ==================================================
      // 2️⃣ FETCH CONDITIONS
      // ==================================================

      let conditions = [];

      try {
        const condResponse = await axios.get(
          `${BASE_URL}/form-structure/${processId}/conditions`,
        );

        if (Array.isArray(condResponse.data)) {
          conditions = condResponse.data;
        }
      } catch (err) {
        console.error("Condition API failed:", err);
      }

      console.log("✅ Conditions Count:", conditions.length);

      // ==================================================
      // 3️⃣ MERGE DATA
      // ==================================================

      const mergedData = {
        ...response,
        conditions,
      };

      // ==================================================
      // 4️⃣ SAVE
      // ==================================================

      setNextFormData(mergedData);

      console.log("📦 Fields length:", response?.Fields?.length);
    } catch (error) {
      console.error("❌ Next Form Error:", error);

      setNextFormError(error.message);
    } finally {
      setIsNextFormLoading(false);
    }
  }
  logDebug("📦 subProcessList RAW", subProcessList);
  logDebug("📦 nextFormData", nextFormData);
  // =======================================================
  // FETCH NEXT FORM
  // =======================================================

  async function fetchNextForm(processId) {
    const response = await axios.get(
      `${BASE_URL}/form-structure/form/${processId}`,
    );

    const decoded = response.data;

    // =====================================================
    // ARRAY RESPONSE
    // =====================================================

    if (Array.isArray(decoded) && decoded.length) {
      const validForm =
        decoded.find(
          (form) =>
            Array.isArray(form?.Fields) &&
            form.Fields.some((f) => f?.formField),
        ) || decoded[decoded.length - 1];

      return validForm;
    }

    // =====================================================
    // OBJECT RESPONSE
    // =====================================================

    if (decoded && typeof decoded === "object") {
      return decoded;
    }

    throw new Error("Unexpected API response format");
  }
  // Open your src/pages/SubProcessDetailPage/SubProcessDetailPage.jsx
  // Make sure this hook looks exactly like this:

  useEffect(() => {
    if (location.state?.refresh) {
      console.log(
        "🔄 Grid modification timestamp detected! Executing data refetch...",
      );

      // Clear out the refresh token value instantly so it won't repeatedly loop on hot-reloads
      navigate(location.pathname, {
        state: {
          ...location.state,
          refresh: null, // Wipes out token cleanly
        },
        replace: true,
      });

      // ⚡ Trigger Refetch APIs
      reloadSubProcessData();
      loadDocuments();
    }
  }, [location.state?.refresh, navigate]); // 🚀 Explicitly listen to the refresh changing instance

  // =======================================================
  // UI
  // =======================================================

  return (
    <div className="spd-page">
      {/* ================================================= */}
      {/* HEADER */}
      {/* ================================================= */}

      <div className="spd-header">
        <button className="erp-back-btn" onClick={() => navigate(-1)}>
          ← Back
        </button>

        <h1 className="spd-title">Sub-Process Details</h1>
      </div>
      <div className="spd-scroll">
        {/* ================================================= */}
        {/* SUB PROCESS DYNAMIC MATRIX CARDS SECTION */}
        {/* ================================================= */}

        {subProcessList.length > 0 ? (
          subProcessList.flatMap((sub, subIndex) => {
            const currentSubId = sub?.subProcessId?.toString() || "";
            const category = (sub?.category || "").toString().toUpperCase();
            const addFlag = sub?.gridAddFlag === "Y";
            const editFlag = sub?.gridEditFlag === "Y";
            const deleteFlag = sub?.gridDeleteFlag === "Y";
            const tables = sub?.tables || {};

            // Get heading
            let calculatedHeading = getHeadingFromFormId(currentSubId);
            if (nextFormData && Array.isArray(nextFormData.Fields)) {
              const matchedFieldMeta = nextFormData.Fields.find(
                (f) =>
                  f &&
                  f.form?.toString() === currentSubId &&
                  f.divSectionHeadDesc,
              );
              if (matchedFieldMeta) {
                calculatedHeading = matchedFieldMeta.divSectionHeadDesc;
              } else {
                calculatedHeading =
                  sub?.heading ||
                  sub?.SubprocessName ||
                  menuDetails?.menuTitle ||
                  "Details";
              }
            } else {
              calculatedHeading =
                sub?.heading ||
                sub?.SubprocessName ||
                menuDetails?.menuTitle ||
                "Details";
            }

            return Object.entries(tables).map(
              ([tableName, records], tableIndex) => {
                const safeRecords = Array.isArray(records) ? records : [];
                let fields = [];

                // Get fields from records or from sub
                if (safeRecords.length > 0) {
                  const keysToHide = (sub?.primaryKeys || []).map((pk) => {
                    if (typeof pk === "string" && pk.includes(":")) {
                      return pk.split(":")[0].toLowerCase().trim();
                    }
                    return String(pk).toLowerCase().trim();
                  });
                  keysToHide.push("incidentid", "srno");

                  fields = Object.keys(safeRecords[0]).filter((key) => {
                    const normalizedKey = key.toLowerCase().trim();
                    return !keysToHide.includes(normalizedKey);
                  });
                }

                // 🔥 FIX: Always have fields, even if no records
                if (fields.length === 0) {
                  const rawFields = sub?.Fields || sub?.fields || [];
                  if (rawFields.length > 0) {
                    fields = rawFields
                      .map((f) => {
                        if (typeof f === "string") return f;
                        return f?.formField || f?.tableField || "";
                      })
                      .filter(Boolean);
                  } else {
                    fields = ["No Data"];
                  }
                }

                const transformedSub = {
                  tableName,
                  records: safeRecords,
                  fields: fields,
                  primaryKeys: sub?.primaryKeys || [],
                  heading: calculatedHeading,
                  Fields: [],
                };

                return (
                  <div
                    key={`${subIndex}-${tableName}-${tableIndex}`}
                    // className="spd-card"
                  >
                    {/* ============================================= */}
                    {/* HEADER WITH TITLE AND ADD BUTTON - ALWAYS SHOW */}
                    {/* ============================================= */}
                    <div className="spd-grid-header">
                      <h3 className="spd-grid-title">{calculatedHeading}</h3>
                      {addFlag && (
                        <button
                          className="spd-add-record-btn"
                          disabled={isAddLoading}
                          onClick={async () => {
                            setIsAddLoading(true);
                            try {
                              const suffix = "_Add";
                              const targetFormId = `${currentSubId}${suffix}`;

                              const [formRes, condRes] = await Promise.all([
                                axios.get(
                                  `${BASE_URL}/form-structure/form/${targetFormId}`,
                                ),
                                axios
                                  .get(
                                    `${BASE_URL}/form-structure/${targetFormId}/conditions`,
                                  )
                                  .catch(() => ({ data: [] })),
                              ]);

                              const formStructure = formRes.data || [];
                              const conds = Array.isArray(condRes.data)
                                ? condRes.data
                                : [];

                              navigate("/edit-record", {
                                state: {
                                  formStructure: formStructure,
                                  recordData: {},
                                  tableName: tableName,
                                  primaryKeys: sub?.primaryKeys || [],
                                  formId: currentSubId,
                                  isAdd: true,
                                  conditions: conds,
                                  existingRows: safeRecords,
                                },
                              });
                            } catch (error) {
                              console.error("❌ Failed to load form:", error);
                              toast.error("Failed to load form structure");
                            } finally {
                              setIsAddLoading(false);
                            }
                          }}
                        >
                          <Plus size={16} />
                          <span>
                            {isAddLoading ? "Loading..." : "Add Record"}
                          </span>
                        </button>
                      )}
                    </div>

                    {/* ============================================= */}
                    {/* GRID SECTION - ALWAYS SHOW */}
                    {/* ============================================= */}
                    {category === "G" && (
                      <SubProcessGridWidget
                        key={`${tableName}_${JSON.stringify(safeRecords)}_${gridRefreshKey}`}
                        sub={transformedSub}
                        editFlag={editFlag}
                        deleteFlag={deleteFlag}
                        addFlag={addFlag}
                        formId={currentSubId}
                        conditions={nextFormData?.conditions || []}
                        onRefresh={reloadSubProcessData}
                      />
                    )}

                    {/* ============================================= */}
                    {/* FORM SECTION */}
                    {/* ============================================= */}
                    {category === "F" && (
                      <>
                        <div className="spd-action-wrap">
                          {addFlag && <button className="spd-btn">Add</button>}
                          {editFlag && (
                            <button className="spd-btn">Edit</button>
                          )}
                          {deleteFlag && (
                            <button className="spd-btn danger">Delete</button>
                          )}
                        </div>
                        <SubProcessFormWidget sub={transformedSub} />
                      </>
                    )}
                  </div>
                );
              },
            );
          })
        ) : nextFormData ? null : (
          <div className="spd-empty">
            {subProcessData?.message || "No SubProcess Data Found"}
          </div>
        )}
        {isDocumentsLoading ? (
          <div className="spd-loader-wrap">
            <div className="spd-loader" />
          </div>
        ) : documents.length > 0 ? (
          <div>
            <h3>Documents</h3>

            <div className="spd-doc-list">
              {documents.map((doc, index) => {
                const documentName = doc?.documentName || "Unknown Document";

                const documentKey = doc?.documentKey || "";

                const imageUrl = `${BASE_URL}/api/document/view/${documentKey}`;

                return (
                  <div key={index} className="spd-doc-row">
                    <span>{documentName}</span>

                    <div>
                      <button
                        onClick={() =>
                          navigate("/document-viewer", {
                            state: {
                              imageUrl,
                              fileName: documentName,
                            },
                          })
                        }
                      >
                        View
                      </button>

                      <button onClick={() => window.open(imageUrl, "_blank")}>
                        Download
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
        {/* ================================================= */}
        {/* NEXT FORM REGISTRATION */}
        {/* ================================================= */}
        <div>
          <div className="spd-page">
            {isNextFormLoading ? (
              <div className="spd-loader-wrap">
                <div className="spd-loader" />
              </div>
            ) : nextFormError ? (
              <div className="spd-error">{nextFormError}</div>
            ) : nextFormData ? (
              <SubProcessMainPage
                key={JSON.stringify(nextFormData)}
                formData={{
                  Fields:
                    nextFormData?.Fields || nextFormData?.Form?.Fields || [],
                  SubprocessName:
                    nextFormData?.SubprocessName ||
                    nextFormData?.Form?.SubprocessName ||
                    "",
                }}
                menuDetails={menuDetails}
                conditions={nextFormData?.conditions || []}
                formBundleData={{
                  ...nextFormData,
                  mainProcessTables: subProcessData?.mainProcessTables || {}, // ✅ Make sure this is passed
                }}
                onRefresh={reloadSubProcessData}
                onWorkflowRefresh={loadDocuments}
              />
            ) : (
              <div className="spd-empty">No next form available</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
