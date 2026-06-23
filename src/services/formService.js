// import api from "./api";

// const dropdownCache = new Map();

// /**
//  * Fetch dropdown options from static list or remote API
//  * Matches Dart: FormApi.getDropdownOptions()
//  */
// export async function getDropdownOptions(validation) {
//   if (!validation) return [];

//   if (validation.includes("/")) {
//     return validation.split("/");
//   }

//   if (dropdownCache.has(validation)) {
//     return dropdownCache.get(validation);
//   }

//   try {
//     const tableAndColumn = validation.split("|")[0];
//     const encodedValidation = encodeURIComponent(tableAndColumn);
//     const response = await api.get(
//       `/api/dynamic-query/column?tableAndColumn=${encodedValidation}`,
//     );
//     const options = Array.isArray(response.data)
//       ? response.data.map((e) => String(e))
//       : [];
//     dropdownCache.set(validation, options);
//     return options;
//   } catch (err) {
//     console.error("❌ getDropdownOptions error:", err);
//     return [];
//   }
// }

// /**
//  * Search autocomplete options via API
//  * Matches Dart: FormApi.searchOptions()
//  */
// export async function searchOptions(validation, keyword) {
//   if (!validation || !keyword) return [];
//   try {
//     const response = await api.get(
//       `/form-structure/search?tableColumn=${validation}&keyword=${keyword}`,
//     );
//     return Array.isArray(response.data)
//       ? response.data.map((e) => (e.field ? String(e.field) : ""))
//       : [];
//   } catch (err) {
//     console.error("⚠️ searchOptions error:", err);
//     return [];
//   }
// }

// /**
//  * Handle LOAD/PAGELOAD change type
//  * Matches Dart: FormApi.handleOnChange()
//  */
// export async function handleOnChange(processId, changedField, selectedValue) {
//   try {
//     const response = await api.post(
//       `/form-structure/on-change?processId=${processId}&changedField=${changedField}`,
//       { value: selectedValue },
//       { headers: { "Content-Type": "application/json" } },
//     );
//     return response.data && Object.keys(response.data).length > 0
//       ? response.data
//       : null;
//   } catch (err) {
//     console.error("❌ handleOnChange error:", err);
//     return null;
//   }
// }

// /**
//  * Handle RELOAD/PAGERELOAD change type
//  * Matches Dart: FormApi.handleReload()
//  */
// export async function handleReload(queryParams) {
//   try {
//     const response = await api.get(
//       "/form-structure/lookup",
//       {
//         params: queryParams,
//       },
//     );

//     if (
//       !Array.isArray(response.data) ||
//       response.data.length === 0
//     ) {
//       return null;
//     }

//     const firstRow = response.data[0];

//     const columnKey = Object.keys(firstRow)[0];

//     const options = [
//       ...new Set(
//         response.data
//           .map((e) => String(e[columnKey] || ""))
//           .filter(Boolean),
//       ),
//     ];

//     return options;
//   } catch (err) {
//     console.error("❌ handleReload error:", err);
//     return null;
//   }
// }

// /**
//  * Handle ENABLE/DISABLE change types
//  * Matches Dart: FormApi.fetchFieldEffects()
//  */
// export async function fetchFieldEffects(processId, selectedValue, tableField) {
//   try {
//     const response = await api.get(
//       `/api/dynamic-query/field-effects?process=${processId}&approved=${selectedValue}&tableField=${tableField}`,
//     );
//     return Array.isArray(response.data) ? response.data : null;
//   } catch (err) {
//     console.error("❌ fetchFieldEffects error:", err);
//     return null;
//   }
// }

// /**
//  * Get table name by process ID
//  * Matches Dart: FormApi.getTableByProcess()
//  */ export async function getTableByProcess(processId) {
//   try {
//     const response = await api.get(
//       `/form-structure/getTableByProcess/${processId}`,
//     );

//     const data = response.data || {};

//     if (Array.isArray(data.tableNames)) {
//       return data.tableNames.map((e) => String(e).trim()).filter(Boolean);
//     }

