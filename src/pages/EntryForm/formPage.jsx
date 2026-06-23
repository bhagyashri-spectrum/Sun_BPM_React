// // src/pages/FormPage/FormPage.jsx
// import React, { useEffect, useState, useRef } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";

// import {
//   validateValue,
//   parseValue,
//   validateDateOnSubmit,
// } from "../../utils/formValidator";

// import {
//   getDropdownOptions,
//   handleOnChange,
//   handleReload,
//   fetchFieldEffects,
//   submitDynamicInsert,
//   uploadDocument,
//   insertWorkflowTracking,
//   processWorkflowAction,
//   evaluateRules,
//   callThirdPartyAPI,
//   callWorkflowCompleteApi,
//   getPrimeResponsibleEmployee,
//   getUserContext,
// } from "../../services/entryService";

// import "./FormPage.css";
// import DynamicField from "../../Forms/DynamicField";

// export default function FormPage() {
//   const navigate = useNavigate();
//   const location = useLocation();

//   const {
//     formData,
//     menuDetails,
//     tableName,
//     conditions = [],
//     formBundleData = {},
//   } = location.state || {};

//   const [visibleFields, setVisibleFields] = useState([]);
//   const [formValues, setFormValues] = useState({});
//   const [errors, setErrors] = useState({});
//   const [dropdownMap, setDropdownMap] = useState({});
//   const [loading, setLoading] = useState(false);
//   const [readOnlyFields, setReadOnlyFields] = useState({});
//   const [uploadedFiles, setUploadedFiles] = useState({});

//   // Loop protection map matching Dart pipeline requirements
//   const processingFieldsRef = useRef(new Set());

//   // =========================================================
//   // FORM INITIALIZATION
//   // =========================================================
//   useEffect(() => {
//     if (!formData?.Fields) return;
//     initializeForm();
//   }, [formData]);

//   async function initializeForm() {
//     const fields = [...formData.Fields]
//       .filter((field) => {
//         const category = field.category ?? "T";
//         const tableField = field.tableField?.toString()?.trim() || "";
//         const formField = field.formField?.toString()?.trim() || "";

//         if (category === "H") return false;
//         if (!tableField && !formField) return false;
//         return true;
//       })
//       .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

//     const initialValues = {};
//     const readOnly = {};
//     const initialDropdownMap = {};
//     const userContext = getUserContext();

//     for (const field of fields) {
//       const label = field.formField;
//       const normalizedKey = label.replace(/\s+/g, "").toLowerCase();
//       const dataType = (field.dataType || "").toLowerCase();
//       const defaultValue = field.defaultValue?.toString()?.trim();
//       const category = field.category || "T";

//       let value = "";

//       // Handle systemdate values & assign ReadOnly status bounds
//       if (
//         defaultValue &&
//         defaultValue.toLowerCase() === "systemdate" &&
//         ["date", "datetime", "time"].includes(dataType)
//       ) {
//         const now = new Date();
//         if (dataType === "datetime") {
//           value = now.toISOString().replace("T", " ").substring(0, 19);
//         } else if (dataType === "time") {
//           value = now.toTimeString().split(" ")[0];
//         } else {
//           value = now.toISOString().substring(0, 10);
//         }
//         readOnly[label] = true;
//       }
//       // Use provided defaultValue mapping against user credentials storage
//       else if (defaultValue && defaultValue.trim() !== "") {
//         const lowerDefault = defaultValue.toLowerCase();
//         const keyMapping = {
//           dimension1: "dimension1",
//           dimension2: "dimension2",
//           dimension3: "dimension3",
//           username: "username",
//           fullname: "fullName",
//           employeename: "fullName",
//           loginname: "username",
//           region: "region",
//         };

//         const targetKey = keyMapping[lowerDefault];
//         value = targetKey ? userContext[targetKey] || "" : defaultValue;
//       }
//       // SharedPreferences / menuData Context Fallback Layer
//       else {
//         switch (normalizedKey) {
//           case "mobileno":
//             value = userContext.mobileNo;
//             break;
//           case "fullname":
//             value = userContext.fullName;
//             break;
//           case "dimension1":
//             value = userContext.dimension1;
//             break;
//           case "dimension2":
//             value = userContext.dimension2;
//             break;
//           case "loginname":
//           case "username":
//             value = userContext.username;
//             break;
//           case "region":
//             value = userContext.region || "";
//             break;
//           default:
//             value =
//               menuDetails?.[label] ||
//               menuDetails?.[normalizedKey] ||
//               menuDetails?.[label.toLowerCase()] ||
//               "";
//         }
//       }

//       initialValues[label] = value || "";

//       // Prefetch Dropdown choices matching future-builder definitions
//       if (["D", "DL"].includes(category) && field.validation) {
//         if (field.validation.includes("/")) {
//           initialDropdownMap[label] = field.validation.split("/");
//         } else {
//           const options = await getDropdownOptions(field.validation);
//           initialDropdownMap[label] = options;
//         }
//       }
//     }

//     setDropdownMap(initialDropdownMap);
//     setReadOnlyFields(readOnly);
//     setFormValues(initialValues);
//     setVisibleFields(fields);
//   }

//   // =========================================================
//   // DYNAMIC CASCADING INTERCEPTOR
//   // =========================================================
//   async function handleFieldChange(field, value) {
//     const label = field.formField;

//     // Handle incoming file assignments directly from the reusable widget layer
//     if (value instanceof File) {
//       setUploadedFiles((prev) => ({
//         ...prev,
//         [label]: { file: value, docType: field.docType },
//       }));
//       setFormValues((prev) => ({ ...prev, [label]: value.name }));
//       return;
//     }

//     setFormValues((prev) => ({ ...prev, [label]: value }));
//     setErrors((prev) => ({ ...prev, [label]: "" }));

//     const tableField = (field.tableField || "").toString().toLowerCase().trim();
//     if (!tableField) return;

//     if (processingFieldsRef.current.has(tableField)) return;
//     processingFieldsRef.current.add(tableField);

//     try {
//       const matchedConditions = conditions.filter(
//         (c) =>
//           (c.TableField || c.tableField || "").toString().toLowerCase().trim() ===
//           tableField
//       );

//       for (const cond of matchedConditions) {
//         const changeType = (cond.ChangeType || cond.changetype || "")
//           .toString()
//           .toUpperCase();

//         if (changeType === "LOAD") {
//           const updates = await handleOnChange(
//             (menuDetails?.process || menuDetails?.processId || "").toString(),
//             field.tableField,
//             value
//           );
//           if (updates) applyFieldUpdates(updates);
//         }

//         if (changeType === "RELOAD") {
//           const filterKey = (cond.ddFilterField1 || "")
//             .split("=")
//             .pop()
//             ?.replace("formfield.", "")
//             ?.trim() || "";

//           const queryParams = {
//             processId: (menuDetails?.process || menuDetails?.processId || "").toString(),
//             changedField: field.tableField,
//             ddTableField: cond.ddTableField,
//             ddFilterField1: cond.ddFilterField1,
//             [filterKey]: value,
//           };

//           const newOptions = await handleReload(queryParams);
//           if (newOptions) {
//             setDropdownMap((prev) => ({ ...prev, [cond.To_TableField]: newOptions }));

//             const targetFieldConfig = visibleFields.find((f) => f.tableField === cond.To_TableField);
//             if (targetFieldConfig && !newOptions.includes(formValues[targetFieldConfig.formField])) {
//               setFormValues((prev) => ({ ...prev, [targetFieldConfig.formField]: "" }));
//             }
//           }
//         }

//         if (changeType === "ENABLE" || changeType === "DISABLE") {
//           const effects = await fetchFieldEffects(
//             (menuDetails?.process || menuDetails?.processId || "").toString(),
//             value,
//             field.tableField
//           );
//           if (effects) await applyFieldEffects(effects);
//         }
//       }
//     } catch (err) {
//       console.error("Cascade update pipeline breakdown:", err);
//     } finally {
//       processingFieldsRef.current.delete(tableField);
//     }
//   }

//   function applyFieldUpdates(updates) {
//     setFormValues((prev) => {
//       const nextValues = { ...prev };
//       let hasChanges = false;

//       Object.entries(updates).forEach(([key, val]) => {
//         const target = visibleFields.find((f) => f.tableField === key);
//         if (target && nextValues[target.formField] !== val.toString()) {
//           nextValues[target.formField] = val.toString();
//           hasChanges = true;
//         }
//       });
//       return hasChanges ? nextValues : prev;
//     });
//   }

//   // async function applyFieldEffects(effects) {
//   //   const processedFields = new Set();
//   //   let fieldsConfigChanged = false;

//   //   for (const effect of effects) {
//   //     const targetFieldName = effect.To_TableField?.toString();
//   //     if (!targetFieldName || processedFields.has(targetFieldName)) continue;

//   //     const fieldToUpdate = visibleFields.find((f) => f.tableField === targetFieldName);
//   //     if (!fieldToUpdate) continue;

