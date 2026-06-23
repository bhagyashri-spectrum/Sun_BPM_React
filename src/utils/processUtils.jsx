// src/utils/processUtils.js

export const getProcessId = (menuDetails) => {
  return (menuDetails?.process ?? menuDetails?.processId ?? "").toString();
};

export const resolveInputKey1 = ({
  formData,
  formBundleData,
  menuDetails,
}) => {
  let inputKey1 = null;

  // 1️⃣ MAIN FORM rule
  const workflowField = formData?.Fields?.find(
    (f) => f?.inputKey1Name?.toString().toUpperCase() === "Y"
  );

  if (workflowField?.tableField) {
    inputKey1 = workflowField.tableField;
  }

  // 2️⃣ SUBPROCESS fallback
  if (!inputKey1) {
    const primaryKeys = formBundleData?.primaryKeys;

    if (Array.isArray(primaryKeys) && primaryKeys.length > 0) {
      const firstKey = primaryKeys[0];
      inputKey1 = firstKey.split(":")[0];
    }
  }

  // 3️⃣ FINAL fallback
  if (!inputKey1) {
    inputKey1 = menuDetails?.passed_pk_label;
  }

  return inputKey1;
};

export const resolveInputValue1 = (
  { formBundleData, menuDetails },
  primaryKeyFromApi
) => {
  let inputValue1 = null;

  // 1️⃣ SubProcess primary key
  const primaryKeys = formBundleData?.primaryKeys;

  if (Array.isArray(primaryKeys) && primaryKeys.length > 0) {
    const firstKey = primaryKeys[0];
    inputValue1 = firstKey.split(":")[1];
  }

  // 2️⃣ fallback passed value
  if (!inputValue1) {
    inputValue1 = menuDetails?.passed_pk_value;
  }

  // 3️⃣ fallback API insert ID
  if (!inputValue1) {
    inputValue1 = primaryKeyFromApi;
  }

  return inputValue1;
};