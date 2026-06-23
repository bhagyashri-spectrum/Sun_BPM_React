// src/pages/SubProcessDetailPage/SubProcessFormWidget.jsx
import React from "react";
import "./subProcessFormWidget.css";

export default function SubProcessFormWidget({ sub, heading }) {
  // Extract data
  const fields = sub?.fields || [];
  const records = Array.isArray(sub?.records) ? sub.records : [];
  const record = records.length > 0 ? records[0] : {};

  console.log("📊 SubProcessFormWidget - fields:", fields);
  console.log("📊 SubProcessFormWidget - record:", record);

  if (fields.length === 0) {
    return (
      <div className="spf-empty-state">
        <p>No fields available</p>
      </div>
    );
  }

  // Format date values for display
  const formatValue = (value) => {
    if (value === null || value === undefined) return "—";
    if (typeof value === "string") {
      // Check if it's a date string
      if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value)) {
        try {
          const d = new Date(value);
          if (!isNaN(d.getTime())) {
            return d.toLocaleString("en-US", {
              year: "numeric",
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            });
          }
        } catch (e) {
          return value;
        }
      }
    }
    return value.toString();
  };

  return (
    <div className="spf-wrapper">
      <h3 className="spf-heading">{heading}</h3>
      <div className="spf-fields-container">
        {fields.map((fieldName) => {
          const rawValue = record?.[fieldName];
          const value = formatValue(rawValue);

          return (
            <div key={fieldName} className="spf-field-group">
              <label className="spf-label">{fieldName}</label>
              <input type="text" readOnly value={value} className="spf-input" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
