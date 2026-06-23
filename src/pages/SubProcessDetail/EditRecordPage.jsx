// // src/pages/EditRecordPage/EditRecordPage.jsx
// import React, { useEffect, useState, useRef } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import axios from "axios";
// import { toast } from "react-toastify";

// import "./EditRecordPage.css";
// import DynamicField from "../../Forms/DynamicField";
// import { getDefaultValue } from "../../Forms/formHelpers";
// import {
//   getDropdownOptions,
//   analyzeDocument,
//   callThirdPartyAPI,
// } from "../../services/entryService";

// import {
//   validateValue,
//   evaluateMetadataValidation,
// } from "../../utils/formValidator";

// const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";

// export default function EditRecordPage() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const {
//     formStructure = [],
//     recordData = {},
//     tableName = "",
//     primaryKeys = [],
//     formId = "",
//     isAdd = false,
//     conditions = [],
//     existingRows = [],
//     onRefresh,
//   } = location.state || {};

//   // =========================================================
//   // CORE STATE ENGINE (With Dart Parity Processing Flag)
//   // =========================================================
//   const [controllers, setControllers] = useState({});
//   const [visibleFields, setVisibleFields] = useState([]);
//   const [reloadOptions, setReloadOptions] = useState({});
//   const [errors, setErrors] = useState({});
//   const [loading, setLoading] = useState(false); // Map tracking submissions
//   const [aiLoadingFields, setAiLoadingFields] = useState({});

//   const processingFieldsRef = useRef(new Set());

//   const flattenFields = (structure) => {
//     let fields = [];
//     structure.forEach((item) => {
//       if (item?.Fields && Array.isArray(item.Fields)) {
//         fields.push(...item.Fields);
//       } else {
//         fields.push(item);
//       }
//     });
//     return fields;
//   };

//   // =========================================================
//   // HOOK INITIALIZATION PIPELINE
//   // =========================================================
//   useEffect(() => {
//     const flatFields = flattenFields(formStructure);

//     const filteredFields = flatFields
//       .filter((f) => {
//         const type = (f?.type || "").toString().toUpperCase();
//         const category = (f?.category || "").toString().toUpperCase();
//         return type !== "H" && category !== "H";
//       })
//       .sort((a, b) => (a?.sequence || 0) - (b?.sequence || 0));

//     const preparedFields = filteredFields.map((f) => ({
//       ...f,
//       readOnly:
//         f?.tableField === "TotalPrice" ||
//         (f?.type || "").toString().toUpperCase() === "D",
//       type: f?.tableField === "TotalPrice" ? "D" : f?.type || "E",
//     }));

//     setVisibleFields(preparedFields);

//     const initialControllers = {};
//     flatFields.forEach((field) => {
//       const key = field?.tableField;
//       if (!key) return;
//       initialControllers[key] = getDefaultValue(field, recordData?.[key]) || "";
//     });

//     setControllers(initialControllers);

//     if (!isAdd) {
//       setTimeout(() => {
//         _runInitialConditions(flatFields, initialControllers);
//       }, 100);
//     }
//   }, [formStructure, recordData]);

//   function getProcessId() {
//     return isAdd ? `${formId}_Add` : `${formId}_Edit`;
//   }

//   // =========================================================
//   // DOCUMENT AI AUTO-FILL LOGIC
//   // =========================================================
//   function buildJsonTemplate(fieldsList) {
//     const template = {};
//     fieldsList.forEach((field) => {
//       if (field.tableField) {
//         template[field.tableField] = "";
//       }
//     });
//     return template;
//   }

//   async function buildDropdownDataMap(fieldsList) {
//     const dataMap = {};
//     for (const field of fieldsList) {
//       if (field.category === "D" && field.tableField) {
//         dataMap[field.tableField] = reloadOptions[field.tableField] || [];
//       }
//     }
//     return dataMap;
//   }

//   async function autoFillFromAI(file, currentFields, targetFieldName) {
//     if (!file) return;
//     try {
//       setAiLoadingFields((prev) => ({ ...prev, [targetFieldName]: true }));
//       const jsonTemplate = buildJsonTemplate(currentFields);
//       const dropdownData = await buildDropdownDataMap(currentFields);

//       const response = await analyzeDocument({
//         file: file,
//         jsonTemplate: jsonTemplate,
//         dropdownData: dropdownData,
//       });

//       if (response?.resultJson) {
//         const extracted = JSON.parse(response.resultJson);
//         setControllers((prev) => {
//           const nextValues = { ...prev };
//           Object.entries(extracted).forEach(([key, value]) => {
//             if (!value) return;
//             const match = currentFields.find(
//               (f) => (f.tableField || "").toLowerCase() === key.toLowerCase(),
//             );
//             if (match && match.tableField) {
//               nextValues[match.tableField] = value.toString().trim();
//             }
//           });
//           return nextValues;
//         });
//         toast.info(
//           "Record fields auto-filled via document scanning OCR machine logic.",
//         );
//       }
//     } catch (e) {
//       console.error("AI dynamic extraction loop pipeline failure:", e);
//       toast.error(
//         "AI scanning transaction failed on this specific file stream.",
//       );
//     } finally {
//       setAiLoadingFields((prev) => ({ ...prev, [targetFieldName]: false }));
//     }
//   }

//   // =========================================================
//   // 🎯 RELATIONAL CONSTRAINTS VALIDATIONS (Matched with Dart Loops)
//   // =========================================================
//   const validateFormFields = () => {
//     const newErrors = {};
//     let formIsValid = true;

//     visibleFields.forEach((field) => {
//       const key = field?.tableField;
//       if (!key) return;

//       const mandatory = field?.mandatory?.toString().toUpperCase() === "Y";
//       const value = (controllers[key] || "").toString().trim();
//       const error = validateValue(field, value);

//       // 1️⃣ Required Mandatory Fields Check
//       if (mandatory && !value) {
//         newErrors[key] = "This field is required";
//         formIsValid = false;
//       }
//       // 2️⃣ Cross-Field Conditional Metadata Rule Validations
//       else if (
//         value &&
//         !evaluateMetadataValidation(field, value, controllers)
//       ) {
//         newErrors[key] =
//           field?.errorMessage ||
//           `Validation rule (${field.validation}) failed.`;
//         formIsValid = false;
//       }
//       // 3️⃣ Core RegEx Type Errors Check
//       else if (error) {
//         newErrors[key] = error;
//         formIsValid = false;
//       }
//     });

