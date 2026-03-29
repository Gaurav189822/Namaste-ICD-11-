import React, { useState, useEffect } from 'react';
import { Clock, User, FileText, Shield, Download, Filter } from 'lucide-react';
import type { AuditLog } from '../types';

interface AuditTableProps {
  logs: AuditLog[];
  onRefresh: () => void;
}

const AuditTable: React.FC<AuditTableProps> = ({ logs, onRefresh }) => {
  const [filteredLogs, setFilteredLogs] = useState<AuditLog[]>(logs);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'timestamp' | 'doctor' | 'patient'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    let filtered = [...logs];

    // Filter by consent status
    if (filterStatus !== 'all') {
      filtered = filtered.filter(log => 
        filterStatus === 'consented' ? log.consentStatus : !log.consentStatus
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (sortBy) {
        case 'doctor':
          aValue = a.doctorName;
          bValue = b.doctorName;
          break;
        case 'patient':
          aValue = a.patientAbhaId;
          bValue = b.patientAbhaId;
          break;
        default:
          aValue = new Date(a.timestamp);
          bValue = new Date(b.timestamp);
      }

      if (aValue < bValue) return sortOrder === 'asc' ? -1 : 1;
      if (aValue > bValue) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });

    setFilteredLogs(filtered);
  }, [logs, filterStatus, sortBy, sortOrder]);

  const exportLogs = () => {
    const csvContent = [
      'Timestamp,Doctor,Patient ABHA ID,Action,NAMASTE Code,ICD-11 Code,Consent Status',
      ...filteredLogs.map(log => 
        `${log.timestamp},${log.doctorName},${log.patientAbhaId},${log.action},${log.namasteCode},${log.icd11Code},${log.consentStatus ? 'Yes' : 'No'}`
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getStatusBadge = (consentStatus: boolean) => {
    return consentStatus ? (
      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-green-100 text-green-800 rounded-full">
        <Shield className="h-3 w-3 mr-1" />
        Consented
      </span>
    ) : (
      <span className="inline-flex items-center px-2 py-1 text-xs font-medium bg-red-100 text-red-800 rounded-full">
        <Shield className="h-3 w-3 mr-1" />
        No Consent
      </span>
    );
  };

  return (
    <div className="w-full max-w-6xl mx-auto mb-8">
      <div className="bg-white rounded-xl shadow-lg border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Audit Logs</h2>
              <p className="text-gray-600">Complete history of all code mapping activities</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={onRefresh}
                className="px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              >
                Refresh
              </button>
              <button
                onClick={exportLogs}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="h-4 w-4" />
                Export CSV
              </button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-gray-500" />
              <label className="text-sm font-medium text-gray-700">Filter:</label>
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">All Records</option>
              <option value="consented">With Consent</option>
              <option value="no-consent">Without Consent</option>
            </select>
            
            <label className="text-sm font-medium text-gray-700 ml-4">Sort by:</label>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="timestamp">Timestamp</option>
              <option value="doctor">Doctor</option>
              <option value="patient">Patient</option>
            </select>
            
            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 transition-colors"
            >
              {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center">
              <div className="bg-gray-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <FileText className="h-8 w-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Audit Logs</h3>
              <p className="text-gray-600">No mapping activities have been recorded yet.</p>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Timestamp
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Doctor
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Patient
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Action
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Codes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Consent
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-gray-400" />
                        <div>
                          <div className="font-medium text-gray-900">
                            {new Date(log.timestamp).toLocaleDateString()}
                          </div>
                          <div className="text-gray-500">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <User className="h-4 w-4 text-blue-500" />
                        <div>
                          <div className="font-medium text-gray-900">{log.doctorName}</div>
                          <div className="text-xs text-gray-500">{log.doctorId}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-mono text-sm text-gray-900">{log.patientAbhaId}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="inline-flex px-2 py-1 text-xs font-semibold bg-blue-100 text-blue-800 rounded-full">
                        {log.action}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        <div><span className="font-semibold">NAMASTE:</span> {log.namasteCode}</div>
                        <div><span className="font-semibold">ICD-11:</span> {log.icd11Code}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {getStatusBadge(log.consentStatus)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Summary */}
        {filteredLogs.length > 0 && (
          <div className="p-4 bg-gray-50 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              Showing {filteredLogs.length} of {logs.length} records • 
              Consented: {filteredLogs.filter(log => log.consentStatus).length} • 
              No Consent: {filteredLogs.filter(log => !log.consentStatus).length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuditTable;