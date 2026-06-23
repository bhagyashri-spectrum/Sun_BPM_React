// // src/components/Form/DynamicField.jsx
// import React, { useEffect, useState } from "react";
// import Select from "react-select";
// import AsyncSelect from "react-select/async";
// import { getDropdownOptions } from "../services/entryService";
// import { getInputType } from "./formHelpers";

// export default function DynamicField({
//   field,
//   value,
//   onChange,
//   reloadOptions = [],
//   showError = false,
//   errorText = "This field is required",
//   contextualPayload = null, // 🎯 THE FIX: Accept the flat payload from the parent container
// }) {
//   const [options, setOptions] = useState([]);

//   // ======================================================
//   // METADATA EXTRACTION & INITIALIZATION
//   // ======================================================
//   const category = field?.category?.toString()?.trim()?.toUpperCase() || "";
//   const type = field?.type?.toString()?.trim()?.toUpperCase() || "";
//   const label = field?.formField || field?.label || field?.tableField || "Field";
//   const mandatory = field?.mandatory === "Y";
//   const dataType = field?.dataType?.toString()?.toLowerCase() || "";
//   const validation = field?.validation?.toString()?.trim()?.toLowerCase() || "";

//   // ======================================================
//   // DART RUNTIME DISABLE MATRIX
//   // ======================================================
//   const apiDisabled = field?.disabled === true || field?.enabled === "disable";
//   const isSystemDate = field?.defaultValue?.toString()?.toLowerCase() === "systemdate";
//   const isAutoField = type === "A" || type === "AE";
//   const typeDisabled = type === "D";

//   const finalDisabled = apiDisabled || isSystemDate || isAutoField || typeDisabled;

//   // ======================================================
//   // DATA PREFETCH & UNIQUE OPTION FILTERING
//   // ======================================================
//   useEffect(() => {
//     async function loadOptions() {
//       try {
//         if (["D", "DL", "R"].includes(category) || type === "AC") {
//           // 1️⃣ Prioritize explicit parent reload options cascade
//           if (reloadOptions && reloadOptions.length > 0) {
//             setOptions([...new Set(reloadOptions)]);
//             return;
//           }

//           // 2️⃣ Fallback to metadata API fetch
//           if (field?.validation) {
//             // 🎯 THE FIX: Pass both `otherValidation1` and `contextualPayload` to your service wrapper!
//             const rawOpts = await getDropdownOptions(
//               field.validation, 
//               field.otherValidation1 || "", 
//               contextualPayload
//             );
//             setOptions(rawOpts || []); 
//           }
//         }
//       } catch (error) {
//         console.error("Dropdown options initialization failure:", error);
//       }
//     }
//     loadOptions();
//   }, [field?.validation, field?.otherValidation1, reloadOptions, category, type, contextualPayload]);

//   if (category === "H" || type === "H") return null;

//   const inputClasses = `sp-input ${showError ? "error" : ""}`;

//   // ======================================================
//   // TYPE AC: AUTOCOMPLETE LOOKUPS
//   // ======================================================
//   if (type === "AC") {
//     async function loadAutoOptions(inputValue) {
//       if (!inputValue || inputValue.length < 1) return [];

//       let baseOptions = [];
//       if (reloadOptions && reloadOptions.length > 0) {
//         baseOptions = reloadOptions;
//       } else if (field?.validation) {
//         // 🎯 THE FIX: Update your autocomplete fallback hook parameter layout too
//         baseOptions = await getDropdownOptions(
//           field.validation, 
//           field.otherValidation1 || "", 
//           contextualPayload
//         );
//       }

//       return baseOptions
//         .filter((o) => o?.toString()?.toLowerCase()?.includes(inputValue.toLowerCase()))
//         .map((o) => ({ label: o, value: o }));
//     }

