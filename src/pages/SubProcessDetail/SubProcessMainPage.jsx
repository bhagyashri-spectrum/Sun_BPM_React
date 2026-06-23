// // // src/pages/SubProcess/SubProcessMainPage.jsx
// // import React, { useEffect, useState, useRef } from "react";
// // import "./SubProcessMainPage.css";

// // import {
// //   getDropdownOptions,
// //   handleOnChange,
// //   handleReload,
// //   fetchFieldEffects,
// //   submitDynamicInsert,
// //   uploadDocument,
// //   insertWorkflowTracking,
// //   processWorkflowAction,
// //   evaluateRules,
// //   callThirdPartyAPI,
// //   callWorkflowCompleteApi,
// //   getPrimeResponsibleEmployee,
// //   getUserContext,
// // } from "../../services/entryService";

// // import { validateValue, parseValue, validateDateOnSubmit } from "../../utils/formValidator";
// // import DynamicField from "../../Forms/DynamicField";

// // export default function SubProcessMainPage({
// //   formData = {},
// //   menuDetails = {},
// //   conditions = [],
// //   formBundleData = {},
// // }) {
// //   const [visibleFields, setVisibleFields] = useState([]);
// //   const [groupedFields, setGroupedFields] = useState({});
// //   const [formValues, setFormValues] = useState({});
// //   const [errors, setErrors] = useState({});
// //   const [dropdownMap, setDropdownMap] = useState({});
// //   const [isSubmitting, setIsSubmitting] = useState(false);
// //   const [uploadedFiles, setUploadedFiles] = useState({});

// //   const processingFieldsRef = useRef(new Set());

// //   // =========================================================
// //   // MAIN PROCESS TABLE CASE-INSENSITIVE DATA EXTRACTOR
// //   // =========================================================
// //   const getValueFromMainTables = (tableField) => {
// //     const mainTables = formBundleData?.mainProcessTables;
// //     if (!mainTables) return null;

// //     for (const table of Object.values(mainTables)) {
// //       if (Array.isArray(table)) {
// //         for (const row of table) {
// //           if (row && typeof row === "object") {
// //             const matchedKey = Object.keys(row).find(
// //               (k) => k.toLowerCase() === tableField.toLowerCase()
// //             );
// //             if (matchedKey) return row[matchedKey];
// //           }
// //         }
// //       }
// //     }
// //     return null;
// //   };

// //   // =========================================================
// //   // FORM INITIALIZATION (Matches Dart _initializeForm perfectly)
// //   // =========================================================
// //   useEffect(() => {
// //     if (!formData?.Fields) return;
// //     initializeForm();
// //   }, [formData, formBundleData]);

// //   async function initializeForm() {
// //     const fields = [...formData.Fields]
// //       .filter((field) => {
// //         const category = field.category ?? "T";
// //         const tableField = (field.tableField || field.formField || "").toString().trim().toLowerCase();
// //         const formField = (field.formField || "").toString().trim();

// //         if (category === "H") return false;
// //         if (!tableField && !formField) return false;
// //         return true;
// //       })
// //       .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

// //     // Dynamic Section Grouping Layer
// //     const grouped = {};
// //     fields.forEach((field) => {
// //       const section = field.divSectionHeadDesc?.toString()?.trim() || "DEFAULT";
// //       if (!grouped[section]) grouped[section] = [];
// //       grouped[section].push(field);
// //     });
// //     setGroupedFields(grouped);

// //     const initialValues = {};
// //     const initialDropdownMap = {};
// //     const userContext = getUserContext();

// //     for (const field of fields) {
// //       // Create schema key name mapping matching Dart _controllers allocation
// //       const fieldKey = (field.tableField || "").toString().trim() !== ""
// //         ? field.tableField.toString()
// //         : (field.formField || "Unnamed");

// //       const label = field.formField;
// //       const normalizedKey = label.replace(/\s+/g, "").toLowerCase();
// //       const dataType = (field.dataType || "").toLowerCase();
// //       const defaultValue = field.defaultValue?.toString()?.trim();
// //       const category = field.category || "T";

// //       let value = "";
// //       const tableField = field.tableField?.toString() || "";

// //       // Override priority 1: Extract matching values directly from parent processes data context
// //       if (tableField) {
// //         const apiValue = getValueFromMainTables(tableField);
// //         if (apiValue !== null && apiValue.toString().trim() !== "") {
// //           value = apiValue.toString();
// //         }
// //       }

// //       if (!value) {
// //         // Override priority 2: Systemdate generation properties
// //         if (
// //           defaultValue &&
// //           defaultValue.toLowerCase() === "systemdate" &&
// //           ["date", "datetime", "time"].includes(dataType)
// //         ) {
// //           const now = new Date();
// //           if (dataType === "datetime") {
// //             value = now.toISOString().replace("T", " ").substring(0, 19);
// //           } else if (dataType === "time") {
// //             value = now.toTimeString().split(" ")[0];
// //           } else {
// //             value = now.toISOString().substring(0, 10);
// //           }
// //           field.type = "D"; // Forces field read-only constraints natively
// //         }
// //         // Override priority 3: Local Storage / User Context maps lookups
// //         else if (defaultValue && defaultValue.trim() !== "") {
// //           const lowerDefault = defaultValue.toLowerCase();
// //           const keyMapping = {
// //             dimension1: "dimension1",
// //             dimension2: "dimension2",
// //             dimension3: "dimension3",
// //             username: "username",
// //             fullname: "fullName",
// //             employeename: "fullName",
// //             loginname: "username",
// //           };
// //           const targetKey = keyMapping[lowerDefault];
// //           value = targetKey ? userContext[targetKey] || "" : defaultValue;
// //         }
// //         // Override priority 4: Fallback configuration structures mapping contexts
// //         else {
// //           switch (normalizedKey) {
// //             case "mobileno":
// //               value = userContext.mobileNo;
// //               break;
// //             case "fullname":
// //               value = userContext.fullName;
// //               break;
// //             case "dimension1":
// //               value = userContext.dimension1;
// //               break;
// //             case "dimension2":
// //               value = userContext.dimension2;
// //               break;
// //             case "loginname":
// //             case "username":
// //               value = userContext.username;
// //               break;
// //             default:
// //               value =
// //                 menuDetails?.[label] ||
// //                 menuDetails?.[normalizedKey] ||
// //                 menuDetails?.[label.toLowerCase()] ||
// //                 "";
// //           }
// //         }
// //       }

// //       initialValues[fieldKey] = value || "";

// //       // Prefetch dynamic dropdown list assets
// //       if (["D", "DL"].includes(category) && field.validation) {
// //         if (field.validation.includes("/")) {
// //           initialDropdownMap[fieldKey] = field.validation.split("/");
// //         } else {
// //           const options = await getDropdownOptions(field.validation);
// //           initialDropdownMap[fieldKey] = options;
// //         }
// //       }
// //     }

// //     setDropdownMap(initialDropdownMap);
// //     setFormValues(initialValues);
// //     setVisibleFields(fields);

// //     // Dispatch asynchronous trigger frame matching Dart PostFrameCallback configurations
// //     setTimeout(() => {
// //       triggerPageLoadConditions(fields, initialValues);
// //     }, 100);
// //   }

// //   // =========================================================
// //   // PAGELOAD EVALUATION CONDITIONAL MATRIX
// //   // =========================================================
// //   const triggerPageLoadConditions = (fields, currentValues) => {
// //     fields.forEach((field) => {
// //       const tableField = (field.tableField || field.formField || "").toString().trim().toLowerCase();
// //       if (!tableField) return;

// //       const hasPageLoad = conditions.any || conditions.some((c) => {
// //         const ct = (c.ChangeType || c.changetype || "").toString().trim().toUpperCase();
// //         const tf = (c.TableField || c.tableField || "").toString().trim().toLowerCase();
// //         return tf === tableField && ct === "PAGELOAD";
// //       });

// //       if (!hasPageLoad) return;

// //       const fieldKey = (field.tableField || "").toString().trim() !== ""
// //         ? field.tableField.toString()
// //         : (field.formField || "Unnamed");

// //       const resolvedValue = getValueFromMainTables(tableField) || currentValues[fieldKey] || "";
// //       if (!resolvedValue) return;

// //       setTimeout(() => {
// //         handleFieldChange(field, resolvedValue);
// //       }, 100);
// //     });
// //   };

// //   // =========================================================
// //   // CASCADE CHANGE PIPELINE HANDLING MATRICES
// //   // =========================================================
// //   async function handleFieldChange(field, value) {
// //     const fieldKey = (field.tableField || "").toString().trim() !== ""
// //       ? field.tableField.toString()
// //       : (field.formField || "Unnamed");

// //     if (value instanceof File) {
// //       setUploadedFiles((prev) => ({ ...prev, [fieldKey]: { file: value, docType: field.docType } }));
// //       setFormValues((prev) => ({ ...prev, [fieldKey]: value.name }));
// //       return;
// //     }

// //     setFormValues((prev) => ({ ...prev, [fieldKey]: value }));
// //     setErrors((prev) => ({ ...prev, [fieldKey]: "" }));

// //     const tableField = (field.tableField || field.formField || "").toString().trim().toLowerCase();
// //     if (!tableField) return;

// //     if (processingFieldsRef.current.has(tableField)) return;
// //     processingFieldsRef.current.add(tableField);

// //     try {
// //       const processId = (menuDetails?.process || menuDetails?.processId || "").toString();

// //       // Pass clean execution triggers to decoupled shared conditional handlers
// //       const matchedConditions = conditions.filter(
// //         (c) => (c.TableField || c.tableField || "").toString().toLowerCase().trim() === tableField
// //       );

// //       for (const cond of matchedConditions) {
// //         const changeType = (cond.ChangeType || cond.changetype || "").toString().toUpperCase();

// //         if (changeType === "LOAD" || changeType === "PAGELOAD") {
// //           const updates = await handleOnChange(processId, field.tableField, value);
// //           if (updates) applyFieldUpdates(updates);
// //         }

// //         if (changeType === "RELOAD" || changeType === "PAGERELOAD") {
// //           const filterKey = (cond.ddFilterField1 || "").split("=").pop()?.replace("formfield.", "")?.trim() || "";
// //           const queryParams = {
// //             processId,
// //             changedField: field.tableField,
// //             ddTableField: cond.ddTableField,
// //             ddFilterField1: cond.ddFilterField1,
// //             [filterKey]: value,
// //           };

// //           const newOptions = await handleReload(queryParams);
// //           if (newOptions) {
// //             setDropdownMap((prev) => ({ ...prev, [cond.To_TableField]: newOptions }));
// //             const targetFieldConfig = visibleFields.find((f) => f.tableField === cond.To_TableField);
// //             if (targetFieldConfig && !newOptions.includes(formValues[targetFieldConfig.tableField])) {
// //               setFormValues((prev) => ({ ...prev, [targetFieldConfig.tableField]: "" }));
// //             }
// //           }
// //         }

// //         if (changeType === "ENABLE" || changeType === "DISABLE") {
// //           const effects = await fetchFieldEffects(processId, value, field.tableField);
// //           if (effects) await applyFieldEffects(effects);
// //         }
// //       }
// //     } catch (err) {
// //       console.error("Dependency mutation fault execution caught:", err);
// //     } finally {
// //       processingFieldsRef.current.delete(tableField);
// //     }
// //   }

// //   function applyFieldUpdates(updates) {
// //     let componentList = updates?.components ? updates.components : [updates];
// //     setFormValues((prev) => {
// //       const nextValues = { ...prev };
// //       componentList.forEach((component) => {
// //         if (!component || typeof component !== "object") return;

// //         let targetTableField = null;
// //         let extractedValue = null;
// //         let enabledState = component.enabled?.toString().trim().toLowerCase();

// //         for (let [key, val] of Object.entries(component)) {
// //           if (key !== "executeOnPageLoad" && key !== "enabled") {
// //             targetTableField = key;
// //             extractedValue = val;
// //             break;
// //           }
// //         }

// //         if (!targetTableField) return;

// //         const targetFieldConfig = visibleFields.find((f) => f.tableField === targetTableField);
// //         if (targetFieldConfig) {
// //           if (enabledState === "disable") targetFieldConfig.type = "D";
// //           if (enabledState === "enable") targetFieldConfig.type = "E";

// //           if (extractedValue !== null) {
// //             nextValues[targetTableField] = extractedValue.toString().trim();
// //           }
// //         }
// //       });
// //       return nextValues;
// //     });
// //   }

// //   async function applyFieldEffects(effects) {
// //     let fieldsConfigChanged = false;
// //     const nextValues = { ...formValues };

// //     for (const effect of effects) {
// //       const targetField = effect.To_TableField?.toString();
// //       const changeType = effect.ChangeType?.toString().toUpperCase();
// //       if (!targetField || !changeType) continue;

// //       const targetFieldConfig = visibleFields.find((f) => f.tableField === targetField);
// //       if (!targetFieldConfig) continue;

// //       if (changeType === "ENABLE" || changeType === "DISABLE") {
// //         const nextType = changeType === "ENABLE" ? "E" : "D";
// //         if (targetFieldConfig.type !== nextType) {
// //           targetFieldConfig.type = nextType;
// //           fieldsConfigChanged = true;
// //         }
// //       }
// //       else if (changeType === "VALUE") {
// //         const replacementValue = effect.To_TableFieldValue?.toString() ?? "";
// //         if (nextValues[targetField] !== replacementValue) {
// //           nextValues[targetField] = replacementValue;
// //           await handleFieldChange(targetFieldConfig, replacementValue);
// //         }

// //         const loadEnableDisable = effect.LoadEnableDisable?.toString().toLowerCase() || "";
// //         if (loadEnableDisable === "disable" && targetFieldConfig.type !== "D") {
// //           targetFieldConfig.type = "D";
// //           fieldsConfigChanged = true;
// //         } else if (loadEnableDisable === "enable" && targetFieldConfig.type !== "E") {
// //           targetFieldConfig.type = "E";
// //           fieldsConfigChanged = true;
// //         }
// //       }
// //     }

// //     if (fieldsConfigChanged) setVisibleFields([...visibleFields]);
// //     setFormValues(nextValues);
// //   }

// //   // =========================================================
// //   // VALIDATION & TRANSACTION SUBMISSION EXECUTION FLOW
// //   // =========================================================
// //   const validateForm = () => {
// //     const newErrors = {};
// //     let isValid = true;

// //     visibleFields.forEach((field) => {
// //       const fieldKey = (field.tableField || "").toString().trim() !== ""
// //         ? field.tableField.toString()
// //         : (field.formField || "Unnamed");

// //       const mandatory = field.mandatory?.toUpperCase() === "Y";
// //       const error = validateValue(field, formValues[fieldKey]);

// //       if (mandatory && !formValues[fieldKey]?.toString()?.trim()) {
// //         newErrors[fieldKey] = "This field is required";
// //         isValid = false;
// //       } else if (error) {
// //         newErrors[fieldKey] = error;
// //         isValid = false;
// //       }
// //     });

// //     setErrors(newErrors);
// //     return isValid;
// //   };

// //   const submitForm = async () => {
// //     if (!validateForm()) {
// //       toast.error("Please fill all mandatory fields.");
// //       return;
// //     }

// //     setIsSubmitting(true);
// //     let wptPrimeEmp = null;
// //     let tableNames = [];
// //     const values = {};

// //     try {
// //       const processId = (menuDetails?.process || menuDetails?.processId || "").toString();
// //       const workflowId = (menuDetails?.workflow || menuDetails?.workflowId || "").toString();
// //       const userContext = getUserContext();

