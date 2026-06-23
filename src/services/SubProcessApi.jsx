// // src/services/SubProcessApi.js

// import axios from "axios";

// const BASE_URL =
//   process.env.REACT_APP_API_URL || "http://localhost:5570";

// // =======================================================
// // FETCH FORM + RECORD + CONDITIONS
// // =======================================================

// export async function getFormAndRecord({
//   formId,
//   tableName,
//   record = {},
//   primaryKeys = [],
//   isAdd,
// }) {
//   let formStructure = [];

//   let recordData = {};

//   let conditions = [];

//   const suffix = isAdd ? "_Add" : "_Edit";

//   const targetFormId = `${formId}${suffix}`;

//   // =====================================================
//   // 1️⃣ FETCH FORM STRUCTURE
//   // =====================================================

//   try {
//     const formUrl = `${BASE_URL}/form-structure/form/${targetFormId}`;

//     console.log("➡️ Fetching form structure:", formUrl);

//     const formRes = await axios.get(formUrl);

//     formStructure = formRes?.data || [];

//     console.log("✅ Form structure fetched");
//   } catch (error) {
//     console.error("❌ Error fetching form structure:", error);

//     formStructure = [];
//   }

//   // =====================================================
//   // 2️⃣ FETCH RECORD DATA (EDIT MODE)
//   // =====================================================

//   if (!isAdd && record && primaryKeys?.length > 0) {
//     try {
//       let url =
//         `${BASE_URL}/api/subProcess/dynamic/get?table=${tableName}`;

//       primaryKeys.forEach((pk) => {
//         if (pk.includes(":")) {
//           const split = pk.split(":");

//           url += `&${split[0]}=${encodeURIComponent(split[1])}`;
//         } else {
//           const value = record?.[pk];

//           if (value !== undefined && value !== null) {
//             url += `&${pk}=${encodeURIComponent(value)}`;
//           }
//         }
//       });

//       console.log("📡 Record GET URL:", url);

//       const res = await axios.get(url);

//       recordData = res?.data || {};
//     } catch (error) {
//       console.error("❌ Error fetching record data:", error);

//       recordData = {};
//     }
//   }

//   // =====================================================
//   // 3️⃣ FETCH CONDITIONS
//   // =====================================================

//   try {
//     const condUrl =
//       `${BASE_URL}/form-structure/${targetFormId}/conditions`;

//     console.log("📡 Fetching conditions:", condUrl);

//     const condRes = await axios.get(condUrl);

//     if (Array.isArray(condRes?.data)) {
//       conditions = condRes.data;
//     }
//   } catch (error) {
//     console.error("❌ Error fetching conditions:", error);

//     conditions = [];
//   }

//   // =====================================================
//   // RETURN
//   // =====================================================

//   return {
//     formStructure,
//     recordData,
//     conditions,
//   };
// }

// // =======================================================
// // DELETE RECORD
// // =======================================================

// export async function deleteRecord({
//   tableName,
//   record,
//   primaryKeys,
// }) {
//   try {
//     let deleteUrl =
//       `${BASE_URL}/api/subProcess/dynamic/delete?table=${tableName}`;

//     primaryKeys.forEach((pk) => {
//       if (pk.includes(":")) {
//         const split = pk.split(":");

//         deleteUrl +=
//           `&${split[0]}=${encodeURIComponent(split[1])}`;
//       } else {
//         const value = record?.[pk];

//         if (value !== undefined && value !== null) {
//           deleteUrl +=
//             `&${pk}=${encodeURIComponent(value)}`;
//         }
//       }
//     });

//     console.log("📡 Delete API:", deleteUrl);

//     const response = await axios.delete(deleteUrl);

//     return response?.status === 200;
//   } catch (error) {
//     console.error("❌ Delete error:", error);

//     return false;
//   }
// }

// // =======================================================
// // UPDATE RECORD
// // =======================================================