//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <AsyncSelect
//           cacheOptions
//           defaultOptions
//           isClearable
//           loadOptions={loadAutoOptions}
//           isDisabled={finalDisabled}
//           placeholder={`Search ${label}...`}
//           value={value ? { label: value, value: value } : null}
//           onChange={(selected) => onChange(selected ? selected.value : "")}
//           classNamePrefix="react-select"
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY TA: TEXTAREAS
//   // ======================================================
//   if (category === "TA") {
//     return (
//       <div className="sp-field text-span-2">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <textarea
//           className={inputClasses}
//           value={value || ""}
//           disabled={finalDisabled}
//           onChange={(e) => onChange(e.target.value)}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY D: DROPDOWNS
//   // ======================================================
//   if (category === "D") {
//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <select
//           className={inputClasses}
//           value={value || ""}
//           disabled={finalDisabled}
//           onChange={(e) => onChange(e.target.value)}
//         >
//           <option value="">Select</option>
//           {options.map((opt) => (
//             <option key={opt} value={opt}>{opt}</option>
//           ))}
//         </select>
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY DL: DROP CHECKLISTS (MULTI-SELECT)
//   // ======================================================
//   if (category === "DL") {
//     const selectedArray = value ? value.split(",").map((x) => x.trim()).filter(Boolean) : [];

//     return (
//       <div className="sp-field text-span-2">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <Select
//           isMulti
//           isDisabled={finalDisabled}
//           classNamePrefix="react-select"
//           options={options.map((o) => ({ label: o, value: o }))}
//           value={options.filter((o) => selectedArray.includes(o)).map((o) => ({ label: o, value: o }))}
//           onChange={(selectedOptions) => {
//             const outString = selectedOptions ? selectedOptions.map((v) => v.value).join(", ") : "";
//             onChange(outString);
//           }}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY R: RADIO GROUPS
//   // ======================================================
//   if (category === "R") {
//     const radioOptions = field.dropdownOptions || field.validation?.split("/") || [];
//     return (
//       <div className="sp-field text-span-2">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <div className="radio-group">
//           {radioOptions.map((opt) => (
//             <label key={opt}>
//               <input
//                 type="radio"
//                 name={label}
//                 value={opt}
//                 disabled={finalDisabled}
//                 checked={value === opt}
//                 onChange={() => onChange(opt)}
//               />
//               <span>{opt}</span>
//             </label>
//           ))}
//         </div>
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY C & DATE/TIME HANDLERS (Locks Bounds)
//   // ======================================================
//   if (category === "C" || ["date", "datetime", "time", "timestamp"].includes(dataType)) {
//     const fieldType = getInputType(dataType); 
//     const now = new Date();

//     let minBounds = undefined;
//     let maxBounds = undefined;

//     if (validation === "<=systemdate") {
//       if (fieldType === "datetime-local") maxBounds = now.toISOString().substring(0, 16);
//       else if (fieldType === "time") maxBounds = now.toTimeString().split(" ")[0].substring(0, 5);
//       else maxBounds = now.toISOString().substring(0, 10);
//     } else if (validation === "=>systemdate") {
//       if (fieldType === "datetime-local") minBounds = now.toISOString().substring(0, 16);
//       else if (fieldType === "time") minBounds = now.toTimeString().split(" ")[0].substring(0, 5);
//       else minBounds = now.toISOString().substring(0, 10);
//     }

//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <input
//           type={fieldType === "text" ? "date" : fieldType}
//           value={value || ""}
//           disabled={finalDisabled}
//           min={minBounds}
//           max={maxBounds}
//           className={inputClasses}
//           onChange={(e) => onChange(e.target.value)}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // FILE UPLOADS
//   // ======================================================
//   if (field.docType) {
//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <input
//           type="file"
//           className={inputClasses}
//           disabled={finalDisabled}
//           onChange={(e) => {
//             const uploadedFile = e.target.files[0];
//             onChange(uploadedFile); 
//           }}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // DEFAULT CONTROLS (TEXT, ALPHANUMERIC, AND NUMBERS)
//   // ======================================================
//   return (
//     <div className="sp-field">
//       <label className="sp-label">
//         {label} {mandatory && <span className="required">*</span>}
//       </label>
//       <input
//         type={getInputType(dataType)}
//         value={value || ""}
//         disabled={finalDisabled}
//         maxLength={
//           ["int", "decimal"].includes(getInputType(dataType))
//             ? undefined
//             : field?.formFieldWidth || field?.dataWidth
//         }
//         className={inputClasses}
//         onChange={(e) => {
//           const filteredValue = filterInputValue(dataType, e.target.value);
//           onChange(filteredValue);
//         }}
//       />
//       {showError && <span className="error-text">{errorText}</span>}
//     </div>
//   );
// }





















