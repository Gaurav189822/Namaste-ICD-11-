import React, { useState, useEffect } from 'react';
import { LogOut, User, Activity, FileText, Stethoscope } from 'lucide-react';
import Login from './components/Login';
import SearchBox from './components/SearchBox';
import MappingTable from './components/MappingTable';
import ConsentPopup from './components/ConsentPopup';
import AuditTable from './components/AuditTable';
import FHIRViewer from './components/FHIRViewer';
import SymptomChecker from './components/SymptomChecker';
import { isValidToken, getTokenPayload } from './utils/auth';
import sampleData from './data/sample-data.json';
import type { User as UserType, Mapping, AuditLog, FHIRProblemList } from './types';

function App() {
  const [user, setUser] = useState<UserType | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [mappings, setMappings] = useState<Mapping[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [showConsentPopup, setShowConsentPopup] = useState(false);
  const [showFHIRViewer, setShowFHIRViewer] = useState(false);
  const [selectedMapping, setSelectedMapping] = useState<Mapping | null>(null);
  const [fhirData, setFhirData] = useState<FHIRProblemList | null>(null);
  const [activeTab, setActiveTab] = useState<'search' | 'audit' | 'symptom'>('search');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('authToken');
    if (storedToken && isValidToken(storedToken)) {
      const payload = getTokenPayload(storedToken);
      setUser(payload);
      setToken(storedToken);
      loadAuditLogs();
    }
    setLoading(false);
  }, []);

  const loadAuditLogs = async () => {
    // Mock audit logs - in real app, this would be an API call
    const mockLogs: AuditLog[] = [
      {
        id: 'audit-1',
        doctorId: 'DOC001',
        doctorName: 'Dr. Anjali Verma',
        patientAbhaId: '12-3456-7890-1234',
        action: 'Mapping Confirmed',
        mappingId: 'mapping-1',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        consentStatus: true,
        namasteCode: 'NAM001 - Jwara',
        icd11Code: '1C60.Z - Fever, unspecified'
      },
      {
        id: 'audit-2',
        doctorId: 'DOC001',
        doctorName: 'Dr. Anjali Verma',
        patientAbhaId: '98-7654-3210-9876',
        action: 'Mapping Confirmed',
        mappingId: 'mapping-2',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        consentStatus: true,
        namasteCode: 'NAM002 - Kasa',
        icd11Code: '1D12.Z - Cough'
      }
    ];
    setAuditLogs(mockLogs);
  };

  const handleLogin = (userData: UserType, authToken: string) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('authToken', authToken);
    loadAuditLogs();
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setMappings([]);
    setAuditLogs([]);
    localStorage.removeItem('authToken');
  };

  const handleMappingSelect = (mapping: Mapping) => {
    setMappings(prev => {
      const existing = prev.find(m => m.id === mapping.id);
      if (existing) {
        return prev.map(m => (m.id === mapping.id ? mapping : m));
      }
      return [...prev, mapping];
    });
  };

  const handleConfirmMapping = (mapping: Mapping) => {
    setSelectedMapping(mapping);
    setShowConsentPopup(true);
  };

  const handleRejectMapping = (mapping: Mapping) => {
    setMappings(prev =>
      prev.map(m =>
        m.id === mapping.id ? { ...m, status: 'rejected' as const } : m
      )
    );
  };

  const handleEditMapping = (updatedMapping: Mapping) => {
    setMappings(prev =>
      prev.map(m => (m.id === updatedMapping.id ? updatedMapping : m))
    );
  };

  const handleConsent = async (consentGiven: boolean, patientAbhaId: string) => {
    if (!selectedMapping || !user) return;

    const updatedMapping = {
      ...selectedMapping,
      status: 'confirmed' as const
    };

    setMappings(prev =>
      prev.map(m => (m.id === selectedMapping.id ? updatedMapping : m))
    );

    // Add audit log
    const newAuditLog: AuditLog = {
      id: `audit-${Date.now()}`,
      doctorId: user.id,
      doctorName: user.name,
      patientAbhaId,
      action: 'Mapping Confirmed',
      mappingId: selectedMapping.id,
      timestamp: new Date().toISOString(),
      consentStatus: consentGiven,
      namasteCode: `${selectedMapping.namasteCode.id} - ${selectedMapping.namasteCode.name}`,
      icd11Code: `${selectedMapping.icd11Code.tm2Code} - ${selectedMapping.icd11Code.tm2Description}`
    };

    setAuditLogs(prev => [newAuditLog, ...prev]);
    setSelectedMapping(null);
  };

  const handleGenerateFHIR = async (mapping: Mapping) => {
    // Generate FHIR R4 Problem List
    const fhir: FHIRProblemList = {
      resourceType: 'List',
      id: `problem-list-${mapping.id}`,
      meta: {
        versionId: '1',
        lastUpdated: new Date().toISOString()
      },
      status: 'current',
      mode: 'working',
      code: {
        coding: [
          {
            system: 'http://loinc.org',
            code: '11450-4',
            display: 'Problem list - Reported'
          }
        ]
      },
      subject: {
        reference: 'Patient/example-patient',
        identifier: {
          system: 'https://healthid.ndhm.gov.in',
          value: '12-3456-7890-1234'
        }
      },
      encounter: {
        reference: 'Encounter/example-encounter'
      },
      date: new Date().toISOString(),
      source: {
        reference: 'Practitioner/example-doctor',
        identifier: {
          system: 'https://healthid.ndhm.gov.in',
          value: user?.abhaId || ''
        }
      },
      entry: [
        {
          item: {
            reference: `Condition/${mapping.id}`,
            display: `${mapping.namasteCode.name} (${mapping.namasteCode.id})`,
            extension: [
              {
                url: 'namaste-code',
                valueString: mapping.namasteCode.id
              },
              {
                url: 'icd11-tm2-code',
                valueString: mapping.icd11Code.tm2Code
              },
              {
                url: 'icd11-biomed-code',
                valueString: mapping.icd11Code.biomedCode
              }
            ]
          }
        }
      ]
    };

    setFhirData(fhir);
    setShowFHIRViewer(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-4">
              <div className="bg-blue-600 p-2 rounded-lg">
                <Activity className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-gray-900">
                  NAMASTE ↔ ICD-11
                </h1>
                <p className="text-sm text-gray-600">Dual Coding Microservice</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-gray-400" />
                <span className="text-gray-700">{user.name}</span>
                <span className="text-gray-500">({user.abhaId})</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {/* Code Mapping */}
            <button
              onClick={() => setActiveTab('search')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'search'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4" />
                Code Mapping
              </div>
            </button>

            {/* Audit Logs */}
            <button
              onClick={() => setActiveTab('audit')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'audit'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Audit Logs ({auditLogs.length})
              </div>
            </button>

            {/* Symptom Checker */}
            <button
              onClick={() => setActiveTab('symptom')}
              className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === 'symptom'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center gap-2">
                <Stethoscope className="h-4 w-4" />
                Symptom Checker
              </div>
            </button>
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {activeTab === 'search' && (
          <>
            <SearchBox onMappingSelect={handleMappingSelect} />
            <MappingTable
              mappings={mappings}
              onConfirm={handleConfirmMapping}
              onReject={handleRejectMapping}
              onEdit={handleEditMapping}
              onGenerateFHIR={handleGenerateFHIR}
            />
          </>
        )}

        {activeTab === 'audit' && (
          <AuditTable logs={auditLogs} onRefresh={loadAuditLogs} />
        )}

        {activeTab === 'symptom' && <SymptomChecker />}
      </main>

      {/* Modals */}
      <ConsentPopup
        isOpen={showConsentPopup}
        onClose={() => setShowConsentPopup(false)}
        onConsent={handleConsent}
        mapping={selectedMapping!}
        patients={sampleData.samplePatients}
      />

      <FHIRViewer
        isOpen={showFHIRViewer}
        onClose={() => setShowFHIRViewer(false)}
        fhirData={fhirData}
      />
    </div>
  );
}

export default App;