// export async function updateRecord({
//   tableName,
//   record,
//   newValues,
//   primaryKeys,
// }) {
//   try {
//     let updateUrl =
//       `${BASE_URL}/api/subProcess/dynamic/update?table=${tableName}`;

//     primaryKeys.forEach((pk) => {
//       if (pk.includes(":")) {
//         const split = pk.split(":");

//         updateUrl +=
//           `&${split[0]}=${encodeURIComponent(split[1])}`;
//       } else {
//         const value = record?.[pk];

//         if (value !== undefined && value !== null) {
//           updateUrl +=
//             `&${pk}=${encodeURIComponent(value)}`;
//         }
//       }
//     });

//     console.log("📡 Update API:", updateUrl);

//     const response = await axios.put(
//       updateUrl,
//       newValues,
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//       },
//     );

//     return response?.status === 200;
//   } catch (error) {
//     console.error("❌ Update error:", error);

//     return false;
//   }
// }

// // =======================================================
// // ADD RECORD
// // =======================================================

// export async function addRecord({
//   tableName,
//   newValues,
// }) {
//   try {
//     const url =
//       `${BASE_URL}/api/subProcess/dynamic/add?table=${tableName}`;

//     console.log("📡 Add API:", url);

//     const response = await axios.post(
//       url,
//       newValues,
//       {
//         headers: {
//           "Content-Type": "application/json",
//         },
//       },
//     );

//     return (
//       response?.status === 200 ||
//       response?.status === 201
//     );
//   } catch (error) {
//     console.error("❌ Add error:", error);

//     return false;
//   }
// }









// src/services/SubProcessApi.js

import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";

// =======================================================
// FETCH FORM + RECORD + CONDITIONS
// Matches Dart: getFormAndRecord()
// =======================================================

export async function getFormAndRecord({
  formId,
  tableName,
  record = {},
  primaryKeys = [],
  isAdd,
}) {
  let formStructure = [];
  let recordData = {};
  let conditions = [];

  const suffix = isAdd ? "_Add" : "_Edit";
  const targetFormId = `${formId}${suffix}`;

  // =====================================================
  // 1️⃣ FETCH FORM STRUCTURE
  // =====================================================

  try {
    const formUrl = `${BASE_URL}/form-structure/form/${targetFormId}`;
    console.log("➡️ Fetching form structure from:", formUrl);

    const formRes = await axios.get(formUrl);

    if (formRes.status === 200) {
      formStructure = formRes?.data || [];
      console.log("✅ Form structure fetched successfully");
      console.log(`Form fields count: ${formStructure.length}`);
    } else {
      console.error(`❌ Failed to fetch form structure. Status: ${formRes.status}`);
      formStructure = [];
    }
  } catch (error) {
    console.error("❌ Error fetching form structure:", error);
    formStructure = [];
  }

  // =====================================================
  // 2️⃣ FETCH RECORD DATA (EDIT MODE)
  // =====================================================

  if (!isAdd && record && Object.keys(record).length > 0 && primaryKeys?.length > 0) {
    try {
      let url = `${BASE_URL}/api/subProcess/dynamic/get?table=${tableName}`;

      primaryKeys.forEach((pk) => {
        if (pk.includes(":")) {
          const split = pk.split(":");
          if (split.length === 2) {
            url += `&${split[0]}=${encodeURIComponent(split[1])}`;
          }
        } else {
          const value = record?.[pk];
          if (value !== undefined && value !== null) {
            url += `&${pk}=${encodeURIComponent(value.toString())}`;
          }
        }
      });

      console.log("📡 Fetching record data from:", url);

      const res = await axios.get(url);

      if (res.status === 200) {
        recordData = res?.data || {};
        console.log("✅ Record data fetched successfully:", Object.keys(recordData));
      } else {
        console.error(`❌ Failed to fetch record data. Status: ${res.status}`);
      }
    } catch (error) {
      console.error("❌ Error fetching record data:", error);
    }
  }

  // =====================================================
  // 3️⃣ FETCH CONDITIONS
  // =====================================================

  try {
    const condUrl = `${BASE_URL}/form-structure/${targetFormId}/conditions`;
    console.log("📡 Fetching conditions from:", condUrl);

    const condRes = await axios.get(condUrl);

    if (condRes.status === 200 && condRes?.data) {
      if (Array.isArray(condRes.data)) {
        conditions = condRes.data.map((e) => ({
          ...e,
          TableField: e.TableField || e.tableField || "",
          ChangeType: e.ChangeType || e.changetype || "",
          ddTableField: e.ddTableField || "",
          ddFilterField1: e.ddFilterField1 || "",
        }));
        console.log("✅ Conditions fetched successfully:", conditions.length);
      }
    } else {
      conditions = [];
    }
  } catch (error) {
    console.error("❌ Error fetching conditions:", error);
    conditions = [];
  }

  // =====================================================
  // RETURN
  // =====================================================

  return {
    formStructure,
    recordData,
    conditions,
  };
}

