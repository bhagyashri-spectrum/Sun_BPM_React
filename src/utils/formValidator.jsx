// src/utils/formValidator.js

// =========================================================
// NORMALIZE DATATYPE
// =========================================================

export const normalizeDataType = (rawType) => {
  if (!rawType || rawType.trim() === '') {
    return 'text';
  }

  const type = rawType.toLowerCase().trim();

  // EMAIL
  if (type.includes('email')) {
    return 'email';
  }

  // PHONE
  if (
    type.includes('phone') ||
    type.includes('mobile') ||
    type.includes('contact')
  ) {
    return 'phone';
  }

  // URL
  if (
    type.includes('url') ||
    type.includes('link') ||
    type.includes('website')
  ) {
    return 'url';
  }

  // INTEGER
  if (
    type.includes('bigint') ||
    type.includes('smallint') ||
    type.includes('tinyint') ||
    type.includes('serial') ||
    type.includes('int8') ||
    type.includes('int4') ||
    type.includes('int2') ||
    type === 'int' ||
    type === 'integer'
  ) {
    return 'int';
  }

  // DECIMAL
  if (
    type.includes('decimal') ||
    type.includes('numeric') ||
    type.includes('float') ||
    type.includes('double') ||
    type.includes('real') ||
    type.includes('money') ||
    type.includes('number')
  ) {
    return 'decimal';
  }

  // BOOLEAN
  if (
    type.includes('bit') ||
    type.includes('bool') ||
    type.includes('boolean')
  ) {
    return 'boolean';
  }

  // DATETIME
  if (
    type.includes('datetime') ||
    type.includes('timestamp')
  ) {
    return 'datetime';
  }

  // DATE
  if (type === 'date') {
    return 'date';
  }

  // TIME
  if (type === 'time') {
    return 'time';
  }

  // TEXT
  if (
    type.includes('varchar') ||
    type.includes('nvarchar') ||
    type.includes('char') ||
    type.includes('text') ||
    type.includes('textarea') ||
    type.includes('memo') ||
    type.includes('json') ||
    type.includes('xml')
  ) {
    return 'text';
  }

  return 'text';
};

// =========================================================
// INPUT TYPE
// =========================================================

export const getInputType = (rawType) => {
  const type = normalizeDataType(rawType);

  switch (type) {
    case 'int':
    case 'decimal':
      return 'number';

    case 'email':
      return 'email';

    case 'phone':
      return 'tel';

    case 'url':
      return 'url';

    case 'date':
      return 'date';

    case 'datetime':
      return 'datetime-local';

    case 'time':
      return 'time';

    default:
      return 'text';
  }
};

// =========================================================
// VALIDATE VALUE
// =========================================================

export const validateValue = (field, value) => {
  const mandatory =
    field?.mandatory?.toString()?.toUpperCase() === 'Y';

  const trimmed = value?.toString()?.trim() || '';

  const dataType = normalizeDataType(field?.dataType);

  // formFieldWidth
  const formFieldWidth = field?.formFieldWidth
    ? Number(field.formFieldWidth)
    : null;

  // =====================================================
  // REQUIRED
  // =====================================================

  if (mandatory && trimmed === '') {
    return 'This field is required';
  }

  // empty allowed
  if (trimmed === '') {
    return null;
  }

  // =====================================================
  // INTEGER
  // =====================================================

  if (dataType === 'int') {
    if (!/^-?\d+$/.test(trimmed)) {
      return 'Only integer values allowed';
    }
  }

  // =====================================================
  // DECIMAL
  // =====================================================

  if (dataType === 'decimal') {
    if (!/^-?\d*\.?\d+$/.test(trimmed)) {
      return 'Only decimal values allowed';
    }

    // max 2 decimal places
    if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) {
      return 'Max 2 decimal places allowed';
    }
  }

  // =====================================================
  // BOOLEAN
  // =====================================================

  if (dataType === 'boolean') {
    const lower = trimmed.toLowerCase();

    if (
      lower !== 'true' &&
      lower !== 'false' &&
      lower !== '0' &&
      lower !== '1'
    ) {
      return 'Only true/false or 0/1 allowed';
    }
  }

  // =====================================================
  // EMAIL
  // =====================================================

  if (dataType === 'email') {
    const emailRegex =
      /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]+$/;

    if (!emailRegex.test(trimmed)) {
      return 'Invalid email address';
    }
  }

  // =====================================================
  // PHONE
  // =====================================================

  if (dataType === 'phone') {
    if (trimmed.length < 7 || trimmed.length > 15) {
      return 'Invalid phone number';
    }
  }

  // =====================================================
  // URL
  // =====================================================

  if (dataType === 'url') {
    const urlRegex =
      /^(https?:\/\/)?([\w-])+\.{1}[a-zA-Z]{2,}(\/.*)?$/;

    if (!urlRegex.test(trimmed)) {
      return 'Invalid URL';
    }
  }

  // =====================================================
  // DATE
  // =====================================================

  if (dataType === 'date') {
    const parsed = Date.parse(trimmed);

    if (isNaN(parsed)) {
      return 'Invalid date';
    }
  }

  // =====================================================
  // DATETIME
  // =====================================================

  if (dataType === 'datetime') {
    const parsed = Date.parse(trimmed);

    if (isNaN(parsed)) {
      return 'Invalid datetime';
    }
  }

  // =====================================================
  // TEXT LENGTH
  // =====================================================

  if (
    dataType === 'text' &&
    formFieldWidth &&
    trimmed.length > formFieldWidth
  ) {
    return `Max ${formFieldWidth} characters allowed`;
  }

  return null;
};

