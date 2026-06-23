// src/pages/SecondFormEntryPage/SecondFormEntryPage.jsx

import React, { useEffect, useMemo, useRef, useState } from "react";

import { useLocation, useNavigate } from "react-router-dom";

import SecondFormTable from "./SecondFormTable";

import SecondFormController from "../../services/SecondFormController";

import "./SecondFormEntryPage.css";
import { logDebug } from "../../utils/debug";
// =========================================================
// ICONS
// =========================================================

const IconBack = () => (
  <svg
    width="18"
    height="18"
    fill="none"
    viewBox="0 0 24 24"
    stroke="currentColor"
    strokeWidth={2}
  >
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
  </svg>
);

// =========================================================
// COMPONENT
// =========================================================

export default function SecondFormEntryPage() {
  const navigate = useNavigate();

  const location = useLocation();

  // =======================================================
  // MENU DETAILS
  // =======================================================

  const menuDetails = useMemo(
    () => location.state?.menuDetails || {},
    [location.state],
  );

  // =======================================================
  // STATES
  // =======================================================

  const [workflowTableData, setWorkflowTableData] = useState([]);

  const [inputKeys, setInputKeys] = useState([]);

  const [isLoading, setIsLoading] = useState(true);

  const [errorMessage, setErrorMessage] = useState(null);

  // =======================================================
  // CONTROLLER REF
  // =======================================================

  const controllerRef = useRef(null);

  // =======================================================
  // INIT CONTROLLER
  // =======================================================

  useEffect(() => {
    controllerRef.current = new SecondFormController({
      menuDetails,
      navigate,
      setIsLoading,
      setErrorMessage,
      setWorkflowTableData,
      setInputKeys,
    });

    loadWorkflowData();
    logDebug("RAW API RESPONSE", workflowTableData);
    logDebug("ERROR MESSAGE", errorMessage);
  }, []);

  // =======================================================
  // LOAD DATA
  // =======================================================

  async function loadWorkflowData() {
    if (!controllerRef.current) return;

    await controllerRef.current.fetchWorkflowData();
  }

  // =======================================================
  // CONTROLLER OBJECT
  // =======================================================

const controller = {
  inputKeys,

  async fetchSubProcessData(payload) {
    if (!controllerRef.current) return null;

    return await controllerRef.current.fetchSubProcessData(payload);
  },
};

  // =======================================================
  // UI
  // =======================================================
  console.log("workflowTableData:", workflowTableData);

  console.log("errorMessage:", errorMessage);
  return (
    <>
      {/* ========================================== */}
      {/* LOADING */}
      {/* ========================================== */}

      {isLoading && (
        <div className="sfep-overlay">
          <div className="sfep-loader" />
        </div>
      )}

      {/* ========================================== */}
      {/* PAGE */}
      {/* ========================================== */}

      <div className="sfep-page fade-in">
        {/* ====================================== */}
        {/* HEADER */}
        {/* ====================================== */}

        <div className="sfep-header">
          <button className="sfep-back-btn" onClick={() => navigate(-1)}>
            <IconBack />
          </button>

          <div className="sfep-header-content">
            <h1 className="sfep-title">
              {menuDetails?.menuTitle || "Workflow Data"}
            </h1>

            <p className="sfep-subtitle">
              Workflow records and process tracking
            </p>
          </div>
        </div>

        {/* ====================================== */}
        {/* ERROR */}
        {/* ====================================== */}

        {errorMessage ? (
          <div className="sfep-error-wrap">
            <div className="sfep-error-card">
              <div className="sfep-error-title">Something went wrong</div>

              <div className="sfep-error-message">{errorMessage}</div>

              <button className="sfep-retry-btn" onClick={loadWorkflowData}>
                Retry
              </button>
            </div>
          </div>
        ) : (
          <SecondFormTable
            workflowTableData={workflowTableData}
            menuDetails={menuDetails}
            fetchSubProcessData={controller.fetchSubProcessData}
            inputKeys={controller.inputKeys}
          />
        )}
      </div>
    </>
  );
}
