// src/services/entryService.js
import axios from "axios";

// ==========================================================================
// AXIOS BASE CONFIGURATION (Unified Context Routing)
// ==========================================================================
const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5570";

const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Dropdown memory allocation mapping matching Dart FormApi cache layer
const dropdownCache = new Map();

// ==========================================================================
// LOOKUP & METADATA RETRIEVAL PIPELINES
// ==========================================================================

/**
 * Fetch dropdown options from a static list or remote API query
 * Matches Dart: FormApi.getDropdownOptions()
 *//**
 * Fetch dropdown options from a static list or remote API query
 * Matches Dart: FormApi.getDropdownOptions() and enforces uniqueness globally.
 */
export async function getDropdownOptions(
  validationAttr,
  otherValidation1 = "",
  contextualPayload = null,
) {
  if (!validationAttr) return [];

  // 1. Handle hardcoded fallback string arrays split by forward slashes
  if (validationAttr.includes("/")) {
    return [
      ...new Set(
        validationAttr
          .split("/")
          .map((v) => v.trim())
          .filter(Boolean),
      ),
    ];
  }

  // Create a unique lookup key for cache validation
  const cacheKey = `${validationAttr}##${otherValidation1 || ""}##${JSON.stringify(contextualPayload || {})}`;
  if (dropdownCache.has(cacheKey)) {
    return dropdownCache.get(cacheKey);
  }

  // Clean structural keys from formatting pipes only for tableAndColumnVal
  const tableAndColumnVal = validationAttr.split("|")[0];

  // 🎯 THE FIX: Retain the entire validation string matrix instead of splitting away the pipes!
  const validationParamVal = otherValidation1 || "";

  const encodedTableColumn = encodeURIComponent(tableAndColumnVal);
  const encodedValidation = encodeURIComponent(validationParamVal);

  const urlString =
    `/api/dynamic-query/column/new` +
    `?tableAndColumn=${encodedTableColumn}` +
    `&validation=${encodedValidation}`;

  try {
    // 🎯 THE FIX: Pass the incoming context object payload straight through without filter blocks!
    const requestBody = contextualPayload || {};

    console.log("🚀 EXECUTING DROPDOWN POST via entryService");
    console.log("   → URL:", urlString);
    console.log("   → Payload:", JSON.stringify(requestBody));

    const response = await api.post(urlString, requestBody);

    // Map raw data to string elements, filter blanks, and strip duplicates globally
    const uniqueOptions = Array.isArray(response.data)
      ? [
          ...new Set(
            response.data.map((e) => String(e || "").trim()).filter(Boolean),
          ),
        ]
      : [];

    dropdownCache.set(cacheKey, uniqueOptions);
    return uniqueOptions;
  } catch (err) {
    console.error("❌ getDropdownOptions raw network exception:", err);
    return [];
  }
}

/**
 * Search autocomplete query match values via API
 * Matches Dart: FormApi.searchOptions()
 */
export async function searchOptions(validation, keyword) {
  if (!validation || !keyword) return [];
  try {
    const response = await api.get(
      `/form-structure/search?tableColumn=${validation}&keyword=${keyword}`,
    );
    return Array.isArray(response.data)
      ? response.data.map((e) => (e.field ? String(e.field) : ""))
      : [];
  } catch (err) {
    console.error("⚠️ searchOptions error:", err);
    return [];
  }
}

/**
 * Get core database entity maps assigned to a process identifier
 * Matches Dart: FormApi.getTableByProcess()
 */
export async function getTableByProcess(processId) {
  try {
    const response = await api.get(
      `/form-structure/getTableByProcess/${processId}`,
    );
    const data = response.data || {};

    if (Array.isArray(data.tableNames)) {
      return data.tableNames.map((e) => String(e).trim()).filter(Boolean);
    }

    if (data.tableName) {
      return [String(data.tableName).trim()];
    }

    return [];
  } catch (err) {
    console.error("❌ getTableByProcess error:", err);
    return [];
  }
}

// ==========================================================================
// INTERACTIVE REACTIVE EVENT HANDLERS (Cascades & Dependencies)
// ==========================================================================

/**
 * Handle LOAD / PAGELOAD operational state mutation cascades
 * Matches Dart: FormApi.handleOnChange()
 */
