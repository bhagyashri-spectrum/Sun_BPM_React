// ======================================================
// VALIDATOR
// MATCHES FLUTTER FormValidator
// ======================================================

export function validateValue(field, value) {
  const isRequired = field?.mandatory === "Y";

  const dataType =
    field?.dataType?.toString()?.toLowerCase() || "";

  const formFieldWidth = field?.formFieldWidth
    ? Number(field.formFieldWidth)
    : null;

  const trimmed = (value || "").toString().trim();

  // ====================================================
  // REQUIRED
  // ====================================================

  if (isRequired && !trimmed) {
    return "This field is required";
  }

  if (!trimmed) {
    return "";
  }

  // ====================================================
  // INTEGER
  // ====================================================

  if (dataType.includes("int")) {
    const parsed = Number(trimmed);

    if (
      !Number.isInteger(parsed) ||
      Number.isNaN(parsed)
    ) {
      return "Only positive integers allowed";
    }

    if (parsed < 0) {
      return "Negative values not allowed";
    }
  }

  // ====================================================
  // DOUBLE / FLOAT
  // ====================================================

  else if (
    dataType.includes("double") ||
    dataType.includes("float")
  ) {
    const parsed = Number(trimmed);

    if (Number.isNaN(parsed)) {
      return "Only decimal numbers allowed";
    }

    if (parsed < 0) {
      return "Negative values not allowed";
    }

    const regex = /^\d+(\.\d{1,2})?$/;

    if (!regex.test(trimmed)) {
      return "Max 2 decimal places allowed";
    }
  }

  // ====================================================
  // TEXT LENGTH
  // ====================================================

  else {
    if (
      formFieldWidth &&
      trimmed.length > formFieldWidth
    ) {
      return `Max ${formFieldWidth} characters allowed`;
    }
  }

  return "";
}
export function filterInputValue(dataType, value) {
  dataType =
    dataType?.toString()?.toLowerCase() || "";

  // Integer
  if (dataType.includes("int")) {
    return value.replace(/\D/g, "");
  }

  // Decimal
  if (
    dataType.includes("double") ||
    dataType.includes("float")
  ) {
    const cleaned = value.replace(/[^\d.]/g, "");

    const parts = cleaned.split(".");

    if (parts.length > 2) {
      return parts[0] + "." + parts[1];
    }

    if (parts[1]?.length > 2) {
      return `${parts[0]}.${parts[1].slice(0, 2)}`;
    }

    return cleaned;
  }

  return value;
}export function parseValue(dataType, value) {
  dataType =
    dataType?.toString()?.toLowerCase() || "";

  if (!value) return null;

  if (dataType.includes("int")) {
    return parseInt(value, 10);
  }

  if (
    dataType.includes("double") ||
    dataType.includes("float")
  ) {
    return parseFloat(value);
  }

  return value;
}
export function validateDateOnSubmit(
  rawValue,
  validation
) {
  if (
    !validation ||
    !validation.includes("systemdate")
  ) {
    return true;
  }

  const match =
    validation.match(/>=systemdate-(\d+)/);

  if (!match) {
    return true;
  }

  const daysBack = parseInt(match[1], 10);

  const minDate = new Date();

  minDate.setDate(
    minDate.getDate() - daysBack
  );

  const inputDate = new Date(rawValue);

  if (
    Number.isNaN(inputDate.getTime()) ||
    inputDate < minDate
  ) {
    return false;
  }

  return true;
}// src/utils/formValidator.js

export const normalizeDataType = (rawType) => {
  if (!rawType || rawType.trim() === '') return 'text';
  const type = rawType.toLowerCase().trim();

  if (type.includes('email')) return 'email';
  if (type.includes('phone') || type.includes('mobile') || type.includes('contact')) return 'phone';
  if (type.includes('url') || type.includes('link') || type.includes('website')) return 'url';

  if (
    type.includes('bigint') || type.includes('smallint') || type.includes('tinyint') ||
    type.includes('serial') || type.includes('int8') || type.includes('int4') ||
    type.includes('int2') || type === 'int' || type === 'integer'
  ) return 'int';

  if (
    type.includes('decimal') || type.includes('numeric') || type.includes('float') ||
    type.includes('double') || type.includes('real') || type.includes('money') || type.includes('number')
  ) return 'decimal';

  if (type.includes('bit') || type.includes('bool') || type.includes('boolean')) return 'boolean';
  if (type.includes('datetime') || type.includes('timestamp')) return 'datetime';
  if (type === 'date') return 'date';
  if (type === 'time') return 'time';

  return 'text';
};

