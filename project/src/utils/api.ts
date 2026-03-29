const API_BASE = '/api';

export const apiCall = async (endpoint: string, options: RequestInit = {}) => {
  const token = localStorage.getItem('authToken');
  
  const defaultHeaders = {
    'Content-Type': 'application/json',
    ...(token && { 'Authorization': `Bearer ${token}` })
  };

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers
    }
  });

  if (!response.ok) {
    throw new Error(`API Error: ${response.status}`);
  }

  return response.json();
};

export const searchNameste = async (query: string) => {
  return apiCall(`/search?q=${encodeURIComponent(query)}`);
};

export const confirmMapping = async (mappingData: any) => {
  return apiCall('/mapping/confirm', {
    method: 'POST',
    body: JSON.stringify(mappingData)
  });
};

export const saveConsent = async (consentData: any) => {
  return apiCall('/consent', {
    method: 'POST', 
    body: JSON.stringify(consentData)
  });
};

export const getAuditLogs = async () => {
  return apiCall('/audit');
};

export const generateFHIR = async (mappingId: string) => {
  return apiCall(`/fhir/${mappingId}`);
};