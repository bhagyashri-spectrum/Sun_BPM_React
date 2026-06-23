import React from "react";

import "./SecondFormEntryPage.css";
import { useNavigate } from "react-router-dom";

export default function SecondFormTable({
  workflowTableData = [],
  menuDetails,
  fetchSubProcessData,
inputKeys = [],
}) {
  // =====================================================
  // EMPTY
  // =====================================================

  if (!Array.isArray(workflowTableData) || workflowTableData.length === 0) {
    return (
      <div className="sft-empty-card">
        <div className="sft-empty-icon">📄</div>

        <div className="sft-empty-title">No Workflow Data Found</div>

        <div className="sft-empty-subtitle">
          Records will appear here once available.
        </div>
      </div>
    );
  }

  // =====================================================
  // HEADERS
  // =====================================================

  const headers = Object.keys(workflowTableData[0] || {});
  const navigate = useNavigate();
  // =====================================================
  // FORMAT VALUE
  // =====================================================

  function formatValue(value) {
    if (value === null || value === undefined) {
      return "-";
    }

    // Date format
    if (
      typeof value === "string" &&
      value.includes("T") &&
      value.includes(":")
    ) {
      try {
        return new Date(value).toLocaleString();
      } catch {
        return value;
      }
    }

    return value.toString();
  }

  // =====================================================
  // ROW CLICK
  // =====================================================

  async function handleRowClick(row) {
    try {
      console.group("🟢 ROW CLICK DEBUG");

      console.log("Row clicked:", row);
      console.log("MenuDetails:", menuDetails);

      const docId = row?.docId || row?.DocId || row?.DOCID;
      console.log("Resolved docId:", docId);

      const primaryKeyName = inputKeys?.[0];
      console.log("Primary Key Name:", primaryKeyName);

      if (!docId || !primaryKeyName) {
        console.error("❌ Missing docId or primaryKeyName");
        console.groupEnd();
        return;
      }

      const updatedMenuDetails = {
        ...menuDetails,
        passed_pk_label: primaryKeyName,
        passed_pk_value: docId,
      };

      console.log("Updated MenuDetails:", updatedMenuDetails);

      const response = await fetchSubProcessData({
        processId: menuDetails?.process,
        primaryKeyName,
        docId,
        menuDetailsWithPK: updatedMenuDetails,
      });

      console.log("🟣 SubProcess API Response:", response);

      if (!response) {
        console.error("❌ No response from controller");
        console.groupEnd();
        return;
      }

      console.log("🚀 Navigating to detail page with state:", {
        subProcessData: response?.workflowData,
        menuDetails: response?.menuDetails,
        formForm: response?.formForm,
        gridForm: response?.gridForm,
      });

      navigate("/sub-process", {
        state: {
          subProcessData: response?.workflowData || {},
          menuDetails: response?.menuDetails || updatedMenuDetails,
          formForm: response?.formForm || null,
          gridForm: response?.gridForm || null,
        },
      });
      console.log("✅ NAVIGATION TRIGGERED");
      console.groupEnd();
    } catch (err) {
      console.error("❌ Row click error FULL:", err);
    }
  }

  // =====================================================
  // UI
  // =====================================================

  return (
    <div className="sft-wrapper">
      {/* ========================================== */}
      {/* TOP BAR */}
      {/* ========================================== */}

      <div className="sft-topbar">
        <div>
          <h2 className="sft-title">Workflow Records</h2>

          <p className="sft-subtitle">
            Total Records : {workflowTableData.length}
          </p>
        </div>
      </div>

      {/* ========================================== */}
      {/* TABLE */}
      {/* ========================================== */}

      <div className="sft-table-wrap">
        <table className="sft-table">
          <thead>
            <tr>
              <th>#</th>

              {headers.map((header) => (
                <th key={header}>{header}</th>
              ))}
            </tr>
          </thead>

          <tbody>
            {workflowTableData.map((row, index) => (
              <tr
                key={index}
                className="sft-row"
                onClick={() => handleRowClick(row)}
              >
                <td className="sft-index">{index + 1}</td>

                {headers.map((header) => (
                  <td key={header}>{formatValue(row?.[header])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
       <div className="sft-footer">
        <span>Showing {workflowTableData.length} records</span>
      </div>
    </div>
  );
}
