import React from 'react';
import { X, Copy, Download, FileText, Check } from 'lucide-react';
import type { FHIRProblemList } from '../types';

interface FHIRViewerProps {
  isOpen: boolean;
  onClose: () => void;
  fhirData: FHIRProblemList | null;
}

const FHIRViewer: React.FC<FHIRViewerProps> = ({ isOpen, onClose, fhirData }) => {
  const [copied, setCopied] = React.useState(false);

  if (!isOpen || !fhirData) return null;

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(fhirData, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(fhirData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `fhir-problem-list-${fhirData.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-100 p-2 rounded-lg">
                <FileText className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">FHIR R4 Problem List</h2>
                <p className="text-gray-600">Generated for Resource ID: {fhirData.id}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
              <button
                onClick={downloadJSON}
                className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                Download
              </button>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-auto">
          <div className="p-6">
            {/* FHIR Summary */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Resource Type</h3>
                <p className="text-blue-800">{fhirData.resourceType}</p>
              </div>
              <div className="bg-green-50 rounded-lg p-4">
                <h3 className="font-medium text-green-900 mb-2">Status</h3>
                <p className="text-green-800 capitalize">{fhirData.status}</p>
              </div>
              <div className="bg-purple-50 rounded-lg p-4">
                <h3 className="font-medium text-purple-900 mb-2">Last Updated</h3>
                <p className="text-purple-800">{new Date(fhirData.meta.lastUpdated).toLocaleString()}</p>
              </div>
            </div>

            {/* Subject Information */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-gray-900 mb-3">Patient Information</h3>
              <div className="text-sm">
                <p><strong>ABHA ID:</strong> {fhirData.subject.identifier.value}</p>
                <p><strong>Reference:</strong> {fhirData.subject.reference}</p>
              </div>
            </div>

            {/* Problem List Entries */}
            <div className="bg-yellow-50 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-yellow-900 mb-3">Problem List Entries</h3>
              {fhirData.entry.map((entry, index) => (
                <div key={index} className="bg-white rounded p-3 mb-2 last:mb-0">
                  <p className="font-medium text-gray-900">{entry.item.display}</p>
                  <div className="text-sm text-gray-600 mt-1">
                    <p><strong>Reference:</strong> {entry.item.reference}</p>
                    {entry.item.extension.map((ext, extIndex) => (
                      <p key={extIndex}><strong>{ext.url.split('/').pop()}:</strong> {ext.valueString}</p>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* JSON Viewer */}
            <div className="bg-gray-900 rounded-lg p-4">
              <h3 className="font-medium text-white mb-3">Complete FHIR JSON</h3>
              <pre className="text-sm text-gray-300 overflow-auto max-h-96 font-mono">
                {JSON.stringify(fhirData, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FHIRViewer;