//     if (data.tableName) {
//       return [String(data.tableName).trim()];
//     }

//     return [];
//   } catch (err) {
//     console.error("❌ getTableByProcess error:", err);
//     return [];
//   }
// }

// /**
//  * Fetch form structure data
//  * GET /form-structure/form/{processId}
//  */
// export async function fetchFormStructure(processId) {
//   try {
//     const response = await api.get(`/form-structure/form/${processId}`);
//     let formData = {};

//     if (Array.isArray(response.data) && response.data.length > 0) {
//       formData = response.data[0];
//     } else if (typeof response.data === "object") {
//       formData = response.data;
//     }

//     return formData;
//   } catch (err) {
//     console.error("❌ fetchFormStructure error:", err);
//     throw err;
//   }
// }

// /**
//  * Fetch form conditions
//  * GET /form-structure/{processId}/conditions
//  */
// export async function fetchFormConditions(processId) {
//   try {
//     const response = await api.get(`/form-structure/${processId}/conditions`);

//     if (!Array.isArray(response.data)) {
//       return [];
//     }

//     return response.data.map((e) => ({
//       ...e,
//       TableField: e.TableField || e.tableField || "",
//       ChangeType: e.ChangeType || e.changetype || "",
//       ddTableField: e.ddTableField || "",
//       ddFilterField1: e.ddFilterField1 || "",
//     }));
//   } catch (err) {
//     console.error("❌ fetchFormConditions error:", err);
//     return [];
//   }
// }

// /**
//  * Submit form data — matches Dart: FormApi.submitDynamicInsert()
//  */
// export async function submitDynamicInsert(tableName, values) {
//   try {
//     const response = await api.post(
//       `/form-structure/dynamic-insert/${tableName}`,
//       values,
//       { headers: { "Content-Type": "application/json" } },
//     );

//     console.log("--- SERVER RESPONSE ---");
//     console.log("Status Code: 200");
//     console.log("Response Body:", response.data);
//     console.log("-----------------------");

//     return response.data;
//   } catch (err) {
//     console.error("--- ❌ NETWORK ERROR ---");
//     console.error("Error in submitDynamicInsert:", err);
//     console.error("-----------------------");
//     throw err;
//   }
// }

// /**
//  * Call third-party API after form submission
//  * Matches Dart: FormApi.callThirdPartyAPI()
//  */
// export async function callThirdPartyAPI(processId, submitResponse) {
//   try {
//     console.log("--- 🚀 CALLING THIRD-PARTY API ---");
//     console.log("API URL:", `/api/third-party/execute/${processId}`);
//     console.log("Payload Sent:", JSON.stringify(submitResponse));

//     const response = await api.post(
//       `/api/third-party/execute/${processId}`,
//       submitResponse,
//       { headers: { "Content-Type": "application/json" } },
//     );

//     console.log("Status Code:", 200);
//     console.log("Response Body:", response.data);

//     return response.data;
//   } catch (err) {
//     console.error("❌ Error calling third-party API:", err);
//     throw err;
//   }
// }

// /**
//  * Upload document — matches Dart: FormApi.uploadDocument()
//  */
// export async function uploadDocument({
//   primaryKey,
//   docType,
//   file,
//   fileName,
//   employeeId,
// }) {
//   try {
//     const formData = new FormData();

//     formData.append(
//       "documentCreatedBy",
//       employeeId || localStorage.getItem("username") || "unknown",
//     );

//     formData.append("documentKey1", String(primaryKey));
//     formData.append("documentType", docType);
//     formData.append("transactionNumber", String(primaryKey));

//     if (file) {
//       formData.append("file", file, file.name);
//     }

//     const response = await api.post("/api/documents/upload", formData, {
//       headers: {
//         "Content-Type": "multipart/form-data",
//       },
//     });

