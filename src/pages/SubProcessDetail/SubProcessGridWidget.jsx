// src/components/SubProcessGridWidget/SubProcessGridWidget.jsx
import React, { useMemo, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { 
  Eye, 
  Edit2, 
  Trash2, 
  Plus, 
  RefreshCw,
  FileText,
  ChevronDown,
  ChevronUp
} from "lucide-react";
import "./SubProcessGridWidget.css";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";

export default function SubProcessGridWidget({
  sub,
  editFlag,
  deleteFlag,
  addFlag,
  formId,
  conditions = [],
  onRefresh,
}) {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const records = Array.isArray(sub?.records) ? sub.records : [];
  const tableName = sub?.tableName || "Table";
  const primaryKeys = useMemo(
    () => (Array.isArray(sub?.primaryKeys) ? sub.primaryKeys : []),
    [sub?.primaryKeys],
  );
  const heading = sub?.heading || "";

  // =====================================================
  // RESOLVE COLUMNS DIRECTLY FROM RECORD DATA KEYS
  // =====================================================
// src/components/SubProcessGridWidget/SubProcessGridWidget.jsx
// ONLY UPDATE this section where headerLabels and dataKeys are calculated:

const { headerLabels, dataKeys } = useMemo(() => {
  // If records exist, use them for column names
  if (records.length > 0) {
    const actualKeys = Object.keys(records[0]).filter(
      (key) => key !== "IncidentID" && key !== "IncidentId",
    );

    const labels = actualKeys.map((key) =>
      key
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (str) => str.toUpperCase())
        .trim(),
    );

    return { headerLabels: labels, dataKeys: actualKeys };
  }

  // 🔥 FIX: If no records, use fields from sub (same as reference files)
  const rawFields = sub?.Fields || sub?.fields || [];
  let fields = rawFields
    .map((f) => {
      if (typeof f === "string") return f;
      return f?.formField || f?.tableField || "";
    })
    .filter(Boolean);

  // If still no fields, create placeholder
  if (fields.length === 0) {
    fields = ["No Data"];
  }

  const labels = fields.map((key) =>
    key
      .replace(/([A-Z])/g, " $1")
      .replace(/^./, (str) => str.toUpperCase())
      .trim(),
  );

  return {
    headerLabels: labels,
    dataKeys: fields,
  };
}, [sub, records]);

  const extractFieldValue = (record, keyName) => {
    if (!record || !keyName) return "";
    if (record[keyName] !== undefined && record[keyName] !== null) {
      return record[keyName].toString().trim();
    }
    return "";
  };

  // =====================================================
  // VIEW RECORD
  // =====================================================
  async function handleViewRecord(record, event) {
    if (event) event.stopPropagation();
    if (!editFlag) {
      toast.info("View mode is not available for this record");
      return;
    }

    try {
      setLoading(true);
      
      const rowPks = primaryKeys.map((pk) => {
        const key = pk.split(":")[0];
        let value = extractFieldValue(record, key);
        if (!value) {
          const foundKey = Object.keys(record || {}).find(
            (k) => k.toLowerCase() === key.toLowerCase(),
          );
          if (foundKey) value = record[foundKey];
        }
        return `${key}:${value}`;
      });

      let recordData = {};
      if (record && rowPks.length) {
        let url = `${BASE_URL}/api/subProcess/dynamic/get?table=${tableName}`;
        rowPks.forEach((pk) => {
          const split = pk.split(":");
          const k = split[0];
          const v = split.slice(1).join(":");
          if (v !== "") {
            url += `&${k}=${encodeURIComponent(v)}`;
          }
        });

        const recordRes = await axios.get(url);
        recordData = recordRes.data || {};
      }

      const formRes = await axios.get(
        `${BASE_URL}/form-structure/form/${formId}`,
      );
      const formStructure = formRes.data || [];

      setLoading(false);

      navigate("/view-record", {
        state: {
          recordData: recordData,
          formStructure: formStructure,
          tableName: tableName,
          primaryKeys: rowPks,
          formId: formId,
        },
      });
    } catch (error) {
      console.error("❌ View record error:", error);
      setLoading(false);
      toast.error("Failed to load record details.");
    }
  }

  // =====================================================
  // EDIT RECORD
  // =====================================================
  async function handleEditRecord(record, event) {
    if (event) event.stopPropagation();
    if (!editFlag) {
      toast.info("Edit is not available for this record");
      return;
    }
    await navigateWithLoader(record, false);
  }

  // =====================================================
  // DELETE RECORD
  // =====================================================
  async function handleDeleteRecord(record, event) {
    if (event) event.stopPropagation();
    if (!deleteFlag) {
      toast.info("Delete is not available for this record");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete this record from "${tableName}"?\n\nThis action cannot be undone.`
    );
    if (!confirmed) return;

    try {
      setDeletingId(record?.id || record?.ID || Date.now());
      setLoading(true);

      const deletePkList = primaryKeys.map((pk) => {
        const key = pk.split(":")[0];
        return `${key}:${extractFieldValue(record, key)}`;
      });

      let deleteUrl = `${BASE_URL}/api/subProcess/dynamic/delete?table=${tableName}`;
      deletePkList.forEach((pk) => {
        if (pk.includes(":")) {
          const [k, v] = pk.split(":");
          deleteUrl += `&${k}=${encodeURIComponent(v)}`;
        }
      });

      const response = await axios.delete(deleteUrl);
      
      if (response.status === 200) {
        toast.success("✅ Record deleted successfully");
        if (onRefresh) await onRefresh();
      } else {
        toast.error("Delete operation rejected.");
      }
    } catch (error) {
      console.error(error);
      toast.error("Error executing dynamic delete command.");
    } finally {
      setLoading(false);
      setDeletingId(null);
    }
  }

  // =====================================================
  // NAVIGATE WITH LOADER
  // =====================================================
  async function navigateWithLoader(record, isAdd = false) {
    try {
      setLoading(true);

      let rowPks = [];

      if (isAdd) {
        if (primaryKeys.length >= 2) {
          const pk1Name = primaryKeys[0].split(":")[0];
          const pk2Name = primaryKeys[1].split(":")[0];

          const parentId = records.length > 0
            ? extractFieldValue(records[0], pk1Name)
            : primaryKeys[0]?.split(":")[1];

          let maxSrNo = 0;
          records.forEach((row) => {
            const val = parseInt(extractFieldValue(row, pk2Name) || 0, 10);
            if (val > maxSrNo) maxSrNo = val;
          });

          rowPks = [`${pk1Name}:${parentId}`, `${pk2Name}:${maxSrNo}`];
        } else {
          rowPks = primaryKeys;
        }
      } else {
        rowPks = primaryKeys.map((pk) => {
          const key = pk.split(":")[0];
          let value = extractFieldValue(record, key);
          if (!value) {
            const foundKey = Object.keys(record || {}).find(
              (k) => k.toLowerCase() === key.toLowerCase(),
            );
            if (foundKey) value = record[foundKey];
          }
          return `${key}:${value}`;
        });
      }

      const suffix = isAdd ? "_Add" : "_Edit";
      const targetFormId = `${formId}${suffix}`;

      const formRes = await axios.get(
        `${BASE_URL}/form-structure/form/${targetFormId}`,
      );
      const formStructure = formRes.data || [];

      let recordData = {};

      if (!isAdd && record && rowPks.length) {
        let url = `${BASE_URL}/api/subProcess/dynamic/get?table=${tableName}`;
        rowPks.forEach((pk) => {
          const split = pk.split(":");
          const k = split[0];
          const v = split.slice(1).join(":");
          if (v !== "") {
            url += `&${k}=${encodeURIComponent(v)}`;
          }
        });

        const recordRes = await axios.get(url);
        recordData = recordRes.data || {};
      }

      let conds = [];
      try {
        const condRes = await axios.get(
          `${BASE_URL}/form-structure/${formId}${suffix}/conditions`,
        );
        if (Array.isArray(condRes.data)) {
          conds = condRes.data;
        }
      } catch (e) {
        console.log("No conditions");
      }

      setLoading(false);
      window.refreshGridData = false;

      if (typeof onRefresh === "function") {
        window.onRecordSavedCallback = onRefresh;
      }

      navigate("/edit-record", {
        state: {
          formStructure,
          recordData,
          tableName,
          primaryKeys: isAdd ? primaryKeys : rowPks,
          formId,
          isAdd,
          conditions: conds,
          existingRows: [...records],
        },
      });
    } catch (error) {
      console.error("❌ Grid navigation breakdown", error);
      setLoading(false);
      toast.error("Failed to load records setup metadata.");
    }
  }

  // =====================================================
  // RENDER
  // =====================================================
  return (
    <>
      {loading && (
        <div className="spg-loader-overlay">
          <div className="spg-loader" />
        </div>
      )}

      <div className="spg-wrapper">
        {/* <div className="spg-top-bar">
         
          <div className="spg-top-bar-right">
            {addFlag && (
              <button
                className="spg-add-btn"
                onClick={() => navigateWithLoader({}, true)}
              >
                <Plus size={16} />
                <span>Add</span>
              </button>
            )}
          </div>
        </div> */}

        {/* Table - Scrollable */}
        <div className="spg-table-container">
          <div className="spg-table-wrap">
            <table className="spg-table">
              <thead>
                <tr>
                  <th className="spg-th-index">#</th>
                  {headerLabels.map((label, idx) => (
                    <th key={`header-${idx}-${label}`}>{label}</th>
                  ))}
                  <th className="spg-th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.length === 0 ? (
                  <tr>
                    <td className="spg-empty-cell" colSpan={headerLabels.length + 2}>
                      <FileText size={28} />
                      <span>No records found</span>
                    </td>
                  </tr>
                ) : (
                  records.map((record, rowIndex) => {
                    const isDeleting = deletingId === (record?.id || record?.ID);
                    
                    return (
                      <tr key={`row-${rowIndex}-${JSON.stringify(record)}`}>
                        <td className="spg-index">{rowIndex + 1}</td>
                        {dataKeys.map((keyName, cellIndex) => {
                          const valueStr = extractFieldValue(record, keyName);
                          return (
                            <td
                              key={`cell-${rowIndex}-${cellIndex}`}
                              className={editFlag ? "spg-clickable-cell" : ""}
                              onClick={() => {
                                if (editFlag) handleViewRecord(record);
                              }}
                            >
                              <span className="spg-cell-text">{valueStr || "—"}</span>
                            </td>
                          );
                        })}

                        <td className="spg-actions-cell">
                          <div className="spg-actions">
                            {editFlag && (
                              <button
                                className="spg-icon-btn view"
                                onClick={(e) => handleViewRecord(record, e)}
                                title="View"
                              >
                                <Eye size={15} />
                              </button>
                            )}
                            {editFlag && (
                              <button
                                className="spg-icon-btn edit"
                                onClick={(e) => handleEditRecord(record, e)}
                                title="Edit"
                              >
                                <Edit2 size={15} />
                              </button>
                            )}
                            {deleteFlag && (
                              <button
                                className="spg-icon-btn delete"
                                onClick={(e) => handleDeleteRecord(record, e)}
                                disabled={isDeleting}
                                title="Delete"
                              >
                                {isDeleting ? (
                                  <div className="spg-spinner-mini" />
                                ) : (
                                  <Trash2 size={15} />
                                )}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}