// =========================================================
// PARSE VALUE
// =========================================================
// src/utils/formValidator.js

export const parseValue = (rawType, value) => {
  const type = normalizeDataType(rawType);
  
  // Handle null/undefined/empty values
  if (value === null || value === undefined || value === '') {
    return null;
  }
  
  const val = value.toString().trim();
  if (val === '' || val === 'null' || val === 'undefined') {
    return null;
  }

  switch (type) {
    case 'int':
      const intVal = parseInt(val, 10);
      return isNaN(intVal) ? null : intVal;
      
    case 'decimal':
      const decVal = parseFloat(val);
      return isNaN(decVal) ? null : decVal;
      
    case 'boolean':
      return val.toLowerCase() === 'true' || val === '1';
      
    case 'date':
      // 🔥 FIX: Convert to YYYY-MM-DD format for SQL Server
      try {
        // If already in correct format, return as is
        if (/^\d{4}-\d{2}-\d{2}$/.test(val)) {
          return val;
        }
        
        const date = new Date(val);
        if (!isNaN(date.getTime())) {
          // Format as YYYY-MM-DD
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${year}-${month}-${day}`;
        }
        return null;
      } catch (e) {
        return null;
      }
      
    case 'datetime':
      // 🔥 FIX: Convert to YYYY-MM-DD HH:MM:SS format for SQL Server
      try {
        // If already in correct format, return as is
        if (/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(val)) {
          return val;
        }
        
        const date = new Date(val);
        if (!isNaN(date.getTime())) {
          // Format as YYYY-MM-DD HH:MM:SS
          const year = date.getFullYear();
          const month = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          const hours = String(date.getHours()).padStart(2, '0');
          const minutes = String(date.getMinutes()).padStart(2, '0');
          const seconds = String(date.getSeconds()).padStart(2, '0');
          return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
        }
        return null;
      } catch (e) {
        return null;
      }
      
    case 'time':
      // Keep time format HH:MM:SS
      if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(val)) {
        // Ensure HH:MM:SS format
        const parts = val.split(':');
        const hours = String(parseInt(parts[0]) || 0).padStart(2, '0');
        const minutes = String(parseInt(parts[1]) || 0).padStart(2, '0');
        const seconds = parts[2] ? String(parseInt(parts[2]) || 0).padStart(2, '0') : '00';
        return `${hours}:${minutes}:${seconds}`;
      }
      return null;
      
    default:
      return val;
  }
};

// =========================================================
// DATE VALIDATION
// =========================================================

// export const validateDateOnSubmit = (
//   rawValue,
//   validation
// ) => {
//   if (
//     !validation ||
//     !validation.includes('systemdate')
//   ) {
//     return true;
//   }

//   const reg = />=systemdate-(\d+)/;
//   const match = validation.match(reg);

//   if (match) {
//     const daysBack = parseInt(match[1] || '0', 10);

//     const minDate = new Date();

//     minDate.setDate(minDate.getDate() - daysBack);

//     const inputDate = new Date(rawValue);

//     if (
//       Number.isNaN(inputDate.getTime()) ||
//       inputDate < minDate
//     ) {
//       return false;
//     }
//   }

//   return true;
// };
// src/utils/formValidator.js

export const validateDateOnSubmit = (rawValue, validation) => {
  if (!validation || !validation.includes('systemdate')) return true;
  
  // Check if value is empty
  if (!rawValue || rawValue === '') return true;
  
  const reg = />=systemdate-(\d+)/;
  const match = validation.match(reg);

  if (match) {
    const daysBack = parseInt(match[1] || '0', 10);
    const minDate = new Date();
    minDate.setDate(minDate.getDate() - daysBack);
    
    // 🔥 FIX: Try to parse the date string
    let inputDate;
    try {
      // Try parsing as ISO string
      if (typeof rawValue === 'string' && rawValue.includes('T')) {
        inputDate = new Date(rawValue);
      } else {
        inputDate = new Date(rawValue);
      }
    } catch (e) {
      return false;
    }
    
    if (isNaN(inputDate.getTime()) || inputDate < minDate) {
      return false;
    }
  }
  return true;
};
// =========================================================
// FILTER INPUT VALUE
// =========================================================

export const filterInputValue = (
  rawType,
  value
) => {
  const type = normalizeDataType(rawType);

  switch (type) {
    case 'int':
      return value.replace(/[^0-9-]/g, '');

    case 'decimal':
      return value.replace(/[^0-9.-]/g, '');

    case 'phone':
      return value.replace(/\D/g, '');

    default:
      return value;
  }
};

// src/utils/formValidator.js

/**
 * Shared metadata evaluation engine for cross-field relational operator rules.
 * Exact feature parity replacement for Dart's _evaluateMetadataValidation.
 * * @param {Object} field - Current active metadata field configuration object.
 * @param {string} value - User input text from the field being validated.
 * @param {Object} allFormValues - Flat key-value map representing the current state of all form fields.
 * @returns {boolean} True if the rule conditions are met or if no rule exists; false otherwise.
 */
export function evaluateMetadataValidation(field, value, allFormValues = {}) {
  const validationRule = (field?.validation || "").toString().trim();
  if (!validationRule) return true;

  // Skip system date calculations here as they run inside standard picker builders
  if (validationRule.toLowerCase().includes("systemdate")) return true;

  try {
    // 1. Identify the structural relational operators match patterns
    let operator = "";
    if (validationRule.startsWith("==")) operator = "==";
    else if (validationRule.startsWith("<=")) operator = "<=";
    else if (validationRule.startsWith(">=")) operator = ">=";
    else if (validationRule.startsWith("<")) operator = "<";
    else if (validationRule.startsWith(">")) operator = ">";

    if (operator) {
      // 2. Extract target field reference key name (e.g., "<= TotalPrice" -> "TotalPrice")
      const targetFieldKey = validationRule.substring(operator.length).trim();
      
      // Look up target value safely from our global context state dictionary value pool
      const targetValue = (allFormValues[targetFieldKey] !== undefined && allFormValues[targetFieldKey] !== null)
        ? allFormValues[targetFieldKey].toString().trim()
        : "";

      // 3. Attempt numeric comparisons if both inputs are valid numbers
      const sourceNum = parseFloat(value);
      const targetNum = parseFloat(targetValue);

      if (!isNaN(sourceNum) && !isNaN(targetNum)) {
        switch (operator) {
          case "==": return sourceNum === targetNum;
          case "<=": return sourceNum <= targetNum;
          case ">=": return sourceNum >= targetNum;
          case "<": return sourceNum < targetNum;
          case ">": return sourceNum > targetNum;
          default: return true;
        }
      } else {
        // Fallback string matching block logic for standard alphanumeric strings
        if (operator === "==") return value === targetValue;
      }
    }
  } catch (e) {
    console.error(`❌ Shared metadata evaluation failed parsing rule string '${validationRule}':`, e);
  }
  return true;
}

export function getDateBounds(validationRule) {
  const rule = (validationRule || "").toString().trim().toLowerCase();
  const now = new Date().toISOString().split("T")[0]; // yyyy-MM-dd

  let min = "2000-01-01";
  let max = "2100-12-31";

  if (rule === "<=systemdate") {
    max = now; // 🚫 Disable future dates
  } else if (rule === "=>systemdate") {
    min = now; // 🚫 Disable past dates
  }

  return { min, max };
}

// src/utils/formValidator.js

/**
 * Formats a date value for SQL Server
 * @param {string|Date} value - The date value to format
 * @param {string} dataType - The data type (date, datetime, time)
 * @returns {string|null} - Formatted date string or null
 */
export const formatDateForSQL = (value, dataType) => {
  if (!value) return null;
  
  const type = normalizeDataType(dataType);
  const strValue = value.toString().trim();
  
  if (strValue === '' || strValue === 'null' || strValue === 'undefined') {
    return null;
  }
  
  try {
    const date = new Date(strValue);
    if (isNaN(date.getTime())) {
      // If it's already in the correct format, return as is
      if (type === 'date' && /^\d{4}-\d{2}-\d{2}$/.test(strValue)) {
        return strValue;
      }
      if (type === 'datetime' && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(strValue)) {
        return strValue;
      }
      return null;
    }
    
    if (type === 'date') {
      return date.toISOString().split('T')[0];
    }
    
    if (type === 'datetime') {
      return date.toISOString().replace('T', ' ').substring(0, 19);
    }
    
    if (type === 'time') {
      return date.toTimeString().split(' ')[0];
    }
    
    return strValue;
  } catch (e) {
    return null;
  }
};