import React, { useState } from 'react';
import { X, Shield, User, Clock, FileCheck, Plus } from 'lucide-react';
import type { Mapping, Patient } from '../types';

interface ConsentPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onConsent: (consent: boolean, patientAbhaId: string) => void;
  mapping: Mapping;
  patients: Patient[];
}

const ConsentPopup: React.FC<ConsentPopupProps> = ({ 
  isOpen, 
  onClose, 
  onConsent, 
  mapping, 
  patients: initialPatients 
}) => {
  const [selectedPatient, setSelectedPatient] = useState('');
  const [consentGiven, setConsentGiven] = useState(false);
  const [purpose, setPurpose] = useState('Clinical diagnosis and treatment');

  // New patient states
  const [showNewPatientForm, setShowNewPatientForm] = useState(false);
  const [newPatientName, setNewPatientName] = useState('');
  const [newPatientAge, setNewPatientAge] = useState('');
  const [newPatientGender, setNewPatientGender] = useState('male');
  const [patients, setPatients] = useState<Patient[]>(initialPatients);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    let patientId = selectedPatient;

    // If new patient form is filled, add new patient
    if (showNewPatientForm && newPatientName && newPatientAge) {
      const abhaId = `NEW-${Date.now()}`;
      const newPatient: Patient = {
        abhaId,
        name: newPatientName,
        age: parseInt(newPatientAge),
        gender: newPatientGender
      };
      setPatients([...patients, newPatient]);
      patientId = abhaId;
    }

    if (patientId && consentGiven) {
      onConsent(consentGiven, patientId);
      handleClose();
    }
  };

  const handleClose = () => {
    setSelectedPatient('');
    setConsentGiven(false);
    setPurpose('Clinical diagnosis and treatment');
    setShowNewPatientForm(false);
    setNewPatientName('');
    setNewPatientAge('');
    setNewPatientGender('male');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-blue-100 p-2 rounded-lg">
                <Shield className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Patient Consent</h2>
                <p className="text-gray-600">Required for code mapping confirmation</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="p-6">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Mapping Details */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Code Mapping Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div>
                  <span className="font-medium text-blue-700">NAMASTE:</span>
                  <div className="text-gray-900">{mapping.namasteCode.name} ({mapping.namasteCode.id})</div>
                  <div className="text-gray-600">{mapping.namasteCode.description}</div>
                </div>
                <div>
                  <span className="font-medium text-teal-700">ICD-11 TM2:</span>
                  <div className="text-gray-900">{mapping.icd11Code.tm2Code}</div>
                  <div className="text-gray-600">{mapping.icd11Code.tm2Description}</div>
                </div>
                <div>
                  <span className="font-medium text-purple-700">ICD-11 Biomed:</span>
                  <div className="text-gray-900">{mapping.icd11Code.biomedCode}</div>
                  <div className="text-gray-600">{mapping.icd11Code.biomedDescription}</div>
                </div>
              </div>
            </div>

            {/* Patient Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <User className="inline h-4 w-4 mr-2" />
                Select Patient
              </label>

              {!showNewPatientForm && (
                <>
                  <select
                    value={selectedPatient}
                    onChange={(e) => setSelectedPatient(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Choose a patient...</option>
                    {patients.map((patient) => (
                      <option key={patient.abhaId} value={patient.abhaId}>
                        {patient.name} ({patient.abhaId}) - {patient.age}y, {patient.gender}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => setShowNewPatientForm(true)}
                    className="mt-2 flex items-center gap-2 text-blue-600 text-sm hover:underline"
                  >
                    <Plus className="h-4 w-4" /> Add New Patient
                  </button>
                </>
              )}

              {showNewPatientForm && (
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <h4 className="font-medium text-gray-900">Add New Patient</h4>
                  <input
                    type="text"
                    value={newPatientName}
                    onChange={(e) => setNewPatientName(e.target.value)}
                    placeholder="Patient Name"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                    required
                  />
                  <input
                    type="number"
                    value={newPatientAge}
                    onChange={(e) => setNewPatientAge(e.target.value)}
                    placeholder="Age"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                    required
                  />
                  <select
                    value={newPatientGender}
                    onChange={(e) => setNewPatientGender(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => setShowNewPatientForm(false)}
                    className="text-sm text-gray-600 hover:underline"
                  >
                    Cancel Adding Patient
                  </button>
                </div>
              )}
            </div>

            {/* Purpose */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <FileCheck className="inline h-4 w-4 mr-2" />
                Purpose of Data Processing
              </label>
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="Clinical diagnosis and treatment">Clinical diagnosis and treatment</option>
                <option value="Medical research">Medical research</option>
                <option value="Quality improvement">Quality improvement</option>
                <option value="Public health reporting">Public health reporting</option>
              </select>
            </div>

            {/* Consent Information */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Data Processing Information</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Patient's disease code will be mapped to international standards</li>
                <li>• Data will be stored securely in compliance with ABDM guidelines</li>
                <li>• Information will be used only for the specified purpose</li>
                <li>• Patient can withdraw consent at any time</li>
                <li>• Data will be retained as per regulatory requirements</li>
              </ul>
            </div>

            {/* Consent Checkbox */}
            <div className="bg-white border-2 border-gray-200 rounded-lg p-4">
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentGiven}
                  onChange={(e) => setConsentGiven(e.target.checked)}
                  className="mt-1 h-5 w-5 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500"
                  required
                />
                <div className="text-sm">
                  <div className="font-medium text-gray-900 mb-1">
                    I hereby provide consent for the processing of patient health data
                  </div>
                  <div className="text-gray-600">
                    I confirm that I have the authority to provide consent on behalf of the patient 
                    for the purpose of clinical care and have explained the data processing to the patient.
                  </div>
                </div>
              </label>
            </div>

            {/* Timestamp */}
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="h-4 w-4" />
              <span>Timestamp: {new Date().toLocaleString()}</span>
            </div>

            {/* Actions */}
            <div className="flex gap-4">
              <button
                type="submit"
                disabled={!(selectedPatient || showNewPatientForm) || !consentGiven}
                className="flex-1 bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium"
              >
                Confirm Consent & Save Mapping
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ConsentPopup;