// //       if (processId) tableNames = await getTableByProcess(processId);
// //       if (!tableNames || tableNames.length === 0) tableNames = ["DefaultTable"];

// //       visibleFields.forEach((field) => {
// //         if ((field.inputKey1Name || "N") === "Y") return;

// //         const fieldKey = (field.tableField || "").toString().trim() !== ""
// //           ? field.tableField.toString()
// //           : (field.formField || "Unnamed");

// //         const rawValue = (formValues[fieldKey] || "").toString().trim().split("##")[0];
// //         const dataType = (field.dataType || "").toLowerCase();

// //         if (dataType === "date" && !validateDateOnSubmit(rawValue, field.validation)) {
// //           throw new Error(field.errorMessage || "Invalid date checking logic failed.");
// //         }

// //         const fieldName = String(field.tableField || field.formField).replace(/\s+/g, "");
// //         values[fieldName] = parseValue(field.dataType, rawValue);
// //       });

// //       // Inject parent primary key indices matching parameter bindings
// //       const passedPkLabel = menuDetails?.passed_pk_label;
// //       const passedPkValue = menuDetails?.passed_pk_value;
// //       if (passedPkLabel && passedPkValue !== undefined && passedPkValue !== null) {
// //         const normalizedKey = passedPkLabel.replace(/\s+/g, "");
// //         values[normalizedKey] = !isNaN(Number(passedPkValue)) ? Number(passedPkValue) : passedPkValue;
// //       }

// //       const rulesResponse = await evaluateRules(processId, workflowId, values);
// //       const validationFailed = rulesResponse?.find((r) => r?.businessRuleId === "VALIDATION_FAILED");
// //       if (validationFailed) {
// //         toast.error(validationFailed?.nextProcessId || "Validation failed via rule configuration logic.");
// //         setIsSubmitting(false);
// //         return;
// //       }

// //       let responseBody = null;
// //       for (const currentTable of tableNames) {
// //         if (currentTable.toLowerCase() === "documentmaster") continue;
// //         const response = await submitDynamicInsert(currentTable, values);
// //         responseBody ??= response;
// //       }

// //       if (responseBody?.status === "failure") {
// //         throw new Error(responseBody?.message || "Server returned downstream process failures");
// //       }

// //       const generatedId = responseBody?.insertedData?.generatedId;
// //       if (!generatedId) throw new Error("Primary logging generation reference key dropped by core instance.");

// //       // Attachment handling block loop
// //       for (const key of Object.keys(uploadedFiles)) {
// //         const fileData = uploadedFiles[key];
// //         await uploadDocument({
// //           primaryKey: generatedId,
// //           docType: fileData.docType,
// //           file: fileData.file,
// //           employeeId: userContext.fullName,
// //         });
// //       }

// //       // Workflow routing action pipeline calculations
// //       let inputKey1 = null;
// //       const workflowField = visibleFields.find((f) => String(f.inputKey1Name || "").toUpperCase() === "Y");
// //       if (workflowField) inputKey1 = workflowField.tableField;
// //       if (!inputKey1 && formBundleData?.primaryKeys?.length) {
// //         inputKey1 = formBundleData.primaryKeys[0].split(":")[0];
// //       }
// //       inputKey1 ??= passedPkLabel;

// //       let inputValue1 = formBundleData?.primaryKeys?.length ? formBundleData.primaryKeys[0].split(":")[1] : (passedPkValue || generatedId);

// //       let nextProcessId = rulesResponse?.find((r) => r?.nextProcessId)?.nextProcessId?.toString();
// //       wptPrimeEmp = await getPrimeResponsibleEmployee({
// //         employee: userContext.username,
// //         dim1: userContext.dimension1,
// //         dim2: userContext.dimension2,
// //         dim3: userContext.dimension3,
// //         processId: nextProcessId || processId,
// //         workflowId,
// //       });

// //       const openedAsNextForm = menuDetails?.isNextForm === true;
// //       if (workflowId && inputKey1) {
// //         if (!openedAsNextForm) {
// //           await insertWorkflowTracking({
// //             inputKey1Name: workflowField?.formField || inputKey1,
// //             primaryKey: generatedId,
// //             workflowId,
// //             username: userContext.username,
// //           });
// //         }

// //         const nextProcessIds = rulesResponse?.filter((r) => r?.nextProcessId)?.map((r) => r.nextProcessId);
// //         await processWorkflowAction({
// //           workflowId,
// //           processId,
// //           primaryKey: parseInt(inputValue1, 10) || generatedId,
// //           inputKey1,
// //           nextProcessIds: nextProcessIds?.join(","),
// //           wptPrimeEmp,
// //           username: userContext.username,
// //           dimension1: userContext.dimension1,
// //           dimension2: userContext.dimension2,
// //           dimension3: userContext.dimension3,
// //         });
// //       }

// //       try {
// //         await callThirdPartyAPI(processId, responseBody?.insertedData);
// //       } catch (e) {
// //         console.warn("Third-Party operational hook exception safely bypassed.");
// //       }

// //       await callWorkflowCompleteApi({
// //         processId,
// //         primaryKey: parseInt(inputValue1, 10) || generatedId,
// //         inputKey1,
// //         username: userContext.username,
// //       });

// //       toast.success("Record added successfully");
// //       setTimeout(() => navigate(-1), 500);
// //     } catch (e) {
// //       console.error(e);
// //       toast.error(e?.message || "Error processing form data submission.");
// //     } finally {
// //       setIsSubmitting(false);
// //     }
// //   };

// //   return (
// //     <div className="subprocess-page">
// //       <div className="subprocess-container">
// //         {Object.entries(groupedFields).map(([section, fields]) => {
// //           const isDefault = section === "DEFAULT" || !section.trim();

// //           // Fixes warning by setting safe unique values as keys instead of ambiguous indices
// //           if (isDefault) {
// //             return (
// //               <div key="SECTION_DEFAULT_WRAPPER" className="default-section">
// //                 {fields.map((field) => {
// //                   const fieldKey = (field.tableField || "").toString().trim() !== ""
// //                     ? field.tableField.toString()
// //                     : (field.formField || "Unnamed");
// //                   return (
// //                     <DynamicField
// //                       key={`field_def_${fieldKey}`}
// //                       field={field}
// //                       value={formValues[fieldKey] || ""}
// //                       showError={!!errors[fieldKey]}
// //                       errorText={errors[fieldKey]}
// //                       reloadOptions={dropdownMap[fieldKey] || []}
// //                       onChange={(filteredValue) => handleFieldChange(field, filteredValue)}
// //                     />
// //                   );
// //                 })}
// //               </div>
// //             );
// //           }

// //           return (
// //             <details className="section-card" key={`section_card_${section}`} open>
// //               <summary>{section}</summary>
// //               <div className="dev-body">
// //                 {fields.map((field) => {
// //                   const fieldKey = (field.tableField || "").toString().trim() !== ""
// //                     ? field.tableField.toString()
// //                     : (field.formField || "Unnamed");
// //                   return (
// //                     <DynamicField
// //                       key={`field_card_${fieldKey}`}
// //                       field={field}
// //                       value={formValues[fieldKey] || ""}
// //                       showError={!!errors[fieldKey]}
// //                       errorText={errors[fieldKey]}
// //                       reloadOptions={dropdownMap[fieldKey] || []}
// //                       onChange={(filteredValue) => handleFieldChange(field, filteredValue)}
// //                     />
// //                   );
// //                 })}
// //               </div>
// //             </details>
// //           );
// //         })}

// //         <button className="submit-btn" disabled={isSubmitting} onClick={submitForm}>
// //           {isSubmitting ? "Submitting..." : "Submit"}
// //         </button>
// //       </div>
// //     </div>
// //   );
// // }

































// import React, { useEffect, useState, useRef } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import "./SubProcessMainPage.css";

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
//   getTableByProcess,
// } from "../../services/entryService";

// import {
//   validateValue,
//   parseValue,
//   validateDateOnSubmit,
//   evaluateMetadataValidation,
// } from "../../utils/formValidator";
// import DynamicField from "../../Forms/DynamicField";

// export default function SubProcessMainPage({
//   formData = {},
//   menuDetails = {},
//   conditions = [],
//   formBundleData = {},
// }) {
//   const navigate = useNavigate();

//   // =========================================================
//   // CORE STATE ENGINE
//   // =========================================================
//   const [visibleFields, setVisibleFields] = useState([]);
//   const [groupedFields, setGroupedFields] = useState({});
//   const [formValues, setFormValues] = useState({});
//   const [errors, setErrors] = useState({});
//   const [dropdownMap, setDropdownMap] = useState({});
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [uploadedFiles, setUploadedFiles] = useState({});

//   const processingFieldsRef = useRef(new Set());

//   // =========================================================
//   // MAIN PROCESS TABLE CASE-INSENSITIVE DATA EXTRACTOR
//   // =========================================================
//   const getValueFromMainTables = (tableField) => {
//     const mainTables = formBundleData?.mainProcessTables;
//     if (!mainTables) return null;

//     for (const table of Object.values(mainTables)) {
//       if (Array.isArray(table)) {
//         for (const row of table) {
//           if (row && typeof row === "object") {
//             const matchedKey = Object.keys(row).find(
//               (k) => k.toLowerCase() === tableField.toLowerCase(),
//             );
//             if (matchedKey) return row[matchedKey];
//           }
//         }
//       }
//     }
//     return null;
//   };

//   // =========================================================
//   // CONTEXTUAL COMPONENT MAP LAYER EXTRACTOR
//   // =========================================================
//   const buildContextualPayload = (currentValues) => {
//     const userContext = getUserContext();
//     const processId = (
//       menuDetails?.process ||
//       menuDetails?.processId ||
//       ""
//     ).toString();
//     const workflowId = (
//       menuDetails?.workflow ||
//       menuDetails?.workflowId ||
//       ""
//     ).toString();

//     const payload = {
//       dimension1: userContext.dimension1 || "",
//       dimension2: userContext.dimension2 || "",
//       dimension3: userContext.dimension3 || "",
//       username: userContext.username || "",
//       processId: processId,
//       workflowId: workflowId,
//     };

//     // Extract dynamic primary keys array structures explicitly
//     let targetKeys = [];
//     if (
//       formBundleData?.primaryKeys &&
//       Array.isArray(formBundleData.primaryKeys)
//     ) {
//       targetKeys = formBundleData.primaryKeys;
//     } else if (
//       menuDetails?.passed_pk_label &&
//       menuDetails?.passed_pk_value !== undefined
//     ) {
//       const label = menuDetails.passed_pk_label.toString().replace(/\s+/g, "");
//       targetKeys = [`${label}:${menuDetails.passed_pk_value}`];
//     }

//     // Flatten keys directly into root level mappings (Matches context_helper.dart)
//     targetKeys.forEach((entry) => {
//       const pkStr = String(entry || "").trim();
//       if (pkStr && pkStr.includes(":")) {
//         const [keyName, keyValue] = pkStr.split(":");
//         const numericValue = Number(keyValue);
//         payload[keyName] = !isNaN(numericValue) ? numericValue : keyValue;
//       }
//     });

//     return payload;
//   };

//   // =========================================================
//   // INITIALIZATION PIPELINE
//   // =========================================================
//   useEffect(() => {
//     if (!formData?.Fields) return;
//     initializeForm();
//   }, [formData, formBundleData]);

//   async function initializeForm() {
//     const fields = [...formData.Fields]
//       .filter((field) => {
//         const category = field.category ?? "T";
//         const tableField = (field.tableField || field.formField || "")
//           .toString()
//           .trim()
//           .toLowerCase();
//         const formField = (field.formField || "").toString().trim();

//         if (category === "H") return false;
//         if (!tableField && !formField) return false;
//         return true;
//       })
//       .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

//     // Dynamic Section Grouping Layer
//     const grouped = {};
//     fields.forEach((field) => {
//       const section = field.divSectionHeadDesc?.toString()?.trim() || "DEFAULT";
//       if (!grouped[section]) grouped[section] = [];
//       grouped[section].push(field);
//     });
//     setGroupedFields(grouped);

//     const initialValues = {};
//     const initialDropdownMap = {};
//     const userContext = getUserContext();

//     for (const field of fields) {
//       const fieldKey =
//         (field.tableField || "").toString().trim() !== ""
//           ? field.tableField.toString()
//           : field.formField || "Unnamed";

//       const label = field.formField;
//       const normalizedKey = label.replace(/\s+/g, "").toLowerCase();
//       const dataType = (field.dataType || "").toLowerCase();
//       const defaultValue = field.defaultValue?.toString()?.trim();
//       const category = field.category || "T";

//       let value = "";
//       const tableField = field.tableField?.toString() || "";

//       if (tableField) {
//         const apiValue = getValueFromMainTables(tableField);
//         if (apiValue !== null && apiValue.toString().trim() !== "") {
//           value = apiValue.toString();
//         }
//       }

//       if (!value) {
//         if (
//           defaultValue &&
//           defaultValue.toLowerCase() === "systemdate" &&
//           ["date", "datetime", "time"].includes(dataType)
//         ) {
//           const now = new Date();
//           if (dataType === "datetime") {
//             value = now.toISOString().replace("T", " ").substring(0, 19);
//           } else if (dataType === "time") {
//             value = now.toTimeString().split(" ")[0];
//           } else {
//             value = now.toISOString().substring(0, 10);
//           }
//           field.type = "D"; // Read-only override
//         } else if (defaultValue && defaultValue.trim() !== "") {
//           const lowerDefault = defaultValue.toLowerCase();
//           const keyMapping = {
//             dimension1: "dimension1",
//             dimension2: "dimension2",
//             dimension3: "dimension3",
//             username: "username",
//             fullname: "fullName",
//             employeename: "fullName",
//             loginname: "username",
//           };
//           const targetKey = keyMapping[lowerDefault];
//           value = targetKey ? userContext[targetKey] || "" : defaultValue;
//         } else {
//           switch (normalizedKey) {
//             case "mobileno":
//               value = userContext.mobileNo;
//               break;
//             case "fullname":
//               value = userContext.fullName;
//               break;
//             case "dimension1":
//               value = userContext.dimension1;
//               break;
//             case "dimension2":
//               value = userContext.dimension2;
//               break;
//             case "loginname":
//             case "username":
//               value = userContext.username;
//               break;
//             default:
//               value =
//                 menuDetails?.[label] ||
//                 menuDetails?.[normalizedKey] ||
//                 menuDetails?.[label.toLowerCase()] ||
//                 "";
//           }
//         }
//       }

//       initialValues[fieldKey] = value || "";

//       // Prefetch fully contextualized dropdown options matching Dart paradigm
//       if (["D", "DL"].includes(category) && field.validation) {
//         if (field.validation.includes("/")) {
//           initialDropdownMap[fieldKey] = field.validation.split("/");
//         } else {
//           const payloadContext = buildContextualPayload(initialValues);
//           const options = await getDropdownOptions(
//             field.validation,
//             field.otherValidation1,
//             payloadContext,
//           );
//           initialDropdownMap[fieldKey] = options;
//         }
//       }
//     }

//     setDropdownMap(initialDropdownMap);
//     setFormValues(initialValues);
//     setVisibleFields(fields);

//     setTimeout(() => {
//       triggerPageLoadConditions(fields, initialValues);
//     }, 100);
//   }

//   // =========================================================
//   // PAGELOAD LOGIC MATRIX
//   // =========================================================
//   const triggerPageLoadConditions = (fields, currentValues) => {
//     fields.forEach((field) => {
//       const tableField = (field.tableField || field.formField || "")
//         .toString()
//         .trim()
//         .toLowerCase();
//       if (!tableField) return;

