// src/pages/ViewRecordPage/ViewRecordPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { ArrowLeft, Eye, Printer, Download, FileText } from "lucide-react";
import "./ViewRecordPage.css";

export default function ViewRecordPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [recordData, setRecordData] = useState({});
  const [fields, setFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tableName, setTableName] = useState("");
  const [recordId, setRecordId] = useState("");

  useEffect(() => {
    const state = location.state || {};
    
    console.log("📥 ViewRecordPage state:", state);
    
    const data = state.recordData || {};
    const formStructure = state.formStructure || [];
    const table = state.tableName || "Record";
    const primaryKeys = state.primaryKeys || [];
    
    setTableName(table);
    setRecordData(data);
    
    // Extract record ID from primary keys or data
    if (primaryKeys.length > 0) {
      const pk = primaryKeys[0];
      const value = pk.split(":")[1] || data?.id || data?.ID || "N/A";
      setRecordId(value);
    } else {
      setRecordId(data?.id || data?.ID || "N/A");
    }
    
    // Extract fields - hide primary keys
    let extractedFields = [];
    const keysToHide = ['id', 'ID', 'Id', ...primaryKeys.map(pk => pk.split(':')[0])];
    
    if (formStructure.length > 0 && formStructure[0]?.Fields) {
      // Get fields from form structure
      extractedFields = formStructure[0].Fields
        .filter((field) => {
          const fieldKey = field.tableField || field.formField;
          return !keysToHide.some(key => key?.toLowerCase() === fieldKey?.toLowerCase());
        })
        .map((field) => ({
          key: field.tableField || field.formField,
          label: field.formField || field.tableField,
          dataType: field.dataType || "text",
        }));
    } else if (data && typeof data === "object") {
      // Fallback: extract from record data
      extractedFields = Object.keys(data)
        .filter((key) => {
          const lowerKey = key.toLowerCase();
          return !keysToHide.some(k => k?.toLowerCase() === lowerKey) 
            && !lowerKey.includes('id') 
            && lowerKey !== 'id';
        })
        .map((key) => ({
          key: key,
          label: key.replace(/([A-Z])/g, " $1").replace(/^./, (str) => str.toUpperCase()).trim(),
          dataType: typeof data[key] === "string" && data[key].includes("T") ? "datetime" : "text",
        }));
    }
    
    setFields(extractedFields);
    setLoading(false);
    
    console.log("📊 Fields:", extractedFields);
    console.log("📊 Record Data:", data);
  }, [location.state]);

  // Format value for display
  const formatValue = (value) => {
    if (value === null || value === undefined) {
      return "—";
    }
    
    if (typeof value === "string") {
      // Check if it's a date string
      if (value.includes("T") && value.includes(":")) {
        try {
          const date = new Date(value);
          if (!isNaN(date.getTime())) {
            return date.toLocaleString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit"
            });
          }
        } catch (e) {
          return value;
        }
      }
      
      // Check if it's long text
      if (value.length > 100) {
        return value;
      }
    }
    
    return value;
  };

  // Check if value is long text
  const isLongText = (value) => {
    return typeof value === "string" && value.length > 100;
  };

  if (loading) {
    return (
      <div className="vrp-loading">
        <div className="vrp-spinner" />
        <p>Loading record details...</p>
      </div>
    );
  }

  return (
    <div className="vrp-page">
      {/* ========================================== */}
      {/* HEADER */}
      {/* ========================================== */}
      <div className="vrp-header">
        <div className="vrp-header-left">
          <button className="back-btn" onClick={() => navigate(-1)}>
            <ArrowLeft size={18} />
            <span>Back</span>
          </button>
          <div className="vrp-header-title">
           
            <h1>Record Details</h1>
          </div>
        </div>
        <div className="vrp-header-right">
          {/* <span className="vrp-table-badge">{tableName}</span> */}
          <span className="vrp-record-id-badge">#{recordId}</span>
          {/* <button className="vrp-print-btn" onClick={() => window.print()}>
            <Printer size={16} />
            <span>Print</span>
          </button> */}
        </div>
      </div>

      {/* ========================================== */}
      {/* RECORD DETAILS */}
      {/* ========================================== */}
      <div className="vrp-content">
        <div className="vrp-card">
          <div className="vrp-card-header">
            <h2>Record Information</h2>
            <span className="vrp-record-count">{fields.length} fields</span>
          </div>
          
          <div className="vrp-fields-grid">
            {fields.length === 0 ? (
              <div className="vrp-empty">
                <FileText size={40} />
                <p>No fields available</p>
              </div>
            ) : (
              fields.map((field, index) => {
                const fieldKey = field.key || field.tableField;
                const label = field.label || field.formField || fieldKey;
                const value = recordData?.[fieldKey] !== undefined 
                  ? recordData[fieldKey] 
                  : recordData?.[label];
                const formattedValue = formatValue(value);
                const isLong = isLongText(formattedValue);
                
                return (
                  <div key={index} className={`vrp-field-item ${isLong ? "long-text" : ""}`}>
                    <div className="vrp-field-label">{label}</div>
                    <div className="vrp-field-value">
                      {formattedValue}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        
      </div>
    </div>
  );
}