//     return response.status === 200;
//   } catch (err) {
//     console.error("❌ uploadDocument error:", err);
//     return false;
//   }
// }
// /**
//  * Insert workflow tracking — matches Dart: FormApi.insertWorkflowTracking()
//  */
// export async function insertWorkflowTracking({
//   inputKey1Name,
//   primaryKey,
//   workflowId,
//   username,
// }) {
//   try {
//     const response = await api.post(
//       `/api/workflow-tracking/insert?inputKey1Name=${inputKey1Name}&inputKey1Value=${primaryKey}&workflowId=${workflowId}&referenceEmployee=${username}`,
//     );
//     return response.status === 200 || response.status === 201;
//   } catch (err) {
//     console.error("❌ insertWorkflowTracking error:", err);
//     return false;
//   }
// }

// /**
//  * Evaluate business rules — matches Dart: FormApi.evaluateRules()
//  */
// export async function evaluateRules(processId, workflowId, values) {
//   try {
//     if (!processId) {
//       throw new Error("🚫 processId missing before evaluateRules API call!");
//     }

//     console.log(
//       `🧠 evaluateRules() called with processId: '${processId}', workflowId: '${workflowId}'`,
//     );

//     const response = await api.post(
//       `/api/rules/evaluate/${processId}/${workflowId}`,
//       values,
//       { headers: { "Content-Type": "application/json" } },
//     );

//     console.log("--- RULES API ---");
//     console.log("URL:", `/api/rules/evaluate/${processId}/${workflowId}`);
//     console.log("Status Code: 200");
//     console.log("Body:", response.data);
//     console.log("-----------------");

//     if (Array.isArray(response.data)) {
//       return response.data;
//     }
//     if (response.data && typeof response.data === "object") {
//       return Object.keys(response.data).length === 0 ? [] : [response.data];
//     }
//     return [];
//   } catch (err) {
//     console.error("❌ evaluateRules error:", err);
//     throw err;
//   }
// }

// /**
//  * Process workflow action — matches Dart: FormApi.processWorkflowAction()
//  */
// export async function processWorkflowAction({
//   workflowId,
//   processId,
//   primaryKey,
//   inputKey1,
//   nextProcessIds,
//   wptPrimeEmp,
//   username,
//   dimension1,
//   dimension2,
//   dimension3,
// }) {
//   try {
//     const params = new URLSearchParams();
//     params.append("workflowId", workflowId);
//     params.append("processId", processId);
//     params.append("primaryKey", primaryKey);
//     params.append("inputKey1", inputKey1 || "");
//     params.append("wptReferenceEmployee", username || "");
//     params.append("dim1", dimension1 || "");
//     params.append("dim2", dimension2 || "");
//     params.append("dim3", dimension3 || "");

//     if (nextProcessIds) {
//       params.append("nextProcessIds", nextProcessIds);
//     }
//     if (wptPrimeEmp) {
//       params.append("wptPrimeEmp", wptPrimeEmp);
//     }

//     const url = `/workflow/action?${params.toString()}`;
//     console.log("➡ processWorkflowAction URL:", url);

//     const response = await api.post(url);
//     console.log("processWorkflowAction status:", response.status);
//     return response.status === 200;
//   } catch (err) {
//     console.error("❌ processWorkflowAction error:", err);
//     return false;
//   }
// }

// /**
//  * Call workflow complete API — matches Dart: FormApi.callWorkflowCompleteApi()
//  */
// export async function callWorkflowCompleteApi({
//   processId,
//   primaryKey,
//   wptPrimeEmp,
//   inputKey1,
//   username,
// }) {
//   try {
//     const url =
//       `/workflow/complete` +
//       `?wptProcessId=${processId}` +
//       `&wptInputKey1=${inputKey1 || ""}` +
//       `&wptInputValue1=${primaryKey}` +
//       `&wptPrimeRespEmployee=${username || ""}`;
//     const response = await api.post(url);
//     console.log("===== COMPLETE API DEBUG =====");

//     console.log("processId:", processId);
//     console.log("primaryKey:", primaryKey);
//     console.log("inputKey1:", inputKey1);
//     console.log("username:", username);
//     console.log("wptPrimeEmp:", wptPrimeEmp);

