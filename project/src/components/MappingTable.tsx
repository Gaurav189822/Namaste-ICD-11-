import React, { useState } from 'react';
import { Check, X, Edit3, Sparkles, FileText } from 'lucide-react';
import type { Mapping } from '../types';

interface MappingTableProps {
  mappings: Mapping[];
  onConfirm: (mapping: Mapping) => void;
  onReject: (mapping: Mapping) => void;
  onEdit: (mapping: Mapping) => void;
  onGenerateFHIR: (mapping: Mapping) => void;
}

const MappingTable: React.FC<MappingTableProps> = ({ 
  mappings, 
  onConfirm, 
  onReject, 
  onEdit, 
  onGenerateFHIR 
}) => {
  const [editingMapping, setEditingMapping] = useState<string | null>(null);
  const [editedCodes, setEditedCodes] = useState<any>({});

  const handleEdit = (mapping: Mapping) => {
    setEditingMapping(mapping.id);
    setEditedCodes({
      tm2Code: mapping.icd11Code.tm2Code,
      tm2Description: mapping.icd11Code.tm2Description,
      biomedCode: mapping.icd11Code.biomedCode,
      biomedDescription: mapping.icd11Code.biomedDescription
    });
  };

  const handleSaveEdit = (mapping: Mapping) => {
    const updatedMapping = {
      ...mapping,
      icd11Code: {
        ...mapping.icd11Code,
        ...editedCodes
      },
      status: 'confirmed' as const
    };
    onEdit(updatedMapping);
    setEditingMapping(null);
    setEditedCodes({});
  };

  const handleCancelEdit = () => {
    setEditingMapping(null);
    setEditedCodes({});
  };

  if (mappings.length === 0) {
    return (
      <div className="w-full max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 text-center">
          <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="h-8 w-8 text-gray-400" />
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Mappings Found</h3>
          <p className="text-gray-600">Search for a disease code above to see mapping suggestions.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto mb-8">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Code Mappings</h2>
          <p className="text-gray-600">Review and confirm the NAMASTE ↔ ICD-11 mappings</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  NAMASTE Code
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ICD-11 TM2
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ICD-11 Biomedicine
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Confidence
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {mappings.map((mapping) => (
                <tr key={mapping.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">{mapping.namasteCode.name}</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full">
                          {mapping.namasteCode.id}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{mapping.namasteCode.description}</p>
                      <span className="inline-block mt-1 text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {mapping.namasteCode.category}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {editingMapping === mapping.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editedCodes.tm2Code}
                          onChange={(e) => setEditedCodes({...editedCodes, tm2Code: e.target.value})}
                          className="w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500"
                        />
                        <textarea
                          value={editedCodes.tm2Description}
                          onChange={(e) => setEditedCodes({...editedCodes, tm2Description: e.target.value})}
                          className="w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500"
                          rows={2}
                        />
                      </div>
                    ) : (
                      <div>
                        <span className="font-mono text-sm font-semibold text-teal-700">
                          {mapping.icd11Code.tm2Code}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">
                          {mapping.icd11Code.tm2Description}
                        </p>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    {editingMapping === mapping.id ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editedCodes.biomedCode}
                          onChange={(e) => setEditedCodes({...editedCodes, biomedCode: e.target.value})}
                          className="w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500"
                        />
                        <textarea
                          value={editedCodes.biomedDescription}
                          onChange={(e) => setEditedCodes({...editedCodes, biomedDescription: e.target.value})}
                          className="w-full px-2 py-1 text-sm border rounded focus:ring-1 focus:ring-blue-500"
                          rows={2}
                        />
                      </div>
                    ) : (
                      <div>
                        <span className="font-mono text-sm font-semibold text-purple-700">
                          {mapping.icd11Code.biomedCode}
                        </span>
                        <p className="text-sm text-gray-600 mt-1">
                          {mapping.icd11Code.biomedDescription}
                        </p>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-medium">{mapping.confidence}%</span>
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-gradient-to-r from-yellow-400 to-green-500 h-2 rounded-full"
                          style={{width: `${mapping.confidence}%`}}
                        />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      mapping.status === 'confirmed' 
                        ? 'bg-green-100 text-green-800'
                        : mapping.status === 'rejected'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {mapping.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {editingMapping === mapping.id ? (
                        <>
                          <button
                            onClick={() => handleSaveEdit(mapping)}
                            className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                            title="Save changes"
                          >
                            <Check className="h-4 w-4" />
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="p-1 text-gray-600 hover:bg-gray-100 rounded transition-colors"
                            title="Cancel"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      ) : (
                        <>
                          {mapping.status !== 'confirmed' && (
                            <>
                              <button
                                onClick={() => handleEdit(mapping)}
                                className="p-1 text-blue-600 hover:bg-blue-100 rounded transition-colors"
                                title="Edit mapping"
                              >
                                <Edit3 className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => onConfirm(mapping)}
                                className="p-1 text-green-600 hover:bg-green-100 rounded transition-colors"
                                title="Confirm mapping"
                              >
                                <Check className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => onReject(mapping)}
                                className="p-1 text-red-600 hover:bg-red-100 rounded transition-colors"
                                title="Reject mapping"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                          {mapping.status === 'confirmed' && (
                            <button
                              onClick={() => onGenerateFHIR(mapping)}
                              className="px-3 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                            >
                              Generate FHIR
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default MappingTable;