//     setErrors(newErrors);
//     return formIsValid;
//   };

//   function buildContextualPayload() {
//     const getStorage = (key) =>
//       localStorage.getItem(key) || sessionStorage.getItem(key) || "";

//     const payload = {
//       dimension1: getStorage("dimension1"),
//       dimension2: getStorage("dimension2"),
//       dimension3: getStorage("dimension3"),
//       username: getStorage("username"),
//       processId: formId || "",
//       workflowId: "",
//     };

//     if (Array.isArray(primaryKeys)) {
//       primaryKeys.forEach((entry) => {
//         const pkStr = String(entry || "").trim();
//         if (pkStr && pkStr.includes(":")) {
//           const [keyName, keyValue] = pkStr.split(":");
//           const numericValue = Number(keyValue);
//           payload[keyName] = !isNaN(numericValue) ? numericValue : keyValue;
//         }
//       });
//     }
//     return payload;
//   }

//   const _runInitialConditions = async (fields, currentValues) => {
//     for (const field of fields) {
//       const tableField = field?.tableField;
//       if (!tableField) continue;

//       const value = currentValues[tableField] || "";
//       const matchedConditions = conditions.filter(
//         (c) =>
//           (c?.TableField || c?.tableField || "").toString().toLowerCase() ===
//           tableField.toLowerCase(),
//       );

//       for (const cond of matchedConditions) {
//         const changeType = (cond?.ChangeType || cond?.changetype || "")
//           .toString()
//           .toUpperCase();
//         if (changeType === "LOAD") {
//           await handleLoad(getProcessId(), field, value);
//         } else if (changeType === "RELOAD") {
//           await handleReload(field, cond, value);
//         } else if (changeType === "ENABLE" || changeType === "DISABLE") {
//           await handleEffects(field, value);
//         }
//       }
//     }
//   };

//   // =========================================================
//   // FIELD INTERACTION EVENTS CHANGE HANDLERS
//   // =========================================================
//   async function onFieldChange(fieldName, value) {
//     const flatFields = flattenFields(formStructure);
//     const updatedControllers = { ...controllers, [fieldName]: value };

//     if (value instanceof File) {
//       setControllers((prev) => ({ ...prev, [fieldName]: value.name }));
//       await autoFillFromAI(value, flatFields, fieldName);
//       return;
//     }

//     setControllers(updatedControllers);
//     setErrors((prev) => ({ ...prev, [fieldName]: "" }));

//     const field = flatFields.find((f) => f?.tableField === fieldName);
//     if (!field) return;

//     if (
//       field?.validation &&
//       ["D", "DL", "R", "AC"].includes(
//         field?.category?.toString()?.toUpperCase(),
//       )
//     ) {
//       try {
//         const tableAndColumnVal = field.validation.split("|")[0];
//         const validationParamVal = field.otherValidation1 || "";

//         const urlString =
//           `${BASE_URL}/api/dynamic-query/column/new` +
//           `?tableAndColumn=${encodeURIComponent(tableAndColumnVal)}` +
//           `&validation=${encodeURIComponent(validationParamVal)}`;

//         const currentContextPayload = buildContextualPayload();
//         await axios.post(urlString, currentContextPayload);
//       } catch (e) {
//         console.log("❌ Dropdown sync lookups trace error:", e);
//       }
//     }

//     await handleLoad(getProcessId(), field, value);

//     if (fieldName === "QuantityRequested" || fieldName === "Price") {
//       _calculateTotalPrice(updatedControllers);
//     }

//     const matchedConditions = conditions.filter(
//       (c) =>
//         (c?.TableField || c?.tableField || "").toString().toLowerCase() ===
//         fieldName.toLowerCase(),
//     );

//     for (const cond of matchedConditions) {
//       const changeType = (cond?.ChangeType || cond?.changetype || "")
//         .toString()
//         .toUpperCase();

//       if (changeType === "RELOAD" || changeType === "PAGERELOAD") {
//         await handleReload(field, cond, value);
//       }
//       if (changeType === "ENABLE" || changeType === "DISABLE") {
//         await handleEffects(field, value);
//       }
//     }
//   }

//   // =========================================================
//   // DYNAMIC LOOKUPS & RE-CALCULATIONS SUB-SYSTEMS
//   // =========================================================
//   async function handleLoad(processId, field, selectedValue) {
//     try {
//       const response = await axios.post(
//         `${BASE_URL}/form-structure/on-change?processId=${processId}&changedField=${field?.tableField}`,
//         { value: selectedValue },
//         { headers: { "Content-Type": "application/json" } },
//       );

//       const updates =
//         response?.data?.components || (response?.data ? [response?.data] : []);
//       const updatedControllers = {};

//       updates.forEach((item) => {
//         if (!item || typeof item !== "object") return;
//         Object.keys(item).forEach((key) => {
//           if (key !== "enabled" && key !== "executeOnPageLoad") {
//             updatedControllers[key] = item[key];
//           }
//         });
//       });

//       setControllers((prev) => {
//         const next = { ...prev, ...updatedControllers };
//         if (
//           updatedControllers["QuantityRequested"] ||
//           updatedControllers["Price"]
//         ) {
//           _calculateTotalPrice(next);
//         }
//         return next;
//       });

//       setVisibleFields((prev) =>
//         prev.map((f) => {
//           const matched = updates.find(
//             (u) => u && Object.keys(u).includes(f.tableField),
//           );
//           if (!matched) return f;
//           return {
//             ...f,
//             disabled: matched.enabled === "disable",
//             readOnly: matched.enabled === "disable",
//             type: matched.enabled === "disable" ? "D" : "E",
//           };
//         }),
//       );
//     } catch (error) {
//       console.error("❌ OnChange pipeline parsing failure:", error);
//     }
//   }