// // src/components/Form/DynamicField.jsx
// import React, { useEffect, useState } from "react";
// import Select from "react-select";
// import AsyncSelect from "react-select/async";
// import { getDropdownOptions } from "../services/entryService";
// import { getInputType } from "./formHelpers";

// export default function DynamicField({
//   field,
//   value,
//   onChange,
//   reloadOptions = [],
//   showError = false,
//   errorText = "This field is required",
//   contextualPayload = null,
//   isAiLoading = false,
// }) {
//   const [options, setOptions] = useState([]);

//   // ======================================================
//   // METADATA EXTRACTION & INITIALIZATION
//   // ======================================================
//   const category = field?.category?.toString()?.trim()?.toUpperCase() || "";
//   const type = field?.type?.toString()?.trim()?.toUpperCase() || "";
//   const label = field?.formField || field?.label || field?.tableField || "Field";
//   const mandatory = field?.mandatory === "Y";
//   const dataType = field?.dataType?.toString()?.toLowerCase() || "";
//   const validation = field?.validation?.toString()?.trim()?.toLowerCase() || "";
//   const defaultValue = field?.defaultValue?.toString()?.trim() || "";

//   // ======================================================
//   // DART RUNTIME DISABLE MATRIX
//   // ======================================================
//   const apiDisabled = field?.disabled === true || field?.enabled === "disable";
//   const isSystemDate = defaultValue?.toLowerCase() === "systemdate";
//   const isAutoField = type === "A" || type === "AE";
//   const typeDisabled = type === "D";

//   const finalDisabled = apiDisabled || isSystemDate || isAutoField || typeDisabled;

//   // ======================================================
//   // CHECK IF FIELD IS DATE TYPE
//   // ======================================================
//   const isDateType = ['date', 'datetime', 'time', 'timestamp'].includes(dataType);
//   const isReadOnly = finalDisabled || isSystemDate;

//   // ======================================================
//   // DATA PREFETCH & UNIQUE OPTION FILTERING
//   // ======================================================
//   useEffect(() => {
//     async function loadOptions() {
//       try {
//         if (["D", "DL", "R"].includes(category) || type === "AC") {
//           if (reloadOptions && reloadOptions.length > 0) {
//             setOptions([...new Set(reloadOptions)]);
//             return;
//           }

//           if (field?.validation) {
//             const rawOpts = await getDropdownOptions(
//               field.validation,
//               field.otherValidation1 || "",
//               contextualPayload
//             );
//             setOptions(rawOpts || []);
//           }
//         }
//       } catch (error) {
//         console.error("Dropdown options initialization failure:", error);
//       }
//     }
//     loadOptions();
//   }, [field?.validation, field?.otherValidation1, reloadOptions, category, type, contextualPayload]);

//   // ======================================================
//   // HELPER: Format date for display
//   // ======================================================
//   const formatDateForDisplay = (dateValue) => {
//     if (!dateValue) return '';
//     try {
//       const d = new Date(dateValue);
//       if (isNaN(d.getTime())) return '';
      
//       if (dataType === 'datetime') {
//         return d.toISOString().replace('T', ' ').substring(0, 19);
//       } else if (dataType === 'time') {
//         return d.toTimeString().split(' ')[0];
//       } else {
//         return d.toISOString().substring(0, 10);
//       }
//     } catch (e) {
//       return dateValue;
//     }
//   };

//   // ======================================================
//   // HELPER: Get date input type
//   // ======================================================
//   const getDateInputType = () => {
//     if (dataType === 'datetime') return 'datetime-local';
//     if (dataType === 'time') return 'time';
//     return 'date';
//   };

//   // ======================================================
//   // HELPER: Get min/max bounds for date picker
//   // ======================================================
//   const getDateBounds = () => {
//     const now = new Date();
//     const inputType = getDateInputType();
//     let minBounds = undefined;
//     let maxBounds = undefined;

