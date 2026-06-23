// src/services/apiService.js

// Base API URL - using .env
const API_BASE_URL =  'http://localhost:4006';

// ─── Generic API call function ──────────────────────
async function apiCall(endpoint, filters) {
  try {
    let url = `${API_BASE_URL}/api${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

    if (filters) {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value && value !== 'All') {
          params.append(key, value);
        }
      });
      const queryString = params.toString();
      if (queryString) {
        url += `?${queryString}`;
      }
    }

    console.log(`📡 API Call: ${url}`);

    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API call failed: ${response.statusText}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API call error for ${endpoint}:`, error);
    return []; // Return empty array instead of throwing
  }
}

// ─── Audit - Use audit-transaction instead ──────────
export const getAuditData = async (filters) => {
  return apiCall('/audit-transaction', filters);
};

// ─── All other endpoints ────────────────────────────
export const getAttributeDetailsData = async (filters) => {
  return apiCall('/attribute-details', filters);
};

export const getElectricityData = async (filters) => {
  return apiCall('/electricity', filters);
};

export const getWaterData = async (filters) => {
  return apiCall('/water', filters);
};

export const getWasteData = async (filters) => {
  return apiCall('/waste', filters);
};

export const getHazardousWasteData = async (filters) => {
  return apiCall('/hazardousWaste', filters);
};

export const getNonHazardousWasteData = async (filters) => {
  return apiCall('/nonHazardousWaste', filters);
};

export const getWasteGeneratedData = async (filters) => {
  return apiCall('/wasteGenerated', filters);
};

export const getWasteRecoveredData = async (filters) => {
  return apiCall('/wasteRecovered', filters);
};

export const getWasteDisposedData = async (filters) => {
  return apiCall('/wasteDisposed', filters);
};

export const getEnergyData = async (filters) => {
  return apiCall('/energy', filters);
};

export const getFossilFuelData = async (filters) => {
  return apiCall('/fossil-fuel', filters);
};

export const getFugitiveData = async (filters) => {
  return apiCall('/fugitive', filters);
};

export const getSteamData = async (filters) => {
  return apiCall('/steam', filters);
};

export const getScope3Data = async (filters) => {
  return apiCall('/scope3-emission', filters);
};

export const getDiversityData = async (filters) => {
  return apiCall('/diversity', filters);
};

export const getBBSData = async (filters) => {
  return apiCall('/bbs', filters);
};

export const getSandPMappingData = async (filters) => {
  return apiCall('/sandp-mapping', filters);
};

export const getCDPMappingData = async (filters) => {
  return apiCall('/cdp-mapping', filters);
};

export const getGRIMappingData = async (filters) => {
  return apiCall('/gri-mapping', filters);
};

export const getObservationData = async (filters) => {
  return apiCall('/observation-transaction', filters);
};

export const getIncidentData = async (filters) => {
  return apiCall('/incident-analytics', filters);
};

export const getInclusionData = async (filters) => {
  return apiCall('/inclusion', filters);
};

export const getAuditDetailData = async (filters) => {
  return apiCall('/audit-detail', filters);
};

export const getAuditTransactionData = async (filters) => {
  return apiCall('/audit-transaction', filters);
};

export const getFairnessData = async (filters) => {
  return apiCall('/fairness', filters);
};

export const getOpennessData = async (filters) => {
  return apiCall('/openness', filters);
};

export const getGHGData = async (filters) => {
  return apiCall('/ghg', filters);
};

export const getNonGHGData = async (filters) => {
  return apiCall('/non-ghg-dashboard', filters);
};

export const getGenericESGData = async (dataType, filters) => {
  return apiCall(`/esg-data/${dataType}`, filters);
};

export const checkAPIHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);
    return await response.json();
  } catch (error) {
    throw new Error('API server is not running');
  }
};

// ─── Export all functions ────────────────────────────
export default {
  getAttributeDetailsData,
  getElectricityData,
  getWaterData,
  getWasteData,
  getHazardousWasteData,
  getNonHazardousWasteData,
  getWasteGeneratedData,
  getWasteRecoveredData,
  getWasteDisposedData,
  getEnergyData,
  getFossilFuelData,
  getFugitiveData,
  getSteamData,
  getScope3Data,
  getDiversityData,
  getBBSData,
  getSandPMappingData,
  getCDPMappingData,
  getGRIMappingData,
  getObservationData,
  getIncidentData,
  getInclusionData,
  getAuditData,
  getAuditDetailData,
  getAuditTransactionData,
  getFairnessData,
  getOpennessData,
  getGHGData,
  getNonGHGData,
  getGenericESGData,
  checkAPIHealth,
};