export async function handleOnChange(processId, changedField, selectedValue) {
  try {
    const response = await api.post(
      `/form-structure/on-change?processId=${processId}&changedField=${changedField}`,
      { value: selectedValue },
    );
    return response.data && Object.keys(response.data).length > 0
      ? response.data
      : null;
  } catch (err) {
    console.error("❌ handleOnChange error:", err);
    return null;
  }
}

/**
 * Handle RELOAD / PAGERELOAD dynamic cascades (Isolates primitive keys from object responses)
 * Matches Dart: FormApi.handleReload()
 */
export async function handleReload(queryParams) {
  try {
    const response = await api.get("/form-structure/lookup", {
      params: queryParams,
    });
    const decoded = response.data;

    if (Array.isArray(decoded) && decoded.length > 0) {
      const firstRow = decoded[0];

      // Dynamic Key Interception — identical behavior to: final columnKey = firstRow.keys.first;
      const columnKey = Object.keys(firstRow)[0];

      return [
        ...new Set(
          decoded.map((e) => e[columnKey]?.toString() || "").filter(Boolean),
        ),
      ];
    }
    return [];
  } catch (error) {
    console.error("❌ handleReload Error:", error);
    return [];
  }
}

/**
 * Handle ENABLE / DISABLE component mutation matrices via context rules
 * Matches Dart: FormApi.fetchFieldEffects()
//  */
// export async function fetchFieldEffects(processId, selectedValue, tableField) {
//   try {
//     const response = await api.get(
//       `/api/dynamic-query/field-effects?process=${processId}&approved=${selectedValue}&tableField=${tableField}`
//     );
//     return Array.isArray(response.data) ? response.data : null;
//   } catch (err) {
//     console.error("❌ fetchFieldEffects error:", err);
//     return null;
//   }
// }
export async function fetchFieldEffects(processId, selectedValue, tableField) {
  // Fallback structural safety checks
  const pid = processId || "";
  const val = selectedValue || "";
  const field = tableField || "";

  try {
    const response = await api.get(
      // 🚀 CHANGE processId to process, AND value to approved
      `/api/dynamic-query/field-effects?process=${pid}&approved=${val}&tableField=${field}`,
    );

    if (response && response.data && Array.isArray(response.data)) {
      return response.data;
    }
    return null;
  } catch (err) {
    console.error("❌ fetchFieldEffects API Error:", err.message || err);
    return null;
  }
}
// ==========================================================================
// GEOLOCATION AUTHENTICATION PIPELINE
// ==========================================================================

/**
 * Validates device location metrics coordinates dynamically against site perimeters
 * Matches Dart: FormApi.validateLocation()
 */
export async function validateLocation({ processNo, latitude, longitude }) {
  try {
    const response = await api.get("/api/LocationMaster/validate", {
      params: {
        processNo,
        latitude: latitude.toString(),
        longitude: longitude.toString(),
      },
    });
    return response.data;
  } catch (err) {
    console.error("❌ Geolocation perimeter lookup verification failure:", err);
    throw err;
  }
}

// ==========================================================================
// CORE TRANSACTION PROCESSORS & STEP ORCHESTRATION HOOKS
// ==========================================================================

/**
 * Submit data transformation blocks directly into mapped table parameters
 * Matches Dart: FormApi.submitDynamicInsert()
 */
// export async function submitDynamicInsert(tableName, values) {
//   try {
//     const response = await api.post(
//       `/form-structure/dynamic-insert/${tableName}`,
//       values,
//     );
//     if (response.status !== 200 && response.status !== 201) {
//       throw new Error("Failed to save data dynamic response matrix error.");
//     }
//     return response.data;
//   } catch (err) {
//     console.error(
//       "❌ Network execution breakdown inside submitDynamicInsert:",
//       err,
//     );
//     throw err;
//   }
// }
// src/services/entryService.jsx

export async function submitDynamicInsert(tableName, processId, values) {
  try {
    // 🔥 FIX: Add processId as query parameter (Matches Dart exactly)
    const url = `/form-structure/dynamic-insert/${tableName}?processId=${processId}`;
    
    const response = await api.post(url, values);
    
    if (response.status !== 200 && response.status !== 201) {
      throw new Error("Failed to save data dynamic response matrix error.");
    }
    return response.data;
  } catch (err) {
    console.error(
      "❌ Network execution breakdown inside submitDynamicInsert:",
      err,
    );
    throw err;
  }
}
/**
 * Update transaction boundaries matching specified constraints
 */