//     console.log("==============================");
//     if (response.status === 200) {
//       console.log("✅ Step 10: External Workflow API Success");
//     } else {
//       throw new Error(`External API failed with status: ${response.status}`);
//     }
//   } catch (err) {
//     console.error("❌ Step 10: External API Error:", err);
//     throw err;
//   }
// }

// /**
//  * Process field change — matches Dart: FormApi.processFieldChange()
//  * Handles LOAD, RELOAD, ENABLE, DISABLE change types
//  */
// export async function processFieldChange({
//   conditions = [],
//   field = {},
//   selectedValue,
//   processId,
//   onUpdate,
//   onReload,
//   onEffect,
// }) {
//   const tableField = (field.tableField || field.formField || "")
//     .toString()
//     .trim();

//   console.log("🔥 FIELD CHANGE START");
//   console.log("➡ Field:", tableField);
//   console.log("➡ Value:", selectedValue);
//   console.log("➡ ProcessId:", processId);

//   if (!tableField) {
//     console.log("⚠️ Skipped: empty tableField");
//     return;
//   }

//   const matchedConditions = conditions.filter((c) => {
//     const condField = (c.TableField || c.tableField || "").toString().trim();
//     return condField.toLowerCase() === tableField.toLowerCase();
//   });

//   console.log("🧠 Matched Conditions:", matchedConditions.length);

//   if (matchedConditions.length === 0) return;

//   for (const cond of matchedConditions) {
//     const changeType = (cond.ChangeType || cond.changetype || "")
//       .toString()
//       .toUpperCase();

//     switch (changeType) {
//       case "LOAD":
//       case "PAGELOAD": {
//         const updates = await handleOnChange(
//           processId,
//           tableField,
//           selectedValue,
//         );
//         if (updates && onUpdate) {
//           await onUpdate(updates);
//         }
//         break;
//       }

//       case "RELOAD":
//       case "PAGERELOAD": {
//         const ddTableField = cond.ddTableField?.toString() || "";
//         const ddFilterField1 = cond.ddFilterField1?.toString() || "";

//         let dynamicKey = null;

//         if (ddFilterField1.includes("=")) {
//           dynamicKey = ddFilterField1
//             .split("=")
//             .pop()
//             .replace(/formfield\./g, "")
//             .trim();
//         }

//         const params = {
//           processId,
//           changedField: tableField,
//           ddTableField,
//           ddFilterField1,
//         };

//         if (dynamicKey) {
//           params[dynamicKey] = selectedValue;
//         }

//         const newOptions = await handleReload(params);
//         if (newOptions && onReload) {
//           onReload(cond, newOptions);
//         }
//         break;
//       }

//       case "ENABLE":
//       case "DISABLE": {
//         const effects = await fetchFieldEffects(
//           processId,
//           selectedValue,
//           tableField,
//         );
//         if (effects && onEffect) {
//           onEffect(effects);
//         }
//         break;
//       }

//       default:
//         break;
//     }
//   }
// }

// /**
//  * Get prime responsible employee — matches Dart: FormApi.getPrimeResponsibleEmployee()
//  */
// // =========================================================
// // GET PRIME RESPONSIBLE EMPLOYEE (Matches Dart Implementation)
// // =========================================================

// export async function getPrimeResponsibleEmployee({
//   employee,
//   dim1,
//   dim2,
//   dim3,
//   processId,
//   workflowId,
// }) {
//   try {
//     const params = new URLSearchParams();
//     params.append("employee", employee || "");
//     if (dim1) params.append("dim1", dim1);
//     if (dim2) params.append("dim2", dim2);
//     if (dim3) params.append("dim3", dim3);
//     params.append("processId", processId);
//     params.append("workflowId", workflowId);

//     const response = await api.get(`/workflow/getPrimeEmployee?${params.toString()}`);
//     return response.data?.wpt_prime_resp_employee?.toString() || null;
//   } catch (err) {
//     console.error("❌ getPrimeResponsibleEmployee API execution fault:", err);
//     return null;
//   }
// }

