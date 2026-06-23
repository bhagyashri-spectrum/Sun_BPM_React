// src/controllers/SecondFormController.js

import axios from "axios";
import { toast } from "react-toastify";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:5570";

/**
 * =========================================================
 * SECOND FORM CONTROLLER
 * Mirrors Flutter SecondFormController
 * =========================================================
 */

export default class SecondFormController {
  constructor({
    menuDetails,
    navigate,
    setIsLoading,
    setErrorMessage,
    setWorkflowTableData,
    setInputKeys,
  }) {
    this.menuDetails = menuDetails;

    this.navigate = navigate;

    this.setIsLoading = setIsLoading;

    this.setErrorMessage = setErrorMessage;

    this.setWorkflowTableData = setWorkflowTableData;

    this.setInputKeys = setInputKeys;

    this.inputKeys = [];

    this.workflowTableData = [];

    this.cachedFormStructure = null;
  }

  // =======================================================
  // FETCH WORKFLOW DATA
  // =======================================================

  async fetchWorkflowData() {
    this.setIsLoading(true);

    this.setErrorMessage(null);

    try {
      const processId = this.menuDetails?.process;

      const workflowId = this.menuDetails?.workflow;

      if (!processId || !workflowId) {
        this.setErrorMessage("❌ Missing processId or workflowId");

        return;
      }

      // ===============================================
      // 1️⃣ FETCH TABLE NAME
      // ===============================================

      const tableName = await this.fetchTableName(workflowId);

      if (!tableName) {
        this.setErrorMessage("⚠️ No tableName found in structure data");

        return;
      }

      // ===============================================
      // 2️⃣ FETCH INPUT KEYS
      // ===============================================

      this.inputKeys = await this.fetchFormInputKeys(processId, tableName);

      this.setInputKeys(this.inputKeys);

      if (!this.inputKeys.length) {
        this.setErrorMessage("⚠️ No data Found");

        return;
      }

      // ===============================================
      // 3️⃣ FETCH WORKFLOW RECORDS
      // ===============================================

      this.workflowTableData = await this.fetchWorkflowRecords(
        this.inputKeys,
        tableName,
      );

      console.log("workflowTableData:", this.workflowTableData);

      this.setWorkflowTableData(this.workflowTableData);

      // ✅ IMPORTANT
      if (this.workflowTableData.length > 0) {
        this.setErrorMessage(null);
      } else {
        this.setErrorMessage("No data found");
      }
    } catch (error) {
      console.error(error);

      this.setErrorMessage(
        `🚨 Exception: ${error.message || "Something went wrong"}`,
      );
    } finally {
      this.setIsLoading(false);
    }
  }

  // =======================================================
  // FETCH TABLE NAME
  // =======================================================

  async fetchTableName(workflowId) {
    try {
      const response = await axios.get(
        `${BASE_URL}/form-structure/${workflowId}/form-structure`,
      );

      return response?.data?.tableName || null;
    } catch (error) {
      console.error(error);

      return null;
    }
  }

  // =======================================================
  // FETCH FORM INPUT KEYS
  // =======================================================

  async fetchFormInputKeys(processId, tableName) {
    try {
      // ===============================================
      // LOAD FORM STRUCTURE CACHE
      // ===============================================

      if (!this.cachedFormStructure) {
        const response = await axios.get(
          `${BASE_URL}/form-structure/form/${processId}`,
        );

        this.cachedFormStructure = response.data || [];
      }

      const keys = [];

      // ===============================================
      // NORMAL LOGIC
      // ===============================================

      for (const formItem of this.cachedFormStructure) {
        if (Array.isArray(formItem?.Fields)) {
          for (const field of formItem.Fields) {
            if (field?.inputKey1Name === "Y" && field?.tableField) {
              keys.push(field.tableField.toString());
            }
          }
        }
      }

      // ===============================================
      // FALLBACK
      // ===============================================

      if (!keys.length) {
        console.warn(
          "⚠️ No inputKey1Name=Y found. Falling back to primary key API",
        );

        const primaryKey = await this.fetchPrimaryKeyFromTable(tableName);

        if (primaryKey) {
          console.log(`✅ Using primary key as inputKey: ${primaryKey}`);

          keys.push(primaryKey);
        }
      }

      return keys;
    } catch (error) {
      console.error(error);

      return [];
    }
  }

  // =======================================================
  // FETCH PRIMARY KEY
  // =======================================================