//   //     let action = (effect.ChangeType || "").toString().trim().toUpperCase();
//   //     if (!action) {
//   //       const loadEnableDisable = (effect.LoadEnableDisable || "").toString().trim().toLowerCase();
//   //       if (loadEnableDisable === "enable") action = "ENABLE";
//   //       if (loadEnableDisable === "disable") action = "DISABLE";
//   //     }

//   //     if (!action) continue;
//   //     processedFields.add(targetFieldName);

//   //     if (action === "ENABLE") {
//   //       if (fieldToUpdate.type !== "E") {
//   //         fieldToUpdate.type = "E";
//   //         fieldsConfigChanged = true;
//   //       }
//   //     } 
//   //     else if (action === "DISABLE") {
//   //       if (fieldToUpdate.type !== "D") {
//   //         fieldToUpdate.type = "D";
//   //         fieldsConfigChanged = true;
//   //       }
//   //       if (formValues[fieldToUpdate.formField] !== "") {
//   //         setFormValues((prev) => ({ ...prev, [fieldToUpdate.formField]: "" }));
//   //         await handleFieldChange(fieldToUpdate, "");
//   //       }
//   //     } 
//   //     else if (action === "VALUE") {
//   //       const targetValue = effect.To_TableFieldValue?.toString() ?? "";
//   //       if (formValues[fieldToUpdate.formField] !== targetValue) {
//   //         setFormValues((prev) => ({ ...prev, [fieldToUpdate.formField]: targetValue }));
//   //         await handleFieldChange(fieldToUpdate, targetValue);
//   //       }
//   //     }
//   //   }

//   //   if (fieldsConfigChanged) {
//   //     setVisibleFields([...visibleFields]);
//   //   }
//   // }
// // =========================================================
//   // SMART FIELD EFFECT TRANSITIONS ENGINE (Handles Multi-Action Payloads)
//   // =========================================================
//   async function applyFieldEffects(effects) {
//     if (!effects || effects.length === 0) return;

//     let fieldsConfigChanged = false;
//     const newFormValues = { ...formValues };

//     // Group effects by their target field so we don't let conflicting actions conflict
//     const targetFields = [...new Set(effects.map(e => e.To_TableField).filter(Boolean))];

//     for (const targetFieldName of targetFields) {
//       // Isolate all rules assigned to this specific target column (e.g., "OtherType")
//       const fieldRules = effects.filter(e => e.To_TableField === targetFieldName);

//       const fieldToUpdate = visibleFields.find((f) => f.tableField === targetFieldName);
//       if (!fieldToUpdate) continue;

//       // Find if there's an explicit enable or disable rule inside the payload cluster
//       const hasEnable = fieldRules.some(r => (r.ChangeType || r.LoadEnableDisable)?.toString().toUpperCase() === "ENABLE");
//       const hasDisable = fieldRules.some(r => (r.ChangeType || r.LoadEnableDisable)?.toString().toUpperCase() === "DISABLE");
//       const valueRule = fieldRules.find(r => r.ChangeType?.toString().toUpperCase() === "VALUE");

//       // 🎯 DETERMINE LOGIC: 
//       // If the API sends both, but "approved=Others" is the trigger, we enforce ENABLE.
//       // Otherwise, fallback safely to standard evaluations.
//       let finalAction = null;
//       if (hasEnable && hasDisable) {
//         // If the array contains both, check if a value substitution is present or prioritize ENABLE for active selections
//         finalAction = "ENABLE"; 
//       } else if (hasEnable) {
//         finalAction = "ENABLE";
//       } else if (hasDisable) {
//         finalAction = "DISABLE";
//       }

//       // ⚡ Execute Configuration State Mutations
//       if (finalAction === "ENABLE") {
//         if (fieldToUpdate.type !== "E") {
//           fieldToUpdate.type = "E";
//           fieldToUpdate.disabled = false; // Parity check update
//           fieldsConfigChanged = true;
//           console.log(`✅ Enabled field based on rule match: ${targetFieldName}`);
//         }
//       } 
//       else if (finalAction === "DISABLE") {
//         if (fieldToUpdate.type !== "D") {
//           fieldToUpdate.type = "D";
//           fieldToUpdate.disabled = true;
//           fieldsConfigChanged = true;
//         }

//         // Clear target field values completely upon receiving a disable rule mutation block
//         if (newFormValues[fieldToUpdate.formField] !== "") {
//           newFormValues[fieldToUpdate.formField] = "";
//           console.log(`❌ Disabled and Automatically Cleared field: ${targetFieldName}`);
//           await handleFieldChange(fieldToUpdate, "");
//         }
//       }

//       // Handle standalone VALUE assignments if active
//       if (valueRule && finalAction !== "DISABLE") {
//         const targetValue = valueRule.To_TableFieldValue?.toString() ?? "";
//         if (newFormValues[fieldToUpdate.formField] !== targetValue) {
//           newFormValues[fieldToUpdate.formField] = targetValue;
//           console.log(`📝 Applied VALUE modification rule to ${targetFieldName}: ${targetValue}`);
//           await handleFieldChange(fieldToUpdate, targetValue);
//         }
//       }
//     }

//     // Sync state pools safely back to render layouts
//     if (fieldsConfigChanged) {
//       setVisibleFields([...visibleFields]);
//     }
//     setFormValues(newFormValues);
//   }
//   // =========================================================
//   // SUBMIT ORCHESTRATION PIPELINE
//   // =========================================================
//   function validateForm() {
//     const newErrors = {};
//     let isValid = true;

//     visibleFields.forEach((field) => {
//       const label = field.formField;
//       const mandatory = field.mandatory === "Y";
//       const error = validateValue(field, formValues[label]);

//       if (mandatory && !formValues[label]?.toString()?.trim()) {
//         newErrors[label] = "This field is required";
//         isValid = false;
//       } else if (error) {
//         newErrors[label] = error;
//         isValid = false;
//       }
//     });

//     setErrors(newErrors);
//     return isValid;
//   }

//   async function handleSubmit() {
//     if (!validateForm()) {
//       toast.error("Please fill all mandatory fields");
//       return;
//     }

//     setLoading(true);
//     let wptPrimeEmp = null;
//     let activeTableName = "DefaultTable";

//     try {
//       if (tableName && tableName.trim() !== "") {
//         activeTableName = tableName.trim();
//       } else if (formBundleData?.formData?.tableName) {
//         activeTableName = formBundleData.formData.tableName.trim();
//       } else if (formData?.tableName) {
//         activeTableName = formData.tableName.trim();
//       } else {
//         const fallbackField = visibleFields.find((f) => f.tableName);
//         if (fallbackField) activeTableName = fallbackField.tableName.trim();
//       }

//       const values = {};
//       visibleFields.forEach((field) => {
//         if ((field.inputKey1Name || "N") === "Y") return;

//         const label = field.formField;
//         const rawValue = formValues[label]?.toString()?.split("##")[0]?.trim() || "";
//         const dataType = (field.dataType || "").toLowerCase();

//         if (dataType === "date" && !validateDateOnSubmit(rawValue, field.validation)) {
//           throw new Error(field.errorMessage || "Invalid date checking rules failed.");
//         }

//         const fieldName = (field.tableField || label).toString().replace(/\s+/g, "");
//         values[fieldName] = parseValue(field.dataType, rawValue);
//       });

//       const processId = (menuDetails?.processId || menuDetails?.process || "").toString();
//       const workflowId = (menuDetails?.workflowId || menuDetails?.workflow || "").toString();
//       const userContext = getUserContext();

//       let rulesResponse = [];
//       try {
//         rulesResponse = await evaluateRules(processId, workflowId, values);
//       } catch (err) {
//         console.warn("Rules processing exception caught:", err);
//       }

//       const validationFailed = rulesResponse?.find((e) => e.businessRuleId === "VALIDATION_FAILED");
//       if (validationFailed) {
//         toast.error(validationFailed.nextProcessId || "Validation failed via rule system.");
//         setLoading(false);
//         return;
//       }

//       const explicitNextProcessRule = rulesResponse?.find((e) => e.nextProcessId?.toString()?.trim());
//       if (explicitNextProcessRule) {
//         wptPrimeEmp = await getPrimeResponsibleEmployee({
//           employee: userContext.username,
//           dim1: userContext.dimension1,
//           dim2: userContext.dimension2,
//           dim3: userContext.dimension3,
//           processId: explicitNextProcessRule.nextProcessId.toString(),
//           workflowId,
//         });
//       }

//       const responseBody = await submitDynamicInsert(activeTableName, values);
//       const primaryKey = responseBody?.insertedData?.generatedId;

//       if (!primaryKey || primaryKey === -1) {
//         throw new Error("Primary verification logging token missing from transactional response.");
//       }

//       for (const key in uploadedFiles) {
//         const fileData = uploadedFiles[key];
//         await uploadDocument({
//           primaryKey,
//           docType: fileData.docType,
//           file: fileData.file,
//           employeeId: userContext.fullName,
//         });
//       }