//       const hasPageLoad = conditions.some((c) => {
//         const ct = (c.ChangeType || c.changetype || "")
//           .toString()
//           .trim()
//           .toUpperCase();
//         const tf = (c.TableField || c.tableField || "")
//           .toString()
//           .trim()
//           .toLowerCase();
//         return tf === tableField && ct === "PAGELOAD";
//       });

//       if (!hasPageLoad) return;

//       const fieldKey =
//         (field.tableField || "").toString().trim() !== ""
//           ? field.tableField.toString()
//           : field.formField || "Unnamed";

//       const resolvedValue =
//         getValueFromMainTables(tableField) || currentValues[fieldKey] || "";
//       if (!resolvedValue) return;

//       setTimeout(() => {
//         handleFieldChange(field, resolvedValue, currentValues);
//       }, 100);
//     });
//   };

//   // =========================================================
//   // INTERACTIVE EVENT HANDLERS & RE-CALCULATORS
//   // =========================================================
//   const _calculateTotalPrice = (currentValues) => {
//     const priceText = currentValues["Price"] || "0";
//     const qtyText = currentValues["QuantityRequested"] || "0";

//     const price = parseFloat(priceText) || 0;
//     const qty = parseFloat(qtyText) || 0;
//     const total = price * qty;

//     currentValues["TotalPrice"] = total.toFixed(2);
//   };

//   async function handleFieldChange(field, value, overrideValues = null) {
//     const fieldKey =
//       (field.tableField || "").toString().trim() !== ""
//         ? field.tableField.toString()
//         : field.formField || "Unnamed";

//     const nextValues = { ...(overrideValues || formValues) };

//     if (value instanceof File) {
//       setUploadedFiles((prev) => ({
//         ...prev,
//         [fieldKey]: { file: value, docType: field.docType },
//       }));
//       nextValues[fieldKey] = value.name;
//       setFormValues(nextValues);
//       return;
//     }

//     nextValues[fieldKey] = value;
//     setErrors((prev) => ({ ...prev, [fieldKey]: "" }));

//     // Real-time Calculation Multiplier Overrides (Matches Dart logic)
//     if (fieldKey === "QuantityRequested" || fieldKey === "Price") {
//       _calculateTotalPrice(nextValues);
//     }

//     setFormValues(nextValues);

//     const tableField = (field.tableField || field.formField || "")
//       .toString()
//       .trim()
//       .toLowerCase();
//     if (!tableField) return;

//     if (processingFieldsRef.current.has(tableField)) return;
//     processingFieldsRef.current.add(tableField);

//     try {
//       const processId = (
//         menuDetails?.process ||
//         menuDetails?.processId ||
//         ""
//       ).toString();
//       const matchedConditions = conditions.filter(
//         (c) =>
//           (c.TableField || c.tableField || "")
//             .toString()
//             .toLowerCase()
//             .trim() === tableField,
//       );

//       for (const cond of matchedConditions) {
//         const changeType = (cond.ChangeType || cond.changetype || "")
//           .toString()
//           .toUpperCase();

//         if (changeType === "LOAD" || changeType === "PAGELOAD") {
//           const updates = await handleOnChange(
//             processId,
//             field.tableField,
//             value,
//           );
//           if (updates) applyFieldUpdates(updates, nextValues);
//         }

//         if (changeType === "RELOAD" || changeType === "PAGERELOAD") {
//           const filterKey =
//             (cond.ddFilterField1 || "")
//               .split("=")
//               .pop()
//               ?.replace("formfield.", "")
//               ?.trim() || "";
//           const queryParams = {
//             processId,
//             changedField: field.tableField,
//             ddTableField: cond.ddTableField,
//             ddFilterField1: cond.ddFilterField1,
//             [filterKey]: value,
//           };

//           const newOptions = await handleReload(queryParams);
//           if (newOptions) {
//             setDropdownMap((prev) => ({
//               ...prev,
//               [cond.To_TableField]: newOptions,
//             }));
//             const targetFieldConfig = visibleFields.find(
//               (f) => f.tableField === cond.To_TableField,
//             );
//             if (
//               targetFieldConfig &&
//               !newOptions.includes(nextValues[targetFieldConfig.tableField])
//             ) {
//               setFormValues((prev) => ({
//                 ...prev,
//                 [targetFieldConfig.tableField]: "",
//               }));
//             }
//           }
//         }

//         // ✅ SubProcessMainPage Parity Implementation
//         if (changeType === "ENABLE" || changeType === "DISABLE") {
//           const effects = await fetchFieldEffects(
//             processId,
//             value,
//             field.tableField,
//           );
//           if (effects) {
//             await applyFieldEffects(effects, nextValues);
//           }
//         }
//       }
//     } catch (err) {
//       console.error("Dependency mutation fault execution caught:", err);
//     }
//     {
//       processingFieldsRef.current.delete(tableField);
//     }
//   }

//   function applyFieldUpdates(updates, currentValues) {
//     let componentList = updates?.components ? updates.components : [updates];
//     setFormValues((prev) => {
//       const nextValues = { ...prev, ...currentValues };
//       componentList.forEach((component) => {
//         if (!component || typeof component !== "object") return;

//         let targetTableField = null;
//         let extractedValue = null;
//         let enabledState = component.enabled?.toString().trim().toLowerCase();

//         for (let [key, val] of Object.entries(component)) {
//           if (key !== "executeOnPageLoad" && key !== "enabled") {
//             targetTableField = key;
//             extractedValue = val;
//             break;
//           }
//         }

//         if (!targetTableField) return;

//         const targetFieldConfig = visibleFields.find(
//           (f) => f.tableField === targetTableField,
//         );
//         if (targetFieldConfig) {
//           if (enabledState === "disable") targetFieldConfig.type = "D";
//           if (enabledState === "enable") targetFieldConfig.type = "E";

//           if (extractedValue !== null) {
//             nextValues[targetTableField] = extractedValue.toString().trim();
//           }
//         }
//       });

//       // Synchronize auto-calculated properties immediately following downstream dependency updates
//       if (nextValues["QuantityRequested"] || nextValues["Price"]) {
//         _calculateTotalPrice(nextValues);
//       }
//       return nextValues;
//     });
//   }

//   async function applyFieldEffects(effects, currentValues) {
//     let fieldsConfigChanged = false;
//     const nextValues = { ...formValues, ...currentValues };

//     for (const effect of effects) {
//       const targetField = effect.To_TableField?.toString();
//       const changeType = effect.ChangeType?.toString().toUpperCase();
//       if (!targetField || !changeType) continue;

//       const targetFieldConfig = visibleFields.find(
//         (f) => f.tableField === targetField,
//       );
//       if (!targetFieldConfig) continue;

//       if (changeType === "ENABLE" || changeType === "DISABLE") {
//         const nextType = changeType === "ENABLE" ? "E" : "D";
//         if (targetFieldConfig.type !== nextType) {
//           targetFieldConfig.type = nextType;
//           fieldsConfigChanged = true;
//         }
//       } else if (changeType === "VALUE") {
//         const replacementValue = effect.To_TableFieldValue?.toString() ?? "";
//         if (nextValues[targetField] !== replacementValue) {
//           nextValues[targetField] = replacementValue;
//           await handleFieldChange(
//             targetFieldConfig,
//             replacementValue,
//             nextValues,
//           );
//         }

//         const loadEnableDisable =
//           effect.LoadEnableDisable?.toString().toLowerCase() || "";
//         if (loadEnableDisable === "disable" && targetFieldConfig.type !== "D") {
//           targetFieldConfig.type = "D";
//           fieldsConfigChanged = true;
//         } else if (
//           loadEnableDisable === "enable" &&
//           targetFieldConfig.type !== "E"
//         ) {
//           targetFieldConfig.type = "E";
//           fieldsConfigChanged = true;
//         }
//       }
//     }

//     if (fieldsConfigChanged) setVisibleFields([...visibleFields]);
//     setFormValues(nextValues);
//   }

//   // =========================================================
//   // TRANSACTION SUBMISSION ENGINE
//   // =========================================================
//   const validateForm = () => {
//     const newErrors = {};
//     let isValid = true;

//     visibleFields.forEach((field) => {
//       const fieldKey =
//         (field.tableField || "").toString().trim() !== ""
//           ? field.tableField.toString()
//           : field.formField || "Unnamed";

//       const mandatory = field.mandatory?.toUpperCase() === "Y";
//       const value = (formValues[fieldKey] || "").toString().trim();
//       const error = validateValue(field, value);

//       if (mandatory && !value) {
//         newErrors[fieldKey] = "This field is required";
//         isValid = false;
//       }
//       // 🎯 THE INTEGRATION FIX: Evaluate relational constraints using our shared helper
//       else if (value && !evaluateMetadataValidation(field, value, formValues)) {
//         newErrors[fieldKey] =
//           field.errorMessage || `Validation rule (${field.validation}) failed.`;
//         isValid = false;
//       } else if (error) {
//         newErrors[fieldKey] = error;
//         isValid = false;
//       }
//     });

//     setErrors(newErrors);
//     return isValid;
//   };

//   // const submitForm = async () => {
//   //   if (!validateForm()) {
//   //     toast.error("Please fill all mandatory fields.");
//   //     return;
//   //   }

//   //   setIsSubmitting(true);
//   //   let wptPrimeEmp = null;
//   //   let tableNames = [];
//   //   const values = {};

//   //   // Dynamic insertion parameter collector
//   //   const aggregatedThirdPartyPayload = {};

//   //   try {
//   //     const processId = (
//   //       menuDetails?.process ||
//   //       menuDetails?.processId ||
//   //       ""
//   //     ).toString();
//   //     const workflowId = (
//   //       menuDetails?.workflow ||
//   //       menuDetails?.workflowId ||
//   //       ""
//   //     ).toString();
//   //     const userContext = getUserContext();

//   //     if (processId) tableNames = await getTableByProcess(processId);
//   //     if (!tableNames || tableNames.length === 0) tableNames = ["DefaultTable"];

//   //     visibleFields.forEach((field) => {
//   //       if ((field.inputKey1Name || "N") === "Y") return;

//   //       const fieldKey =
//   //         (field.tableField || "").toString().trim() !== ""
//   //           ? field.tableField.toString()
//   //           : field.formField || "Unnamed";

//   //       const rawValue = (formValues[fieldKey] || "")
//   //         .toString()
//   //         .trim()
//   //         .split("##")[0];
//   //       const fieldName = String(field.tableField || field.formField).replace(
//   //         /\s+/g,
//   //         "",
//   //       );
//   //       values[fieldName] = parseValue(field.dataType, rawValue);
//   //     });

//   //     // Inject parent primary key mappings explicitly matching parameter bindings
//   //     const passedPkLabel = menuDetails?.passed_pk_label;
//   //     const passedPkValue = menuDetails?.passed_pk_value;
//   //     if (
//   //       passedPkLabel &&
//   //       passedPkValue !== undefined &&
//   //       passedPkValue !== null
//   //     ) {
//   //       const normalizedKey = passedPkLabel.replace(/\s+/g, "");
//   //       values[normalizedKey] = !isNaN(Number(passedPkValue))
//   //         ? Number(passedPkValue)
//   //         : passedPkValue;
//   //     }

//   //     const rulesResponse = await evaluateRules(processId, workflowId, values);
//   //     const validationFailed = rulesResponse?.find(
//   //       (r) => r?.businessRuleId === "VALIDATION_FAILED",
//   //     );
//   //     if (validationFailed) {
//   //       toast.error(
//   //         validationFailed?.nextProcessId ||
//   //           "Validation failed via rule configuration logic.",
//   //       );
//   //       setIsSubmitting(false);
//   //       return;
//   //     }

//   //     let responseBody = null;
//   //     for (const currentTable of tableNames) {
//   //       if (currentTable.toLowerCase() === "documentmaster") continue;

//   //       // Dynamic Multi-Table Record Accumulator (Matches your exact required structural logic update)
//   //       const response = await submitDynamicInsert(currentTable, values);
//   //       responseBody = response;

//   //       if (
//   //         response?.insertedData &&
//   //         typeof response.insertedData === "object"
//   //       ) {
//   //         Object.assign(aggregatedThirdPartyPayload, response.insertedData);
//   //       }
//   //     }

//   //     if (responseBody?.status === "failure") {
//   //       throw new Error(
//   //         responseBody?.message ||
//   //           "Server returned downstream process failures",
//   //       );
//   //     }

//   //     const generatedId =
//   //       responseBody?.insertedData?.generatedId ||
//   //       aggregatedThirdPartyPayload?.generatedId;
//   //     if (!generatedId)
//   //       throw new Error(
//   //         "Primary logging generation reference key dropped by core instance.",
//   //       );

//   //     // Asynchronous document media attachments handling loop
//   //     for (const key of Object.keys(uploadedFiles)) {
//   //       const fileData = uploadedFiles[key];
//   //       await uploadDocument({
//   //         primaryKey: generatedId,
//   //         docType: fileData.docType,
//   //         file: fileData.file,
//   //         employeeId: userContext.fullName,
//   //       });
//   //     }

//   //     // Workflow routing calculations
//   //     let inputKey1 = null;
//   //     const workflowField = visibleFields.find(
//   //       (f) => String(f.inputKey1Name || "").toUpperCase() === "Y",
//   //     );
//   //     if (workflowField) inputKey1 = workflowField.tableField;
//   //     if (!inputKey1 && formBundleData?.primaryKeys?.length) {
//   //       inputKey1 = formBundleData.primaryKeys[0].split(":")[0];
//   //     }
//   //     inputKey1 ??= passedPkLabel;
//   //     // 🔥 EXTRACT INPUT KEY 2 AND 3
//   //     let inputKey2 = null;
//   //     let inputKey2Name = null;
//   //     const inputKey2Field = visibleFields.find(
//   //       (f) => String(f.inputKey2Name || "").toUpperCase() === "Y",
//   //     );
//   //     if (inputKey2Field) {
//   //       inputKey2Name = inputKey2Field.formField;
//   //       inputKey2 = inputKey2Field.tableField;
//   //     }

//   //     let inputKey3 = null;
//   //     let inputKey3Name = null;
//   //     const inputKey3Field = visibleFields.find(
//   //       (f) => String(f.inputKey3Name || "").toUpperCase() === "Y",
//   //     );
//   //     if (inputKey3Field) {
//   //       inputKey3Name = inputKey3Field.formField;
//   //       inputKey3 = inputKey3Field.tableField;
//   //     }

//   //     // 🔥 RESOLVE VALUES FOR INPUT KEY 2 AND 3
//   //     let inputValue2 = null;
//   //     let inputValue3 = null;

//   //     // PRIORITY 1: Extract from API response (insertedData)
//   //     if (responseBody?.insertedData) {
//   //       const insertedData = responseBody.insertedData;

//   //       if (inputKey2 && insertedData[inputKey2]) {
//   //         inputValue2 = insertedData[inputKey2];
//   //       } else if (inputKey2) {
//   //         // Case-insensitive match
//   //         const matchingKey = Object.keys(insertedData).find(
//   //           (k) => k.toLowerCase() === inputKey2.toLowerCase(),
//   //         );
//   //         if (matchingKey) inputValue2 = insertedData[matchingKey];
//   //       }

//   //       if (inputKey3 && insertedData[inputKey3]) {
//   //         inputValue3 = insertedData[inputKey3];
//   //       } else if (inputKey3) {
//   //         const matchingKey = Object.keys(insertedData).find(
//   //           (k) => k.toLowerCase() === inputKey3.toLowerCase(),
//   //         );
//   //         if (matchingKey) inputValue3 = insertedData[matchingKey];
//   //       }
//   //     }