// =======================================================
// DELETE RECORD
// Matches Dart: deleteRecord()
// =======================================================

export async function deleteRecord({
  tableName,
  record,
  primaryKeys,
}) {
  try {
    let deleteUrl = `${BASE_URL}/api/subProcess/dynamic/delete?table=${tableName}`;

    primaryKeys.forEach((pk) => {
      if (pk.includes(":")) {
        const split = pk.split(":");
        deleteUrl += `&${split[0]}=${encodeURIComponent(split[1])}`;
      } else {
        const value = record?.[pk];
        if (value !== undefined && value !== null) {
          deleteUrl += `&${pk}=${encodeURIComponent(value.toString())}`;
        }
      }
    });

    console.log("📡 Calling delete API →", deleteUrl);

    const response = await axios.delete(deleteUrl);

    if (response.status === 200) {
      console.log("✅ Record deleted successfully");
      return true;
    } else {
      console.error(`❌ Delete failed: ${response.status} ${response.data}`);
      return false;
    }
  } catch (error) {
    console.error("❌ Error deleting record:", error);
    return false;
  }
}

// =======================================================
// UPDATE RECORD
// Matches Dart: updateRecord()
// =======================================================

export async function updateRecord({
  tableName,
  record,
  newValues,
  primaryKeys,
}) {
  try {
    let updateUrl = `${BASE_URL}/api/subProcess/dynamic/update?table=${tableName}`;

    primaryKeys.forEach((pk) => {
      if (pk.includes(":")) {
        const split = pk.split(":");
        updateUrl += `&${split[0]}=${encodeURIComponent(split[1])}`;
      } else {
        const value = record?.[pk];
        if (value !== undefined && value !== null) {
          updateUrl += `&${pk}=${encodeURIComponent(value.toString())}`;
        }
      }
    });

    console.log("📡 Calling update API →", updateUrl);
    console.log("📦 Payload →", newValues);

    const response = await axios.put(
      updateUrl,
      newValues,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    if (response.status === 200) {
      console.log("✅ Record updated successfully");
      return true;
    } else {
      console.error(`❌ Update failed → ${response.status} ${response.data}`);
      return false;
    }
  } catch (error) {
    console.error("❌ Error updating record:", error);
    return false;
  }
}

// =======================================================
// ADD RECORD
// Matches Dart: addRecord()
// =======================================================

export async function addRecord({
  tableName,
  newValues,
}) {
  try {
    const url = `${BASE_URL}/api/subProcess/dynamic/add?table=${tableName}`;

    console.log("📡 Calling add API →", url);

    const response = await axios.post(
      url,
      newValues,
      {
        headers: {
          "Content-Type": "application/json",
        },
      },
    );

    return response?.status === 200 || response?.status === 201;
  } catch (error) {
    console.error("❌ Error adding record:", error);
    return false;
  }
}

// =======================================================
// ADD RECORDS MULTI-TABLE
// Matches Dart: addRecordsMultiTable()
// =======================================================

export async function addRecordsMultiTable({
  tablePayloads,
  primaryKeys,
}) {
  try {
    // ✅ Create a map to hold ALL response data from ALL tables
    const allResponses = {};

    // Iterate through each unique destination table
    for (const [tableName, body] of Object.entries(tablePayloads)) {
      let postUrl = `${BASE_URL}/api/subProcess/dynamic/insert?table=${tableName}`;

      // If multi-tier compound composite routing sequence identifiers are used
      if (primaryKeys.length >= 2) {
        const pk1 = primaryKeys[0].split(":");
        postUrl += `&${pk1[0]}=${pk1[1]}`;

        const pk2 = primaryKeys[1].split(":");
        let pk2Value = parseInt(pk2[1] || 0) + 1;
        postUrl += `&${pk2[0]}=${pk2Value}`;
      }

      console.log(`📡 Firing Target table insert pipeline -> Table: ${tableName}`);
      console.log(`📦 Path URL: ${postUrl}`);
      console.log(`📦 Data Payload Body:`, body);

      const response = await axios.post(
        postUrl,
        body,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      if (response.status === 200 || response.status === 201) {
        // ✅ Parse and store the response
        const responseData = response.data;
        console.log(`📥 Response from ${tableName}:`, responseData);

        // ✅ Store the response for this table
        allResponses[tableName] = responseData;
      } else {
        console.error(`❌ Insertion failure for table: ${tableName}`);
        console.error(`   Status: ${response.status}`);
        console.error(`   Body: ${response.data}`);
      }
    }

    // ✅ Return all responses so they can be merged
    return allResponses;
  } catch (error) {
    console.error("❌ Multi-table execution layer crashed:", error);
    return {};
  }
}

// =======================================================
// UPDATE RECORDS MULTI-TABLE
// Matches Dart: updateRecordsMultiTable()
// =======================================================
// src/services/SubProcessApi.jsx

/**
 * Update records across multiple tables independently
 * Each table update is independent - one failure doesn't affect others
 */
export async function updateRecordsMultiTable({
  tablePayloads,
  originalRecord,
  primaryKeys,
  fieldTypes = {}, // 🔥 Pass field type information
}) {
  const results = {};
  let anySuccess = false;
  const successTables = [];
  const errorTables = [];

  // Ensure primaryKeys is an array
  const pkArray = Array.isArray(primaryKeys) ? primaryKeys : [];
  
  // Build primary key map for URL
  const pkMap = {};
  pkArray.forEach((pk) => {
    const pkStr = String(pk || "").trim();
    if (pkStr && pkStr.includes(":")) {
      const parts = pkStr.split(":");
      const key = parts[0];
      const value = parts.slice(1).join(":");
      if (key && value) {
        pkMap[key] = value;
      }
    }
  });

  // 🔥 Process each table independently
  for (const [tableName, updatedFields] of Object.entries(tablePayloads || {})) {
    // Skip if no fields to update
    if (!updatedFields || Object.keys(updatedFields).length === 0) {
      console.log(`⏭️ Skipping ${tableName} - no fields to update`);
      continue;
    }

    try {
      // Build URL with primary keys
      let updateUrl = `${BASE_URL}/api/subProcess/dynamic/update?table=${tableName}`;

      // Add primary keys to URL
      Object.entries(pkMap).forEach(([key, value]) => {
        if (key && value) {
          updateUrl += `&${key}=${encodeURIComponent(value)}`;
        }
      });

      // 🔥 Convert values to proper types based on field data type
      const convertedFields = {};
      Object.entries(updatedFields).forEach(([fieldKey, fieldValue]) => {
        // Handle null/undefined/empty values
        if (fieldValue === null || fieldValue === undefined || fieldValue === '') {
          convertedFields[fieldKey] = null;
        } else {
          // 🔥 Get field type from fieldTypes map
          const dataType = fieldTypes[fieldKey]?.toLowerCase() || 'string';
          convertedFields[fieldKey] = convertValueByType(fieldValue, dataType);
        }
      });

      console.log(`📡 Updating table: ${tableName}`);
      console.log(`📦 Update URL: ${updateUrl}`);
      console.log(`📦 Update Payload:`, convertedFields);

      const response = await axios.put(updateUrl, convertedFields, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (response.status === 200) {
        console.log(`✅ ${tableName} updated successfully:`, response.data);
        results[tableName] = { success: true, data: response.data };
        successTables.push(tableName);
        anySuccess = true;

        // 🔥 IMMEDIATELY set refresh flag for each successful update
        window.refreshGridData = true;
        window.refreshTimestamp = Date.now();
        
        // 🔥 Call callback if exists
        if (typeof window.onRecordSavedCallback === "function") {
          try {
            await window.onRecordSavedCallback();
          } catch (callbackError) {
            console.warn("⚠️ Callback error:", callbackError);
          }
        }

        // 🔥 Show success toast for this table
        toast.success(`✅ ${tableName} updated successfully`);

      } else {
        console.error(`❌ ${tableName} update failed: Status ${response.status}`);
        results[tableName] = { success: false, error: `Status ${response.status}` };
        errorTables.push(tableName);
      }
    } catch (error) {
      console.error(`❌ Failed to update ${tableName}:`, error);
      const errorMsg = error.response?.data?.message || error.message || 'Unknown error';
      results[tableName] = { success: false, error: errorMsg };
      errorTables.push(tableName);
      
      // 🔥 Show error toast for this table
      toast.error(`❌ ${tableName} update failed: ${errorMsg}`);
    }
  }

  // 🔥 Return result with detailed status
  return {
    success: anySuccess,
    results: results,
    successTables: successTables,
    errorTables: errorTables,
    hasErrors: errorTables.length > 0,
    message: anySuccess 
      ? `${successTables.join(', ')} updated successfully`
      : 'All updates failed',
  };
}

/**
 * Convert value based on data type
 */
function convertValueByType(value, dataType) {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  const type = dataType?.toLowerCase() || 'string';

  // Numeric types
  if (type.includes('int') || 
      type.includes('integer') || 
      type.includes('number') || 
      type.includes('decimal') || 
      type.includes('numeric') ||
      type.includes('float') ||
      type.includes('double') ||
      type === 'bigint' ||
      type === 'smallint' ||
      type === 'tinyint') {
    const num = Number(value);
    return isNaN(num) ? null : num;
  }

  // Boolean types
  if (type.includes('bool') || type.includes('bit')) {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true' || value === '1' || value === 'yes';
    }
    return Boolean(value);
  }

  // Date/Time types - keep as string, server will handle
  if (type.includes('date') || type.includes('time') || type.includes('timestamp')) {
    return String(value);
  }

  // Default: return as string
  return String(value);
}

// =======================================================
// GET MAX ID
// Matches Dart: getMaxId() (used for incrementing sequence)
// =======================================================

export async function getMaxId({
  tableName,
  parentColumn,
  parentValue,
  childColumn,
}) {
  try {
    const response = await axios.get(`${BASE_URL}/api/subProcess/dynamic/max-id`, {
      params: {
        table: tableName,
        parentColumn,
        parentValue,
        childColumn,
      },
    });

    return parseInt(response?.data || 0);
  } catch (error) {
    console.error("❌ Error fetching max ID:", error);
    return 0;
  }
}

// =======================================================
// COMPOSITE PRIMARY KEY HELPER
// =======================================================

export function buildPrimaryKeysString(primaryKeys) {
  return primaryKeys.map((pk) => {
    if (pk.includes(":")) {
      return pk;
    }
    return `${pk}:`;
  });
}

// =======================================================
// EXTRACT PRIMARY KEY COLUMN NAMES
// =======================================================

export function getPrimaryKeyColumnNames(primaryKeys) {
  return primaryKeys.map((pk) => {
    if (pk.includes(":")) {
      return pk.split(":")[0];
    }
    return pk;
  });
}