//   async function handleReload(field, condition, selectedValue) {
//     try {
//       const processId = getProcessId();
//       const filterKey =
//         condition?.ddFilterField1
//           ?.toString()
//           ?.split("=")
//           ?.pop()
//           ?.replace("formfield.", "")
//           ?.trim() || "";

//       const response = await axios.get(`${BASE_URL}/form-structure/lookup`, {
//         params: {
//           processId,
//           changedField: field?.tableField,
//           ddTableField: condition?.ddTableField,
//           ddFilterField1: condition?.ddFilterField1,
//           [filterKey]: selectedValue,
//         },
//       });

//       const data = response?.data || [];
//       const firstRow = data?.[0] || {};
//       const columnKey = Object.keys(firstRow)?.[0];
//       const options = data.map((x) => x[columnKey]?.toString()).filter(Boolean);

//       setReloadOptions((prev) => ({
//         ...prev,
//         [condition?.To_TableField]: options,
//       }));

//       if (!options.includes(controllers[condition?.To_TableField])) {
//         setControllers((prev) => ({ ...prev, [condition?.To_TableField]: "" }));
//       }
//     } catch (error) {
//       console.error("❌ Lookup cascading processing failed:", error);
//     }
//   }

//   async function handleEffects(field, selectedValue) {
//     try {
//       const processId = getProcessId();
//       const response = await axios.get(
//         `${BASE_URL}/api/dynamic-query/field-effects`,
//         {
//           params: {
//             process: processId,
//             approved: selectedValue,
//             tableField: field?.tableField,
//           },
//         },
//       );

//       const effects = response?.data || [];
//       if (effects.length === 0) return;

//       const targetFields = [
//         ...new Set(effects.map((e) => e.To_TableField).filter(Boolean)),
//       ];

//       setVisibleFields((prev) =>
//         prev.map((f) => {
//           if (
//             !targetFields.some(
//               (tf) =>
//                 tf.toString().toLowerCase() ===
//                 f.tableField?.toString().toLowerCase(),
//             )
//           ) {
//             return f;
//           }

//           const fieldRules = effects.filter(
//             (e) =>
//               e.To_TableField?.toString().toLowerCase() ===
//               f.tableField?.toString().toLowerCase(),
//           );

//           let finalType = f.type || "E";
//           let finalValue = controllers[f.tableField] || "";

//           fieldRules.forEach((rule) => {
//             const changeType = rule.ChangeType?.toString().toUpperCase();
//             const loadEnableDisable =
//               rule.LoadEnableDisable?.toString().toUpperCase();

//             if (changeType === "ENABLE" || loadEnableDisable === "ENABLE") {
//               finalType = "E";
//             } else if (
//               changeType === "DISABLE" ||
//               loadEnableDisable === "DISABLE"
//             ) {
//               finalType = "D";
//               finalValue = "";
//             } else if (changeType === "VALUE") {
//               finalValue = rule.To_TableFieldValue?.toString() ?? "";
//             }
//           });

//           if (controllers[f.tableField] !== finalValue) {
//             setControllers((prevCtrl) => ({
//               ...prevCtrl,
//               [f.tableField]: finalValue,
//             }));
//           }

//           return {
//             ...f,
//             type: finalType,
//             readOnly: finalType === "D",
//           };
//         }),
//       );
//     } catch (error) {
//       console.error("❌ Effects resolution execution failed:", error);
//     }
//   }

//   function _calculateTotalPrice(currentControllers) {
//     const priceText = currentControllers["Price"] || "0";
//     const qtyText = currentControllers["QuantityRequested"] || "0";

//     const price = parseFloat(priceText) || 0;
//     const qty = parseFloat(qtyText) || 0;
//     const total = price * qty;

//     currentControllers["TotalPrice"] = total.toFixed(2);
//   }

//   // =========================================================
//   // SUBMIT ORCHESTRATION PIPELINES (With loading states)
//   // =========================================================

//   // export async function callThirdPartyAPI(processId, submitResponse) {
//   //   const apiUrl = `${BASE_URL}/api/third-party/execute/${processId}`;

//   //   console.log("--- 🚀 CALLING THIRD PARTY API ---");
//   //   console.log("API URL:", apiUrl);
//   //   console.log("Payload:", JSON.stringify(submitResponse, null, 2));

//   //   try {
//   //     const response = await axios.post(apiUrl, submitResponse, {
//   //       headers: {
//   //         "Content-Type": "application/json",
//   //       },
//   //     });

//   //     console.log("Status:", response.status);
//   //     console.log("Response:", response.data);

//   //     return response.data;
//   //   } catch (error) {
//   //     console.error(
//   //       "❌ Third Party API Error:",
//   //       error?.response?.data || error.message,
//   //     );

//   //     throw error;
//   //   }
//   // }
//  const insertRecord = async () => {
//     if (!validateFormFields()) {
//       toast.error("Please fill all mandatory fields.");
//       return;
//     }

//     const flatFields = flattenFields(formStructure);
//     const multiTablePayloads = {};

//     // Map fields grouped into specific nested matrix tables exactly matching Dart
//     flatFields.forEach((field) => {
//       const tName = field?.tableName;
//       const tField = field?.tableField;
//       if (!tName || !tField) return;

//       const isPrimary = primaryKeys.some((pk) => pk.split(":")[0] === tField);
//       if (isPrimary) return;

//       const value = (controllers[tField] || "").toString().trim();

//       if (!multiTablePayloads[tName]) {
//         multiTablePayloads[tName] = {};
//       }
//       multiTablePayloads[tName][tField] = value;
//     });


//     try {
//       // Create multi-tier serial parameters for max-id parsing calculations
//       let postUrl = `${BASE_URL}/api/subProcess/dynamic/insert?table=${tableName}`;
//       if (primaryKeys.length >= 2) {
//         const pk1 = primaryKeys[0].split(":");
//         const pk2 = primaryKeys[1].split(":");
//         const parentId = pk1[1];
//         let nextSrNo = 1;

//         try {
//           const srResponse = await axios.get(`${BASE_URL}/api/subProcess/dynamic/max-id`, {
//             params: {
//               table: tableName,
//               parentColumn: pk1[0],
//               parentValue: parentId,
//               childColumn: pk2[0],
//             },
//           });
//           nextSrNo = parseInt(srResponse?.data || 0) + 1;
//         } catch (e) {
//           nextSrNo = parseInt(pk2[1] || 0) + 1;
//         }
//         postUrl += `&${pk1[0]}=${parentId}&${pk2[0]}=${nextSrNo}`;
//       }