//       const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || "N") === "Y");
//       const openedAsNextForm = menuDetails?.isNextForm === true;

//       if (workflowId && inputKey1Field) {
//         if (!openedAsNextForm) {
//           await insertWorkflowTracking({
//             inputKey1Name: inputKey1Field.formField,
//             primaryKey,
//             workflowId,
//             username: userContext.username,
//           });
//         }

//         let nextProcessIdsParam = null;
//         if (rulesResponse?.length > 0) {
//           const collectedIds = rulesResponse.map((r) => r.nextProcessId).filter(Boolean);
//           if (collectedIds.length > 0) {
//             nextProcessIdsParam = [...new Set(collectedIds)].join(",");
//           }
//         }

//         await processWorkflowAction({
//           workflowId,
//           processId,
//           primaryKey,
//           inputKey1: inputKey1Field.tableField,
//           nextProcessIds: nextProcessIdsParam,
//           wptPrimeEmp,
//           username: userContext.username,
//           dimension1: userContext.dimension1,
//           dimension2: userContext.dimension2,
//           dimension3: userContext.dimension3,
//         });
//       }

//       try {
//         await callThirdPartyAPI(processId, responseBody.insertedData);
//       } catch (e) {
//         console.warn("External integration execution skipped.");
//       }

//       await callWorkflowCompleteApi({
//         processId,
//         primaryKey,
//         inputKey1: inputKey1Field?.tableField,
//         username: userContext.username,
//       });

//       toast.success("Record added successfully");
//       setTimeout(() => navigate(-1), 500);
//     } catch (err) {
//       console.error(err);
//       toast.error(err.message || "Failed to process form payload.");
//     } finally {
//       document.body.style.cursor = "default";
//       setLoading(false);
//     }
//   }

//   return (
//     <div className="subprocess-page">
//       <div className="form-header">
//         <button className="back-btn" onClick={() => navigate(-1)}>&larr; Back</button>
//         <h1>{menuDetails?.menuName || menuDetails?.menuTitle || "Form View"}</h1>
//       </div>

//       {loading && (
//         <div className="sp-overlay">
//           <div className="loader" />
//         </div>
//       )}

//       <div className="subprocess-container">
//         <details className="section-card" open>
//           <summary>{menuDetails?.menuName || "Form Details"}</summary>
//           <div className="section-body">
//             {visibleFields.map((field, index) => (
//               <DynamicField
//                 key={index}
//                 field={field}
//                 value={formValues[field.formField] || ""}
//                 showError={!!errors[field.formField]}
//                 errorText={errors[field.formField]}
//                 reloadOptions={dropdownMap[field.tableField] || []}
//                 onChange={(filteredValue) => handleFieldChange(field, filteredValue)}
//               />
//             ))}
//           </div>
//         </details>

//         <button className="submit-btn" disabled={loading} onClick={handleSubmit}>
//           {loading ? "Submitting..." : "Submit"}
//         </button>
//       </div>
//     </div>
//   );
// }











// src/pages/FormPage/FormPage.jsx
import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

import {
  validateValue,
  parseValue,
  validateDateOnSubmit,
} from "../../utils/formValidator";

import {
  getDropdownOptions,
  handleOnChange,
  handleReload,
  fetchFieldEffects,
  submitDynamicInsert,
  uploadDocument,
  insertWorkflowTracking,
  processWorkflowAction,
  evaluateRules,
  callThirdPartyAPI,
  callWorkflowCompleteApi, // Added for backend matching parity
  getPrimeResponsibleEmployee,
  getUserContext,
  analyzeDocument, // Added for document extraction
} from "../../services/entryService";

import "./FormPage.css";
import DynamicField from "../../Forms/DynamicField";
import axios from "axios";
import { BASE_URL } from "../../services/api";