//   //     // PRIORITY 2: Fallback to formBundleData
//   //     if (!inputValue2 && formBundleData?.primaryKeys?.length > 1) {
//   //       const secondKey = formBundleData.primaryKeys[1].toString();
//   //       const parts = secondKey.split(":");
//   //       if (parts.length > 1) inputValue2 = parts[1];
//   //     }

//   //     if (!inputValue3 && formBundleData?.primaryKeys?.length > 2) {
//   //       const thirdKey = formBundleData.primaryKeys[2].toString();
//   //       const parts = thirdKey.split(":");
//   //       if (parts.length > 1) inputValue3 = parts[1];
//   //     }

//   //     // PRIORITY 3: Fallback to menuDetails
//   //     inputValue2 ??= menuDetails?.passed_pk_value2;
//   //     inputValue3 ??= menuDetails?.passed_pk_value3;
//   //     let inputValue1 = formBundleData?.primaryKeys?.length
//   //       ? formBundleData.primaryKeys[0].split(":")[1]
//   //       : passedPkValue || generatedId;

//   //     let nextProcessId = rulesResponse
//   //       ?.find((r) => r?.nextProcessId)
//   //       ?.nextProcessId?.toString();
//   //     wptPrimeEmp = await getPrimeResponsibleEmployee({
//   //       employee: userContext.username,
//   //       dim1: userContext.dimension1,
//   //       dim2: userContext.dimension2,
//   //       dim3: userContext.dimension3,
//   //       processId: nextProcessId || processId,
//   //       workflowId,
//   //     });

//   //     const openedAsNextForm = menuDetails?.isNextForm === true;
//   //     if (workflowId && inputKey1) {
//   //       if (!openedAsNextForm) {
//   //         await insertWorkflowTracking({
//   //           inputKey1Name: workflowField?.formField || inputKey1,
//   //           primaryKey: generatedId,
//   //           workflowId,
//   //           username: userContext.username,
//   //         });
//   //       }

//   //       const nextProcessIds = rulesResponse
//   //         ?.filter((r) => r?.nextProcessId)
//   //         ?.map((r) => r.nextProcessId);
//   //       await processWorkflowAction({
//   //         workflowId,
//   //         processId,
//   //         primaryKey: parseInt(inputValue1, 10) || generatedId,
//   //         inputKey1,
//   //         inputKey2: inputKey2,
//   //         primaryKey2: inputValue2,
//   //         inputKey3: inputKey3,
//   //         primaryKey3: inputValue3,
//   //         nextProcessIds: nextProcessIds?.join(","),
//   //         wptPrimeEmp,
//   //         username: userContext.username,
//   //         dim1: userContext.dimension1,
//   //         dim2: userContext.dimension2,
//   //         dim3: userContext.dimension3,
//   //       });
//   //     }

//   //     // Execute combined Third-Party API Call with your dynamic multi-table aggregated payload map
//   //     try {
//   //       await callThirdPartyAPI(processId, aggregatedThirdPartyPayload);
//   //     } catch (e) {
//   //       console.warn(
//   //         "Third-Party operational hook exception safely bypassed:",
//   //         e,
//   //       );
//   //     }

//   //     await callWorkflowCompleteApi({
//   //       processId,
//   //       primaryKey: parseInt(inputValue1, 10) || generatedId,
//   //       inputKey1,
//   //       username: userContext.username,
//   //     });

//   //     toast.success("Record added successfully");
//   //     setTimeout(() => navigate(-1), 500);
//   //   } catch (e) {
//   //     console.error(e);
//   //     toast.error(e?.message || "Error processing form data submission.");
//   //   } finally {
//   //     setIsSubmitting(false);
//   //   }
//   // };

//   // =========================================================
//   // VIEW DOM TREE
//   // =========================================================
  
//   // src/pages/SubProcessMainPage/SubProcessMainPage.jsx

// const submitForm = async () => {
//   // ==================================================
//   // 1. Reset and Run Validations
//   // ==================================================
//   const newErrors = {};
//   let hasError = false;
//   let customValidationMessage = null;

//   visibleFields.forEach((field) => {
//     const label = field.formField || '';
//     const mandatory = (field.mandatory?.toString().toUpperCase() === 'Y');
//     const fieldKey = (field.tableField || '').toString().trim() !== ''
//       ? field.tableField.toString()
//       : (field.formField || 'Unnamed');
    
//     const value = (formValues[fieldKey] || '').toString().trim();

//     if (mandatory && !value) {
//       newErrors[fieldKey] = 'This field is required';
//       hasError = true;
//     } else if (value && !evaluateMetadataValidation(field, value, formValues)) {
//       newErrors[fieldKey] = field.errorMessage || `Validation rule (${field.validation}) failed.`;
//       hasError = true;
//       customValidationMessage = field.errorMessage || `Validation rule (${field.validation}) failed for '${label}'.`;
//     } else {
//       newErrors[fieldKey] = '';
//     }
//   });

//   setErrors(newErrors);

//   if (hasError) {
//     toast.error(customValidationMessage || "Please check form values and try again.");
//     return;
//   }

//   // ==================================================
//   // 2. Start Submission Process
//   // ==================================================
//   setIsSubmitting(true);
//   let wptPrimeEmp = null;
//   let tableNames = [];
//   const values = {};
//   const aggregatedThirdPartyPayload = {};
//   const allFields = formData?.Fields || [];

//   try {
//     const processId = (menuDetails?.process || menuDetails?.processId || "").toString();
//     const workflowId = (menuDetails?.workflow || menuDetails?.workflowId || "").toString();
//     const userContext = getUserContext();

//     // 3. Resolve Target Table Configurations
//     if (processId) {
//       tableNames = await getTableByProcess(processId);
//     }
//     if (!tableNames || tableNames.length === 0) {
//       tableNames = ["DefaultTable"];
//     }
//     console.log("📋 TABLES FOUND FOR PROCESS MAP:", tableNames);

//     // 4. Collect Values from UI Controllers
//     console.log("➡ Building form values payload snapshot...");
//     visibleFields.forEach((field) => {
//       if ((field.inputKey1Name || 'N') === 'Y') return;

//       const fieldKey = (field.tableField || '').toString().trim() !== ''
//         ? field.tableField.toString()
//         : (field.formField || 'Unnamed');

//       const rawValue = (formValues[fieldKey] || '')
//         .toString()
//         .trim()
//         .split('##')[0];
//       const dataType = (field.dataType || '').toLowerCase();

//       // Date Validation Boundary Checks
//       if (dataType === 'date' && !validateDateOnSubmit(rawValue, field.validation)) {
//         toast.error(field.errorMessage || 'Invalid date format constraint matching.');
//         setIsSubmitting(false);
//         return;
//       }

//       const parsedValue = parseValue(field.dataType, rawValue);
//       const fieldName = String(field.tableField || field.formField).replace(/\s+/g, '');
//       values[fieldName] = parsedValue;
//     });

//     // 5. Inject Primary Key from Previous Navigation Context State
//     console.log("🔍 Evaluating primary navigation transit key injection...");
//     const passedPkLabel = menuDetails?.passed_pk_label?.toString();
//     const passedPkValue = menuDetails?.passed_pk_value;

//     if (passedPkLabel && passedPkLabel.trim() !== '' && passedPkValue !== null && passedPkValue !== undefined) {
//       const normalizedKey = passedPkLabel.replace(/\s+/g, '');
//       const finalValue = !isNaN(Number(passedPkValue)) ? Number(passedPkValue) : passedPkValue;
//       values[normalizedKey] = finalValue;
//       console.log(`📥 Injected Transit Parent PK: ${normalizedKey} = ${finalValue}`);
//     }

//     // 6. Evaluate Pre-Commit Business Rules
//     let rulesResponse = [];
//     try {
//       rulesResponse = await evaluateRules(processId, workflowId, values);
//     } catch (err) {
//       console.warn("Rules processing exception caught:", err);
//     }

//     const validationFailed = rulesResponse?.find((r) => r?.businessRuleId === "VALIDATION_FAILED");
//     if (validationFailed) {
//       toast.error(validationFailed?.nextProcessId || 'Validation failed via rule configuration logic.');
//       setIsSubmitting(false);
//       return;
//     }

//     // ==================================================
//     // 7. Submit to Dynamic Insert API (Aggregated Collection)
//     // ==================================================
//     console.log("➡ [API 1] Calling submitDynamicInsert for all sequence table records...");
//     let responseBody = null;

//     for (const currentTable of tableNames) {
//       if (currentTable.toLowerCase() === "documentmaster") {
//         console.log("📎 Delaying attachment mapping validation block for: DocumentMaster");
//         continue;
//       }

//       console.log(`🚀 INSERTING INTO STORAGE MATRIX TABLE => ${currentTable}`);
//       const response = await submitDynamicInsert(currentTable, values);
//       responseBody = response;
//       console.log(`📥 Full response from ${currentTable}:`, response);

//       // ✅ STEP 1: Merge insertedData (contains all field values)
//       if (response?.insertedData && typeof response.insertedData === 'object') {
//         const insertedMap = response.insertedData;
//         console.log(`📥 Merging insertedData from ${currentTable}:`, insertedMap);
        
//         Object.entries(insertedMap).forEach(([key, value]) => {
//           // ✅ ALWAYS merge - keep all values including empty strings
//           aggregatedThirdPartyPayload[key] = value;
//           console.log(`   → Merged insertedData ${key} = '${value}'`);
//         });
//       }

//       // ✅ STEP 2: Merge primaryKeys (contains the key values like IncidentID, WhyID)
//       if (response?.primaryKeys) {
//         if (typeof response.primaryKeys === 'object' && !Array.isArray(response.primaryKeys)) {
//           const primaryKeys = response.primaryKeys;
//           console.log(`📥 Merging primaryKeys (Object) from ${currentTable}:`, primaryKeys);
          
//           Object.entries(primaryKeys).forEach(([key, value]) => {
//             // ✅ ALWAYS merge primaryKeys - they contain the key values!
//             aggregatedThirdPartyPayload[key] = value;
//             console.log(`   → Merged primaryKey ${key} = '${value}'`);
//           });
//         } else if (Array.isArray(response.primaryKeys)) {
//           const primaryKeysList = response.primaryKeys;
//           console.log(`📥 Merging primaryKeys (Array) from ${currentTable}:`, primaryKeysList);
          
//           primaryKeysList.forEach((item) => {
//             if (typeof item === 'string' && item.includes(':')) {
//               const parts = item.split(':');
//               if (parts.length === 2) {
//                 const key = parts[0];
//                 const value = parts[1];
//                 aggregatedThirdPartyPayload[key] = value;
//                 console.log(`   → Merged primaryKey ${key} = '${value}' from list`);
//               }
//             }
//           });
//         }
//       }

//       console.log(`📦 aggregatedThirdPartyPayload after ${currentTable}:`, aggregatedThirdPartyPayload);
//     }

//     if (responseBody?.status === "failure") {
//       throw new Error(responseBody?.message || "Backend returned data transaction layout mutation error");
//     }

//     const generatedId = responseBody?.insertedData?.generatedId || aggregatedThirdPartyPayload?.generatedId;
//     if (!generatedId) {
//       throw new Error("Primary key not generated from active context endpoint layout.");
//     }

//     // 8. Handle Document Media Storage Mapping Streams
//     for (const key of Object.keys(uploadedFiles)) {
//       const fileData = uploadedFiles[key];
//       await uploadDocument({
//         primaryKey: generatedId,
//         docType: fileData.docType,
//         file: fileData.file,
//         employeeId: userContext.fullName,
//       });
//     }

//     // 🔥 EXTRACT ALL INPUT KEYS (1, 2, and 3)
//     const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || 'N') === 'Y') || {};
//     const inputKey1Name = inputKey1Field.formField || null;
//     let inputKey1 = inputKey1Field.tableField || null;

//     // Extract inputKey2
//     let inputKey2 = null;
//     let inputKey2Name = null;
//     try {
//       const inputKey2Field = allFields.find((f) => (f.inputKey2Name?.toString().toUpperCase() === 'Y'));
//       if (inputKey2Field) {
//         inputKey2Name = inputKey2Field.formField;
//         inputKey2 = inputKey2Field.tableField?.toString() || null;
//       }
//     } catch (_) {
//       inputKey2 = null;
//     }

//     // Extract inputKey3
//     let inputKey3 = null;
//     let inputKey3Name = null;
//     try {
//       const inputKey3Field = allFields.find((f) => (f.inputKey3Name?.toString().toUpperCase() === 'Y'));
//       if (inputKey3Field) {
//         inputKey3Name = inputKey3Field.formField;
//         inputKey3 = inputKey3Field.tableField?.toString() || null;
//       }
//     } catch (_) {
//       inputKey3 = null;
//     }

//     // ✅ FIX: Extract values from aggregatedThirdPartyPayload (which has ALL merged data from ALL submit APIs)
//     let inputValue2 = null;
//     let inputValue3 = null;

//     if (inputKey2 && inputKey2.trim() !== '') {
//       // Try to get from aggregatedThirdPartyPayload (combined response of ALL tables)
//       if (aggregatedThirdPartyPayload.hasOwnProperty(inputKey2)) {
//         inputValue2 = aggregatedThirdPartyPayload[inputKey2];
//         console.log(`✅ Extracted ${inputKey2} from aggregated payload: ${inputValue2}`);
//       } else {
//         // Try case-insensitive match
//         const matchingKey = Object.keys(aggregatedThirdPartyPayload).find(
//           (k) => k.toLowerCase() === inputKey2.toLowerCase()
//         );
//         if (matchingKey) {
//           inputValue2 = aggregatedThirdPartyPayload[matchingKey];
//           console.log(`✅ Extracted ${matchingKey} (case-insensitive) from aggregated payload: ${inputValue2}`);
//         }
//       }

//       // If still not found, try formBundleData
//       if (inputValue2 === null || inputValue2 === undefined) {
//         if (formBundleData?.primaryKeys?.length > 1) {
//           const secondKey = formBundleData.primaryKeys[1].toString();
//           const parts = secondKey.split(':');
//           if (parts.length > 1) {
//             inputValue2 = parts[1];
//             console.log(`📥 Extracted inputKey2 from formBundleData: ${inputValue2}`);
//           }
//         }
//       }

//       // Finally, fallback to menuDetails
//       if (inputValue2 === null || inputValue2 === undefined) {
//         inputValue2 = menuDetails?.passed_pk_value2;
//       }
//     }

//     if (inputKey3 && inputKey3.trim() !== '') {
//       // Try to get from aggregatedThirdPartyPayload (combined response of ALL tables)
//       if (aggregatedThirdPartyPayload.hasOwnProperty(inputKey3)) {
//         inputValue3 = aggregatedThirdPartyPayload[inputKey3];
//         console.log(`✅ Extracted ${inputKey3} from aggregated payload: ${inputValue3}`);
//       } else {
//         // Try case-insensitive match
//         const matchingKey = Object.keys(aggregatedThirdPartyPayload).find(
//           (k) => k.toLowerCase() === inputKey3.toLowerCase()
//         );
//         if (matchingKey) {
//           inputValue3 = aggregatedThirdPartyPayload[matchingKey];
//           console.log(`✅ Extracted ${matchingKey} (case-insensitive) from aggregated payload: ${inputValue3}`);
//         }
//       }

//       if (inputValue3 === null || inputValue3 === undefined) {
//         if (formBundleData?.primaryKeys?.length > 2) {
//           const thirdKey = formBundleData.primaryKeys[2].toString();
//           const parts = thirdKey.split(':');
//           if (parts.length > 1) {
//             inputValue3 = parts[1];
//             console.log(`📥 Extracted inputKey3 from formBundleData: ${inputValue3}`);
//           }
//         }
//       }
//       inputValue3 ??= menuDetails?.passed_pk_value3;
//     }

