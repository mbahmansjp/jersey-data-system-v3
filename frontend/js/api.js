
const API_URL = "https://jersey-data-system-v3a.mbahmans-jp.workers.dev";

/**
 * Penghubung API Jersey Data System V3
 */
async function apiRequest(action, params = {}) {
  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        action,
        params
      })
    });

    const result = await response.json();

    if (!response.ok || result.success !== true) {
      throw new Error(
        result.message || "Permintaan API gagal"
      );
    }

    return result.data;

  } catch (error) {
    console.error("API Error:", error);
    throw error;
  }
}

// API peserta
const ParticipantAPI = {
  getData: () =>
    apiRequest("getParticipantData"),

  getRecord: (params) =>
    apiRequest("getParticipantRecord", params),

  saveSize: (params) =>
    apiRequest("saveSize", params)
};

// API administrator
const AdminAPI = {
  login: (params) =>
    apiRequest("loginAdmin", params),

  validateSession: (params) =>
    apiRequest("validateAdminSession", params),

  getData: (params) =>
    apiRequest("getAdminData", params),

  saveSize: (params) =>
    apiRequest("adminSaveSize", params),

  resetData: (params) =>
    apiRequest("resetAdminSizeData", params),

  logout: (params) =>
    apiRequest("logoutAdmin", params)
};