//       // Group multiTablePayloads map schema data down before launching endpoint request
//       const activePersistencePayload = multiTablePayloads[tableName] || multiTablePayloads;
//       const response = await axios.post(postUrl, activePersistencePayload);

//       if (response.status === 200 || response.status === 201) {
//         // Trigger Third-Party API Sync Workflow hooks
//         try {
//           const globalSyncPayload = {};
//           Object.keys(controllers).forEach((k) => {
//             globalSyncPayload[k] = (controllers[k] || "").toString().trim();
//           });

//           if (response.data?.primaryKeys) {
//             Object.assign(globalSyncPayload, response.data.primaryKeys);
//           }

//           const processId = `${formId}_Add`;
//           await callThirdPartyAPI(processId, globalSyncPayload);
//         } catch (tpError) {
//           console.warn("⚠️ Third-party secondary sync warning caught:", tpError);
//         }

//         toast.success("✅ All database records inserted successfully");
        
//         if (typeof window.onRecordSavedCallback === "function") {
//           console.log("🔄 Triggering parent grid re-fetch callback...");
//           window.onRecordSavedCallback();
//           window.onRecordSavedCallback = null; 
//         }
        
//         window.refreshGridData = true;
//         setTimeout(() => navigate(-1), 500);
//       } else {
//         toast.error("❌ Failed to commit some fields. Check data integrity validations.");
//       }
//     } catch (e) {
//       console.error("❌ Structural runtime insert exception caught:", e);
//       toast.error("Insertion failed.");
//     } 
//   };

//   async function updateRecord() {
//     if (!validateFormFields()) {
//       toast.error("Please fill all mandatory fields.");
//       return;
//     }

//     try {
//       setLoading(true);
//       const flatFields = flattenFields(formStructure);
//       const updatedData = {};
//       const pkColumns = primaryKeys.map((pk) => pk.split(":")[0]);

//       flatFields.forEach((field) => {
//         const key = field?.tableField;
//         if (!key || pkColumns.includes(key)) return;

//         const oldVal = (recordData[key] || "").toString().trim();
//         const newVal = (controllers[key] || "").toString().trim();

//         if (oldVal !== newVal) updatedData[key] = newVal;
//       });

//       if (Object.keys(updatedData).length === 0) {
//         toast.info("No modifications detected.");
//         setLoading(false);
//         return;
//       }

//       let updateUrl = `${BASE_URL}/api/subProcess/dynamic/update?table=${tableName}`;
//       primaryKeys.forEach((pk) => {
//         const [keyName, keyValue] = pk.split(":");
//         updateUrl += `&${keyName}=${encodeURIComponent(keyValue)}`;
//       });

//       const response = await axios.put(updateUrl, updatedData);
//       if (response.status === 200) {
//         toast.success("Record updated successfully");

//         if (typeof window.onRecordSavedCallback === "function") {
//           console.log("🔄 Triggering parent grid re-fetch callback...");
//           window.onRecordSavedCallback();
//           window.onRecordSavedCallback = null; // Clean up memory reference
//         }

//         setTimeout(() => {
//           navigate(-1);
//         }, 500);
//       }
//     } catch (error) {
//       console.error(error);
//       toast.error("Record transactional update routine failed.");
//     } finally {
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="erp-page">
//       <div className="erp-header">
//         <button className="erp-back-btn" onClick={() => navigate(-1)}>
//           &larr; Back
//         </button>
//         <div>
//           <h1 className="erp-title">{isAdd ? "Add Record" : "Edit Record"}</h1>
//           <p className="erp-subtitle">{tableName}</p>
//         </div>
//       </div>

//       <div className="erp-form-card">
//         <div className="erp-grid">
//           {visibleFields.map((field) => {
//             const key = field?.tableField;
//             if (!key) return null;

//             return (
//               <DropdownWrapper
//                 key={key}
//                 field={field}
//                 value={controllers[key] || ""}
//                 errorText={errors[key]}
//                 reloadOptions={reloadOptions[key] || []}
//                 isAiLoading={!!aiLoadingFields[key]}
//                 buildContextualPayload={buildContextualPayload}
//                 onFieldChange={onFieldChange}
//               />
//             );
//           })}
//         </div>

//         {/* =========================================================
//             🎯 TRANSITION RE-ALIGNMENT: RENDERS DART INLINE LOADERS
//            ========================================================= */}
//         <div className="erp-footer">
//           <button
//             className="erp-submit-btn"
//             onClick={() => (isAdd ? insertRecord() : updateRecord())}
//             disabled={loading} // 🚫 Disables double submission triggers
//           >
//             {loading ? (
//               <div className="btn-spinner-container">
//                 <span className="btn-spinner-mini"></span>
//                 <span>Processing transaction...</span>
//               </div>
//             ) : isAdd ? (
//               "Submit"
//             ) : (
//               "Save Changes"
//             )}
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // =========================================================
// // DECOUPLED ASYNC FIELD OPTIONS INTERCEPT CARD WRAPPER
// // =========================================================
// function DropdownWrapper({
//   field,
//   value,
//   errorText,
//   reloadOptions,
//   isAiLoading,
//   buildContextualPayload,
//   onFieldChange,
// }) {
//   const [dynamicOptions, setDynamicOptions] = useState([]);
//   const key = field?.tableField;

//   useEffect(() => {
//     let active = true;
//     async function loadOptions() {
//       if (reloadOptions && reloadOptions.length > 0) {
//         if (active) setDynamicOptions(reloadOptions);
//         return;
//       }

//       if (
//         field?.validation &&
//         ["D", "DL", "R", "AC"].includes(
//           field?.category?.toString()?.toUpperCase(),
//         )
//       ) {
//         const currentContextPayload = buildContextualPayload();

//         const options = await getDropdownOptions(
//           field.validation,
//           field.otherValidation1,
//           currentContextPayload,
//         );
//         if (active) setDynamicOptions(options);
//       }
//     }
//     loadOptions();
//     return () => {
//       active = false;
//     };
//   }, [field, reloadOptions]);

