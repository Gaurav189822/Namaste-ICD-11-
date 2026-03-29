import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const MAPPINGS_FILE = join(process.cwd(), 'database/mappings.json');
const AUDIT_FILE = join(process.cwd(), 'database/audit-logs.json');

function readJSONFile(filePath: string) {
  try {
    const data = readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

function writeJSONFile(filePath: string, data: any) {
  writeFileSync(filePath, JSON.stringify(data, null, 2));
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { mapping, patientAbhaId, doctorId, doctorName, consentGiven } = req.body;

    if (!mapping || !patientAbhaId || !doctorId) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    // Save mapping
    const mappings = readJSONFile(MAPPINGS_FILE);
    const newMapping = {
      ...mapping,
      id: `mapping-${Date.now()}`,
      patientAbhaId,
      doctorId,
      consentGiven,
      confirmedAt: new Date().toISOString(),
      status: 'confirmed'
    };
    
    mappings.push(newMapping);
    writeJSONFile(MAPPINGS_FILE, mappings);

    // Save audit log
    const auditLogs = readJSONFile(AUDIT_FILE);
    const newAuditLog = {
      id: `audit-${Date.now()}`,
      doctorId,
      doctorName,
      patientAbhaId,
      action: 'Mapping Confirmed',
      mappingId: newMapping.id,
      timestamp: new Date().toISOString(),
      consentStatus: consentGiven,
      namasteCode: `${mapping.namasteCode.id} - ${mapping.namasteCode.name}`,
      icd11Code: `${mapping.icd11Code.tm2Code} - ${mapping.icd11Code.tm2Description}`
    };

    auditLogs.unshift(newAuditLog);
    writeJSONFile(AUDIT_FILE, auditLogs);

    res.status(200).json({ 
      success: true, 
      mapping: newMapping,
      auditLog: newAuditLog
    });
  } catch (error) {
    console.error('Mapping confirmation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}