export async function updateRecord({ tableName, newValues, primaryKeys }) {
  try {
    let updateUrl = `/api/subProcess/dynamic/update?table=${tableName}`;
    primaryKeys.forEach((pk) => {
      if (pk.includes(":")) {
        const [key, val] = pk.split(":");
        updateUrl += `&${key}=${encodeURIComponent(val)}`;
      }
    });

    const response = await api.put(updateUrl, newValues);
    return response.status === 200;
  } catch (e) {
    console.error("❌ Form update processing route failed:", e);
    return false;
  }
}

/**
 * Evaluate business intelligence constraints against rules runtime framework
 * Matches Dart: FormApi.evaluateRules()
 */
export async function evaluateRules(processId, workflowId, values) {
  if (!processId)
    throw new Error(
      "🚫 processId parameter target was missing on execution frame.",
    );
  try {
    const response = await api.post(
      `/api/rules/evaluate/${processId}/${workflowId}`,
      values,
    );
    return Array.isArray(response.data)
      ? response.data
      : [response.data].filter(Boolean);
  } catch (err) {
    console.error("❌ evaluateRules engine failure:", err);
    throw err;
  }
}

/**
 * Intercept context assignment configurations to map reallocated user dependencies
 * Matches Dart: FormApi.getPrimeResponsibleEmployee()
 */
export async function getPrimeResponsibleEmployee({
  employee,
  dim1,
  dim2,
  dim3,
  processId,
  workflowId,
}) {
  try {
    const response = await api.get(`/workflow/getPrimeEmployee`, {
      params: { employee, dim1, dim2, dim3, processId, workflowId },
    });
    return response.data?.wpt_prime_resp_employee || null;
  } catch (err) {
    console.error("❌ getPrimeResponsibleEmployee API tracking fault:", err);
    return null;
  }
}

/**
 * Stream binary blocks down to target asset servers
 * Matches Dart: FormApi.uploadDocument()
 */