//   return (
//     <DynamicField
//       field={field}
//       value={value}
//       showError={!!errorText}
//       errorText={errorText}
//       reloadOptions={dynamicOptions}
//       isAiLoading={isAiLoading}
//       onChange={(filteredValue) => onFieldChange(key, filteredValue)}
//     />
//   );
// }












// src/pages/EditRecordPage/EditRecordPage.jsx

import React, { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

import "./EditRecordPage.css";
import DynamicField from "../../Forms/DynamicField";
import { getDefaultValue } from "../../Forms/formHelpers";
import {
  getDropdownOptions,
  analyzeDocument,
  callThirdPartyAPI,
} from "../../services/entryService";
import {
  addRecordsMultiTable,
  updateRecordsMultiTable,
} from "../../services/SubProcessApi";

import {
  validateValue,
  evaluateMetadataValidation,
  validateDateOnSubmit,
  parseValue,
} from "../../utils/formValidator";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";

export default function EditRecordPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    formStructure = [],
    recordData = {},
    tableName = "",
    primaryKeys = [],
    formId = "",
    isAdd = false,
    conditions = [],
    existingRows = [],
    onRefresh,
  } = location.state || {};

  // =========================================================
  // CORE STATE ENGINE
  // =========================================================
  const [controllers, setControllers] = useState({});
  const [visibleFields, setVisibleFields] = useState([]);
  const [reloadOptions, setReloadOptions] = useState({});
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [aiLoadingFields, setAiLoadingFields] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState({});
  const processingFieldsRef = useRef(new Set());

  const flattenFields = (structure) => {
    let fields = [];
    structure.forEach((item) => {
      if (item?.Fields && Array.isArray(item.Fields)) {
        fields.push(...item.Fields);
      } else {
        fields.push(item);
      }
    });
    return fields;
  };

  // =========================================================
  // INITIALIZATION
  // =========================================================
  useEffect(() => {
    const flatFields = flattenFields(formStructure);

    const filteredFields = flatFields
      .filter((f) => {
        const type = (f?.type || "").toString().toUpperCase();
        const category = (f?.category || "").toString().toUpperCase();
        return type !== "H" && category !== "H";
      })
      .sort((a, b) => (a?.sequence || 0) - (b?.sequence || 0));

    const preparedFields = filteredFields.map((f) => ({
      ...f,
      readOnly:
        f?.tableField === "TotalPrice" ||
        (f?.type || "").toString().toUpperCase() === "D",
      type: f?.tableField === "TotalPrice" ? "D" : f?.type || "E",
    }));

    setVisibleFields(preparedFields);

    const initialControllers = {};
    flatFields.forEach((field) => {
      const key = field?.tableField;
      if (!key) return;
      initialControllers[key] = getDefaultValue(field, recordData?.[key]) || "";
    });

    setControllers(initialControllers);

    if (!isAdd) {
      setTimeout(() => {
        _runInitialConditions(flatFields, initialControllers);
      }, 100);
    }
  }, [formStructure, recordData]);

  function getProcessId() {
    return isAdd ? `${formId}_Add` : `${formId}_Edit`;
  }

  // =========================================================
  // CONTEXTUAL PAYLOAD BUILDER
  // =========================================================
  const buildContextualPayload = () => {
    const getStorage = (key) =>
      localStorage.getItem(key) || sessionStorage.getItem(key) || "";

    const payload = {
      dimension1: getStorage("dimension1"),
      dimension2: getStorage("dimension2"),
      dimension3: getStorage("dimension3"),
      username: getStorage("username"),
      processId: formId || "",
      workflowId: "",
    };

    if (Array.isArray(primaryKeys)) {
      primaryKeys.forEach((entry) => {
        const pkStr = String(entry || "").trim();
        if (pkStr && pkStr.includes(":")) {
          const [keyName, keyValue] = pkStr.split(":");
          const numericValue = Number(keyValue);
          payload[keyName] = !isNaN(numericValue) ? numericValue : keyValue;
        }
      });
    }
    return payload;
  };

  // =========================================================
  // INITIAL CONDITIONS
  // =========================================================
  const _runInitialConditions = async (fields, currentValues) => {
    for (const field of fields) {
      const tableField = field?.tableField;
      if (!tableField) continue;

      const value = currentValues[tableField] || "";
      const matchedConditions = conditions.filter(
        (c) =>
          (c?.TableField || c?.tableField || "").toString().toLowerCase() ===
          tableField.toLowerCase(),
      );

      for (const cond of matchedConditions) {
        const changeType = (cond?.ChangeType || cond?.changetype || "")
          .toString()
          .toUpperCase();
        if (changeType === "LOAD") {
          await handleLoad(getProcessId(), field, value);
        } else if (changeType === "RELOAD") {
          await handleReload(field, cond, value);
        } else if (changeType === "ENABLE" || changeType === "DISABLE") {
          await handleEffects(field, value);
        }
      }
    }
  };

  // =========================================================
  // VALIDATION
  // =========================================================
  const validateFormFields = () => {
    const newErrors = {};
    let formIsValid = true;

    visibleFields.forEach((field) => {
      const key = field?.tableField;
      if (!key) return;

      const mandatory = field?.mandatory?.toString().toUpperCase() === "Y";
      const value = (controllers[key] || "").toString().trim();
      const error = validateValue(field, value);

      if (mandatory && !value) {
        newErrors[key] = "This field is required";
        formIsValid = false;
      } else if (value && !evaluateMetadataValidation(field, value, controllers)) {
        newErrors[key] =
          field?.errorMessage ||
          `Validation rule (${field.validation}) failed.`;
        formIsValid = false;
      } else if (error) {
        newErrors[key] = error;
        formIsValid = false;
      }
    });

    setErrors(newErrors);
    return formIsValid;
  };

  // =========================================================
  // FIELD CHANGE HANDLER
  // =========================================================
  async function onFieldChange(fieldName, value) {
    const flatFields = flattenFields(formStructure);
    const updatedControllers = { ...controllers, [fieldName]: value };

    if (value instanceof File) {
      setUploadedFiles((prev) => ({
        ...prev,
        [fieldName]: { file: value, docType: fieldName },
      }));
      setControllers((prev) => ({ ...prev, [fieldName]: value.name }));
      await autoFillFromAI(value, flatFields, fieldName);
      return;
    }

    setControllers(updatedControllers);
    setErrors((prev) => ({ ...prev, [fieldName]: "" }));

    const field = flatFields.find((f) => f?.tableField === fieldName);
    if (!field) return;

    // Handle dropdown options refresh
    if (
      field?.validation &&
      ["D", "DL", "R", "AC"].includes(
        field?.category?.toString()?.toUpperCase(),
      )
    ) {
      try {
        const tableAndColumnVal = field.validation.split("|")[0];
        const validationParamVal = field.otherValidation1 || "";

        const urlString =
          `${BASE_URL}/api/dynamic-query/column/new` +
          `?tableAndColumn=${encodeURIComponent(tableAndColumnVal)}` +
          `&validation=${encodeURIComponent(validationParamVal)}`;

        const currentContextPayload = buildContextualPayload();
        await axios.post(urlString, currentContextPayload);
      } catch (e) {
        console.log("❌ Dropdown sync lookups trace error:", e);
      }
    }

    await handleLoad(getProcessId(), field, value);

    if (fieldName === "QuantityRequested" || fieldName === "Price") {
      _calculateTotalPrice(updatedControllers);
    }

    const matchedConditions = conditions.filter(
      (c) =>
        (c?.TableField || c?.tableField || "").toString().toLowerCase() ===
        fieldName.toLowerCase(),
    );

    for (const cond of matchedConditions) {
      const changeType = (cond?.ChangeType || cond?.changetype || "")
        .toString()
        .toUpperCase();

      if (changeType === "RELOAD" || changeType === "PAGERELOAD") {
        await handleReload(field, cond, value);
      }
      if (changeType === "ENABLE" || changeType === "DISABLE") {
        await handleEffects(field, value);
      }
    }
  }

  // =========================================================
  // LOAD HANDLER
  // =========================================================
  async function handleLoad(processId, field, selectedValue) {
    try {
      const response = await axios.post(
        `${BASE_URL}/form-structure/on-change?processId=${processId}&changedField=${field?.tableField}`,
        { value: selectedValue },
        { headers: { "Content-Type": "application/json" } },
      );

      const updates =
        response?.data?.components || (response?.data ? [response?.data] : []);
      const updatedControllers = {};

      updates.forEach((item) => {
        if (!item || typeof item !== "object") return;
        Object.keys(item).forEach((key) => {
          if (key !== "enabled" && key !== "executeOnPageLoad") {
            updatedControllers[key] = item[key];
          }
        });
      });

      setControllers((prev) => {
        const next = { ...prev, ...updatedControllers };
        if (
          updatedControllers["QuantityRequested"] ||
          updatedControllers["Price"]
        ) {
          _calculateTotalPrice(next);
        }
        return next;
      });

      setVisibleFields((prev) =>
        prev.map((f) => {
          const matched = updates.find(
            (u) => u && Object.keys(u).includes(f.tableField),
          );
          if (!matched) return f;
          return {
            ...f,
            disabled: matched.enabled === "disable",
            readOnly: matched.enabled === "disable",
            type: matched.enabled === "disable" ? "D" : "E",
          };
        }),
      );
    } catch (error) {
      console.error("❌ OnChange pipeline parsing failure:", error);
    }
  }

  // =========================================================
  // RELOAD HANDLER
  // =========================================================
  async function handleReload(field, condition, selectedValue) {
    try {
      const processId = getProcessId();
      const filterKey =
        condition?.ddFilterField1
          ?.toString()
          ?.split("=")
          ?.pop()
          ?.replace("formfield.", "")
          ?.trim() || "";

      const response = await axios.get(`${BASE_URL}/form-structure/lookup`, {
        params: {
          processId,
          changedField: field?.tableField,
          ddTableField: condition?.ddTableField,
          ddFilterField1: condition?.ddFilterField1,
          [filterKey]: selectedValue,
        },
      });

      const data = response?.data || [];
      const firstRow = data?.[0] || {};
      const columnKey = Object.keys(firstRow)?.[0];
      const options = data.map((x) => x[columnKey]?.toString()).filter(Boolean);

      setReloadOptions((prev) => ({
        ...prev,
        [condition?.To_TableField]: options,
      }));

      if (!options.includes(controllers[condition?.To_TableField])) {
        setControllers((prev) => ({ ...prev, [condition?.To_TableField]: "" }));
      }
    } catch (error) {
      console.error("❌ Lookup cascading processing failed:", error);
    }
  }

  // =========================================================
  // EFFECTS HANDLER
  // =========================================================
  async function handleEffects(field, selectedValue) {
    try {
      const processId = getProcessId();
      const response = await axios.get(
        `${BASE_URL}/api/dynamic-query/field-effects`,
        {
          params: {
            process: processId,
            approved: selectedValue,
            tableField: field?.tableField,
          },
        },
      );

      const effects = response?.data || [];
      if (effects.length === 0) return;

      const targetFields = [
        ...new Set(effects.map((e) => e.To_TableField).filter(Boolean)),
      ];

      setVisibleFields((prev) =>
        prev.map((f) => {
          if (
            !targetFields.some(
              (tf) =>
                tf.toString().toLowerCase() ===
                f.tableField?.toString().toLowerCase(),
            )
          ) {
            return f;
          }

          const fieldRules = effects.filter(
            (e) =>
              e.To_TableField?.toString().toLowerCase() ===
              f.tableField?.toString().toLowerCase(),
          );

          let finalType = f.type || "E";
          let finalValue = controllers[f.tableField] || "";

          fieldRules.forEach((rule) => {
            const changeType = rule.ChangeType?.toString().toUpperCase();
            const loadEnableDisable =
              rule.LoadEnableDisable?.toString().toUpperCase();

            if (changeType === "ENABLE" || loadEnableDisable === "ENABLE") {
              finalType = "E";
            } else if (
              changeType === "DISABLE" ||
              loadEnableDisable === "DISABLE"
            ) {
              finalType = "D";
              finalValue = "";
            } else if (changeType === "VALUE") {
              finalValue = rule.To_TableFieldValue?.toString() ?? "";
            }
          });

          if (controllers[f.tableField] !== finalValue) {
            setControllers((prevCtrl) => ({
              ...prevCtrl,
              [f.tableField]: finalValue,
            }));
          }

          return {
            ...f,
            type: finalType,
            readOnly: finalType === "D",
          };
        }),
      );
    } catch (error) {
      console.error("❌ Effects resolution execution failed:", error);
    }
  }

  // =========================================================
  // CALCULATE TOTAL PRICE
  // =========================================================
  function _calculateTotalPrice(currentControllers) {
    const priceText = currentControllers["Price"] || "0";
    const qtyText = currentControllers["QuantityRequested"] || "0";

    const price = parseFloat(priceText) || 0;
    const qty = parseFloat(qtyText) || 0;
    const total = price * qty;

    currentControllers["TotalPrice"] = total.toFixed(2);
  }

  // =========================================================
  // AI AUTO-FILL
  // =========================================================
  function buildJsonTemplate(fieldsList) {
    const template = {};
    fieldsList.forEach((field) => {
      if (field.tableField) {
        template[field.tableField] = "";
      }
    });
    return template;
  }

  async function buildDropdownDataMap(fieldsList) {
    const dataMap = {};
    for (const field of fieldsList) {
      if (field.category === "D" && field.tableField) {
        dataMap[field.tableField] = reloadOptions[field.tableField] || [];
      }
    }
    return dataMap;
  }

  async function autoFillFromAI(file, currentFields, targetFieldName) {
    if (!file) return;
    try {
      setAiLoadingFields((prev) => ({ ...prev, [targetFieldName]: true }));
      const jsonTemplate = buildJsonTemplate(currentFields);
      const dropdownData = await buildDropdownDataMap(currentFields);

      const response = await analyzeDocument({
        file: file,
        jsonTemplate: jsonTemplate,
        dropdownData: dropdownData,
      });

      if (response?.resultJson) {
        const extracted = JSON.parse(response.resultJson);
        setControllers((prev) => {
          const nextValues = { ...prev };
          Object.entries(extracted).forEach(([key, value]) => {
            if (!value) return;
            const match = currentFields.find(
              (f) => (f.tableField || "").toLowerCase() === key.toLowerCase(),
            );
            if (match && match.tableField) {
              nextValues[match.tableField] = value.toString().trim();
            }
          });
          return nextValues;
        });
        toast.info("Record fields auto-filled via document scanning.");
      }
    } catch (e) {
      console.error("AI dynamic extraction pipeline failure:", e);
      toast.error("AI scanning transaction failed on this file.");
    } finally {
      setAiLoadingFields((prev) => ({ ...prev, [targetFieldName]: false }));
    }
  }

  // =========================================================
  // 🔥 INSERT RECORD (Multi-Table with Response Aggregation)
  // =========================================================
 // =========================================================
// 🔥 INSERT RECORD - With Proper Refresh
// =========================================================
const insertRecord = async () => {
  if (!validateFormFields()) {
    toast.error("Please fill all mandatory fields.");
    return;
  }

  setLoading(true);

  try {
    const flatFields = flattenFields(formStructure);
    const multiTablePayloads = {};

    // Build multi-table payload (matches Dart logic)
    flatFields.forEach((field) => {
      const tName = field?.tableName;
      const tField = field?.tableField;
      if (!tName || !tField) return;

      const isPrimary = primaryKeys.some((pk) => {
        const pkStr = String(pk || "").trim();
        return pkStr.includes(":") && pkStr.split(":")[0] === tField;
      });
      if (isPrimary) return;

      const value = (controllers[tField] || "").toString().trim();

      if (!multiTablePayloads[tName]) {
        multiTablePayloads[tName] = {};
      }
      multiTablePayloads[tName][tField] = value;
    });

    console.log("📦 Multi-table payloads:", multiTablePayloads);

    // ✅ Execute multi-table insert and capture ALL responses
    const allTableResponses = await addRecordsMultiTable({
      tablePayloads: multiTablePayloads,
      primaryKeys: primaryKeys,
    });

    console.log("📥 All table responses:", allTableResponses);

    if (Object.keys(allTableResponses).length > 0) {
      // ✅ Build complete payload from ALL responses
      const globalSyncPayload = {};

      Object.values(allTableResponses).forEach((responseData) => {
        if (responseData?.insertedData && typeof responseData.insertedData === 'object') {
          Object.entries(responseData.insertedData).forEach(([key, value]) => {
            globalSyncPayload[key] = value;
            console.log(`   → Merged insertedData ${key} = '${value}'`);
          });
        }

        if (responseData?.primaryKeys && typeof responseData.primaryKeys === 'object') {
          Object.entries(responseData.primaryKeys).forEach(([key, value]) => {
            globalSyncPayload[key] = value;
            console.log(`   → Merged primaryKey ${key} = '${value}'`);
          });
        }
      });

      Object.entries(controllers).forEach(([key, value]) => {
        if (!globalSyncPayload[key]) {
          globalSyncPayload[key] = value.toString().trim();
        }
      });

      console.log("📦 Final third-party payload:", globalSyncPayload);

      // ✅ Trigger Third-Party API Sync
      try {
        const processId = `${formId}_Add`;
        await callThirdPartyAPI(processId, globalSyncPayload);
        console.log("✅ Third-party API sync completed successfully");
      } catch (tpError) {
        console.warn("⚠️ Third-party secondary sync warning caught:", tpError);
      }

      toast.success(" All records inserted successfully");

      // 🔥 CHANGE 1: Set refresh flags BEFORE navigating
      window.refreshGridData = true;
      window.refreshTimestamp = Date.now();

      // 🔥 CHANGE 2: Call the callback if it exists
      if (typeof window.onRecordSavedCallback === "function") {
        console.log("🔄 Triggering parent grid re-fetch callback...");
        await window.onRecordSavedCallback();
        // Don't set to null immediately
      }

      // 🔥 CHANGE 3: Navigate with a delay
      setTimeout(() => {
        window.onRecordSavedCallback = null; // Clean up after navigation
        navigate(-1);
      }, 400);
      
    } else {
      toast.error("❌ Failed to insert records. No response from server.");
    }
  } catch (e) {
    console.error("❌ Structural runtime insert exception caught:", e);
    const errorMsg = e.response?.data?.message || e.message || "Insertion failed.";
    toast.error(`❌ Error: ${errorMsg}`);
  } finally {
    setLoading(false);
  }
};