//     if (validation === '<=systemdate') {
//       if (inputType === 'datetime-local') {
//         maxBounds = now.toISOString().substring(0, 16);
//       } else if (inputType === 'time') {
//         maxBounds = now.toTimeString().split(' ')[0].substring(0, 5);
//       } else {
//         maxBounds = now.toISOString().substring(0, 10);
//       }
//     } else if (validation === '=>systemdate') {
//       if (inputType === 'datetime-local') {
//         minBounds = now.toISOString().substring(0, 16);
//       } else if (inputType === 'time') {
//         minBounds = now.toTimeString().split(' ')[0].substring(0, 5);
//       } else {
//         minBounds = now.toISOString().substring(0, 10);
//       }
//     } else if (validation === '==systemdate') {
//       // Only allow today
//       const today = now.toISOString().substring(0, 10);
//       minBounds = today;
//       maxBounds = today;
//     }

//     return { minBounds, maxBounds };
//   };

//   // ======================================================
//   // SKIP HIDDEN FIELDS
//   // ======================================================
//   if (category === "H" || type === "H") return null;

//   const inputClasses = `sp-input ${showError ? "error" : ""} ${isReadOnly ? "read-only" : ""}`;

//   // ======================================================
//   // TYPE AC: AUTOCOMPLETE LOOKUPS
//   // ======================================================
//   if (type === "AC") {
//     async function loadAutoOptions(inputValue) {
//       if (!inputValue || inputValue.length < 1) return [];

//       let baseOptions = [];
//       if (reloadOptions && reloadOptions.length > 0) {
//         baseOptions = reloadOptions;
//       } else if (field?.validation) {
//         baseOptions = await getDropdownOptions(
//           field.validation,
//           field.otherValidation1 || "",
//           contextualPayload
//         );
//       }

//       return baseOptions
//         .filter((o) => o?.toString()?.toLowerCase()?.includes(inputValue.toLowerCase()))
//         .map((o) => ({ label: o, value: o }));
//     }

//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <AsyncSelect
//           cacheOptions
//           defaultOptions
//           isClearable
//           loadOptions={loadAutoOptions}
//           isDisabled={isReadOnly}
//           placeholder={`Search ${label}...`}
//           value={value ? { label: value, value: value } : null}
//           onChange={(selected) => onChange(selected ? selected.value : "")}
//           classNamePrefix="react-select"
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY TA: TEXTAREAS (Auto-Expanding)
//   // ======================================================
//   if (category === "TA") {
//     return (
//       <div className="sp-field text-span-2">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <textarea
//           className={inputClasses}
//           value={value || ""}
//           disabled={isReadOnly}
//           onChange={(e) => onChange(e.target.value)}
//           rows={1}
//           style={{
//             minHeight: '32px',
//             maxHeight: '200px',
//             overflowY: 'auto',
//             resize: 'vertical'
//           }}
//           onInput={(e) => {
//             const target = e.target;
//             target.style.height = 'auto';
//             target.style.height = Math.min(target.scrollHeight, 200) + 'px';
//           }}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY D: DROPDOWNS
//   // ======================================================
//   if (category === "D") {
//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <select
//           className={inputClasses}
//           value={value || ""}
//           disabled={isReadOnly}
//           onChange={(e) => onChange(e.target.value)}
//         >
//           <option value="">Select</option>
//           {options.map((opt) => (
//             <option key={opt} value={opt}>{opt}</option>
//           ))}
//         </select>
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY DL: DROP CHECKLISTS (MULTI-SELECT)
//   // ======================================================
//   if (category === "DL") {
//     const selectedArray = value ? value.split(",").map((x) => x.trim()).filter(Boolean) : [];

//     return (
//       <div className="sp-field text-span-2">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <Select
//           isMulti
//           isDisabled={isReadOnly}
//           classNamePrefix="react-select"
//           options={options.map((o) => ({ label: o, value: o }))}
//           value={options.filter((o) => selectedArray.includes(o)).map((o) => ({ label: o, value: o }))}
//           onChange={(selectedOptions) => {
//             const outString = selectedOptions ? selectedOptions.map((v) => v.value).join(", ") : "";
//             onChange(outString);
//           }}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // CATEGORY R: RADIO GROUPS
//   // ======================================================
//   if (category === "R") {
//     const radioOptions = field.dropdownOptions || field.validation?.split("/") || [];
//     return (
//       <div className="sp-field text-span-2">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <div className="radio-group">
//           {radioOptions.map((opt) => (
//             <label key={opt}>
//               <input
//                 type="radio"
//                 name={label}
//                 value={opt}
//                 disabled={isReadOnly}
//                 checked={value === opt}
//                 onChange={() => onChange(opt)}
//               />
//               <span>{opt}</span>
//             </label>
//           ))}
//         </div>
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // 🔥 CATEGORY C & DATE/TIME HANDLERS (with systemdate support)
//   // ======================================================
//   if (category === "C" || isDateType) {
//     const { minBounds, maxBounds } = getDateBounds();
//     const dateInputType = getDateInputType();
//     const displayValue = formatDateForDisplay(value);