export async function uploadDocument({
  primaryKey,
  docType,
  file,
  employeeId,
}) {
  try {
    const formData = new FormData();
    formData.append(
      "documentCreatedBy",
      employeeId || localStorage.getItem("username") || "unknown",
    );
    formData.append("documentKey1", primaryKey.toString());
    formData.append("documentType", docType);
    formData.append("transactionNumber", primaryKey.toString());
    if (file) formData.append("file", file, file.name);

    const response = await axios.post(
      `${BASE_URL}/api/documents/upload`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.status === 200;
  } catch (err) {
    console.error("❌ uploadDocument attachment processor failure:", err);
    return false;
  }
}

/**
 * Create initial audit step constraints
 * Matches Dart: FormApi.insertWorkflowTracking()
 */
export async function insertWorkflowTracking({
  inputKey1Name,
  primaryKey,
  workflowId,
  username,
}) {
  try {
    const response = await api.post(
      `/api/workflow-tracking/insert?inputKey1Name=${inputKey1Name}&inputKey1Value=${primaryKey}&workflowId=${workflowId}&referenceEmployee=${username}`,
    );
    return response.status === 200 || response.status === 201;
  } catch (err) {
    console.error("❌ insertWorkflowTracking engine tracking error:", err);
    return false;
  }
}

/**
 * Move process tokens along the tracking pipeline mapping operational attributes
 * Matches Dart: FormApi.processWorkflowAction()
//  */
// export async function processWorkflowAction({
//   workflowId,
//   processId,
//   primaryKey,
//   inputKey1,
//   inputKey2,        // ADD THIS
//   primaryKey2,      // ADD THIS
//   inputKey3,        // ADD THIS
//   primaryKey3,      // ADD THIS
//   nextProcessIds,
//   wptPrimeEmp,
//   username,
//   dim1,
//   dim2,
//   dim3,
// }) {
//   try {
//     const params = new URLSearchParams({
//       workflowId,
//       processId,
//       primaryKey,
//       inputKey1: inputKey1 || "",
//       wptReferenceEmployee: username || "",
//       dim1: dim1 || "",
//       dim2: dim2 || "",
//       dim3: dim3 || "",
//     });

//     // ADD THESE LINES
//     if (inputKey2 && primaryKey2 !== null && primaryKey2 !== undefined) {
//       params.append("inputKey2", inputKey2);
//       params.append("primaryKey2", primaryKey2);
//     }
    
//     if (inputKey3 && primaryKey3 !== null && primaryKey3 !== undefined) {
//       params.append("inputKey3", inputKey3);
//       params.append("primaryKey3", primaryKey3);
//     }

//     if (nextProcessIds) params.append("nextProcessIds", nextProcessIds);
//     if (wptPrimeEmp) params.append("wptPrimeEmp", wptPrimeEmp);

//     const response = await api.post(`/workflow/action?${params.toString()}`);
//     return response.status === 200;
//   } catch (err) {
//     console.error("❌ processWorkflowAction pipeline transition error:", err);
//     return false;
//   }
// }
// src/services/entryService.jsx

export async function processWorkflowAction({
  workflowId,
  processId,
  primaryKey,
  inputKey1,
  inputKey2,
  primaryKey2,
  inputKey3,
  primaryKey3,
  nextProcessIds,
  wptPrimeEmp,
  username,
  dim1,
  dim2,
  dim3,
}) {
  try {
    // Build URL with all parameters (Matches Dart exactly)
    let url = `${BASE_URL}/workflow/action`;
    const params = new URLSearchParams();
    
    // Required parameters
    params.append('workflowId', workflowId);
    params.append('processId', processId);
    params.append('primaryKey', primaryKey);
    params.append('inputKey1', inputKey1 || '');
    
    // 🔥 inputKey2 and primaryKey2 (Matches Dart)
    if (inputKey2 && inputKey2.trim() !== '') {
      params.append('inputKey2', inputKey2);
    }
    if (primaryKey2 !== null && primaryKey2 !== undefined && primaryKey2 !== '') {
      params.append('primaryKey2', primaryKey2);
    }

    // 🔥 inputKey3 and primaryKey3 (Matches Dart)
    if (inputKey3 && inputKey3.trim() !== '') {
      params.append('inputKey3', inputKey3);
    }
    if (primaryKey3 !== null && primaryKey3 !== undefined && primaryKey3 !== '') {
      params.append('primaryKey3', primaryKey3);
    }

    // 🔥 User context with Capital D (Matches Dart exactly)
    params.append('wptReferenceEmployee', username || '');
    params.append('Dim1', dim1 || '');
    params.append('Dim2', dim2 || '');
    params.append('Dim3', dim3 || '');

    // Optional parameters
    if (nextProcessIds && nextProcessIds.trim() !== '') {
      params.append('nextProcessIds', nextProcessIds);
    }
    if (wptPrimeEmp && wptPrimeEmp.trim() !== '') {
      params.append('wptPrimeEmp', wptPrimeEmp);
    }

    const fullUrl = `${url}?${params.toString()}`;
    console.log('➡ processWorkflowAction URL:', fullUrl);

    const response = await api.post(fullUrl);
    console.log('processWorkflowAction status:', response.status);
    
    return response.status === 200;
  } catch (err) {
    console.error('❌ processWorkflowAction pipeline transition error:', err);
    return false;
  }
}
/**
 * Deliver resolution steps down to complete open context tracking loops
 * Matches Dart: FormApi.callWorkflowCompleteApi()
 */
export async function callWorkflowCompleteApi({
  processId,
  primaryKey,
  inputKey1,
  username,
}) {
  try {
    await api.post(
      `/workflow/complete?wptProcessId=${processId}&wptInputKey1=${inputKey1 || ""}&wptInputValue1=${primaryKey}&wptPrimeRespEmployee=${username}`,
    );
  } catch (err) {
    console.error(
      "❌ callWorkflowCompleteApi processing exception context dropped:",
      err,
    );
    throw err;
  }
}

/**
 * Call external endpoints (Bypassed cleanly on execution block errors)
 * Matches Dart: FormApi.callThirdPartyAPI()
 */
export async function callThirdPartyAPI(processId, submitResponse) {
  try {
    const response = await api.post(
      `/api/third-party/execute/${processId}`,
      submitResponse,
    );
    return response.data;
  } catch (err) {
    console.error("❌ Bypassing callThirdPartyAPI process exception:", err);
    throw err;
  }
}

// ==========================================================================
// SYSTEM METADATA STRUCTS & FALLBACK STORAGE LOOKUPS
// ==========================================================================

export function getUserContext() {
  const getStorage = (key) =>
    localStorage.getItem(key) || sessionStorage.getItem(key) || "";
  return {
    username: getStorage("username"),
    fullName: getStorage("fullName"),
    employeeId: getStorage("employeeId"),
    dimension1: getStorage("dimension1"),
    dimension2: getStorage("dimension2"),
    dimension3: getStorage("dimension3"),
    mobileNo: getStorage("mobileNo"),
    email: getStorage("email"),
    region: getStorage("region"),
  };
}

/**
 * Fetch structure profiles for asynchronous rendering views
 */
export async function fetchFormStructure(processId) {
  try {
    const response = await api.get(`/form-structure/form/${processId}`);
    return Array.isArray(response.data) && response.data.length > 0
      ? response.data[0]
      : response.data || {};
  } catch (err) {
    console.error("❌ fetchFormStructure profile query error:", err);
    throw err;
  }
}

/**
 * Load conditions configuration sets
 */
export async function fetchFormConditions(processId) {
  try {
    const response = await api.get(`/form-structure/${processId}/conditions`);
    if (!Array.isArray(response.data)) return [];
    return response.data.map((e) => ({
      ...e,
      TableField: e.TableField || e.tableField || "",
      ChangeType: e.ChangeType || e.changetype || "",
      ddTableField: e.ddTableField || "",
      ddFilterField1: e.ddFilterField1 || "",
    }));
  } catch (err) {
    console.error(
      "❌ fetchFormConditions logic configuration query error:",
      err,
    );
    return [];
  }
}

/**
 * Fetch complete form data bundle for a given processId + menuItem context.
 * Provides error validation parity with Dart: FormService.fetchFormBundle()
 * * @param {string} processId - Target process identifier string.
 * @param {Object} menuItem - App menu context config mapping details.
 * @returns {Promise<Object>} Mapped form configurations object payload.
 * @param {Object|null} contextualPayload
 */
export async function fetchFormBundle(processId, menuItem) {
  try {
    console.log("🧠 [entryService.fetchFormBundle] Called with:");
    console.log("   → processId:", processId);
    console.log("   → menuItem:", menuItem);
    console.log("==================================================");

    if (!processId || processId.trim() === "") {
      throw new Error("❌ processId is empty in fetchFormBundle!");
    }

    if (
      !menuItem ||
      !menuItem.workflow ||
      menuItem.workflow.toString().trim() === ""
    ) {
      throw new Error("❌ workflowId is empty in fetchFormBundle!");
    }

    // 1️⃣ Fetch Form Structure Profile Array Mapping
    const formRes = await api.get(`/form-structure/form/${processId}`);
    const decoded = formRes.data;

    let formData = {};
    let tableName = "DefaultTable";

    // ✅ Parity Step: Handle both array list and object JSON responses properly
    if (Array.isArray(decoded) && decoded.length > 0) {
      // Dart FirstWhere constraint: Match any element containing a truthy tableName
      const firstWithTable =
        decoded.find(
          (e) => e && e.tableName && e.tableName.toString().trim() !== "",
        ) || decoded[0];

      formData = firstWithTable || {};
      tableName = formData.tableName || "DefaultTable";
    } else if (decoded && typeof decoded === "object") {
      formData = decoded;
      tableName = decoded.tableName || "DefaultTable";
    }

    console.log(
      "✅ Extracted tableName from form response parsing:",
      tableName,
    );

    // 2️⃣ Fetch Conditions (Strict Array Mappings)
    let conditions = [];
    try {
      const condRes = await api.get(`/form-structure/${processId}/conditions`);
      if (Array.isArray(condRes.data)) {
        conditions = condRes.data.map((e) => ({
          ...e,
          TableField: e.TableField || e.tableField || "",
          ChangeType: e.ChangeType || e.changetype || "",
          ddTableField: e.ddTableField || "",
          ddFilterField1: e.ddFilterField1 || "",
        }));
      }
    } catch (condErr) {
      console.warn(
        "ℹ️ Optional logic condition parameters skipped:",
        condErr.message,
      );
    }

    // 3️⃣ Try to enhance tableName query configurations from workflow if still missing
    const workflowId = menuItem.workflow || menuItem.workflowId;
    if (
      (tableName === "DefaultTable" ||
        tableName === "UNKNOWN_TABLE" ||
        !tableName) &&
      workflowId
    ) {
      try {
        const structRes = await api.get(
          `/form-structure/${workflowId}/form-structure`,
        );
        if (structRes.data && structRes.data.tableName) {
          tableName = structRes.data.tableName;
        }
      } catch (structErr) {
        console.warn(
          "ℹ️ Fallback workflow structural lookup map skipped:",
          structErr.message,
        );
      }
    }

    // 4️⃣ Optional dynamic column verification query execution route
    try {
      await api.get(`/api/dynamic-query/column`, {
        params: { tableAndColumn: "SubContractorMaster.FullName" },
      });
    } catch (apiErr) {
      console.log("Dynamic column verification check step:", apiErr.message);
    }

    console.log("✅ Final resolved activeTableName:", tableName);
    console.log(
      "✅ Mapped conditions execution track length:",
      conditions.length,
    );

    return {
      formData,
      conditions,
      tableName: tableName || "DefaultTable",
    };
  } catch (err) {
    console.error(
      "❌ [entryService.fetchFormBundle] Failed execution stack:",
      err.message,
    );

    // Toast alerts mirror Flutter's showSnackBar interface blocks for app networks
    if (err.message?.includes("Network Error") || !window.navigator.onLine) {
      toast.error("No Internet Connection or server connection timeouts.");
    } else {
      toast.error(`Fetch Form Bundle Error: ${err.message}`);
    }

    throw err;
  }
}

export async function fetchProcessId(workflowId) {
  try {
    const response = await api.get(
      `/form-structure/${workflowId}/form-structure`,
    );
    return response.data?.processId?.toString() || null;
  } catch (err) {
    console.error("❌ fetchProcessId error:", err);
    return null;
  }
}

export async function analyzeDocument({
  file,
  fileName,
  jsonTemplate,
  dropdownData,
}) {
  try {
    const formData = new FormData();

    // Matches Flutter request.fields
    formData.append("description", "");
    formData.append("jsonTemplate", JSON.stringify(jsonTemplate || {}));
    formData.append("dropdownData", JSON.stringify(dropdownData || {}));

    // Matches Flutter MultipartFile field name
    if (file) {
      formData.append("image", file, fileName || file.name);
    }

    const response = await axios.post(
      `${BASE_URL}/api/javaai/analyze`,
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      },
    );

    console.log("✅ AI Response:", response.data);

    return response.data;
  } catch (error) {
    console.error("❌ AI Analyze Error:", error);

    return null;
  }
}

