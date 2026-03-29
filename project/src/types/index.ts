export interface User {
  id: string;
  name: string;
  abhaId: string;
  role: 'doctor' | 'admin';
}

export interface NamesteCode {
  id: string;
  name: string;
  description: string;
  category: string;
}

export interface ICD11Code {
  tm2Code: string;
  tm2Description: string;
  biomedCode: string;
  biomedDescription: string;
}

export interface Mapping {
  id: string;
  namasteCode: NamesteCode;
  icd11Code: ICD11Code;
  confidence: number;
  status: 'suggested' | 'confirmed' | 'rejected';
}

export interface Patient {
  abhaId: string;
  name: string;
  age: number;
  gender: 'male' | 'female' | 'other';
}

export interface ConsentRecord {
  id: string;
  patientAbhaId: string;
  doctorId: string;
  mappingId: string;
  consentGiven: boolean;
  timestamp: string;
  purpose: string;
}

export interface AuditLog {
  id: string;
  doctorId: string;
  doctorName: string;
  patientAbhaId: string;
  action: string;
  mappingId: string;
  timestamp: string;
  consentStatus: boolean;
  namasteCode: string;
  icd11Code: string;
}

export interface FHIRProblemList {
  resourceType: 'List';
  id: string;
  meta: {
    versionId: string;
    lastUpdated: string;
  };
  status: 'current';
  mode: 'working';
  code: {
    coding: [{
      system: 'http://loinc.org';
      code: '11450-4';
      display: 'Problem list - Reported';
    }];
  };
  subject: {
    reference: string;
    identifier: {
      system: 'https://healthid.ndhm.gov.in';
      value: string;
    };
  };
  encounter: {
    reference: string;
  };
  date: string;
  source: {
    reference: string;
    identifier: {
      system: 'https://healthid.ndhm.gov.in';
      value: string;
    };
  };
  entry: Array<{
    item: {
      reference: string;
      display: string;
      extension: Array<{
        url: string;
        valueString: string;
      }>;
    };
  }>;
}