//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>
//         <input
//           type={dateInputType}
//           value={displayValue}
//           disabled={isReadOnly}
//           min={minBounds}
//           max={maxBounds}
//           className={inputClasses}
//           onChange={(e) => onChange(e.target.value)}
//           placeholder={isReadOnly ? "System date (read-only)" : "Select date"}
//         />
//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // FILE UPLOADS
//   // ======================================================
//   if (field.docType) {
//     return (
//       <div className="sp-field">
//         <label className="sp-label">
//           {label} {mandatory && <span className="required">*</span>}
//         </label>

//         <div className="file-upload-container">
//           <input
//             type="file"
//             className={`${inputClasses} ${isAiLoading ? "input-loading" : ""}`}
//             disabled={isReadOnly || isAiLoading}
//             onChange={(e) => {
//               const uploadedFile = e.target.files[0];
//               if (uploadedFile) {
//                 onChange(uploadedFile);
//               }
//             }}
//           />

//           {isAiLoading && (
//             <div className="ai-status-loader">
//               <span className="spinner-mini"></span>
//               <span className="loader-text">AI Generating values...</span>
//             </div>
//           )}
//         </div>

//         {showError && <span className="error-text">{errorText}</span>}
//       </div>
//     );
//   }

//   // ======================================================
//   // DEFAULT CONTROLS (TEXT, ALPHANUMERIC, AND NUMBERS)
//   // ======================================================
//   return (
//     <div className="sp-field">
//       <label className="sp-label">
//         {label} {mandatory && <span className="required">*</span>}
//       </label>
//       <input
//         type={getInputType(dataType)}
//         value={value || ""}
//         disabled={isReadOnly}
//         maxLength={
//           ["int", "decimal"].includes(getInputType(dataType))
//             ? undefined
//             : field?.formFieldWidth || field?.dataWidth
//         }
//         className={inputClasses}
//         onChange={(e) => onChange(e.target.value)}
//         placeholder={isReadOnly ? "-" : ""}
//       />
//       {showError && <span className="error-text">{errorText}</span>}
//     </div>
//   );
// }














// src/components/Form/DynamicField.jsx
import React, { useEffect, useState } from "react";
import Select from "react-select";
import AsyncSelect from "react-select/async";
import { getDropdownOptions } from "../services/entryService";
import { getInputType } from "./formHelpers";

