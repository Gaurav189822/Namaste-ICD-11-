import type { VercelRequest, VercelResponse } from '@vercel/node';
import { readFileSync } from 'fs';
import { join } from 'path';

const MAPPINGS_FILE = join(process.cwd(), 'database/mappings.json');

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
    const { mappingId } = req.query;

    if (!mappingId) {
      return res.status(400).json({ error: 'Mapping ID is required' });
    }

    const mappings = readJSONFile(MAPPINGS_FILE);
    const mapping = mappings.find((m: any) => m.id === mappingId);

    if (!mapping) {
      return res.status(404).json({ error: 'Mapping not found' });
    }

    // Generate FHIR R4 Problem List
    const fhirProblemList = {
      resourceType: 'List',
      id: `problem-list-${mappingId}`,
      meta: {
        versionId: '1',
        lastUpdated: new Date().toISOString(),
        profile: ['http://hl7.org/fhir/StructureDefinition/List']
      },
      status: 'current',
      mode: 'working',
      title: 'Problem List - NAMASTE to ICD-11 Mapping',
      code: {
        coding: [{
          system: 'http://loinc.org',
          code: '11450-4',
          display: 'Problem list - Reported'
        }]
      },
      subject: {
        reference: `Patient/${mapping.patientAbhaId}`,
        identifier: {
          use: 'official',
          type: {
            coding: [{
              system: 'https://terminology.hl7.org/CodeSystem/v2-0203',
              code: 'NIIP',
              display: 'National Individual Identifier Provider'
            }]
          },
          system: 'https://healthid.ndhm.gov.in',
          value: mapping.patientAbhaId
        }
      },
      encounter: {
        reference: `Encounter/enc-${mappingId}`
      },
      date: mapping.confirmedAt || new Date().toISOString(),
      source: {
        reference: `Practitioner/${mapping.doctorId}`,
        identifier: {
          system: 'https://healthid.ndhm.gov.in',
          value: mapping.doctorId
        }
      },
      entry: [
        {
          flag: {
            coding: [{
              system: 'http://terminology.hl7.org/CodeSystem/list-item-flag',
              code: 'active',
              display: 'Active'
            }]
          },
          date: mapping.confirmedAt || new Date().toISOString(),
          item: {
            reference: `Condition/condition-${mappingId}`,
            display: `${mapping.namasteCode?.name} (${mapping.namasteCode?.id})`,
            extension: [
              {
                url: 'http://fhir.namaste.gov.in/StructureDefinition/namaste-code',
                valueString: mapping.namasteCode?.id
              },
              {
                url: 'http://fhir.namaste.gov.in/StructureDefinition/namaste-description',
                valueString: mapping.namasteCode?.description
              },
              {
                url: 'http://fhir.icd.who.int/StructureDefinition/icd11-tm2-code',
                valueString: mapping.icd11Code?.tm2Code
              },
              {
                url: 'http://fhir.icd.who.int/StructureDefinition/icd11-tm2-description',
                valueString: mapping.icd11Code?.tm2Description
              },
              {
                url: 'http://fhir.icd.who.int/StructureDefinition/icd11-biomed-code',
                valueString: mapping.icd11Code?.biomedCode
              },
              {
                url: 'http://fhir.icd.who.int/StructureDefinition/icd11-biomed-description',
                valueString: mapping.icd11Code?.biomedDescription
              },
              {
                url: 'http://fhir.namaste.gov.in/StructureDefinition/mapping-confidence',
                valueDecimal: mapping.confidence || 0
              },
              {
                url: 'http://fhir.namaste.gov.in/StructureDefinition/consent-status',
                valueBoolean: mapping.consentGiven || false
              }
            ]
          }
        }
      ],
      extension: [
        {
          url: 'http://fhir.namaste.gov.in/StructureDefinition/dual-coding-version',
          valueString: '1.0.0'
        },
        {
          url: 'http://fhir.namaste.gov.in/StructureDefinition/mapping-timestamp',
          valueDateTime: mapping.confirmedAt || new Date().toISOString()
        }
      ]
    };

    res.setHeader('Content-Type', 'application/fhir+json');
    res.status(200).json(fhirProblemList);
  } catch (error) {
    console.error('FHIR generation error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}