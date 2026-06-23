import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";

const dropdownCache = {};

// ======================================================
// FETCH DROPDOWN OPTIONS
// ======================================================

export async function getDropdownOptions(validationAttr, otherValidation1 = "", contextualPayload = null) {
  if (!validationAttr) return [];

  // STATIC SPLIT FALLBACK
  if (validationAttr.includes("/")) {
    return validationAttr.split("/");
  }

  // INTERCEPT CACHE HITS
  const cacheKey = `${validationAttr}##${otherValidation1 || ""}##${JSON.stringify(contextualPayload || {})}`;
  if (dropdownCache[cacheKey]) {
    return dropdownCache[cacheKey];
  }

  try {
    const tableAndColumnVal = validationAttr.split("|")[0];
    
    // 🎯 THE FIX: Keep the entire raw validation string modifier string intact!
    const validationParamVal = otherValidation1 || "";

    const encodedTableColumn = encodeURIComponent(tableAndColumnVal);
    const encodedValidation = encodeURIComponent(validationParamVal);

    const urlString = `${BASE_URL}/api/dynamic-query/column/new` +
      `?tableAndColumn=${encodedTableColumn}` +
      `&validation=${encodedValidation}`;

    // 🎯 THE FIX: Direct pass-through matching entryService post patterns
    const requestBody = contextualPayload || {};

    console.log("🚀 EXECUTING DROPDOWN POST via dropdown utility helper");
    console.log("   → URL:", urlString);
    console.log("   → Payload:", JSON.stringify(requestBody));

    const response = await axios.post(urlString, requestBody);

    const options = Array.isArray(response.data)
      ? response.data.map((x) => String(x || "").trim()).filter(Boolean)
      : [];

    dropdownCache[cacheKey] = options;
    return options;
  } catch (error) {
    console.error("Dropdown Error inside local field module mapper:", error);
    return [];
  }
}

// ======================================================
// DEFAULT VALUE
// ======================================================

export function getDefaultValue(field, oldValue = "") {
  if (oldValue !== null && oldValue !== undefined && oldValue !== "") {
    return oldValue.toString();
  }

  const type = field?.type?.toString()?.toUpperCase() || "";

  const dataType = field?.dataType?.toString()?.toLowerCase() || "";

  const defaultValue = field?.defaultValue?.toString()?.trim() || "";

  // AUTO FIELD
  if ((type === "A" || type === "AE") && !oldValue) {
    return "AUTO";
  }

  // SYSTEM DATE
  if (
    (dataType === "date" || dataType === "datetime") &&
    defaultValue.toLowerCase() === "systemdate"
  ) {
    const now = new Date();

    return now.toISOString().split("T")[0];
  }

  // NORMAL DEFAULT
  if (defaultValue && defaultValue.toLowerCase() !== "systemdate") {
    return defaultValue;
  }

  return "";
}
export async function getDefaultFieldValue(field) {
  const dataType = field?.dataType?.toLowerCase() || "";

  const defaultValue = field?.defaultValue?.toString()?.trim();

  // =========================================
  // SYSTEM DATE
  // =========================================

  if (defaultValue?.toLowerCase() === "systemdate") {
    const now = new Date();

    if (dataType === "date") {
      return formatDate(now);
    }

    if (dataType === "datetime") {
      return formatDateTime(now);
    }

    if (dataType === "time") {
      return now.toTimeString().slice(0, 5);
    }
  }

  // =========================================
  // USER DATA FROM STORAGE
  // =========================================
  // =========================================
  // USER DATA FROM STORAGE
  // =========================================

  if (defaultValue) {
    const lowerDefault = defaultValue.toLowerCase().trim();

    const user = {
      dimension1:
        localStorage.getItem("dimension1") ||
        sessionStorage.getItem("dimension1"),

      dimension2:
        localStorage.getItem("dimension2") ||
        sessionStorage.getItem("dimension2"),

      dimension3:
        localStorage.getItem("dimension3") ||
        sessionStorage.getItem("dimension3"),

      username:
        localStorage.getItem("username") || sessionStorage.getItem("username"),

      fullName:
        localStorage.getItem("fullName") || sessionStorage.getItem("fullName"),

      mobileNo:
        localStorage.getItem("mobileNo") || sessionStorage.getItem("mobileNo"),

      email: localStorage.getItem("email") || sessionStorage.getItem("email"),
    };

    const keyMapping = {
      dimension1: "dimension1",
      dimension2: "dimension2",
      dimension3: "dimension3",

      username: "username",
      loginname: "username",

      fullname: "fullName",
      employeename: "fullName",

      mobileno: "mobileNo",
      mobilenumber: "mobileNo",

      email: "email",
    };

    const mappedKey = keyMapping[lowerDefault];

    if (mappedKey) {
      return user[mappedKey] || "";
    }

    return defaultValue;
  }
}
// ======================================================
// INPUT TYPE
// ======================================================

export function getInputType(dataType = "") {
  dataType = dataType.toLowerCase();

  if (
    dataType.includes("int") ||
    dataType.includes("number") ||
    dataType.includes("decimal") ||
    dataType.includes("float")
  ) {
    return "number";
  }

  if (dataType.includes("date")) {
    return "date";
  }

  return "text";
}
function formatDate(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
export function formatDateTime(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");

  const hh = String(date.getHours()).padStart(2, "0");
  const min = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd} ${hh}:${min}:${ss}`;
}