export const getInputType = (rawType) => {
  const type = normalizeDataType(rawType);
  switch (type) {
    case 'int':
    case 'decimal': return 'number';
    case 'email': return 'email';
    case 'phone': return 'tel';
    case 'url': return 'url';
    case 'date': return 'date';
    case 'datetime': return 'datetime-local';
    case 'time': return 'time';
    default: return 'text';
  }
};

export const validateValue = (field, value) => {
  const mandatory = field?.mandatory?.toString()?.toUpperCase() === 'Y';
  const trimmed = value?.toString()?.trim() || '';
  const dataType = normalizeDataType(field?.dataType);
  const widthValue = field?.formFieldWidth || field?.dataWidth;
  const formFieldWidth = widthValue ? Number(widthValue) : null;

  if (mandatory && trimmed === '') return 'This field is required';
  if (trimmed === '') return null;

  // Sync validation rules with Dart FormValidator behaviors
  if (dataType === 'int') {
    if (!/^-?\d+$/.test(trimmed)) return 'Only integer values allowed';
    if (parseInt(trimmed, 10) < 0) return 'Negative values not allowed';
  }

  if (dataType === 'decimal') {
    if (!/^-?\d*\.?\d+$/.test(trimmed)) return 'Only numeric/decimal values are allowed';
    if (parseFloat(trimmed) < 0) return 'Negative values not allowed';
    if (!/^-?\d+(\.\d{1,2})?$/.test(trimmed)) return 'Max 2 decimal places allowed';
  }

  if (dataType === 'email') {
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[A-Za-z]+$/.test(trimmed)) return 'Invalid email address';
  }

  if (dataType === 'phone' && (trimmed.length < 7 || trimmed.length > 15)) return 'Invalid phone number';

  if (dataType === 'text' && formFieldWidth && trimmed.length > formFieldWidth) {
    return `Max ${formFieldWidth} characters allowed`;
  }

  return null;
};
// src/utils/formValidator.js

export const parseValue = (rawType, value) => {
  const type = normalizeDataType(rawType);
  const val = value?.toString?.()?.trim?.() || '';
  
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
        const date = new Date(val);
        if (!isNaN(date.getTime())) {
          return date.toISOString().split('T')[0]; // YYYY-MM-DD
        }
        return null;
      } catch (e) {
        return null;
      }
      
    case 'datetime':
      // 🔥 FIX: Convert to YYYY-MM-DD HH:MM:SS format for SQL Server
      try {
        const date = new Date(val);
        if (!isNaN(date.getTime())) {
          return date.toISOString()
            .replace('T', ' ')
            .substring(0, 19); // YYYY-MM-DD HH:MM:SS
        }
        return null;
      } catch (e) {
        return null;
      }
      
    case 'time':
      // Keep time format HH:MM:SS
      if (/^\d{2}:\d{2}(:\d{2})?$/.test(val)) {
        return val;
      }
      return null;
      
    default:
      return val;
  }
};

export const validateDateOnSubmit = (rawValue, validation) => {
  if (!validation || !validation.includes('systemdate')) return true;
  const reg = />=systemdate-(\d+)/;
  const match = validation.match(reg);

  if (match) {
    const daysBack = parseInt(match[1] || '0', 10);
    const minDate = new Date();
    minDate.setDate(minDate.getDate() - daysBack);
    const inputDate = new Date(rawValue);

    if (isNaN(inputDate.getTime()) || inputDate < minDate) return false;
  }
  return true;
};

export const filterInputValue = (rawType, value) => {
  const type = normalizeDataType(rawType);
  switch (type) {
    case 'int': return value.replace(/[^0-9-]/g, '');
    case 'decimal': return value.replace(/[^0-9.-]/g, '');
    case 'phone': return value.replace(/\D/g, '');
    default: return value;
  }
};