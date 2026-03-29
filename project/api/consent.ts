import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readFileSync, writeFileSync } from 'fs';
import { join } from 'path';

const CONSENT_FILE = join(process.cwd(), 'database/consent-records.json');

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
  if (req.method === 'POST') {
    try {
      const { patientAbhaId, doctorId, mappingId, consentGiven, purpose } = req.body;

      if (!patientAbhaId || !doctorId || !mappingId || consentGiven === undefined) {
        return res.status(400).json({ error: 'Missing required fields' });
      }

      const consents = readJSONFile(CONSENT_FILE);
      const newConsent = {
        id: `consent-${Date.now()}`,
        patientAbhaId,
        doctorId,
        mappingId,
        consentGiven,
        purpose: purpose || 'Clinical diagnosis and treatment',
        timestamp: new Date().toISOString()
      };

      consents.push(newConsent);
      writeJSONFile(CONSENT_FILE, consents);

      res.status(200).json({ success: true, consent: newConsent });
    } catch (error) {
      console.error('Consent error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  } else if (req.method === 'GET') {
    try {
      const { patientAbhaId, mappingId } = req.query;
      const consents = readJSONFile(CONSENT_FILE);
      
      let filteredConsents = consents;
      
      if (patientAbhaId) {
        filteredConsents = filteredConsents.filter((c: any) => c.patientAbhaId === patientAbhaId);
      }
      
      if (mappingId) {
        filteredConsents = filteredConsents.filter((c: any) => c.mappingId === mappingId);
      }

      res.status(200).json({ consents: filteredConsents });
    } catch (error) {
      console.error('Consent fetch error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  } else {
    res.status(405).json({ error: 'Method not allowed' });
  }
}