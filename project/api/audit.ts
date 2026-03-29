import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readFileSync } from 'fs';
import { join } from 'path';

const AUDIT_FILE = join(process.cwd(), 'database/audit-logs.json');

function readJSONFile(filePath: string) {
  try {
    const data = readFileSync(filePath, 'utf8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { doctorId, patientAbhaId, limit = '50' } = req.query;
    
    let auditLogs = readJSONFile(AUDIT_FILE);
    
    // Filter by doctor ID if provided
    if (doctorId) {
      auditLogs = auditLogs.filter((log: any) => log.doctorId === doctorId);
    }
    
    // Filter by patient ABHA ID if provided
    if (patientAbhaId) {
      auditLogs = auditLogs.filter((log: any) => log.patientAbhaId === patientAbhaId);
    }
    
    // Limit results
    const limitNumber = parseInt(limit as string, 10);
    if (limitNumber > 0) {
      auditLogs = auditLogs.slice(0, limitNumber);
    }

    res.status(200).json({ 
      logs: auditLogs,
      total: auditLogs.length
    });
  } catch (error) {
    console.error('Audit logs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}