// ==========================================================================
// DOCUMENT STORAGE LAYER PIPELINES (Dart DocumentService Replica)
// ==========================================================================

/**
 * Fetch document attachments list from database context.
 * 1:1 Parity match with Dart DocumentService.fetchDocuments()
 * * @param {string} primaryKeyName - Mapped document key string descriptor.
 * @param {string|number} docId - Target primary record index value.
 * @returns {Promise<Array<Object>>} List of retrieved document mapping arrays.
 */
export async function fetchDocuments({ primaryKeyName, docId }) {
  if (!primaryKeyName || !docId) return [];

  try {
    const urlString = "/api/documents/documents";

    // Group properties exactly inside the payload schema expected by Spring Boot
    const requestBody = {
      documentKey1Name: primaryKeyName,
      documentKey1Value: docId.toString(),
    };

    console.log("🚀 EXECUTING FETCH DOCUMENTS POST via entryService");
    console.log("   → URL:", urlString);
    console.log("   → Payload:", JSON.stringify(requestBody));

    const response = await api.post(urlString, requestBody);

    if (response.status !== 200) {
      throw new Error("Failed to load documents");
    }

    return Array.isArray(response.data) ? response.data : [];
  } catch (err) {
    console.error("❌ fetchDocuments raw network exception:", err);
    throw err;
  }
}

/**
 * Get direct stream URL mapping for a specified binary block key.
 * 1:1 Parity match with Dart DocumentService.getDocumentViewUrl()
 * * @param {string} documentKey - Mapped database storage element key string.
 * @returns {string} Fully qualified web resource destination string endpoint.
 */
export function getDocumentViewUrl(documentKey) {
  if (!documentKey) return "";
  return `${BASE_URL}/api/documents/view/${documentKey}`;
}