// // =========================================================
// // SYSTEM USER CONTEXT UTILITY LOOKUP
// // =========================================================


// /**
//  * Fetch process ID from workflow
//  * GET /api/second-form/process-id/{workflowId}
//  */
// export async function fetchProcessId(workflowId) {
//   try {
//     const response = await api.get(
//       `/form-structure/${workflowId}/form-structure`,
//     );
//     return response.data?.processId?.toString() || null;
//   } catch (err) {
//     console.error("❌ fetchProcessId error:", err);
//     return null;
//   }
// }

// /**
//  * Fetch form bundle — convenience method combining multiple API calls
//  */
// export async function fetchFormBundle(processId, menuItem) {
//   try {
//     const formData = await fetchFormStructure(processId);
//     const conditions = await fetchFormConditions(processId);
//     let tableName = formData.tableName || null;

//     if (!tableName) {
//       tableName = await getTableByProcess(processId);
//     }

//     return {
//       formData,
//       tableName: tableName || "UNKNOWN_TABLE",
//       conditions: conditions || [],
//       menuItem,
//     };
//   } catch (err) {
//     console.error("❌ fetchFormBundle error:", err);
//     throw err;
//   }
// }
// export async function updateRecord({
//   tableName,
//   record,
//   newValues,
//   primaryKeys,
// }) {
//   try {
//     let updateUrl = `${BASE_URL}/api/subProcess/dynamic/update?table=${tableName}`;

//     primaryKeys.forEach((pk) => {
//       if (pk.includes(":")) {
//         const split = pk.split(":");

//         updateUrl += `&${split[0]}=${encodeURIComponent(split[1])}`;
//       }
//     });

//     const response = await axios.put(updateUrl, newValues, {
//       headers: {
//         "Content-Type": "application/json",
//       },
//     });

//     return response.status === 200;
//   } catch (e) {
//     console.error(e);

//     return false;
//   }
// }

// export function getUserContext() {
//   return {
//     username:
//       localStorage.getItem("username") ||
//       sessionStorage.getItem("username") ||
//       "",

//     fullName:
//       localStorage.getItem("fullName") ||
//       sessionStorage.getItem("fullName") ||
//       "",

//     employeeId:
//       localStorage.getItem("employeeId") ||
//       sessionStorage.getItem("employeeId") ||
//       "",

//     dimension1:
//       localStorage.getItem("dimension1") ||
//       sessionStorage.getItem("dimension1") ||
//       "",

//     dimension2:
//       localStorage.getItem("dimension2") ||
//       sessionStorage.getItem("dimension2") ||
//       "",

//     dimension3:
//       localStorage.getItem("dimension3") ||
//       sessionStorage.getItem("dimension3") ||
//       "",

//     email:
//       localStorage.getItem("email") ||
//       sessionStorage.getItem("email") ||
//       "",

//     mobileNo:
//       localStorage.getItem("mobileNo") ||
//       sessionStorage.getItem("mobileNo") ||
//       "",
//   };
// }
// export async function runPageLoadConditions({
//   fields,
//   conditions,
//   values,
//   processId,
//   processFieldChange,
//   onUpdate,
//   onReload,
//   onEffect,
// }) {
//   for (const field of fields) {
//     const value = values[field.formField] || "";

//     await processFieldChange({
//       conditions,
//       field,
//       selectedValue: value,
//       processId,
//       onUpdate,
//       onReload,
//       onEffect,
//     });
//   }
// }
// export function applyFieldEffects(effects = []) {
//   const map = {};

//   effects.forEach((effect) => {
//     const field =
//       effect.tableField ||
//       effect.TableField ||
//       "";

//     const action = (
//       effect.changeType ||
//       effect.ChangeType ||
//       ""
//     ).toUpperCase();

//     if (action === "DISABLE") {
//       map[field] = true;
//     }

//     if (action === "ENABLE") {
//       map[field] = false;
//     }
//   });

//   return map;
// }