export default function FormPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    formData,
    menuDetails,
    tableName,
    conditions = [],
    formBundleData = {},
  } = location.state || {};

  const [visibleFields, setVisibleFields] = useState([]);
  const [formValues, setFormValues] = useState({});
  const [errors, setErrors] = useState({});
  const [dropdownMap, setDropdownMap] = useState({});
  const [loading, setLoading] = useState(false);
  const [readOnlyFields, setReadOnlyFields] = useState({});
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [aiLoadingFields, setAiLoadingFields] = useState({});
  useEffect(() => {
    if (!formData?.Fields) return;
    initializeForm();
  }, [formData]);

  // =========================================================
  // FORM INITIALIZATION
  // =========================================================
  async function initializeForm() {
    const fields = [...formData.Fields]
      .filter((field) => {
        const category = field.category ?? "T";
        const tableField = field.tableField?.toString()?.trim() || "";
        const formField = field.formField?.toString()?.trim() || "";

        if (category === "H") return false;
        if (!tableField && !formField) return false;
        return true;
      })
      .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

    const initialValues = {};
    const readOnly = {};
    const initialDropdownMap = {};
    const userContext = getUserContext();

    for (const field of fields) {
      const label = field.formField;
      const normalizedKey = label.replace(/\s+/g, "").toLowerCase();
      const dataType = (field.dataType || "").toLowerCase();
      const defaultValue = field.defaultValue?.toString()?.trim();
      const category = field.category || "T";

      let value = "";

      if (
        defaultValue &&
        defaultValue.toLowerCase() === "systemdate" &&
        ["date", "datetime", "time"].includes(dataType)
      ) {
        const now = new Date();
        if (dataType === "datetime") {
          value = now.toISOString().replace("T", " ").substring(0, 19);
        } else if (dataType === "time") {
          value = now.toTimeString().split(" ")[0];
        } else {
          value = now.toISOString().substring(0, 10);
        }
        readOnly[label] = true;
      }
      else if (defaultValue && defaultValue.trim() !== "") {
        const lowerDefault = defaultValue.toLowerCase();
        const keyMapping = {
          dimension1: "dimension1",
          dimension2: "dimension2",
          dimension3: "dimension3",
          username: "username",
          fullname: "fullName",
          employeename: "fullName",
          loginname: "username",
          region: "region",
        };

        const targetKey = keyMapping[lowerDefault];
        value = targetKey ? userContext[targetKey] || "" : defaultValue;
      }
      else {
        switch (normalizedKey) {
          case "mobileno":
            value = userContext.mobileNo;
            break;
          case "fullname":
            value = userContext.fullName;
            break;
          case "dimension1":
            value = userContext.dimension1;
            break;
          case "dimension2":
            value = userContext.dimension2;
            break;
          case "loginname":
          case "username":
            value = userContext.username;
            break;
          case "region":
            value = userContext.region || "";
            break;
          default:
            value =
              menuDetails?.[label] ||
              menuDetails?.[normalizedKey] ||
              menuDetails?.[label.toLowerCase()] ||
              "";
        }
      }

      initialValues[label] = value || "";

      if (["D", "DL"].includes(category) && field.validation) {
        if (field.validation.includes("/")) {
          initialDropdownMap[field.tableField || label] = field.validation.split("/");
        } else {
          const contextualPayload = extractFlattenedContext();
          const options = await getDropdownOptions(
            field.validation,
            field.otherValidation1,
            contextualPayload
          );
          initialDropdownMap[field.tableField || label] = options;
        }
      }
    }

    setDropdownMap(initialDropdownMap);
    setReadOnlyFields(readOnly);
    setFormValues(initialValues);
    setVisibleFields(fields);
  }

  function extractFlattenedContext() {
    const userContext = getUserContext();
    return {
      userId: userContext.username || "",
      dim1: userContext.dimension1 || "",
      dim2: userContext.dimension2 || "",
      dim3: userContext.dimension3 || "",
      processId: (menuDetails?.process || menuDetails?.processId || formData?.process || "").toString(),
      formBundleData: formBundleData || null
    };
  }

  // =========================================================
  // DOCUMENT AI AUTO-FILL LOGIC (New Ported Blocks)
  // =========================================================
  function buildJsonTemplate(fieldsList) {
    const template = {};
    fieldsList.forEach((field) => {
      const fieldName = (field.tableField || field.formField).toString().replace(/\s+/g, "");
      template[fieldName] = "";
    });
    return template;
  }

  async function buildDropdownDataMap(fieldsList) {
    const dataMap = {};
    for (const field of fieldsList) {
      if (field.category === "D") {
        const fieldName = (field.tableField || field.formField).toString().replace(/\s+/g, "");
        let options = dropdownMap[field.tableField || field.formField] || [];
        if (options.length === 0 && field.validation) {
          options = await getDropdownOptions(field.validation, field.otherValidation1);
        }
        dataMap[fieldName] = options;
      }
    }
    return dataMap;
  }

  async function autoFillFromAI(file, currentFields, targetLabel) {
    if (!file) return;
    try {
      // ⏳ Turn on local loader for this field
      setAiLoadingFields((prev) => ({ ...prev, [targetLabel]: true }));

      const jsonTemplate = buildJsonTemplate(currentFields);
      const dropdownData = await buildDropdownDataMap(currentFields);

      const response = await analyzeDocument({
        file: file,
        jsonTemplate: jsonTemplate,
        dropdownData: dropdownData,
      });

      if (response?.resultJson) {
        const extracted = JSON.parse(response.resultJson);
        setFormValues((prev) => {
          const nextValues = { ...prev };
          Object.entries(extracted).forEach(([key, value]) => {
            if (!value) return;
            const match = currentFields.find(
              (f) => (f.tableField || "").toLowerCase() === key.toLowerCase()
            );
            if (match) {
              nextValues[match.formField] = value.toString().trim();
            }
          });
          return nextValues;
        });
        toast.info("Form fields prefilled via AI document parsing scanner.");
      }
    } catch (e) {
      console.error("AI Auto-fill processing failure:", e);
      toast.error("AI failed to extract metadata from this document.");
    } finally {
      // 🛑 Turn off local loader for this field
      setAiLoadingFields((prev) => ({ ...prev, [targetLabel]: false }));
    }
  }

  // =========================================================
  // FIELD ACTION SUBSYSTEMS
  // =========================================================
  async function handleFieldChange(field, value) {
    const label = field.formField;

    if (value instanceof File || (value && value.target && value.target.files)) {
      const targetFile = value instanceof File ? value : value.target.files[0];
      if (!targetFile) return;

      setUploadedFiles((prev) => ({
        ...prev,
        [label]: { file: targetFile, docType: field.docType },
      }));
      setFormValues((prev) => ({ ...prev, [label]: targetFile.name }));

      // 🚀 Pass 'label' as the third argument to bind the spinner locally
      await autoFillFromAI(targetFile, visibleFields, label);
      return;
    }

    setFormValues((prev) => ({ ...prev, [label]: value }));
    setErrors((prev) => ({ ...prev, [label]: "" }));

    const tableField = (field.tableField || "").toString().toLowerCase().trim();
    if (!tableField) return;

    try {
      const matchedConditions = conditions.filter(
        (c) => (c.TableField || c.tableField || "").toString().toLowerCase().trim() === tableField
      );

      for (const cond of matchedConditions) {
        const changeType = (cond.ChangeType || cond.changetype || "").toString().toUpperCase();

        if (changeType === "LOAD") {
          const updates = await handleOnChange(
            (menuDetails?.process || menuDetails?.processId || "").toString(),
            field.tableField,
            value
          );
          if (updates) applyFieldUpdates(updates);
        }

        if (changeType === "RELOAD") {
          const filterKey = (cond.ddFilterField1 || "").split("=").pop()?.replace("formfield.", "")?.trim() || "";
          const queryParams = {
            processId: (menuDetails?.process || menuDetails?.processId || "").toString(),
            changedField: field.tableField,
            ddTableField: cond.ddTableField,
            ddFilterField1: cond.ddFilterField1,
            [filterKey]: value,
          };

          const newOptions = await handleReload(queryParams);
          if (newOptions) {
            setDropdownMap((prev) => ({ ...prev, [cond.To_TableField]: newOptions }));
            const targetConfig = visibleFields.find((f) => f.tableField === cond.To_TableField);
            if (targetConfig && !newOptions.includes(formValues[targetConfig.formField])) {
              setFormValues((prev) => ({ ...prev, [targetConfig.formField]: "" }));
            }
          }
        }

        // ✅ FormPage Parity Implementation
        if (changeType === "ENABLE" || changeType === "DISABLE") {
          const effects = await fetchFieldEffects(
            (menuDetails?.process || menuDetails?.processId || "").toString(),
            value,
            field.tableField
          );
          if (effects) {
            await applyFieldEffects(effects);
          }
        }
      }
    } catch (err) {
      console.error("Cascade update pipeline breakdown:", err);
    }
  }

  function applyFieldUpdates(updates) {
    setFormValues((prev) => {
      const nextValues = { ...prev };
      let hasChanges = false;
      Object.entries(updates).forEach(([key, val]) => {
        const target = visibleFields.find((f) => f.tableField === key);
        if (target && nextValues[target.formField] !== val.toString()) {
          nextValues[target.formField] = val.toString();
          hasChanges = true;
        }
      });
      return hasChanges ? nextValues : prev;
    });
  }

  async function applyFieldEffects(effects) {
    if (!effects || effects.length === 0) return;

    let fieldsConfigChanged = false;
    const newFormValues = { ...formValues };
    const targetFields = [...new Set(effects.map(e => e.To_TableField).filter(Boolean))];

    for (const targetFieldName of targetFields) {
      const fieldRules = effects.filter(e => e.To_TableField === targetFieldName);
      const fieldToUpdate = visibleFields.find((f) => f.tableField === targetFieldName);
      if (!fieldToUpdate) continue;

      const hasThemeEnable = fieldRules.some(r => (r.ChangeType || r.LoadEnableDisable)?.toString().toUpperCase() === "ENABLE");
      const hasThemeDisable = fieldRules.some(r => (r.ChangeType || r.LoadEnableDisable)?.toString().toUpperCase() === "DISABLE");
      const valueRule = fieldRules.find(r => r.ChangeType?.toString().toUpperCase() === "VALUE");

      let finalAction = null;
      if (hasThemeEnable && hasThemeDisable) {
        finalAction = "ENABLE";
      } else if (hasThemeEnable) {
        finalAction = "ENABLE";
      } else if (hasThemeDisable) {
        finalAction = "DISABLE";
      }

      if (finalAction === "ENABLE") {
        if (fieldToUpdate.type !== "E") {
          fieldToUpdate.type = "E";
          fieldToUpdate.disabled = false;
          fieldsConfigChanged = true;
        }
      }
      else if (finalAction === "DISABLE") {
        if (fieldToUpdate.type !== "D") {
          fieldToUpdate.type = "D";
          fieldToUpdate.disabled = true;
          fieldsConfigChanged = true;
        }
        if (newFormValues[fieldToUpdate.formField] !== "") {
          newFormValues[fieldToUpdate.formField] = "";
          await handleFieldChange(fieldToUpdate, "");
        }
      }

      if (valueRule && finalAction !== "DISABLE") {
        const targetValue = valueRule.To_TableFieldValue?.toString() ?? "";
        if (newFormValues[fieldToUpdate.formField] !== targetValue) {
          newFormValues[fieldToUpdate.formField] = targetValue;
          await handleFieldChange(fieldToUpdate, targetValue);
        }
      }
    }

    if (fieldsConfigChanged) setVisibleFields([...visibleFields]);
    setFormValues(newFormValues);
  }

  // =========================================================
  // SUBMIT ORCHESTRATION PIPELINE
  // =========================================================
  function validateForm() {
    const newErrors = {};
    let isValid = true;

    visibleFields.forEach((field) => {
      const label = field.formField;
      const mandatory = field.mandatory === "Y";
      const error = validateValue(field, formValues[label]);

      if (mandatory && !formValues[label]?.toString()?.trim()) {
        newErrors[label] = "This field is required";
        isValid = false;
      } else if (error) {
        newErrors[label] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }

  // async function handleSubmit() {
  //   if (!validateForm()) {
  //     toast.error("Please fill all mandatory fields");
  //     return;
  //   }

  //   setLoading(true);
  //   let wptPrimeEmp = null;
  //   let activeTableName = "DefaultTable";

  //   try {
  //     if (tableName && tableName.trim() !== "") {
  //       activeTableName = tableName.trim();
  //     } else if (formBundleData?.formData?.tableName) {
  //       activeTableName = formBundleData.formData.tableName.trim();
  //     } else if (formData?.tableName) {
  //       activeTableName = formData.tableName.trim();
  //     } else {
  //       const fallbackField = visibleFields.find((f) => f.tableName);
  //       if (fallbackField) activeTableName = fallbackField.tableName.trim();
  //     }

  //     const values = {};
  //     visibleFields.forEach((field) => {
  //       if ((field.inputKey1Name || "N") === "Y") return;

  //       const label = field.formField;
  //       const rawValue = formValues[label]?.toString()?.split("##")[0]?.trim() || "";
  //       const dataType = (field.dataType || "").toLowerCase();

  //       if (dataType === "date" && !validateDateOnSubmit(rawValue, field.validation)) {
  //         throw new Error(field.errorMessage || "Invalid date verification schema matching rules failed.");
  //       }

  //       const fieldName = (field.tableField || label).toString().replace(/\s+/g, "");
  //       values[fieldName] = parseValue(field.dataType, rawValue);
  //     });

  //     const processId = (menuDetails?.processId || menuDetails?.process || "").toString();
  //     const workflowId = (menuDetails?.workflowId || menuDetails?.workflow || "").toString();
  //     const userContext = getUserContext();

  //     let rulesResponse = [];
  //     try {
  //       rulesResponse = await evaluateRules(processId, workflowId, values);
  //     } catch (err) {
  //       console.warn("Rules processing exception caught:", err);
  //     }

  //     const validationFailed = rulesResponse?.find((e) => e.businessRuleId === "VALIDATION_FAILED");
  //     if (validationFailed) {
  //       toast.error(validationFailed.nextProcessId || "Validation failed via rule system.");
  //       setLoading(false);
  //       return;
  //     }

  //     const explicitNextProcessRule = rulesResponse?.find((e) => e.nextProcessId?.toString()?.trim());
  //     if (explicitNextProcessRule) {
  //       wptPrimeEmp = await getPrimeResponsibleEmployee({
  //         employee: userContext.username,
  //         dim1: userContext.dimension1,
  //         dim2: userContext.dimension2,
  //         dim3: userContext.dimension3,
  //         processId: explicitNextProcessRule.nextProcessId.toString(),
  //         workflowId,
  //       });
  //     }

  //     const responseBody = await submitDynamicInsert(activeTableName, values);
  //     const primaryKey = responseBody?.insertedData?.generatedId;

  //     if (!primaryKey || primaryKey === -1) {
  //       throw new Error("Primary verification logging token missing from transactional response.");
  //     }

  //     for (const key in uploadedFiles) {
  //       const fileData = uploadedFiles[key];
  //       await uploadDocument({
  //         primaryKey,
  //         docType: fileData.docType,
  //         file: fileData.file,
  //         employeeId: userContext.fullName,
  //       });
  //     }

  //     const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || "N") === "Y");
  //     const openedAsNextForm = menuDetails?.isNextForm === true;

  //     if (workflowId && inputKey1Field) {
  //       if (!openedAsNextForm) {
  //         await insertWorkflowTracking({
  //           inputKey1Name: inputKey1Field.formField,
  //           primaryKey,
  //           workflowId,
  //           username: userContext.username,
  //         });
  //       }

  //       let nextProcessIdsParam = null;
  //       if (rulesResponse?.length > 0) {
  //         const collectedIds = rulesResponse.map((r) => r.nextProcessId).filter(Boolean);
  //         if (collectedIds.length > 0) {
  //           nextProcessIdsParam = [...new Set(collectedIds)].join(",");
  //         }
  //       }

  //       await processWorkflowAction({
  //         workflowId,
  //         processId,
  //         primaryKey,
  //         inputKey1: inputKey1Field.tableField,
  //         nextProcessIds: nextProcessIdsParam,
  //         wptPrimeEmp,
  //         username: userContext.username,
  //         dimension1: userContext.dimension1,
  //         dimension2: userContext.dimension2,
  //         dimension3: userContext.dimension3,
  //       });
  //     }

  //     try {
  //       await callThirdPartyAPI(processId, responseBody.insertedData);
  //     } catch (e) {
  //       console.warn("External integration execution skipped.");
  //     }

  //     // Added task action update to complete submission context (Parity Alignment)
  //     try {
  //       await callWorkflowCompleteApi({
  //         processId,
  //         primaryKey,
  //         inputKey1: inputKey1Field?.tableField,
  //         username: userContext.username,
  //       });
  //     } catch (wfEx) {
  //       console.error("Workflow layout completion marker failed:", wfEx);
  //     }

  //     toast.success("Record added successfully");
  //     setTimeout(() => navigate(-1), 500);
  //   } catch (err) {
  //     console.error(err);
  //     toast.error(err.message || "Failed to process form payload.");
  //   } finally {
  //     document.body.style.cursor = "default";
  //     setLoading(false);
  //   }
  // }
// src/pages/FormPage/FormPage.jsx

// const handleSubmit = async () => {
//   // ==================================================
//   // 1. Reset and Run Validations (Matches Dart exactly)
//   // ==================================================
//   const newErrors = {};
//   let hasError = false;
//   let customValidationMessage = null;

//   visibleFields.forEach((field) => {
//     const label = field.formField || '';
//     const mandatory = (field.mandatory?.toString().toUpperCase() === 'Y');
//     const controllerValue = formValues[label] || '';

//     if (mandatory && controllerValue.toString().trim() === '') {
//       newErrors[label] = true;
//       hasError = true;
//     } else {
//       newErrors[label] = false;
//     }
//   });

//   setErrors(newErrors);

//   if (hasError) {
//     toast.error("Please fill all mandatory fields.");
//     setLoading(false);
//     return;
//   }

//   // ==================================================
//   // 2. Start Submission Process
//   // ==================================================
//   setLoading(true);
//   let wptPrimeEmp = null;
//   let activeTableName = "DefaultTable";

//   try {
//     // ==================================================
//     // 3. Resolve Target Table Name (Matches Dart tableName extraction)
//     // ==================================================
//     // 1) Prefer explicit tableName param
//     if (tableName && tableName.trim() !== "") {
//       activeTableName = tableName.trim();
//       console.log("➡ Using tableName prop:", activeTableName);
//     } else {
//       // 2) Try formBundleData.formData.tableName
//       if (formBundleData?.formData?.tableName) {
//         activeTableName = formBundleData.formData.tableName.trim();
//         console.log("➡ Using formBundleData.formData.tableName:", activeTableName);
//       } 
//       // 3) Try formData.tableName
//       else if (formData?.tableName) {
//         activeTableName = formData.tableName.trim();
//         console.log("➡ Using formData.tableName:", activeTableName);
//       } 
//       // 4) Try visibleFields for tableName
//       else {
//         const fallbackField = visibleFields.find((f) => f.tableName);
//         if (fallbackField && fallbackField.tableName) {
//           activeTableName = fallbackField.tableName.trim();
//           console.log("➡ Using tableName from visibleFields:", activeTableName);
//         }
//       }
//     }

//     console.log("✅ Final tableName for submission:", activeTableName);

//     // ==================================================
//     // 4. Prepare Form Data (Matches Dart values building)
//     // ==================================================
//     const values = {};
//     console.log("➡ Building form values...");

//     visibleFields.forEach((field) => {
//       if ((field.inputKey1Name || "N") === "Y") return;

//       const label = field.formField;
//       const rawValue = (formValues[label] || "")
//         .toString()
//         .trim()
//         .split("##")[0];
//       const dataType = (field.dataType || "").toLowerCase();

//       // Validate date fields before submitting (Matches Dart validateDateOnSubmit)
//       if (dataType === "date" && !validateDateOnSubmit(rawValue, field.validation)) {
//         console.log(`⚠️ Invalid date in field '${field.formField}'. Skipping submit.`);
//         toast.error(field.errorMessage || 'Invalid date');
//         setLoading(false);
//         return;
//       }

//       const parsedValue = parseValue(field.dataType, rawValue);
//       const fieldName = (field.tableField || label).toString().replace(/\s+/g, "");
//       values[fieldName] = parsedValue;

//       console.log(`📋 Field: ${fieldName} | Value: ${parsedValue} | Type: ${dataType}`);
//     });

//     console.log("✅ Final values prepared for API:", values);

//     // ==================================================
//     // 5. Evaluate Business Rules (Matches Dart evaluateRules)
//     // ==================================================
//     console.log("--------------------------------------------------");
//     console.log("➡ [API RULES] Calling evaluateRules...");
    
//     const processId = (menuDetails?.processId || menuDetails?.process || "").toString();
//     const workflowId = (menuDetails?.workflowId || menuDetails?.workflow || "").toString();
//     const userContext = getUserContext();

//     let rulesResponse = [];
//     let ruleApiSucceeded = true;

//     try {
//       rulesResponse = await evaluateRules(processId, workflowId, values);
      
//       let nextProcessId = null;
//       if (rulesResponse && rulesResponse.length > 0) {
//         const found = rulesResponse.find(
//           (e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== ''
//         );
//         if (found) {
//           nextProcessId = found.nextProcessId?.toString();
//         }
//       }

//       if (nextProcessId) {
//         const employee = userContext.username || '';
//         const dim1 = userContext.dimension1 || '';
//         const dim2 = userContext.dimension2 || '';
//         const dim3 = userContext.dimension3 || '';

//         const queryParams = {
//           employee,
//           processId: nextProcessId,
//           workflowId: workflowId || '',
//         };

//         if (dim1) queryParams.dim1 = dim1;
//         if (dim2) queryParams.dim2 = dim2;
//         if (dim3) queryParams.dim3 = dim3;

//         try {
//           const response = await axios.get(`${BASE_URL}/workflow/getPrimeEmployee`, {
//             params: queryParams,
//           });

//           if (response.status === 200) {
//             const primeEmployeeData = response.data;
//             console.log("✅ Prime Employee Data:", primeEmployeeData);
//             wptPrimeEmp = primeEmployeeData?.wpt_prime_resp_employee || null;
//           }
//         } catch (err) {
//           console.warn("⚠️ Prime Employee API failed:", err);
//         }
//       }
//     } catch (ruleErr) {
//       console.warn("⚠️ Rules API failed — proceeding with normal submit:", ruleErr);
//       ruleApiSucceeded = false;
//       rulesResponse = [];
//     }

//     // Check for validation failure (Matches Dart validationFailed check)
//     if (rulesResponse && rulesResponse.length > 0) {
//       const validationFailed = rulesResponse.find(
//         (e) => e && typeof e === 'object' && e.businessRuleId === 'VALIDATION_FAILED'
//       );

//       if (validationFailed) {
//         const message = validationFailed.nextProcessId?.toString() || 'Validation failed';
//         console.log("❌ RULE VALIDATION FAILED:", message);
//         toast.error(message);
//         setLoading(false);
//         return;
//       }
//     }

//     // ==================================================
//     // 6. Submit to Dynamic Insert API (Matches Dart submitDynamicInsert)
//     // ==================================================
//     console.log("➡ [API 1] Calling submitDynamicInsert...");
    
//     const responseBody = await submitDynamicInsert(activeTableName, values);
//     console.log("✅ Response received from submitDynamicInsert:", responseBody);

//     if (responseBody?.status === "failure") {
//       throw new Error(responseBody?.message || "Backend returned failure");
//     }

//     // ==================================================
//     // 7. Extract Primary Key (Matches Dart primaryKey extraction)
//     // ==================================================
//     const primaryKey = responseBody?.insertedData?.generatedId || -1;
//     console.log("🔑 Extracted Primary Key:", primaryKey);

//     if (primaryKey === -1 || !primaryKey) {
//       throw new Error("Primary key not returned from backend");
//     }

//     // ==================================================
//     // 8. File Upload (Matches Dart uploadDocument)
//     // ==================================================
//     console.log("--------------------------------------------------");
//     if (uploadedFiles && Object.keys(uploadedFiles).length > 0) {
//       console.log(`📎 Document selected for upload: ${Object.keys(uploadedFiles).join(', ')}`);
      
//       for (const key of Object.keys(uploadedFiles)) {
//         const fileData = uploadedFiles[key];
//         const success = await uploadDocument({
//           primaryKey,
//           docType: fileData.docType,
//           file: fileData.file,
//           employeeId: userContext.fullName,
//         });
//         console.log(`✅ uploadDocument response for ${key}:`, success);
//         if (success) {
//           toast.success("📄 Document uploaded");
//         } else {
//           toast.warning("⚠️ Document upload failed");
//         }
//       }
//     } else {
//       console.log("⚠️ No file picked — Skipping uploadDocument()");
//     }

//     // ==================================================
//     // 9. Workflow API Calls (Matches Dart workflow APIs)
//     // ==================================================
//     console.log("--------------------------------------------------");

//     // Extract inputKey1, inputKey2, inputKey3 (Matches Dart)
//     const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || "N") === "Y") || {};
//     const inputKey1Name = inputKey1Field.formField || null;
//     const inputKey1 = inputKey1Field.tableField || null;

//     // Extract inputKey2
//     let inputKey2 = null;
//     let inputKey2Name = null;
//     const inputKey2Field = visibleFields.find((f) => (f.inputKey2Name || "N") === "Y") || {};
//     if (Object.keys(inputKey2Field).length > 0) {
//       inputKey2Name = inputKey2Field.formField;
//       inputKey2 = inputKey2Field.tableField;
//     }

//     // Extract inputKey3
//     let inputKey3 = null;
//     let inputKey3Name = null;
//     const inputKey3Field = visibleFields.find((f) => (f.inputKey3Name || "N") === "Y") || {};
//     if (Object.keys(inputKey3Field).length > 0) {
//       inputKey3Name = inputKey3Field.formField;
//       inputKey3 = inputKey3Field.tableField;
//     }

//     // Resolve values for inputKey2 and inputKey3 (Matches Dart priority logic)
//     let inputValue2 = null;
//     let inputValue3 = null;

//     // 🔥 PRIORITY 1: Extract from API response (insertedData)
//     if (responseBody?.insertedData) {
//       const insertedData = responseBody.insertedData;

//       if (inputKey2 && insertedData[inputKey2]) {
//         inputValue2 = insertedData[inputKey2];
//         console.log(`📥 Extracted ${inputKey2} from API response: ${inputValue2}`);
//       } else if (inputKey2) {
//         const matchingKey = Object.keys(insertedData).find(
//           (k) => k.toLowerCase() === inputKey2.toLowerCase()
//         );
//         if (matchingKey) {
//           inputValue2 = insertedData[matchingKey];
//           console.log(`📥 Extracted ${matchingKey} from API response: ${inputValue2}`);
//         }
//       }

//       if (inputKey3 && insertedData[inputKey3]) {
//         inputValue3 = insertedData[inputKey3];
//         console.log(`📥 Extracted ${inputKey3} from API response: ${inputValue3}`);
//       } else if (inputKey3) {
//         const matchingKey = Object.keys(insertedData).find(
//           (k) => k.toLowerCase() === inputKey3.toLowerCase()
//         );
//         if (matchingKey) {
//           inputValue3 = insertedData[matchingKey];
//           console.log(`📥 Extracted ${matchingKey} from API response: ${inputValue3}`);
//         }
//       }
//     }

//     // 🔥 PRIORITY 2: Fallback to formBundleData
//     if (!inputValue2 && formBundleData?.primaryKeys?.length > 1) {
//       const secondKey = formBundleData.primaryKeys[1].toString();
//       const parts = secondKey.split(':');
//       if (parts.length > 1) {
//         inputValue2 = parts[1];
//         console.log(`📥 Extracted inputKey2 from formBundleData: ${inputValue2}`);
//       }
//     }

//     if (!inputValue3 && formBundleData?.primaryKeys?.length > 2) {
//       const thirdKey = formBundleData.primaryKeys[2].toString();
//       const parts = thirdKey.split(':');
//       if (parts.length > 1) {
//         inputValue3 = parts[1];
//         console.log(`📥 Extracted inputKey3 from formBundleData: ${inputValue3}`);
//       }
//     }

//     // 🔥 PRIORITY 3: Final fallback from menuDetails
//     inputValue2 ??= menuDetails?.passed_pk_value2;
//     inputValue3 ??= menuDetails?.passed_pk_value3;

//     console.log(`✅ Final values - inputKey2: ${inputKey2} = ${inputValue2}, inputKey3: ${inputKey3} = ${inputValue3}`);
//     console.log(`🧩 Workflow ID: ${workflowId} | InputKey1Field: ${inputKey1Name}`);

//     // Determine whether this form was opened as "next form" from subprocess
//     const openedAsNextForm = menuDetails?.isNextForm === true;

//     // Always call processWorkflowAction if workflowId exists
//     // Call insertWorkflowTracking only if NOT openedAsNextForm
//     if (workflowId && workflowId.toString().trim() !== '' && inputKey1Name) {
//       // Insert workflow tracking only for the first form
//       if (!openedAsNextForm) {
//         try {
//           console.log("➡ [API 2] Calling insertWorkflowTracking...");
//           await insertWorkflowTracking({
//             inputKey1Name: inputKey1Name,
//             primaryKey: primaryKey,
//             workflowId: workflowId,
//             username: userContext.username,
//           });
//           console.log("✅ insertWorkflowTracking executed successfully.");
//         } catch (e) {
//           console.warn("⚠️ insertWorkflowTracking failed:", e);
//         }
//       } else {
//         console.log("ℹ️ Skipping insertWorkflowTracking because openedAsNextForm == true");
//       }

//       // Decide nextProcessIds
//       let nextProcessIdsParam = null;
//       if (rulesResponse && rulesResponse.length > 0) {
//         const extractedNexts = [];
//         for (const r of rulesResponse) {
//           if (r && typeof r === 'object' && r.nextProcessId && r.nextProcessId.toString().trim() !== '') {
//             extractedNexts.push(r.nextProcessId.toString());
//           }
//         }
//         if (extractedNexts.length > 0) {
//           nextProcessIdsParam = [...new Set(extractedNexts)].join(',');
//         }
//       }

//       try {
//         console.log("➡ [API 3] Calling processWorkflowAction...");
//         const processed = await processWorkflowAction({
//           workflowId,
//           processId,
//           primaryKey: primaryKey,
//           inputKey1: inputKey1,
//           inputKey2: inputKey2,
//           primaryKey2: inputValue2,
//           inputKey3: inputKey3,
//           primaryKey3: inputValue3,
//           nextProcessIds: nextProcessIdsParam,
//           wptPrimeEmp: wptPrimeEmp,
//           username: userContext.username,
//           dim1: userContext.dimension1,
//           dim2: userContext.dimension2,
//           dim3: userContext.dimension3,
//         });
//         console.log("✅ processWorkflowAction executed successfully:", processed);
//       } catch (e) {
//         console.warn("⚠️ processWorkflowAction failed:", e);
//       }
//     } else {
//       console.log("⚠️ Workflow details missing — Skipping workflow APIs.");
//     }

//     // ==================================================
//     // 10. Call Third-Party API (Matches Dart callThirdPartyAPI)
//     // ==================================================
//     try {
//       const thirdPartyResponse = await callThirdPartyAPI(processId, responseBody.insertedData);
//       console.log("✅ Third-Party API Success:", thirdPartyResponse);
//     } catch (e) {
//       console.warn("⚠️ Third-Party API failed:", e);
//       console.log("➡ Continuing normal workflow execution...");
//     }

//     // ==================================================
//     // 11. Call Workflow Complete API (Matches Dart callWorkflowCompleteApi)
//     // ==================================================
//     try {
//       await callWorkflowCompleteApi({
//         processId,
//         primaryKey,
//         inputKey1: inputKey1Field?.tableField,
//         username: userContext.username,
//       });
//     } catch (wfEx) {
//       console.error("Workflow layout completion marker failed:", wfEx);
//     }

//     // ==================================================
//     // 12. Success Snackbar + Go Back
//     // ==================================================
//     console.log("==================================================");
//     console.log("🎉 FORM SUBMISSION COMPLETED SUCCESSFULLY!");
//     console.log("==================================================");

//     toast.success("✅ Record added successfully");

//     // Small delay so toast appears before navigation
//     await new Promise(resolve => setTimeout(resolve, 500));

//     navigate(-1);

//   } catch (error) {
//     console.log("🔥 ERROR OCCURRED DURING FORM SUBMISSION!");
//     console.log("Error:", error);
//     console.log("StackTrace:", error.stack);
//     console.log("--------------------------------------------------");

//     toast.error(error.message || "Failed to process form payload.");
//   } finally {
//     setLoading(false);
//   }
// };


// src/pages/SubProcessMainPage/SubProcessMainPage.jsx

const handleSubmit = async () => {
  // ==================================================
  // 1. Reset and Run Validations (Matches Dart exactly)
  // ==================================================
  const newErrors = {};
  let hasError = false;
  let customValidationMessage = null;

  visibleFields.forEach((field) => {
    const label = field.formField || '';
    const mandatory = (field.mandatory?.toString().toUpperCase() === 'Y');
    const fieldKey = (field.tableField || '').toString().trim() !== ''
      ? field.tableField.toString()
      : field.formField || 'Unnamed';
    const controllerValue = formValues[fieldKey] || '';

    if (mandatory && controllerValue.toString().trim() === '') {
      newErrors[fieldKey] = 'This field is required';
      hasError = true;
    } else {
      newErrors[fieldKey] = '';
    }
  });

  setErrors(newErrors);

  // if (hasError) {
  //   toast.error("Please fill all mandatory fields.");
  //   setLoading(false);
  //   return;
  // }

  // ==================================================
  // 2. Start Submission Process
  // ==================================================
  setLoading(true);
  let wptPrimeEmp = null;
  let activeTableName = "DefaultTable";

  try {
    // ==================================================
    // 3. Resolve Target Table Name (Matches Dart tableName extraction)
    // ==================================================
    console.log("🔍 Resolving tableName...");
    
    // 1) Prefer explicit tableName from props
    if (formData?.tableName && formData.tableName.toString().trim() !== "") {
      activeTableName = formData.tableName.toString().trim();
      console.log("➡ Using formData.tableName:", activeTableName);
    } 
    // 2) Try formBundleData.formData.tableName
    else if (formBundleData?.formData?.tableName) {
      activeTableName = formBundleData.formData.tableName.toString().trim();
      console.log("➡ Using formBundleData.formData.tableName:", activeTableName);
    }
    // 3) Try formBundleData tableName
    else if (formBundleData?.tableName) {
      activeTableName = formBundleData.tableName.toString().trim();
      console.log("➡ Using formBundleData.tableName:", activeTableName);
    }
    // 4) Try visibleFields for tableName
    else {
      const fallbackField = visibleFields.find((f) => f.tableName && f.tableName.toString().trim() !== "");
      if (fallbackField && fallbackField.tableName) {
        activeTableName = fallbackField.tableName.toString().trim();
        console.log("➡ Using tableName from visibleFields:", activeTableName);
      }
    }

    console.log("✅ Final tableName for submission:", activeTableName);

    // ==================================================
    // 4. Prepare Form Data (Matches Dart values building)
    // ==================================================
    const values = {};
    console.log("➡ Building form values...");

    for (const field of visibleFields) {
  if ((field.inputKey1Name || "N") === "Y") continue;

  const label = field.formField || '';  // ✅ Use formField to get value
  const fieldName = (field.tableField || label).toString().replace(/\s+/g, "");  // ✅ Use tableField for API

  const rawValue = (formValues[label] || "")  // ✅ Correct - using formField
    .toString()
    .trim()
    .split("##")[0];
    
  const dataType = (field.dataType || "").toLowerCase();

  // Validate date fields
  if (dataType === "date" && !validateDateOnSubmit(rawValue, field.validation)) {
    console.log(`⚠️ Invalid date in field '${field.formField}'.`);
    toast.error(field.errorMessage || 'Invalid date');
    setLoading(false);
    return;
  }

  const parsedValue = parseValue(field.dataType, rawValue);
  values[fieldName] = parsedValue;  // ✅ Use tableField as API key

  console.log(`📋 ${fieldName} = ${parsedValue}`);
}

    console.log("✅ Final values prepared for API:", values);

    // ==================================================
    // 5. Evaluate Business Rules (Matches Dart evaluateRules)
    // ==================================================
    console.log("--------------------------------------------------");
    console.log("➡ [API RULES] Calling evaluateRules...");
    
    const processId = (menuDetails?.processId || menuDetails?.process || "").toString();
    const workflowId = (menuDetails?.workflowId || menuDetails?.workflow || "").toString();
    const userContext = getUserContext();

    let rulesResponse = [];

    try {
      rulesResponse = await evaluateRules(processId, workflowId, values);
      
      let nextProcessId = null;
      if (rulesResponse && rulesResponse.length > 0) {
        const found = rulesResponse.find(
          (e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== ''
        );
        if (found) {
          nextProcessId = found.nextProcessId?.toString();
        }
      }

      if (nextProcessId) {
        const employee = userContext.username || '';
        const dim1 = userContext.dimension1 || '';
        const dim2 = userContext.dimension2 || '';
        const dim3 = userContext.dimension3 || '';

        const queryParams = {
          employee,
          processId: nextProcessId,
          workflowId: workflowId || '',
        };

        if (dim1) queryParams.dim1 = dim1;
        if (dim2) queryParams.dim2 = dim2;
        if (dim3) queryParams.dim3 = dim3;

        try {
          const response = await axios.get(`${BASE_URL}/workflow/getPrimeEmployee`, {
            params: queryParams,
          });

          if (response.status === 200) {
            const primeEmployeeData = response.data;
            console.log("✅ Prime Employee Data:", primeEmployeeData);
            wptPrimeEmp = primeEmployeeData?.wpt_prime_resp_employee || null;
          }
        } catch (err) {
          console.warn("⚠️ Prime Employee API failed:", err);
        }
      }
    } catch (ruleErr) {
      console.warn("⚠️ Rules API failed — proceeding with normal submit:", ruleErr);
      rulesResponse = [];
    }

    // 🔥 Check for validation failure (Matches Dart validationFailed check)
    if (rulesResponse && rulesResponse.length > 0) {
      const validationFailed = rulesResponse.find(
        (e) => e && typeof e === 'object' && e.businessRuleId === 'VALIDATION_FAILED'
      );

      if (validationFailed) {
        const message = validationFailed.nextProcessId?.toString() || 'Validation failed';
        console.log("❌ RULE VALIDATION FAILED:", message);
        toast.error(message);
        setLoading(false);
        return;
      }
    }

    // ==================================================
    // 6. Submit to Dynamic Insert API (Matches Dart submitDynamicInsert)
    // ==================================================
    console.log("➡ [API 1] Calling submitDynamicInsert...");
    
    const responseBody = await submitDynamicInsert(activeTableName, processId, values);
    console.log("✅ Response received from submitDynamicInsert:", responseBody);

    if (responseBody?.status === "failure") {
      throw new Error(responseBody?.message || "Backend returned failure");
    }

    // ==================================================
    // 7. Extract Primary Key (Matches Dart primaryKey extraction)
    // ==================================================
    const primaryKey = responseBody?.insertedData?.generatedId || 
                       responseBody?.primaryKeys?.generatedId || 
                       -1;
    console.log("🔑 Extracted Primary Key:", primaryKey);

    if (primaryKey === -1 || !primaryKey) {
      throw new Error("Primary key not returned from backend");
    }

    // ==================================================
    // 8. File Upload (Matches Dart uploadDocument)
    // ==================================================
    console.log("--------------------------------------------------");
    if (uploadedFiles && Object.keys(uploadedFiles).length > 0) {
      console.log(`📎 Documents selected for upload: ${Object.keys(uploadedFiles).join(', ')}`);
      
      for (const key of Object.keys(uploadedFiles)) {
        const fileData = uploadedFiles[key];
        const success = await uploadDocument({
          primaryKey,
          docType: fileData.docType,
          file: fileData.file,
          employeeId: userContext.fullName,
        });
        console.log(`✅ uploadDocument response for ${key}:`, success);
      }
    } else {
      console.log("⚠️ No file picked — Skipping uploadDocument()");
    }

    // ==================================================
    // 9. Workflow API Calls (Matches Dart workflow APIs)
    // ==================================================
    console.log("--------------------------------------------------");

    // 🔥 Extract inputKey1, inputKey2, inputKey3 (Matches Dart)
    const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || "N") === "Y") || {};
    const inputKey1Name = inputKey1Field.formField || null;
    const inputKey1 = inputKey1Field.tableField || null;

    // Extract inputKey2
    let inputKey2 = null;
    let inputKey2Name = null;
    const inputKey2Field = visibleFields.find((f) => (f.inputKey2Name || "N") === "Y") || {};
    if (Object.keys(inputKey2Field).length > 0) {
      inputKey2Name = inputKey2Field.formField;
      inputKey2 = inputKey2Field.tableField;
    }

    // Extract inputKey3
    let inputKey3 = null;
    let inputKey3Name = null;
    const inputKey3Field = visibleFields.find((f) => (f.inputKey3Name || "N") === "Y") || {};
    if (Object.keys(inputKey3Field).length > 0) {
      inputKey3Name = inputKey3Field.formField;
      inputKey3 = inputKey3Field.tableField;
    }

    // 🔥 Resolve values for inputKey2 and inputKey3 (Matches Dart priority logic)
    let inputValue2 = null;
    let inputValue3 = null;

    // PRIORITY 1: Extract from API response (insertedData)
    if (responseBody?.insertedData) {
      const insertedData = responseBody.insertedData;

      if (inputKey2 && insertedData[inputKey2] !== undefined && insertedData[inputKey2] !== null) {
        inputValue2 = insertedData[inputKey2];
        console.log(`📥 Extracted ${inputKey2} from API response: ${inputValue2}`);
      } else if (inputKey2) {
        const matchingKey = Object.keys(insertedData).find(
          (k) => k.toLowerCase() === inputKey2.toLowerCase()
        );
        if (matchingKey) {
          inputValue2 = insertedData[matchingKey];
          console.log(`📥 Extracted ${matchingKey} from API response: ${inputValue2}`);
        }
      }

      if (inputKey3 && insertedData[inputKey3] !== undefined && insertedData[inputKey3] !== null) {
        inputValue3 = insertedData[inputKey3];
        console.log(`📥 Extracted ${inputKey3} from API response: ${inputValue3}`);
      } else if (inputKey3) {
        const matchingKey = Object.keys(insertedData).find(
          (k) => k.toLowerCase() === inputKey3.toLowerCase()
        );
        if (matchingKey) {
          inputValue3 = insertedData[matchingKey];
          console.log(`📥 Extracted ${matchingKey} from API response: ${inputValue3}`);
        }
      }
    }

    // PRIORITY 2: Fallback to formBundleData
    if (inputValue2 === null && formBundleData?.primaryKeys?.length > 1) {
      const secondKey = formBundleData.primaryKeys[1].toString();
      const parts = secondKey.split(':');
      if (parts.length > 1) {
        inputValue2 = parts[1];
        console.log(`📥 Extracted inputKey2 from formBundleData: ${inputValue2}`);
      }
    }

    if (inputValue3 === null && formBundleData?.primaryKeys?.length > 2) {
      const thirdKey = formBundleData.primaryKeys[2].toString();
      const parts = thirdKey.split(':');
      if (parts.length > 1) {
        inputValue3 = parts[1];
        console.log(`📥 Extracted inputKey3 from formBundleData: ${inputValue3}`);
      }
    }

    // PRIORITY 3: Final fallback from menuDetails
    if (inputValue2 === null) inputValue2 = menuDetails?.passed_pk_value2;
    if (inputValue3 === null) inputValue3 = menuDetails?.passed_pk_value3;

    console.log(`✅ Final values - inputKey2: ${inputKey2} = ${inputValue2}, inputKey3: ${inputKey3} = ${inputValue3}`);
    console.log(`🧩 Workflow ID: ${workflowId} | InputKey1Field: ${inputKey1Name}`);

    // Determine whether this form was opened as "next form" from subprocess
    const openedAsNextForm = menuDetails?.isNextForm === true;

    // Always call processWorkflowAction if workflowId exists
    // Call insertWorkflowTracking only if NOT openedAsNextForm
    if (workflowId && workflowId.toString().trim() !== '' && inputKey1Name) {
      // Insert workflow tracking only for the first form
      if (!openedAsNextForm) {
        try {
          console.log("➡ [API 2] Calling insertWorkflowTracking...");
          await insertWorkflowTracking({
            inputKey1Name: inputKey1Name,
            primaryKey: primaryKey,
            workflowId: workflowId,
            username: userContext.username,
          });
          console.log("✅ insertWorkflowTracking executed successfully.");
        } catch (e) {
          console.warn("⚠️ insertWorkflowTracking failed:", e);
        }
      } else {
        console.log("ℹ️ Skipping insertWorkflowTracking because openedAsNextForm == true");
      }

      // Decide nextProcessIds
      let nextProcessIdsParam = null;
      if (rulesResponse && rulesResponse.length > 0) {
        const extractedNexts = [];
        for (const r of rulesResponse) {
          if (r && typeof r === 'object' && r.nextProcessId && r.nextProcessId.toString().trim() !== '') {
            extractedNexts.push(r.nextProcessId.toString());
          }
        }
        if (extractedNexts.length > 0) {
          nextProcessIdsParam = [...new Set(extractedNexts)].join(',');
        }
      }

      try {
        console.log("➡ [API 3] Calling processWorkflowAction...");
        await processWorkflowAction({
          workflowId,
          processId,
          primaryKey: primaryKey,
          inputKey1: inputKey1,
          inputKey2: inputKey2,
          primaryKey2: inputValue2,
          inputKey3: inputKey3,
          primaryKey3: inputValue3,
          nextProcessIds: nextProcessIdsParam,
          wptPrimeEmp: wptPrimeEmp,
          username: userContext.username,
          dim1: userContext.dimension1,
          dim2: userContext.dimension2,
          dim3: userContext.dimension3,
        });
        console.log("✅ processWorkflowAction executed successfully");
      } catch (e) {
        console.warn("⚠️ processWorkflowAction failed:", e);
      }
    } else {
      console.log("⚠️ Workflow details missing — Skipping workflow APIs.");
    }

    // ==================================================
    // 10. Call Third-Party API (Matches Dart callThirdPartyAPI)
    // ==================================================
    try {
      const thirdPartyResponse = await callThirdPartyAPI(processId, responseBody.insertedData);
      console.log("✅ Third-Party API Success:", thirdPartyResponse);
    } catch (e) {
      console.warn("⚠️ Third-Party API failed:", e);
      console.log("➡ Continuing normal workflow execution...");
    }

    // ==================================================
    // 11. Call Workflow Complete API (Matches Dart callWorkflowCompleteApi)
    // ==================================================
    try {
      await callWorkflowCompleteApi({
        processId,
        primaryKey: primaryKey,
        inputKey1: inputKey1,
        username: userContext.username,
      });
    } catch (wfEx) {
      console.error("Workflow layout completion marker failed:", wfEx);
    }

    // ==================================================
    // 12. Success Snackbar + Go Back
    // ==================================================
    console.log("==================================================");
    console.log("🎉 FORM SUBMISSION COMPLETED SUCCESSFULLY!");
    console.log("==================================================");

    toast.success("Record added successfully");

    // Small delay so toast appears before navigation
    await new Promise(resolve => setTimeout(resolve, 500));

    navigate(-1);

  } catch (error) {
    console.log("🔥 ERROR OCCURRED DURING FORM SUBMISSION!");
    console.log("Error:", error);
    console.log("StackTrace:", error.stack);
    console.log("--------------------------------------------------");

    toast.error(error.message || "Failed to process form payload.");
  } finally {
    setLoading(false);
  }
};
  return (
    <div className="subprocess-page">
      <div className="form-header">
        <button className="back-btn" onClick={() => navigate(-1)}>&larr; Back</button>
        <h1>{menuDetails?.menuName || menuDetails?.menuTitle || "Form View"}</h1>
      </div>

      {loading && (
        <div className="sp-overlay">
          <div className="loader" />
        </div>
      )}

      <div className="subprocess-container">
        <details className="section-card" open>
          <summary>{menuDetails?.menuName || "Form Details"}</summary>
          <div className="section-body">
            {visibleFields.map((field, index) => (
              <DynamicField
                key={index}
                field={field}
                value={formValues[field.formField] || ""}
                showError={!!errors[field.formField]}
                errorText={errors[field.formField]}
                reloadOptions={dropdownMap[field.tableField || field.formField] || []}
                onChange={(filteredValue) => handleFieldChange(field, filteredValue)}
                isAiLoading={!!aiLoadingFields[field.formField]} // 🚀 PASS LOADING STATE HERE
              />
            ))}
          </div>
        </details>

        <button className="submit-btn" disabled={loading} onClick={handleSubmit}>
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
    </div>
  );
}


