//     console.log(`🔑 Final values - inputKey2: ${inputKey2} = ${inputValue2}`);
//     console.log(`🔑 Final values - inputKey3: ${inputKey3} = ${inputValue3}`);

//     const openedAsNextForm = menuDetails?.isNextForm === true;

//     // Insert workflow tracking
//     if (workflowId && workflowId.trim() !== '' && inputKey1Name) {
//       if (!openedAsNextForm) {
//         try {
//           console.log("➡ [SubProcess Sync] Calling insertWorkflowTracking...");
//           await insertWorkflowTracking({
//             inputKey1Name: inputKey1Name,
//             primaryKey: generatedId,
//             workflowId: workflowId,
//             username: userContext.username,
//           });
//         } catch (e) {
//           console.warn("⚠️ insertWorkflowTracking bypassed safely:", e);
//         }
//       }
//     }

//     // 9. Process Asynchronous Workflow Action Boundaries
//     if (!inputKey1 || inputKey1.trim() === '') {
//       if (formBundleData?.primaryKeys?.length > 0) {
//         inputKey1 = formBundleData.primaryKeys[0].toString().split(':')[0];
//       }
//     }
//     inputKey1 ??= menuDetails?.passed_pk_label?.toString();
//     let inputValue1 = menuDetails?.passed_pk_value ?? generatedId;

//     let nextProcessId = null;
//     if (rulesResponse && rulesResponse.length > 0) {
//       const found = rulesResponse.find(
//         (e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== ''
//       );
//       if (found) {
//         nextProcessId = found.nextProcessId?.toString();
//       }
//     }

//     try {
//       console.log("➡ [API PRIM] Fetching operational group responsibilities...");
//       const primeEmpResponse = await getPrimeResponsibleEmployee({
//         employee: userContext.username,
//         dim1: userContext.dimension1,
//         dim2: userContext.dimension2,
//         dim3: userContext.dimension3,
//         processId: nextProcessId || processId,
//         workflowId: workflowId,
//       });
//       wptPrimeEmp = primeEmpResponse?.toString() || null;
//     } catch (e) {
//       console.warn("⚠️ Prime verification skipped:", e);
//     }

//     if (workflowId && workflowId.trim() !== '' && inputKey1) {
//       const nextProcessIds = rulesResponse
//         ?.filter((e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== '')
//         ?.map((e) => e.nextProcessId.toString())
//         ?.join(',') || '';

//       await processWorkflowAction({
//         workflowId,
//         processId,
//         primaryKey: parseInt(inputValue1, 10) || generatedId,
//         inputKey1,
//         inputKey2: inputKey2,
//         primaryKey2: inputValue2,
//         inputKey3: inputKey3,
//         primaryKey3: inputValue3,
//         nextProcessIds: nextProcessIds || null,
//         wptPrimeEmp,
//         username: userContext.username,
//         dim1: userContext.dimension1,
//         dim2: userContext.dimension2,
//         dim3: userContext.dimension3,
//       });
//     }

//     // ==================================================
//     // 10. Execute Combined Third-Party API Call
//     // ==================================================
//     console.log("➡ [Step 10] Calling External Workflow Complete API with combined table payload responses...");
//     console.log("📦 FINAL aggregatedThirdPartyPayload:", aggregatedThirdPartyPayload);

//     try {
//       const thirdPartyResponse = await callThirdPartyAPI(processId, aggregatedThirdPartyPayload);
//       console.log("✅ Third-Party API Success:", thirdPartyResponse);
//     } catch (e) {
//       console.warn("⚠️ Third-Party endpoint execution bypassed safely:", e);
//     }

//     // 11. Sync Global Workflow State Coordinates
//     await callWorkflowCompleteApi({
//       processId,
//       primaryKey: parseInt(inputValue1, 10) || generatedId,
//       inputKey1,
//       username: userContext.username,
//     });

//     toast.success("✅ Record added successfully");
    
//     // Refresh parent data
//     if (onRefresh) await onRefresh();
//     if (onWorkflowRefresh) await onWorkflowRefresh();
    
//     setTimeout(() => navigate(-1), 500);
//   } catch (error) {
//     console.error("🔥 Submission Exception Caught:", error);
//     toast.error(`❌ Error: ${error.message || "Something went wrong"}`);
//   } finally {
//     setIsSubmitting(false);
//   }
// };
//   return (
//     <div className="subprocess-page">
//       <div className="subprocess-container">
//         {Object.entries(groupedFields).map(([section, fields]) => {
//           const isDefault = section === "DEFAULT" || !section.trim();

//           // 1️⃣ Handle Default Section (Fields without a specific group header boundary)
//           if (isDefault) {
//             return (
//               <div key="SECTION_DEFAULT_WRAPPER" className="default-section">
//                 <div className="section-fields-grid">
//                   {fields.map((field) => {
//                     const fieldKey =
//                       (field.tableField || "").toString().trim() !== ""
//                         ? field.tableField.toString()
//                         : field.formField || "Unnamed";

//                     return (
//                       <DropdownWrapper
//                         key={`field_def_${fieldKey}`}
//                         field={field}
//                         value={formValues[fieldKey] || ""}
//                         showError={!!errors[fieldKey]}
//                         errorText={errors[fieldKey]}
//                         reloadOptions={dropdownMap[fieldKey] || []}
//                         buildContextualPayload={() =>
//                           buildContextualPayload(formValues)
//                         }
//                         onChange={(filteredValue) =>
//                           handleFieldChange(field, filteredValue)
//                         }
//                       />
//                     );
//                   })}
//                 </div>
//               </div>
//             );
//           }

//           // 2️⃣ Handle Grouped Accordion Sections using native collapsible layout controls
//           return (
//             <details
//               className="section-card"
//               key={`section_card_${section}`}
//               open
//             >
//               <summary className="section-header-bar">
//                 <span className="section-title-text">{section}</span>
//               </summary>

//               <div className="dev-body section-fields-grid">
//                 {fields.map((field) => {
//                   const fieldKey =
//                     (field.tableField || "").toString().trim() !== ""
//                       ? field.tableField.toString()
//                       : field.formField || "Unnamed";

//                   return (
//                     <DropdownWrapper
//                       key={`field_card_${fieldKey}`}
//                       field={field}
//                       value={formValues[fieldKey] || ""}
//                       showError={!!errors[fieldKey]}
//                       errorText={errors[fieldKey]}
//                       reloadOptions={dropdownMap[fieldKey] || []}
//                       buildContextualPayload={() =>
//                         buildContextualPayload(formValues)
//                       }
//                       onChange={(filteredValue) =>
//                         handleFieldChange(field, filteredValue)
//                       }
//                     />
//                   );
//                 })}
//               </div>
//             </details>
//           );
//         })}

//         {/* Form Submission Button Call Controls */}
//         <button
//           className="submit-btn"
//           disabled={isSubmitting}
//           onClick={submitForm}
//         >
//           {isSubmitting ? "Submitting..." : "Submit"}
//         </button>
//       </div>
//     </div>
//   );
// }

// // =========================================================
// // 🎯 DECOUPLED ASYNC FUTUREBUILDER-STYLE FIELD WRAPPER
// // =========================================================
// function DropdownWrapper({
//   field,
//   value,
//   showError,
//   errorText,
//   reloadOptions,
//   buildContextualPayload,
//   onChange,
// }) {
//   const [dynamicOptions, setDynamicOptions] = useState([]);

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
//       showError={showError}
//       errorText={errorText}
//       reloadOptions={dynamicOptions}
//       onChange={onChange}
//     />
//   );
// }

















// src/pages/SubProcessMainPage/SubProcessMainPage.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import './SubProcessMainPage.css';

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
  callWorkflowCompleteApi,
  getPrimeResponsibleEmployee,
  getUserContext,
  getTableByProcess,
} from '../../services/entryService';

import {
  validateValue,
  parseValue,
  validateDateOnSubmit,
  evaluateMetadataValidation,
} from '../../utils/formValidator';

import DynamicField from '../../Forms/DynamicField';

// =========================================================
// DATE HELPER FUNCTIONS
// =========================================================
const formatDate = (date, dataType) => {
  if (!date) return '';
  const d = new Date(date);
  if (isNaN(d.getTime())) return '';
  
  if (dataType === 'datetime') {
    return d.toISOString().replace('T', ' ').substring(0, 19);
  } else if (dataType === 'time') {
    return d.toTimeString().split(' ')[0];
  } else {
    return d.toISOString().substring(0, 10);
  }
};

const convertSystemDate = (value, dataType) => {
  if (value?.toLowerCase() !== 'systemdate') return value;
  const now = new Date();
  return formatDate(now, dataType);
};

// =========================================================
// MAIN COMPONENT
// =========================================================
export default function SubProcessMainPage({
  formData = {},
  menuDetails = {},
  conditions = [],
  formBundleData = {},
  onRefresh,
  onWorkflowRefresh,
}) {
  const navigate = useNavigate();

  // =========================================================
  // CORE STATE
  // =========================================================
  const [visibleFields, setVisibleFields] = useState([]);
  const [groupedFields, setGroupedFields] = useState({});
  const [formValues, setFormValues] = useState({});
  const [errors, setErrors] = useState({});
  const [dropdownMap, setDropdownMap] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState({});
  const [readOnlyFields, setReadOnlyFields] = useState({});
  const [fieldHasError, setFieldHasError] = useState({});

  const processingFieldsRef = useRef(new Set());
  const isMounted = useRef(true);

  // =========================================================
  // MAIN PROCESS TABLE DATA EXTRACTOR
  // =========================================================
 // src/pages/SubProcessMainPage/SubProcessMainPage.jsx
// Update the getValueFromMainTables function:

const getValueFromMainTables = useCallback((tableField) => {
  const mainTables = formBundleData?.mainProcessTables;
  if (!mainTables) {
    console.log('⚠️ No mainProcessTables found');
    return null;
  }

  // 🔥 Try to find in all tables (including nested)
  for (const [tableName, tableData] of Object.entries(mainTables)) {
    if (Array.isArray(tableData)) {
      for (const row of tableData) {
        if (row && typeof row === 'object') {
          // Check exact match
          if (row[tableField] !== undefined && row[tableField] !== null) {
            console.log(`✅ Found ${tableField} in ${tableName}:`, row[tableField]);
            return row[tableField];
          }
          // Check case-insensitive match
          const matchedKey = Object.keys(row).find(
            (k) => k.toLowerCase() === tableField.toLowerCase()
          );
          if (matchedKey) {
            console.log(`✅ Found ${tableField} (case-insensitive) in ${tableName}:`, row[matchedKey]);
            return row[matchedKey];
          }
        }
      }
    }
  }
  
  console.log(`❌ ${tableField} not found in any main table`);
  return null;
}, [formBundleData]);

  // =========================================================
  // CONTEXTUAL PAYLOAD BUILDER
  // =========================================================
  const buildContextualPayload = useCallback((currentValues) => {
    const userContext = getUserContext();
    const processId = (menuDetails?.process || menuDetails?.processId || '').toString();
    const workflowId = (menuDetails?.workflow || menuDetails?.workflowId || '').toString();

    const payload = {
      dimension1: userContext.dimension1 || '',
      dimension2: userContext.dimension2 || '',
      dimension3: userContext.dimension3 || '',
      username: userContext.username || '',
      processId: processId,
      workflowId: workflowId,
    };

    let targetKeys = [];
    if (formBundleData?.primaryKeys && Array.isArray(formBundleData.primaryKeys)) {
      targetKeys = formBundleData.primaryKeys;
    } else if (menuDetails?.passed_pk_label && menuDetails?.passed_pk_value !== undefined) {
      const label = menuDetails.passed_pk_label.toString().replace(/\s+/g, '');
      targetKeys = [`${label}:${menuDetails.passed_pk_value}`];
    }

    targetKeys.forEach((entry) => {
      const pkStr = String(entry || '').trim();
      if (pkStr && pkStr.includes(':')) {
        const [keyName, keyValue] = pkStr.split(':');
        const numericValue = Number(keyValue);
        payload[keyName] = !isNaN(numericValue) ? numericValue : keyValue;
      }
    });

    return payload;
  }, [menuDetails, formBundleData]);

  // =========================================================
  // INITIALIZATION
  // =========================================================
  useEffect(() => {
    isMounted.current = true;
    return () => { isMounted.current = false; };
  }, []);

  useEffect(() => {
    if (!formData?.Fields) return;
    initializeForm();
  }, [formData, formBundleData]);
  const triggerPageLoadConditions = useCallback((fields, currentValues) => {
    fields.forEach((field) => {
      const tableField = (field.tableField || field.formField || '')
        .toString()
        .trim()
        .toLowerCase();
      if (!tableField) return;

      const hasPageLoad = conditions.some((c) => {
        const ct = (c.ChangeType || c.changetype || '').toString().trim().toUpperCase();
        const tf = (c.TableField || c.tableField || '').toString().trim().toLowerCase();
        return tf === tableField && ct === 'PAGELOAD';
      });

      if (!hasPageLoad) return;

      const fieldKey = (field.tableField || '').toString().trim() !== ''
        ? field.tableField.toString()
        : field.formField || 'Unnamed';

      const resolvedValue = getValueFromMainTables(tableField) || currentValues[fieldKey] || '';
      if (!resolvedValue) return;

      setTimeout(() => {
        handleFieldChange(field, resolvedValue, currentValues);
      }, 100);
    });
  }, [conditions, getValueFromMainTables]);
// src/pages/SubProcessMainPage/SubProcessMainPage.jsx
// Update the initializeForm function:

const initializeForm = useCallback(async () => {
  const fields = [...formData.Fields]
    .filter((field) => {
      const category = field.category ?? 'T';
      const tableField = (field.tableField || field.formField || '').toString().trim().toLowerCase();
      const formField = (field.formField || '').toString().trim();
      if (category === 'H') return false;
      if (!tableField && !formField) return false;
      return true;
    })
    .sort((a, b) => (a.sequence || 0) - (b.sequence || 0));

  console.log('📋 FIELDS FROM FORM:', fields.map(f => ({ tableField: f.tableField, formField: f.formField })));
  console.log('📋 MAIN TABLES DATA:', formBundleData?.mainProcessTables);

  // 🔥 DEBUG: Log all available fields from main tables
  const availableFields = [];
  for (const [tableName, tableData] of Object.entries(formBundleData?.mainProcessTables || {})) {
    if (Array.isArray(tableData) && tableData.length > 0) {
      const keys = Object.keys(tableData[0]);
      console.log(`📋 Available fields in ${tableName}:`, keys);
      availableFields.push(...keys);
    }
  }
  console.log('📋 ALL AVAILABLE FIELDS:', [...new Set(availableFields)]);

  // Group fields by section
  const grouped = {};
  fields.forEach((field) => {
    const section = field.divSectionHeadDesc?.toString()?.trim() || 'DEFAULT';
    if (!grouped[section]) grouped[section] = [];
    grouped[section].push(field);
  });
  setGroupedFields(grouped);

  const initialValues = {};
  const initialDropdownMap = {};
  const initialReadOnly = {};
  const userContext = getUserContext();

  for (const field of fields) {
    const fieldKey = (field.tableField || '').toString().trim() !== ''
      ? field.tableField.toString()
      : field.formField || 'Unnamed';

    const label = field.formField || '';
    const normalizedKey = label.replace(/\s+/g, '').toLowerCase();
    const dataType = (field.dataType || '').toLowerCase();
    const defaultValue = field.defaultValue?.toString()?.trim();
    const category = field.category || 'T';
    const tableField = field.tableField?.toString() || '';

    let value = '';

    // 🔥 TRY TO GET FROM MAIN TABLES
    if (tableField) {
      const apiValue = getValueFromMainTables(tableField);
      console.log(`🔍 Looking for ${tableField} in main tables:`, apiValue);
      if (apiValue !== null && apiValue.toString().trim() !== '') {
        value = apiValue.toString();
        console.log(`✅ Found value for ${tableField}: ${value}`);
      }
    }

    // 🔥 If no value from main tables, check if the field exists in any record
    if (!value && tableField) {
      const mainTables = formBundleData?.mainProcessTables;
      if (mainTables) {
        for (const [tableName, tableData] of Object.entries(mainTables)) {
          if (Array.isArray(tableData) && tableData.length > 0) {
            const firstRow = tableData[0];
            if (firstRow && typeof firstRow === 'object') {
              // Check if the field exists in this row (case-insensitive)
              const matchedKey = Object.keys(firstRow).find(
                (k) => k.toLowerCase() === tableField.toLowerCase()
              );
              if (matchedKey && firstRow[matchedKey] !== null && firstRow[matchedKey] !== undefined) {
                value = firstRow[matchedKey];
                console.log(`✅ Found ${tableField} in ${tableName} first row:`, value);
                break;
              }
            }
          }
        }
      }
    }

    // 🔥 If STILL no value, try to get from formData itself
    if (!value && formData[tableField]) {
      value = formData[tableField];
      console.log(`📌 Found ${tableField} in formData:`, value);
    }

    // If no value from main tables, try systemdate or other defaults
    if (!value) {
      const isSystemDate = defaultValue &&
        defaultValue.toLowerCase() === 'systemdate' &&
        ['date', 'datetime', 'time'].includes(dataType);

      if (isSystemDate) {
        const now = new Date();
        if (dataType === 'datetime') {
          value = now.toISOString().replace('T', ' ').substring(0, 19);
        } else if (dataType === 'time') {
          value = now.toTimeString().split(' ')[0];
        } else {
          value = now.toISOString().substring(0, 10);
        }
        initialReadOnly[fieldKey] = true;
        field.type = 'D';
        console.log(`📅 System date set for ${fieldKey}: ${value}`);
      } else if (defaultValue && defaultValue.trim() !== '') {
        const lowerDefault = defaultValue.toLowerCase();
        const keyMapping = {
          dimension1: 'dimension1',
          dimension2: 'dimension2',
          dimension3: 'dimension3',
          username: 'username',
          fullname: 'fullName',
          employeename: 'fullName',
          loginname: 'username',
        };
        const targetKey = keyMapping[lowerDefault];
        value = targetKey ? userContext[targetKey] || '' : defaultValue;
        console.log(`📝 Default value for ${fieldKey}: ${value}`);
      } else {
        // Try to get from user context or menu details
        switch (normalizedKey) {
          case 'mobileno':
            value = userContext.mobileNo || '';
            break;
          case 'fullname':
            value = userContext.fullName || '';
            break;
          case 'dimension1':
            value = userContext.dimension1 || '';
            break;
          case 'dimension2':
            value = userContext.dimension2 || '';
            break;
          case 'loginname':
          case 'username':
            value = userContext.username || '';
            break;
          default:
            value = menuDetails?.[label] ||
              menuDetails?.[normalizedKey] ||
              menuDetails?.[label.toLowerCase()] ||
              '';
        }
        console.log(`📌 Fallback value for ${fieldKey}: ${value}`);
      }
    }

    initialValues[fieldKey] = value || '';

    // Prefetch dropdown options
    if (['D', 'DL'].includes(category) && field.validation) {
      if (field.validation.includes('/')) {
        initialDropdownMap[fieldKey] = field.validation.split('/');
      } else {
        const payloadContext = buildContextualPayload(initialValues);
        const options = await getDropdownOptions(
          field.validation,
          field.otherValidation1,
          payloadContext
        );
        initialDropdownMap[fieldKey] = options;
      }
    }
  }

  setReadOnlyFields(initialReadOnly);
  setDropdownMap(initialDropdownMap);
  setFormValues(initialValues);
  setVisibleFields(fields);

  console.log('📊 FINAL FORM VALUES:', initialValues);

  setTimeout(() => {
    triggerPageLoadConditions(fields, initialValues);
  }, 100);
}, [formData, formBundleData, menuDetails, getValueFromMainTables, buildContextualPayload, triggerPageLoadConditions]);
  // =========================================================
  // HANDLE FIELD CHANGE
  // =========================================================
  const handleFieldChange = useCallback(async (field, value, overrideValues = null) => {
    const fieldKey = (field.tableField || '').toString().trim() !== ''
      ? field.tableField.toString()
      : field.formField || 'Unnamed';

    const nextValues = { ...(overrideValues || formValues) };

    // Handle file upload
    if (value instanceof File) {
      setUploadedFiles((prev) => ({
        ...prev,
        [fieldKey]: { file: value, docType: field.docType },
      }));
      nextValues[fieldKey] = value.name;
      setFormValues(nextValues);
      return;
    }

    nextValues[fieldKey] = value;
    setErrors((prev) => ({ ...prev, [fieldKey]: '' }));

    setFormValues(nextValues);

    const tableField = (field.tableField || field.formField || '')
      .toString()
      .trim()
      .toLowerCase();
    if (!tableField) return;

    if (processingFieldsRef.current.has(tableField)) return;
    processingFieldsRef.current.add(tableField);

    try {
      const processId = (menuDetails?.process || menuDetails?.processId || '').toString();
      const matchedConditions = conditions.filter(
        (c) => (c.TableField || c.tableField || '').toString().toLowerCase().trim() === tableField
      );

      for (const cond of matchedConditions) {
        const changeType = (cond.ChangeType || cond.changetype || '').toString().toUpperCase();

        if (changeType === 'LOAD' || changeType === 'PAGELOAD') {
          const updates = await handleOnChange(processId, field.tableField, value);
          if (updates) applyFieldUpdates(updates, nextValues);
        }

        if (changeType === 'RELOAD' || changeType === 'PAGERELOAD') {
          const filterKey = (cond.ddFilterField1 || '')
            .split('=')
            .pop()
            ?.replace('formfield.', '')
            ?.trim() || '';
          const queryParams = {
            processId,
            changedField: field.tableField,
            ddTableField: cond.ddTableField,
            ddFilterField1: cond.ddFilterField1,
            [filterKey]: value,
          };

          const newOptions = await handleReload(queryParams);
          if (newOptions) {
            setDropdownMap((prev) => ({
              ...prev,
              [cond.To_TableField]: newOptions,
            }));
            const targetFieldConfig = visibleFields.find(
              (f) => f.tableField === cond.To_TableField
            );
            if (targetFieldConfig && !newOptions.includes(nextValues[targetFieldConfig.tableField])) {
              setFormValues((prev) => ({
                ...prev,
                [targetFieldConfig.tableField]: '',
              }));
            }
          }
        }

        if (changeType === 'ENABLE' || changeType === 'DISABLE') {
          const effects = await fetchFieldEffects(processId, value, field.tableField);
          if (effects) {
            await applyFieldEffects(effects, nextValues);
          }
        }
      }
    } catch (err) {
      console.error('Dependency mutation fault execution caught:', err);
    } finally {
      processingFieldsRef.current.delete(tableField);
    }
  }, [formValues, visibleFields, menuDetails, conditions]);

  // =========================================================
  // APPLY FIELD UPDATES
  // =========================================================
// =========================================================
// APPLY FIELD UPDATES - FIXED VERSION
// =========================================================
const applyFieldUpdates = useCallback((updates, currentValues) => {
  let componentList = [];
  
  if (updates?.components && Array.isArray(updates.components)) {
    componentList = updates.components;
  } else if (Array.isArray(updates)) {
    componentList = updates;
  } else if (updates && typeof updates === 'object') {
    componentList = [updates];
  } else {
    console.warn("⚠️ No valid updates found");
    return;
  }

  console.log("🔄 applyFieldUpdates - componentList:", componentList);
  
  setFormValues((prev) => {
    const nextValues = { ...prev, ...currentValues };
    let hasChanges = false;
    
    componentList.forEach((component) => {
      if (!component || typeof component !== 'object') return;

      const enabledState = component.enabled?.toString().trim().toLowerCase();
      console.log(`⚡ Enabled state: ${enabledState}`);
      
      for (const [key, val] of Object.entries(component)) {
        if (key === 'enabled' || key === 'executeOnPageLoad') continue;
        
        const targetTableField = key;
        const extractedValue = val;
        
        console.log(`📝 Processing field: ${targetTableField} = ${extractedValue}`);
        
        // 🔥 FIX: Find field by tableField OR formField (case insensitive)
        const targetFieldConfig = visibleFields.find(
          (f) => {
            const tableField = (f.tableField || '').toString().trim();
            const formField = (f.formField || '').toString().trim();
            return tableField.toLowerCase() === targetTableField.toLowerCase() ||
                   formField.toLowerCase() === targetTableField.toLowerCase();
          }
        );
        
        if (targetFieldConfig) {
          // Get the actual field key (use tableField if available, otherwise formField)
          const actualFieldKey = targetFieldConfig.tableField || targetFieldConfig.formField;
          
          console.log(`🎯 Found target field: ${actualFieldKey} (tableField: ${targetFieldConfig.tableField}, formField: ${targetFieldConfig.formField})`);
          
          // Update type (enable/disable)
          if (enabledState === 'disable') {
            targetFieldConfig.type = 'D';
            console.log(`🔒 Disabled ${actualFieldKey}`);
          } else if (enabledState === 'enable') {
            targetFieldConfig.type = 'E';
            console.log(`🔓 Enabled ${actualFieldKey}`);
          }

          // Set the value using the actual field key
          if (extractedValue !== null && extractedValue !== undefined) {
            const newValue = extractedValue.toString().trim();
            
            // 🔥 FIX: Use the actual field key (tableField) for setting value
            const valueKey = targetFieldConfig.tableField || targetFieldConfig.formField;
            
            if (nextValues[valueKey] !== newValue) {
              nextValues[valueKey] = newValue;
              hasChanges = true;
              console.log(`✅ Set ${valueKey} = ${newValue}`);
              
              // 🔥 Also set using the original key as fallback
              if (valueKey !== targetTableField) {
                nextValues[targetTableField] = newValue;
                console.log(`✅ Also set ${targetTableField} = ${newValue} (fallback)`);
              }
            }
          }
        } else {
          // 🔥 FIX: If field not found, try setting directly using the key
          console.warn(`⚠️ Field ${targetTableField} not found in visibleFields, setting directly`);
          if (extractedValue !== null && extractedValue !== undefined) {
            const newValue = extractedValue.toString().trim();
            nextValues[targetTableField] = newValue;
            hasChanges = true;
            console.log(`✅ Directly set ${targetTableField} = ${newValue}`);
          }
        }
      }
    });

    if (hasChanges) {
      console.log("📊 Final formValues:", nextValues);
      // Force re-render
      setVisibleFields([...visibleFields]);
    }
    
    return nextValues;
  });
}, [visibleFields]);
  // =========================================================
  // APPLY FIELD EFFECTS
  // =========================================================
  const applyFieldEffects = useCallback(async (effects, currentValues) => {
    let fieldsConfigChanged = false;
    const nextValues = { ...formValues, ...currentValues };
    const newReadOnly = { ...readOnlyFields };

    for (const effect of effects) {
      const targetField = effect.To_TableField?.toString();
      const changeType = effect.ChangeType?.toString().toUpperCase();
      if (!targetField || !changeType) continue;

      const targetFieldConfig = visibleFields.find(
        (f) => f.tableField === targetField
      );
      if (!targetFieldConfig) continue;

      if (changeType === 'ENABLE' || changeType === 'DISABLE') {
        const nextType = changeType === 'ENABLE' ? 'E' : 'D';
        if (targetFieldConfig.type !== nextType) {
          targetFieldConfig.type = nextType;
          fieldsConfigChanged = true;
        }
      } else if (changeType === 'VALUE') {
        let replacementValue = effect.To_TableFieldValue?.toString() || '';
        
        // 🔥 FIX: Handle systemdate conversion
        if (replacementValue.toLowerCase() === 'systemdate') {
          const dataType = (targetFieldConfig.dataType || '').toLowerCase();
          const now = new Date();
          if (dataType === 'datetime') {
            replacementValue = now.toISOString().replace('T', ' ').substring(0, 19);
          } else if (dataType === 'time') {
            replacementValue = now.toTimeString().split(' ')[0];
          } else {
            replacementValue = now.toISOString().substring(0, 10);
          }
          newReadOnly[targetField] = true;
          console.log(`📅 SYSTEM DATE converted for ${targetField}: '${replacementValue}'`);
        }

        if (nextValues[targetField] !== replacementValue) {
          nextValues[targetField] = replacementValue;
          await handleFieldChange(targetFieldConfig, replacementValue, nextValues);
        }

        const loadEnableDisable = effect.LoadEnableDisable?.toString().toLowerCase() || '';
        if (loadEnableDisable === 'disable' && targetFieldConfig.type !== 'D') {
          targetFieldConfig.type = 'D';
          fieldsConfigChanged = true;
        } else if (loadEnableDisable === 'enable' && targetFieldConfig.type !== 'E') {
          targetFieldConfig.type = 'E';
          fieldsConfigChanged = true;
        }
      }
    }

    setReadOnlyFields(newReadOnly);
    if (fieldsConfigChanged) setVisibleFields([...visibleFields]);
    setFormValues(nextValues);
  }, [formValues, visibleFields, readOnlyFields, handleFieldChange]);

  // =========================================================
  // VALIDATION
  // =========================================================
  const validateForm = useCallback(() => {
    const newErrors = {};
    let isValid = true;

    visibleFields.forEach((field) => {
      const fieldKey = (field.tableField || '').toString().trim() !== ''
        ? field.tableField.toString()
        : field.formField || 'Unnamed';

      const mandatory = field.mandatory?.toUpperCase() === 'Y';
      const value = (formValues[fieldKey] || '').toString().trim();
      const error = validateValue(field, value);

      if (mandatory && !value) {
        newErrors[fieldKey] = 'This field is required';
        isValid = false;
      } else if (value && !evaluateMetadataValidation(field, value, formValues)) {
        newErrors[fieldKey] = field.errorMessage || `Validation rule (${field.validation}) failed.`;
        isValid = false;
      } else if (error) {
        newErrors[fieldKey] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [visibleFields, formValues]);

  // =========================================================
  // SUBMIT FORM
  // =========================================================
//   const submitForm = async () => {
//     // 1. Validate
//     const newErrors = {};
//     let hasError = false;
//     let customValidationMessage = null;

//     visibleFields.forEach((field) => {
//       const label = field.formField || '';
//       const mandatory = field.mandatory?.toString().toUpperCase() === 'Y';
//       const fieldKey = (field.tableField || '').toString().trim() !== ''
//         ? field.tableField.toString()
//         : field.formField || 'Unnamed';

//       const value = (formValues[fieldKey] || '').toString().trim();

//       if (mandatory && !value) {
//         newErrors[fieldKey] = 'This field is required';
//         hasError = true;
//       } else if (value && !evaluateMetadataValidation(field, value, formValues)) {
//         newErrors[fieldKey] = field.errorMessage || `Validation rule (${field.validation}) failed.`;
//         hasError = true;
//         customValidationMessage = field.errorMessage || `Validation rule (${field.validation}) failed for '${label}'.`;
//       } else {
//         newErrors[fieldKey] = '';
//       }
//     });

//     setErrors(newErrors);

//     if (hasError) {
//       toast.error(customValidationMessage || 'Please check all fields fill correctly and try again.');
//       return;
//     }

//     // 2. Start Submission
//     setIsSubmitting(true);
//     let wptPrimeEmp = null;
//     let tableNames = [];
//     const values = {};
//     const aggregatedThirdPartyPayload = {};
//     const allFields = formData?.Fields || [];

//     try {
//       const processId = (menuDetails?.process || menuDetails?.processId || '').toString();
//       const workflowId = (menuDetails?.workflow || menuDetails?.workflowId || '').toString();
//       const userContext = getUserContext();

//       // 3. Get table names
//       if (processId) {
//         tableNames = await getTableByProcess(processId);
//       }
//       if (!tableNames || tableNames.length === 0) {
//         tableNames = ['DefaultTable'];
//       }
//       console.log('📋 TABLES FOUND FOR PROCESS MAP:', tableNames);

//       // 4. Collect values
//      // src/pages/SubProcessMainPage/SubProcessMainPage.jsx
// // In the submitForm function, update the values collection:

// // 4. Collect values
// console.log('➡ Building form values payload snapshot...');
// for (const field of visibleFields) {
//   if ((field.inputKey1Name || 'N') === 'Y') continue;

//   const fieldKey = (field.tableField || '').toString().trim() !== ''
//     ? field.tableField.toString()
//     : field.formField || 'Unnamed';

//   const rawValue = (formValues[fieldKey] || '').toString().trim().split('##')[0];
//   const dataType = (field.dataType || '').toLowerCase();

//   // 🔥 Date validation - skip if empty
//   if (rawValue && (dataType === 'date' || dataType === 'datetime')) {
//     if (!validateDateOnSubmit(rawValue, field.validation)) {
//       toast.error(field.errorMessage || 'Invalid date format constraint matching.');
//       setIsSubmitting(false);
//       return;
//     }
//   }

//   // 🔥 Parse value using the updated parseValue
//   const parsedValue = parseValue(field.dataType, rawValue);
//   const fieldName = String(field.tableField || field.formField).replace(/\s+/g, '');
  
//   // 🔥 DEBUG: Log what's being sent
//   console.log(`📝 ${fieldName} (${dataType}): raw="${rawValue}" -> parsed="${parsedValue}"`);
  
//   // Only add non-null values
//   if (parsedValue !== null && parsedValue !== undefined) {
//     values[fieldName] = parsedValue;
//   } else {
//     // For null values, set as null
//     values[fieldName] = null;
//   }
// }

// // 🔥 DEBUG: Log the final values before sending
// console.log('📦 FINAL VALUES PAYLOAD:', values);
//       // 5. Inject Primary Key
//       console.log('🔍 Evaluating primary navigation transit key injection...');
//       const passedPkLabel = menuDetails?.passed_pk_label?.toString();
//       const passedPkValue = menuDetails?.passed_pk_value;

//       if (passedPkLabel && passedPkLabel.trim() !== '' && passedPkValue !== null && passedPkValue !== undefined) {
//         const normalizedKey = passedPkLabel.replace(/\s+/g, '');
//         const finalValue = !isNaN(Number(passedPkValue)) ? Number(passedPkValue) : passedPkValue;
//         values[normalizedKey] = finalValue;
//         console.log(`📥 Injected Transit Parent PK: ${normalizedKey} = ${finalValue}`);
//       }

//       // 6. Evaluate rules
//       let rulesResponse = [];
//       try {
//         rulesResponse = await evaluateRules(processId, workflowId, values);
//       } catch (err) {
//         console.warn('Rules processing exception caught:', err);
//       }

//       const validationFailed = rulesResponse?.find((r) => r?.businessRuleId === 'VALIDATION_FAILED');
//       if (validationFailed) {
//         toast.error(validationFailed?.nextProcessId || 'Validation failed via rule configuration logic.');
//         setIsSubmitting(false);
//         return;
//       }

//       // 7. Submit Dynamic Insert
//       console.log('➡ [API 1] Calling submitDynamicInsert for all sequence table records...');
//       let responseBody = null;

//       for (const currentTable of tableNames) {
//         if (currentTable.toLowerCase() === 'documentmaster') {
//           console.log('📎 Delaying attachment mapping validation block for: DocumentMaster');
//           continue;
//         }

//         console.log(`🚀 INSERTING INTO STORAGE MATRIX TABLE => ${currentTable}`);
//         const response = await submitDynamicInsert(currentTable, values);
//         responseBody = response;
//         console.log(`📥 Full response from ${currentTable}:`, response);

//         // Merge insertedData
//         if (response?.insertedData && typeof response.insertedData === 'object') {
//           const insertedMap = response.insertedData;
//           Object.entries(insertedMap).forEach(([key, val]) => {
//             aggregatedThirdPartyPayload[key] = val;
//           });
//         }

//         // Merge primaryKeys
//         if (response?.primaryKeys) {
//           if (typeof response.primaryKeys === 'object' && !Array.isArray(response.primaryKeys)) {
//             const primaryKeys = response.primaryKeys;
//             Object.entries(primaryKeys).forEach(([key, val]) => {
//               aggregatedThirdPartyPayload[key] = val;
//             });
//           } else if (Array.isArray(response.primaryKeys)) {
//             const primaryKeysList = response.primaryKeys;
//             primaryKeysList.forEach((item) => {
//               if (typeof item === 'string' && item.includes(':')) {
//                 const parts = item.split(':');
//                 if (parts.length === 2) {
//                   const key = parts[0];
//                   const val = parts[1];
//                   aggregatedThirdPartyPayload[key] = val;
//                 }
//               }
//             });
//           }
//         }
//       }

//       if (responseBody?.status === 'failure') {
//         throw new Error(responseBody?.message || 'Backend returned data transaction layout mutation error');
//       }

//       const generatedId = responseBody?.insertedData?.generatedId || aggregatedThirdPartyPayload?.generatedId;
//       if (!generatedId) {
//         throw new Error('Primary key not generated from active context endpoint layout.');
//       }

//       // 8. Upload documents
//       for (const key of Object.keys(uploadedFiles)) {
//         const fileData = uploadedFiles[key];
//         await uploadDocument({
//           primaryKey: generatedId,
//           docType: fileData.docType,
//           file: fileData.file,
//           employeeId: userContext.fullName,
//         });
//       }

//       // 9. Extract input keys
//       const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || 'N') === 'Y') || {};
//       const inputKey1Name = inputKey1Field.formField || null;
//       let inputKey1 = inputKey1Field.tableField || null;

//       // Extract inputKey2
//       let inputKey2 = null;
//       let inputKey2Name = null;
//       try {
//         const inputKey2Field = allFields.find((f) => (f.inputKey2Name?.toString().toUpperCase() === 'Y'));
//         if (inputKey2Field) {
//           inputKey2Name = inputKey2Field.formField;
//           inputKey2 = inputKey2Field.tableField?.toString() || null;
//         }
//       } catch (_) {
//         inputKey2 = null;
//       }

//       // Extract inputKey3
//       let inputKey3 = null;
//       let inputKey3Name = null;
//       try {
//         const inputKey3Field = allFields.find((f) => (f.inputKey3Name?.toString().toUpperCase() === 'Y'));
//         if (inputKey3Field) {
//           inputKey3Name = inputKey3Field.formField;
//           inputKey3 = inputKey3Field.tableField?.toString() || null;
//         }
//       } catch (_) {
//         inputKey3 = null;
//       }

//       // Extract values from aggregatedThirdPartyPayload
//       let inputValue2 = null;
//       let inputValue3 = null;

//       if (inputKey2 && inputKey2.trim() !== '') {
//         if (aggregatedThirdPartyPayload.hasOwnProperty(inputKey2)) {
//           inputValue2 = aggregatedThirdPartyPayload[inputKey2];
//         } else {
//           const matchingKey = Object.keys(aggregatedThirdPartyPayload).find(
//             (k) => k.toLowerCase() === inputKey2.toLowerCase()
//           );
//           if (matchingKey) {
//             inputValue2 = aggregatedThirdPartyPayload[matchingKey];
//           }
//         }

//         if (inputValue2 === null || inputValue2 === undefined) {
//           if (formBundleData?.primaryKeys?.length > 1) {
//             const secondKey = formBundleData.primaryKeys[1].toString();
//             const parts = secondKey.split(':');
//             if (parts.length > 1) {
//               inputValue2 = parts[1];
//             }
//           }
//         }

//         if (inputValue2 === null || inputValue2 === undefined) {
//           inputValue2 = menuDetails?.passed_pk_value2;
//         }
//       }

//       if (inputKey3 && inputKey3.trim() !== '') {
//         if (aggregatedThirdPartyPayload.hasOwnProperty(inputKey3)) {
//           inputValue3 = aggregatedThirdPartyPayload[inputKey3];
//         } else {
//           const matchingKey = Object.keys(aggregatedThirdPartyPayload).find(
//             (k) => k.toLowerCase() === inputKey3.toLowerCase()
//           );
//           if (matchingKey) {
//             inputValue3 = aggregatedThirdPartyPayload[matchingKey];
//           }
//         }

//         if (inputValue3 === null || inputValue3 === undefined) {
//           if (formBundleData?.primaryKeys?.length > 2) {
//             const thirdKey = formBundleData.primaryKeys[2].toString();
//             const parts = thirdKey.split(':');
//             if (parts.length > 1) {
//               inputValue3 = parts[1];
//             }
//           }
//         }
//         inputValue3 = inputValue3 ?? menuDetails?.passed_pk_value3;
//       }

//       console.log(`🔑 Final values - inputKey2: ${inputKey2} = ${inputValue2}`);
//       console.log(`🔑 Final values - inputKey3: ${inputKey3} = ${inputValue3}`);

//       const openedAsNextForm = menuDetails?.isNextForm === true;

//       // 10. Insert workflow tracking
//       if (workflowId && workflowId.trim() !== '' && inputKey1Name) {
//         if (!openedAsNextForm) {
//           try {
//             console.log('➡ [SubProcess Sync] Calling insertWorkflowTracking...');
//             await insertWorkflowTracking({
//               inputKey1Name: inputKey1Name,
//               primaryKey: generatedId,
//               workflowId: workflowId,
//               username: userContext.username,
//             });
//           } catch (e) {
//             console.warn('⚠️ insertWorkflowTracking bypassed safely:', e);
//           }
//         }
//       }

//       // 11. Process workflow action
//       if (!inputKey1 || inputKey1.trim() === '') {
//         if (formBundleData?.primaryKeys?.length > 0) {
//           inputKey1 = formBundleData.primaryKeys[0].toString().split(':')[0];
//         }
//       }
//       inputKey1 = inputKey1 ?? menuDetails?.passed_pk_label?.toString();
//       let inputValue1 = menuDetails?.passed_pk_value ?? generatedId;

//       let nextProcessId = null;
//       if (rulesResponse && rulesResponse.length > 0) {
//         const found = rulesResponse.find(
//           (e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== ''
//         );
//         if (found) {
//           nextProcessId = found.nextProcessId?.toString();
//         }
//       }

//       try {
//         console.log('➡ [API PRIM] Fetching operational group responsibilities...');
//         const primeEmpResponse = await getPrimeResponsibleEmployee({
//           employee: userContext.username,
//           dim1: userContext.dimension1,
//           dim2: userContext.dimension2,
//           dim3: userContext.dimension3,
//           processId: nextProcessId || processId,
//           workflowId: workflowId,
//         });
//         wptPrimeEmp = primeEmpResponse?.toString() || null;
//       } catch (e) {
//         console.warn('⚠️ Prime verification skipped:', e);
//       }

//       if (workflowId && workflowId.trim() !== '' && inputKey1) {
//         const nextProcessIds = rulesResponse
//           ?.filter((e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== '')
//           ?.map((e) => e.nextProcessId.toString())
//           ?.join(',') || '';

//         await processWorkflowAction({
//           workflowId,
//           processId,
//           primaryKey: parseInt(inputValue1, 10) || generatedId,
//           inputKey1,
//           inputKey2: inputKey2,
//           primaryKey2: inputValue2,
//           inputKey3: inputKey3,
//           primaryKey3: inputValue3,
//           nextProcessIds: nextProcessIds || null,
//           wptPrimeEmp,
//           username: userContext.username,
//           dim1: userContext.dimension1,
//           dim2: userContext.dimension2,
//           dim3: userContext.dimension3,
//         });
//       }

//       // 12. Call Third-Party API
//       console.log('➡ [Step 10] Calling External Workflow Complete API with combined table payload responses...');
//       console.log('📦 FINAL aggregatedThirdPartyPayload:', aggregatedThirdPartyPayload);

//       try {
//         const thirdPartyResponse = await callThirdPartyAPI(processId, aggregatedThirdPartyPayload);
//         console.log('✅ Third-Party API Success:', thirdPartyResponse);
//       } catch (e) {
//         console.warn('⚠️ Third-Party endpoint execution bypassed safely:', e);
//       }

//       // 13. Call Workflow Complete API
//       await callWorkflowCompleteApi({
//         processId,
//         primaryKey: parseInt(inputValue1, 10) || generatedId,
//         inputKey1,
//         username: userContext.username,
//       });

//       toast.success('✅ Record added successfully');

//       if (onRefresh) await onRefresh();
//       if (onWorkflowRefresh) await onWorkflowRefresh();

//       setTimeout(() => navigate(-1), 500);
//     } catch (error) {
//       console.error('🔥 Submission Exception Caught:', error);
//       toast.error(`❌ Error: ${error.message || 'Something went wrong'}`);
//     } finally {
//       setIsSubmitting(false);
//     }
//   };
// src/pages/SubProcessMainPage/SubProcessMainPage.jsx

const submitForm = async () => {
  // ==================================================
  // 1. Reset and Run Validations (Matches Dart exactly)
  // ==================================================
  const newErrors = {};
  let hasError = false;
  let customValidationMessage = null;

  visibleFields.forEach((field) => {
    const label = field.formField || '';
    const mandatory = field.mandatory?.toString().toUpperCase() === 'Y';
    const fieldKey = (field.tableField || '').toString().trim() !== ''
      ? field.tableField.toString()
      : field.formField || 'Unnamed';

    const value = (formValues[fieldKey] || '').toString().trim();

    if (mandatory && !value) {
      newErrors[fieldKey] = 'This field is required';
      hasError = true;
    } else if (value && !evaluateMetadataValidation(field, value, formValues)) {
      newErrors[fieldKey] = field.errorMessage || `Validation rule (${field.validation}) failed.`;
      hasError = true;
      customValidationMessage = field.errorMessage || `Validation rule (${field.validation}) failed for '${label}'.`;
    } else {
      newErrors[fieldKey] = '';
    }
  });

  setErrors(newErrors);

  if (hasError) {
    toast.error(customValidationMessage || 'Please check all fields fill correctly and try again.');
    return;
  }

  // ==================================================
  // 2. Start Submission Process
  // ==================================================
  setIsSubmitting(true);
  let wptPrimeEmp = null;
  let tableNames = [];
  const values = {};
  const aggregatedThirdPartyPayload = {};
  const allFields = formData?.Fields || [];

  try {
    const processId = (menuDetails?.process || menuDetails?.processId || '').toString();
    const workflowId = (menuDetails?.workflow || menuDetails?.workflowId || '').toString();
    const userContext = getUserContext();

    // 3. Get table names
    if (processId) {
      tableNames = await getTableByProcess(processId);
    }
    if (!tableNames || tableNames.length === 0) {
      tableNames = ['DefaultTable'];
    }
    console.log('📋 TABLES FOUND FOR PROCESS MAP:', tableNames);

    // 4. Collect values
    console.log('➡ Building form values payload snapshot...');
    for (const field of visibleFields) {
      if ((field.inputKey1Name || 'N') === 'Y') continue;

      const fieldKey = (field.tableField || '').toString().trim() !== ''
        ? field.tableField.toString()
        : field.formField || 'Unnamed';

      const rawValue = (formValues[fieldKey] || '').toString().trim().split('##')[0];
      const dataType = (field.dataType || '').toLowerCase();

      if (rawValue && (dataType === 'date' || dataType === 'datetime')) {
        if (!validateDateOnSubmit(rawValue, field.validation)) {
          toast.error(field.errorMessage || 'Invalid date format constraint matching.');
          setIsSubmitting(false);
          return;
        }
      }

      const parsedValue = parseValue(field.dataType, rawValue);
      const fieldName = String(field.tableField || field.formField).replace(/\s+/g, '');
      
      console.log(`📝 ${fieldName} (${dataType}): raw="${rawValue}" -> parsed="${parsedValue}"`);
      
      if (parsedValue !== null && parsedValue !== undefined) {
        values[fieldName] = parsedValue;
      } else {
        values[fieldName] = null;
      }
    }

    console.log('📦 FINAL VALUES PAYLOAD:', values);

    // 5. Inject Primary Key
    console.log('🔍 Evaluating primary navigation transit key injection...');
    const passedPkLabel = menuDetails?.passed_pk_label?.toString();
    const passedPkValue = menuDetails?.passed_pk_value;

    if (passedPkLabel && passedPkLabel.trim() !== '' && passedPkValue !== null && passedPkValue !== undefined) {
      const normalizedKey = passedPkLabel.replace(/\s+/g, '');
      const finalValue = !isNaN(Number(passedPkValue)) ? Number(passedPkValue) : passedPkValue;
      values[normalizedKey] = finalValue;
      console.log(`📥 Injected Transit Parent PK: ${normalizedKey} = ${finalValue}`);
    }

    // 6. Evaluate rules
    let rulesResponse = [];
    try {
      rulesResponse = await evaluateRules(processId, workflowId, values);
    } catch (err) {
      console.warn('Rules processing exception caught:', err);
    }

    const validationFailed = rulesResponse?.find((r) => r?.businessRuleId === 'VALIDATION_FAILED');
    if (validationFailed) {
      toast.error(validationFailed?.nextProcessId || 'Validation failed via rule configuration logic.');
      setIsSubmitting(false);
      return;
    }

    // ==================================================
    // 7. Submit Dynamic Insert
    // ==================================================
    console.log('➡ [API 1] Calling submitDynamicInsert for all sequence table records...');
    let responseBody = null;

    for (const currentTable of tableNames) {
      if (currentTable.toLowerCase() === 'documentmaster') {
        console.log('📎 Delaying attachment mapping validation block for: DocumentMaster');
        continue;
      }

      console.log(`🚀 INSERTING INTO STORAGE MATRIX TABLE => ${currentTable}`);
      const response = await submitDynamicInsert(currentTable,processId, values);
      responseBody = response;
      console.log(`📥 Full response from ${currentTable}:`, response);

      if (response?.insertedData && typeof response.insertedData === 'object') {
        const insertedMap = response.insertedData;
        Object.entries(insertedMap).forEach(([key, val]) => {
          aggregatedThirdPartyPayload[key] = val;
        });
      }

      if (response?.primaryKeys) {
        if (typeof response.primaryKeys === 'object' && !Array.isArray(response.primaryKeys)) {
          const primaryKeys = response.primaryKeys;
          Object.entries(primaryKeys).forEach(([key, val]) => {
            aggregatedThirdPartyPayload[key] = val;
          });
        } else if (Array.isArray(response.primaryKeys)) {
          const primaryKeysList = response.primaryKeys;
          primaryKeysList.forEach((item) => {
            if (typeof item === 'string' && item.includes(':')) {
              const parts = item.split(':');
              if (parts.length === 2) {
                const key = parts[0];
                const val = parts[1];
                aggregatedThirdPartyPayload[key] = val;
              }
            }
          });
        }
      }
    }

    if (responseBody?.status === 'failure') {
      throw new Error(responseBody?.message || 'Backend returned data transaction layout mutation error');
    }

    const generatedId = responseBody?.insertedData?.generatedId || aggregatedThirdPartyPayload?.generatedId;
    if (!generatedId) {
      throw new Error('Primary key not generated from active context endpoint layout.');
    }

    // 8. Upload documents
    for (const key of Object.keys(uploadedFiles)) {
      const fileData = uploadedFiles[key];
      await uploadDocument({
        primaryKey: generatedId,
        docType: fileData.docType,
        file: fileData.file,
        employeeId: userContext.fullName,
      });
    }

    // ==================================================
    // 9. Extract input keys (Matches Dart EXACTLY)
    // ==================================================
    const inputKey1Field = visibleFields.find((f) => (f.inputKey1Name || 'N') === 'Y') || {};
    const inputKey1Name = inputKey1Field.formField || null;
    let inputKey1 = inputKey1Field.tableField || null;

    // Extract inputKey2
    let inputKey2 = null;
    let inputKey2Name = null;
    try {
      const inputKey2Field = allFields.find((f) => (f.inputKey2Name?.toString().toUpperCase() === 'Y'));
      if (inputKey2Field) {
        inputKey2Name = inputKey2Field.formField;
        inputKey2 = inputKey2Field.tableField?.toString() || null;
      }
    } catch (_) {
      inputKey2 = null;
    }

    // Extract inputKey3
    let inputKey3 = null;
    let inputKey3Name = null;
    try {
      const inputKey3Field = allFields.find((f) => (f.inputKey3Name?.toString().toUpperCase() === 'Y'));
      if (inputKey3Field) {
        inputKey3Name = inputKey3Field.formField;
        inputKey3 = inputKey3Field.tableField?.toString() || null;
      }
    } catch (_) {
      inputKey3 = null;
    }

    // Extract values from aggregatedThirdPartyPayload
    let inputValue2 = null;
    let inputValue3 = null;

    if (inputKey2 && inputKey2.trim() !== '') {
      if (aggregatedThirdPartyPayload.hasOwnProperty(inputKey2)) {
        inputValue2 = aggregatedThirdPartyPayload[inputKey2];
      } else {
        const matchingKey = Object.keys(aggregatedThirdPartyPayload).find(
          (k) => k.toLowerCase() === inputKey2.toLowerCase()
        );
        if (matchingKey) {
          inputValue2 = aggregatedThirdPartyPayload[matchingKey];
        }
      }

      if (inputValue2 === null || inputValue2 === undefined) {
        if (formBundleData?.primaryKeys?.length > 1) {
          const secondKey = formBundleData.primaryKeys[1].toString();
          const parts = secondKey.split(':');
          if (parts.length > 1) {
            inputValue2 = parts[1];
          }
        }
      }

      if (inputValue2 === null || inputValue2 === undefined) {
        inputValue2 = menuDetails?.passed_pk_value2;
      }
    }

    if (inputKey3 && inputKey3.trim() !== '') {
      if (aggregatedThirdPartyPayload.hasOwnProperty(inputKey3)) {
        inputValue3 = aggregatedThirdPartyPayload[inputKey3];
      } else {
        const matchingKey = Object.keys(aggregatedThirdPartyPayload).find(
          (k) => k.toLowerCase() === inputKey3.toLowerCase()
        );
        if (matchingKey) {
          inputValue3 = aggregatedThirdPartyPayload[matchingKey];
        }
      }

      if (inputValue3 === null || inputValue3 === undefined) {
        if (formBundleData?.primaryKeys?.length > 2) {
          const thirdKey = formBundleData.primaryKeys[2].toString();
          const parts = thirdKey.split(':');
          if (parts.length > 1) {
            inputValue3 = parts[1];
          }
        }
      }
      inputValue3 = inputValue3 ?? menuDetails?.passed_pk_value3;
    }

    console.log(`🔑 Final values - inputKey2: ${inputKey2} = ${inputValue2}`);
    console.log(`🔑 Final values - inputKey3: ${inputKey3} = ${inputValue3}`);

    const openedAsNextForm = menuDetails?.isNextForm === true;

    // 10. Insert workflow tracking
    if (workflowId && workflowId.trim() !== '' && inputKey1Name) {
      if (!openedAsNextForm) {
        try {
          console.log('➡ [SubProcess Sync] Calling insertWorkflowTracking...');
          await insertWorkflowTracking({
            inputKey1Name: inputKey1Name,
            primaryKey: generatedId,
            workflowId: workflowId,
            username: userContext.username,
          });
        } catch (e) {
          console.warn('⚠️ insertWorkflowTracking bypassed safely:', e);
        }
      }
    }

    // 11. Process workflow action
    if (!inputKey1 || inputKey1.trim() === '') {
      if (formBundleData?.primaryKeys?.length > 0) {
        inputKey1 = formBundleData.primaryKeys[0].toString().split(':')[0];
      }
    }
    inputKey1 = inputKey1 ?? menuDetails?.passed_pk_label?.toString();
    let inputValue1 = menuDetails?.passed_pk_value ?? generatedId;

    let nextProcessId = null;
    if (rulesResponse && rulesResponse.length > 0) {
      const found = rulesResponse.find(
        (e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== ''
      );
      if (found) {
        nextProcessId = found.nextProcessId?.toString();
      }
    }

    // ==================================================
    // 🔥 12. Get Prime Responsible Employee (Matches Dart EXACTLY)
    // ==================================================
    try {
      console.log('➡ [API PRIM] Fetching operational group responsibilities...');
      const primeEmpResponse = await getPrimeResponsibleEmployee({
        employee: userContext.username,
        dim1: userContext.dimension1,
        dim2: userContext.dimension2,
        dim3: userContext.dimension3,
        processId: nextProcessId || processId,
        workflowId: workflowId,
      });
      wptPrimeEmp = primeEmpResponse?.toString() || null;
      console.log('✅ Prime Responsible Employee:', wptPrimeEmp);
    } catch (e) {
      console.warn('⚠️ Prime verification skipped:', e);
    }

    if (workflowId && workflowId.trim() !== '' && inputKey1) {
      const nextProcessIds = rulesResponse
        ?.filter((e) => e && typeof e === 'object' && e.nextProcessId && e.nextProcessId.toString().trim() !== '')
        ?.map((e) => e.nextProcessId.toString())
        ?.join(',') || '';

      await processWorkflowAction({
        workflowId,
        processId,
        primaryKey: parseInt(inputValue1, 10) || generatedId,
        inputKey1,
        inputKey2: inputKey2,
        primaryKey2: inputValue2,
        inputKey3: inputKey3,
        primaryKey3: inputValue3,
        nextProcessIds: nextProcessIds || null,
        wptPrimeEmp,
        username: userContext.username,
        dim1: userContext.dimension1,
        dim2: userContext.dimension2,
        dim3: userContext.dimension3,
      });
    }

    // ==================================================
    // 13. Call Third-Party API
    // ==================================================
    console.log('➡ [Step 10] Calling External Workflow Complete API with combined table payload responses...');
    console.log('📦 FINAL aggregatedThirdPartyPayload:', aggregatedThirdPartyPayload);

    try {
      const thirdPartyResponse = await callThirdPartyAPI(processId, aggregatedThirdPartyPayload);
      console.log('✅ Third-Party API Success:', thirdPartyResponse);
    } catch (e) {
      console.warn('⚠️ Third-Party endpoint execution bypassed safely:', e);
    }

    // ==================================================
    // 🔥 14. Sync Global Workflow State Coordinates (Matches Dart callWorkflowCompleteApi)
    // ==================================================
    await callWorkflowCompleteApi({
      processId,
      primaryKey: parseInt(inputValue1, 10) || generatedId,
      inputKey1,
      username: userContext.username,
    });

    toast.success('Record added successfully');

    if (onRefresh) await onRefresh();
    if (onWorkflowRefresh) await onWorkflowRefresh();

    setTimeout(() => navigate(-1), 500);
    
  } catch (error) {
    console.error('🔥 Submission Exception Caught:', error);
    toast.error(`❌ Error: ${error.message || 'Something went wrong'}`);
  } finally {
    setIsSubmitting(false);
  }
};
// =========================================================
// RENDER
// =========================================================
return (
  <div className="spd-scroll">
    <div className="subprocess-container">
      {Object.entries(groupedFields).map(([section, fields]) => {
        const isDefault = section === 'DEFAULT' || !section.trim();

        if (isDefault) {
          return (
            <div key="SECTION_DEFAULT_WRAPPER" className="default-section">
              {fields.map((field) => {
                const fieldKey = (field.tableField || '').toString().trim() !== ''
                  ? field.tableField.toString()
                  : field.formField || 'Unnamed';

                return (
                  <DropdownWrapper
                    key={`field_def_${fieldKey}`}
                    field={field}
                    value={formValues[fieldKey] || ''}
                    showError={!!errors[fieldKey]}
                    errorText={errors[fieldKey]}
                    reloadOptions={dropdownMap[fieldKey] || []}
                    readOnly={!!readOnlyFields[fieldKey]}
                    buildContextualPayload={() => buildContextualPayload(formValues)}
                    onChange={(filteredValue) => handleFieldChange(field, filteredValue)}
                  />
                );
              })}
            </div>
          );
        }

        return (
          <details className="section-card" key={`section_card_${section}`} open>
            <summary className="section-header-bar">
              <span className="section-title-text">{section}</span>
            </summary>
            <div className="dev-body">
              {fields.map((field) => {
                const fieldKey = (field.tableField || '').toString().trim() !== ''
                  ? field.tableField.toString()
                  : field.formField || 'Unnamed';

                return (
                  <DropdownWrapper
                    key={`field_card_${fieldKey}`}
                    field={field}
                    value={formValues[fieldKey] || ''}
                    showError={!!errors[fieldKey]}
                    errorText={errors[fieldKey]}
                    reloadOptions={dropdownMap[fieldKey] || []}
                    readOnly={!!readOnlyFields[fieldKey]}
                    buildContextualPayload={() => buildContextualPayload(formValues)}
                    onChange={(filteredValue) => handleFieldChange(field, filteredValue)}
                  />
                );
              })}
            </div>
          </details>
        );
      })}

      <button
        className="submit-btn"
        disabled={isSubmitting}
        onClick={submitForm}
      >
        {isSubmitting ? 'Submitting...' : 'Submit'}
      </button>
    </div>
  </div>
);
}

// =========================================================
// DROPDOWN WRAPPER
// =========================================================
function DropdownWrapper({
  field,
  value,
  showError,
  errorText,
  reloadOptions,
  readOnly,
  buildContextualPayload,
  onChange,
}) {
  const [dynamicOptions, setDynamicOptions] = useState([]);

  useEffect(() => {
    let active = true;
    async function loadOptions() {
      if (reloadOptions && reloadOptions.length > 0) {
        if (active) setDynamicOptions(reloadOptions);
        return;
      }

      if (
        field?.validation &&
        ['D', 'DL', 'R', 'AC'].includes(
          field?.category?.toString()?.toUpperCase()
        )
      ) {
        const currentContextPayload = buildContextualPayload();
        const options = await getDropdownOptions(
          field.validation,
          field.otherValidation1,
          currentContextPayload
        );
        if (active) setDynamicOptions(options);
      }
    }
    loadOptions();
    return () => {
      active = false;
    };
  }, [field, reloadOptions, buildContextualPayload]);

  return (
    <DynamicField
      field={field}
      value={value}
      showError={showError}
      errorText={errorText}
      reloadOptions={dynamicOptions}
      readOnly={readOnly}
      onChange={onChange}
    />
  );
}