// =========================================================
// 🔥 UPDATE RECORD - With Proper Refresh
// =========================================================
const updateRecord = async () => {
  if (!validateFormFields()) {
    toast.error("Please fill all mandatory fields.");
    return;
  }

  setLoading(true);

  try {
    const flatFields = flattenFields(formStructure);
    const multiTableUpdatePayloads = {};
    
    // 🔥 Build field types map for type conversion
    const fieldTypes = {};
    flatFields.forEach((field) => {
      const tField = field?.tableField;
      const dataType = field?.dataType || 'string';
      if (tField) {
        fieldTypes[tField] = dataType;
      }
    });

    // Get primary key column names
    const pkArray = Array.isArray(primaryKeys) ? primaryKeys : [];
    const pkColumnNames = pkArray.map((pk) => {
      const pkStr = String(pk || "").trim();
      return pkStr.includes(":") ? pkStr.split(":")[0] : pkStr;
    });

    // Group only modified fields by table
    flatFields.forEach((field) => {
      const tName = field?.tableName;
      const tField = field?.tableField;
      if (!tName || !tField) return;
      
      // Skip primary key fields
      if (pkColumnNames.includes(tField)) return;

      const oldVal = (recordData[tField] || "").toString().trim();
      const newVal = (controllers[tField] || "").toString().trim();

      if (oldVal !== newVal) {
        if (!multiTableUpdatePayloads[tName]) {
          multiTableUpdatePayloads[tName] = {};
        }
        multiTableUpdatePayloads[tName][tField] = newVal;
      }
    });

    if (Object.keys(multiTableUpdatePayloads).length === 0) {
      toast.info("No modifications detected.");
      setLoading(false);
      return;
    }

    console.log("📦 Update payloads:", multiTableUpdatePayloads);

    // 🔥 Update each table with field type information
    const result = await updateRecordsMultiTable({
      tablePayloads: multiTableUpdatePayloads,
      originalRecord: recordData,
      primaryKeys: primaryKeys,
      fieldTypes: fieldTypes, // 🔥 Pass field types for proper conversion
    });

    // 🔥 Check if any table was successfully updated
    if (result.success) {
      console.log(`✅ Updated tables: ${result.successTables.join(', ')}`);
      
      // 🔥 Ensure grid refresh flag is set
      window.refreshGridData = true;
      window.refreshTimestamp = Date.now();

      // 🔥 Final callback to ensure grid refresh
      if (typeof window.onRecordSavedCallback === "function") {
        try {
          await window.onRecordSavedCallback();
        } catch (callbackError) {
          console.warn("⚠️ Callback error:", callbackError);
        }
      }

      // 🔥 Navigate back after all updates
      setTimeout(() => {
        window.onRecordSavedCallback = null;
        navigate(-1);
      }, 600);
      
    } else {
      // 🔥 All updates failed
      toast.error(`❌ All updates failed`);
    }
  } catch (error) {
    console.error("❌ Update error:", error);
    const errorMsg = error.response?.data?.message || error.message || "Update failed.";
    toast.error(`❌ Error: ${errorMsg}`);
  } finally {
    setLoading(false);
  }
};

  // =========================================================
  // RENDER
  // =========================================================
  return (
    <div className="erp-page">
      <div className="erp-header">
        <button className="erp-back-btn" onClick={() => navigate(-1)}>
          &larr; Back
        </button>
        <div>
          <h1 className="erp-title">{isAdd ? "Add Record" : "Edit Record"}</h1>
          {/* <p className="erp-subtitle">{tableName}</p> */}
        </div>
      </div>

      <div className="erp-form-card">
        <div className="erp-grid">
          {visibleFields.map((field) => {
            const key = field?.tableField;
            if (!key) return null;

            return (
              <DropdownWrapper
                key={key}
                field={field}
                value={controllers[key] || ""}
                errorText={errors[key]}
                reloadOptions={reloadOptions[key] || []}
                isAiLoading={!!aiLoadingFields[key]}
                buildContextualPayload={buildContextualPayload}
                onFieldChange={onFieldChange}
              />
            );
          })}
        </div>

        <div className="erp-footer">
          <button
            className="erp-submit-btn"
            onClick={() => (isAdd ? insertRecord() : updateRecord())}
            disabled={loading}
          >
            {loading ? (
              <div className="btn-spinner-container">
                <span className="btn-spinner-mini"></span>
                <span>Processing...</span>
              </div>
            ) : isAdd ? (
              "Submit"
            ) : (
              "Save Changes"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// =========================================================
// DROPDOWN WRAPPER COMPONENT
// =========================================================
function DropdownWrapper({
  field,
  value,
  errorText,
  reloadOptions,
  isAiLoading,
  buildContextualPayload,
  onFieldChange,
}) {
  const [dynamicOptions, setDynamicOptions] = useState([]);
  const key = field?.tableField;

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      if (reloadOptions && reloadOptions.length > 0) {
        if (active) setDynamicOptions(reloadOptions);
        return;
      }

      if (
        field?.validation &&
        ["D", "DL", "R", "AC"].includes(
          field?.category?.toString()?.toUpperCase(),
        )
      ) {
        const currentContextPayload = buildContextualPayload();
        const options = await getDropdownOptions(
          field.validation,
          field.otherValidation1,
          currentContextPayload,
        );
        if (active) setDynamicOptions(options);
      }
    }
    loadOptions();
    return () => {
      active = false;
    };
  }, [field, reloadOptions]);

  return (
    <DynamicField
      field={field}
      value={value}
      showError={!!errorText}
      errorText={errorText}
      reloadOptions={dynamicOptions}
      isAiLoading={isAiLoading}
      onChange={(filteredValue) => onFieldChange(key, filteredValue)}
    />
  );
}