export default function DynamicField({
  field,
  value,
  onChange,
  reloadOptions = [],
  showError = false,
  errorText = "This field is required",
  contextualPayload = null,
  isAiLoading = false,
}) {
  const [options, setOptions] = useState([]);

  // ======================================================
  // METADATA EXTRACTION & INITIALIZATION
  // ======================================================
  const category = field?.category?.toString()?.trim()?.toUpperCase() || "";
  const type = field?.type?.toString()?.trim()?.toUpperCase() || "";
  const label = field?.formField || field?.label || field?.tableField || "Field";
  const mandatory = field?.mandatory === "Y";
  const dataType = field?.dataType?.toString()?.toLowerCase() || "";
  const validation = field?.validation?.toString()?.trim()?.toLowerCase() || "";
  const defaultValue = field?.defaultValue?.toString()?.trim() || "";

  // ======================================================
  // DART RUNTIME DISABLE MATRIX
  // ======================================================
  const apiDisabled = field?.disabled === true || field?.enabled === "disable";
  const isSystemDate = defaultValue?.toLowerCase() === "systemdate";
  const isAutoField = type === "A" || type === "AE";
  const typeDisabled = type === "D";

  const finalDisabled = apiDisabled || isSystemDate || isAutoField || typeDisabled;

  // ======================================================
  // CHECK IF FIELD IS DATE TYPE
  // ======================================================
  const isDateType = ['date', 'datetime', 'time', 'timestamp'].includes(dataType);
  const isReadOnly = finalDisabled || isSystemDate;

  // ======================================================
  // DATA PREFETCH & UNIQUE OPTION FILTERING
  // ======================================================
  useEffect(() => {
    async function loadOptions() {
      try {
        if (["D", "DL", "R"].includes(category) || type === "AC") {
          if (reloadOptions && reloadOptions.length > 0) {
            setOptions([...new Set(reloadOptions)]);
            return;
          }

          if (field?.validation) {
            const rawOpts = await getDropdownOptions(
              field.validation,
              field.otherValidation1 || "",
              contextualPayload
            );
            setOptions(rawOpts || []);
          }
        }
      } catch (error) {
        console.error("Dropdown options initialization failure:", error);
      }
    }
    loadOptions();
  }, [field?.validation, field?.otherValidation1, reloadOptions, category, type, contextualPayload]);

  // ======================================================
  // HELPER: Format date for display
  // ======================================================
  const formatDateForDisplay = (dateValue) => {
    if (!dateValue) return '';
    try {
      const d = new Date(dateValue);
      if (isNaN(d.getTime())) return '';
      
      if (dataType === 'datetime') {
        return d.toISOString().replace('T', ' ').substring(0, 19);
      } else if (dataType === 'time') {
        return d.toTimeString().split(' ')[0];
      } else {
        return d.toISOString().substring(0, 10);
      }
    } catch (e) {
      return dateValue;
    }
  };

  // ======================================================
  // HELPER: Get date input type
  // ======================================================
  const getDateInputType = () => {
    if (dataType === 'datetime') return 'datetime-local';
    if (dataType === 'time') return 'time';
    return 'date';
  };

  // ======================================================
  // HELPER: Get min/max bounds for date picker
  // ======================================================
  const getDateBounds = () => {
    const now = new Date();
    const inputType = getDateInputType();
    let minBounds = undefined;
    let maxBounds = undefined;

    if (validation === '<=systemdate') {
      if (inputType === 'datetime-local') {
        maxBounds = now.toISOString().substring(0, 16);
      } else if (inputType === 'time') {
        maxBounds = now.toTimeString().split(' ')[0].substring(0, 5);
      } else {
        maxBounds = now.toISOString().substring(0, 10);
      }
    } else if (validation === '=>systemdate') {
      if (inputType === 'datetime-local') {
        minBounds = now.toISOString().substring(0, 16);
      } else if (inputType === 'time') {
        minBounds = now.toTimeString().split(' ')[0].substring(0, 5);
      } else {
        minBounds = now.toISOString().substring(0, 10);
      }
    } else if (validation === '==systemdate') {
      const today = now.toISOString().substring(0, 10);
      minBounds = today;
      maxBounds = today;
    }

    return { minBounds, maxBounds };
  };

  // ======================================================
  // SKIP HIDDEN FIELDS
  // ======================================================
  if (category === "H" || type === "H") return null;

  const inputClasses = `sp-input ${showError ? "error" : ""} ${isReadOnly ? "read-only" : ""}`;

  // ======================================================
  // TYPE AC: AUTOCOMPLETE LOOKUPS
  // ======================================================
  if (type === "AC") {
    async function loadAutoOptions(inputValue) {
      if (!inputValue || inputValue.length < 1) return [];

      let baseOptions = [];
      if (reloadOptions && reloadOptions.length > 0) {
        baseOptions = reloadOptions;
      } else if (field?.validation) {
        baseOptions = await getDropdownOptions(
          field.validation,
          field.otherValidation1 || "",
          contextualPayload
        );
      }

      return baseOptions
        .filter((o) => o?.toString()?.toLowerCase()?.includes(inputValue.toLowerCase()))
        .map((o) => ({ label: o, value: o }));
    }

    return (
      <div className="sp-field">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>
        <AsyncSelect
          cacheOptions
          defaultOptions
          isClearable
          loadOptions={loadAutoOptions}
          isDisabled={isReadOnly}
          placeholder={`Search ${label}...`}
          value={value ? { label: value, value: value } : null}
          onChange={(selected) => onChange(selected ? selected.value : "")}
          classNamePrefix="react-select"
        />
        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // CATEGORY TA: TEXTAREAS (Auto-Expanding)
  // ======================================================
  if (category === "TA") {
    return (
      <div className="sp-field sp-field-full">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>
        <textarea
          className={inputClasses}
          value={value || ""}
          disabled={isReadOnly}
          onChange={(e) => onChange(e.target.value)}
          rows={3}
          style={{
            minHeight: '60px',
            maxHeight: '200px',
            overflowY: 'auto',
            resize: 'vertical',
            width: '100%',
            boxSizing: 'border-box'
          }}
          onInput={(e) => {
            const target = e.target;
            target.style.height = 'auto';
            target.style.height = Math.min(target.scrollHeight, 200) + 'px';
          }}
        />
        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // CATEGORY D: DROPDOWNS
  // ======================================================
  if (category === "D") {
    return (
      <div className="sp-field">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>
        <select
          className={inputClasses}
          value={value || ""}
          disabled={isReadOnly}
          onChange={(e) => onChange(e.target.value)}
        >
          <option value="">Select</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // CATEGORY DL: DROP CHECKLISTS (MULTI-SELECT)
  // ======================================================
  if (category === "DL") {
    const selectedArray = value ? value.split(",").map((x) => x.trim()).filter(Boolean) : [];

    return (
      <div className="sp-field sp-field-full">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>
        <Select
          isMulti
          isDisabled={isReadOnly}
          classNamePrefix="react-select"
          options={options.map((o) => ({ label: o, value: o }))}
          value={options.filter((o) => selectedArray.includes(o)).map((o) => ({ label: o, value: o }))}
          onChange={(selectedOptions) => {
            const outString = selectedOptions ? selectedOptions.map((v) => v.value).join(", ") : "";
            onChange(outString);
          }}
        />
        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // CATEGORY R: RADIO GROUPS
  // ======================================================
  if (category === "R") {
    const radioOptions = field.dropdownOptions || field.validation?.split("/") || [];
    return (
      <div className="sp-field sp-field-full">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>
        <div className="radio-group">
          {radioOptions.map((opt) => (
            <label key={opt}>
              <input
                type="radio"
                name={label}
                value={opt}
                disabled={isReadOnly}
                checked={value === opt}
                onChange={() => onChange(opt)}
              />
              <span>{opt}</span>
            </label>
          ))}
        </div>
        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // 🔥 CATEGORY C & DATE/TIME HANDLERS
  // ======================================================
  if (category === "C" || isDateType) {
    const { minBounds, maxBounds } = getDateBounds();
    const dateInputType = getDateInputType();
    const displayValue = formatDateForDisplay(value);

    return (
      <div className="sp-field">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>
        <input
          type={dateInputType}
          value={displayValue}
          disabled={isReadOnly}
          min={minBounds}
          max={maxBounds}
          className={inputClasses}
          onChange={(e) => onChange(e.target.value)}
          placeholder={isReadOnly ? "System date (read-only)" : "Select date"}
        />
        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // FILE UPLOADS
  // ======================================================
  if (field.docType) {
    return (
      <div className="sp-field">
        <label className="sp-label">
          {label} {mandatory && <span className="required">*</span>}
        </label>

        <div className="file-upload-container">
          <input
            type="file"
            className={`${inputClasses} ${isAiLoading ? "input-loading" : ""}`}
            disabled={isReadOnly || isAiLoading}
            onChange={(e) => {
              const uploadedFile = e.target.files[0];
              if (uploadedFile) {
                onChange(uploadedFile);
              }
            }}
          />

          {isAiLoading && (
            <div className="ai-status-loader">
              <span className="spinner-mini"></span>
              <span className="loader-text">AI Generating values...</span>
            </div>
          )}
        </div>

        {showError && <span className="error-text">{errorText}</span>}
      </div>
    );
  }

  // ======================================================
  // DEFAULT CONTROLS (TEXT, ALPHANUMERIC, AND NUMBERS)
  // ======================================================
  return (
    <div className="sp-field">
      <label className="sp-label">
        {label} {mandatory && <span className="required">*</span>}
      </label>
      <input
        type={getInputType(dataType)}
        value={value || ""}
        disabled={isReadOnly}
        maxLength={
          ["int", "decimal"].includes(getInputType(dataType))
            ? undefined
            : field?.formFieldWidth || field?.dataWidth
        }
        className={inputClasses}
        onChange={(e) => onChange(e.target.value)}
        placeholder={isReadOnly ? "" : ""}
      />
      {showError && <span className="error-text">{errorText}</span>}
    </div>
  );
}