  async fetchPrimaryKeyFromTable(tableName) {
    try {
      const response = await axios.get(
        `${BASE_URL}/form-structure/primary-key/first-record`,
        {
          params: {
            tableName,
          },
        },
      );

      return response?.data?.primaryKeyColumn || null;
    } catch (error) {
      console.error(error);

      return null;
    }
  }

  // =======================================================
  // FETCH WORKFLOW RECORDS
  // =======================================================
  // =======================================================
  // FETCH WORKFLOW RECORDS
  // =======================================================

  async fetchWorkflowRecords(inputKeys, tableName) {
    const username = localStorage.getItem("username") || "0";

    const allData = [];

    for (const key of inputKeys) {
      try {
        console.log("🚀 Fetching workflow for key:", key);

        const response = await axios.get(`${BASE_URL}/workflow/fetch`, {
          params: {
            tableName,
            wptInputKey1: key,
            wptPrimeRespEmployee: username,
            wptProcessId: this.menuDetails?.process,
          },
        });

        console.log("✅ API RESPONSE:", response.data);

        if (Array.isArray(response.data)) {
          allData.push(...response.data);
        }
      } catch (error) {
        // IMPORTANT:
        // DO NOT BREAK LOOP
        // JUST SKIP FAILED API

        console.error(
          `❌ Failed for key ${key}:`,
          error?.response?.data || error.message,
        );
      }
    }

    console.log("🔥 FINAL workflowTableData:", allData);

    return allData;
  }

  // =======================================================
  // FETCH PROCESS ID
  // =======================================================

  async fetchProcessId(workflowId) {
    try {
      const response = await axios.get(
        `${BASE_URL}/form-structure/${workflowId}/form-structure`,
      );

      return response?.data?.processId?.toString() || null;
    } catch (error) {
      console.error("🚨 Error fetching processId:", error);

      return null;
    }
  }

  // =======================================================
  // FETCH SUB PROCESS DATA
  // =======================================================

  fetchSubProcessData = async ({
    processId,
    primaryKeyName,
    docId,
    menuDetailsWithPK,
  }) => {
    this.setIsLoading(true);

    try {
      // ===============================================
      // API CALL
      // ===============================================

      const response = await axios.get(
        `${BASE_URL}/api/subProcess/getSubProcessData`,
        {
          params: {
            processId,
            primaryKeyName,
            primaryKeyValue: docId,
          },
        },
      );

      const data = response.data || {};
      if (!this.cachedFormStructure) {
        const structureResponse = await axios.get(
          `${BASE_URL}/form-structure/form/${processId}`,
        );

        this.cachedFormStructure = structureResponse.data || [];
      }
      const extractedProcessId = (data?.processId || processId).toString();

      // ===============================================
      // EXTRACT FORM IDS
      // ===============================================

      let formForm = null;

      let gridForm = null;

      const decoded = this.cachedFormStructure;

      if (decoded && decoded.length) {
        for (const item of decoded) {
          if (item && item.Fields) {
            const formId = (item.Form || item.form || "").toString();

            const fields = item.Fields || [];

            for (const field of fields) {
              const category = (field?.category || "").toString().toUpperCase();

              if (category === "F") {
                formForm = formId;
              } else if (category === "G") {
                gridForm = formId;
              }
            }
          }
        }
      }
      // ===============================================
      // FIND FORM + GRID STRUCTURE
      // ===============================================

      let formStructure = null;
      let gridStructure = null;

      if (decoded && decoded.length) {
        for (const item of decoded) {
          const formId = (item.Form || item.form || "").toString();

          if (formId === formForm) {
            formStructure = item;
          }

          if (formId === gridForm) {
            gridStructure = item;
          }
        }
      }

      // ===============================================
      // FINAL RESPONSE OBJECT
      // ===============================================

      const finalResponse = {
        processId: extractedProcessId,

        menuDetails: menuDetailsWithPK,

        workflowData: data,

        formStructure,

        gridStructure,

        formForm,

        gridForm,
      };

      // ===============================================
      // RETURN
      // ===============================================
      console.log("🚀 FINAL CONTROLLER RESPONSE:", finalResponse);

      return finalResponse;
      // ===============================================
      // CHECK NO SUB PROCESS
      // ===============================================
    } catch (error) {
      console.error(error);

      toast.error(`Error: ${error.message || "Something went wrong"}`);
    } finally {
      this.setIsLoading(false);
    }
  };
}
