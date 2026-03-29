import type { VercelRequest, VercelResponse } from '@vercel/node';

const NAMASTE_CODES = [
  { id: "NAM001", name: "Jwara", description: "Fever with constitutional symptoms", category: "Infectious Disease" },
  { id: "NAM002", name: "Kasa", description: "Cough with respiratory symptoms", category: "Respiratory" },
  { id: "NAM003", name: "Shwasa", description: "Difficulty in breathing, dyspnea", category: "Respiratory" },
  { id: "NAM004", name: "Atisara", description: "Diarrhea with digestive disturbance", category: "Gastrointestinal" },
  { id: "NAM005", name: "Shirahshula", description: "Headache and related pain", category: "Neurological" },
  { id: "NAM006", name: "Hridroga", description: "Heart disease and cardiac conditions", category: "Cardiovascular" },
  { id: "NAM007", name: "Prameha", description: "Diabetes and metabolic disorders", category: "Endocrine" },
  { id: "NAM008", name: "Sandhivata", description: "Arthritis and joint disorders", category: "Musculoskeletal" },
  { id: "NAM009", name: "Yakritvikar", description: "Liver disorders and hepatitis", category: "Hepatic" },
  { id: "NAM010", name: "Raktapitta", description: "Bleeding disorders and hemorrhage", category: "Hematological" },
  { id: "NAM011", name: "Kamala", description: "Jaundice with yellowish discoloration of skin and eyes", category: "Hepatic" }
];

const ICD11_MAPPINGS: Record<string, any> = {
  "NAM001": { tm2Code: "1C60.Z", tm2Description: "Fever, unspecified", biomedCode: "MG30.0Z", biomedDescription: "Fever, unspecified" },
  "NAM002": { tm2Code: "1D12.Z", tm2Description: "Cough", biomedCode: "MD12.Z", biomedDescription: "Cough" },
  "NAM003": { tm2Code: "1D13.0", tm2Description: "Dyspnea", biomedCode: "MD20.0", biomedDescription: "Dyspnea" },
  "NAM004": { tm2Code: "1E70.Z", tm2Description: "Diarrhea", biomedCode: "ME05.Z", biomedDescription: "Diarrhea, noninfective" },
  "NAM005": { tm2Code: "1F80.Z", tm2Description: "Headache", biomedCode: "8A80.Z", biomedDescription: "Headache, unspecified" },
  "NAM006": { tm2Code: "1G20.Z", tm2Description: "Heart disease", biomedCode: "BA00.Z", biomedDescription: "Heart disease, unspecified" },
  "NAM007": { tm2Code: "1H30.2", tm2Description: "Diabetes mellitus", biomedCode: "5A10.Z", biomedDescription: "Type 2 diabetes mellitus" },
  "NAM008": { tm2Code: "1I40.1", tm2Description: "Arthritis", biomedCode: "FA20.Z", biomedDescription: "Arthritis, unspecified" },
  "NAM009": { tm2Code: "1J50.Z", tm2Description: "Liver disease", biomedCode: "DB90.Z", biomedDescription: "Liver disease, unspecified" },
  "NAM010": { tm2Code: "1K60.1", tm2Description: "Bleeding disorder", biomedCode: "3A10.Z", biomedDescription: "Bleeding disorder, unspecified" },
  "NAM011": { tm2Code: "1J01.Z", tm2Description: "Jaundice", biomedCode: "DB92.Z", biomedDescription: "Jaundice, unspecified" }
};

// --- fuzzy matching helpers ---
function fuzzyMatch(query: string, target: string): number {
  if (!target) return 0;
  const q = query.toLowerCase();
  const t = target.toLowerCase();

  // Strong boost if query is directly inside text
  if (t.includes(q)) {
    return 1.0; 
  }

  const distance = levenshteinDistance(q, t);
  const maxLen = Math.max(q.length, t.length);
  return Math.max(0, 1 - distance / maxLen);
}

function levenshteinDistance(str1: string, str2: string): number {
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  for (let i = 0; i <= str1.length; i++) matrix[0][i] = i;
  for (let j = 0; j <= str2.length; j++) matrix[j][0] = j;
  for (let j = 1; j <= str2.length; j++) {
    for (let i = 1; i <= str1.length; i++) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(matrix[j][i - 1] + 1, matrix[j - 1][i] + 1, matrix[j - 1][i - 1] + indicator);
    }
  }
  return matrix[str2.length][str1.length];
}

// --- API handler ---
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { q } = req.query;
    const query = Array.isArray(q) ? q[0] : q || '';
    if (query.length < 2) return res.status(400).json({ error: 'Query must be at least 2 characters' });

    const matches = NAMASTE_CODES.map(code => {
      const mapping = ICD11_MAPPINGS[code.id];

      // Compute fuzzy matches across both Namaste + ICD fields
      const similarities = [
        fuzzyMatch(query, code.id),
        fuzzyMatch(query, code.name),
        fuzzyMatch(query, code.description),
        fuzzyMatch(query, code.category),

        fuzzyMatch(query, mapping?.tm2Code),
        fuzzyMatch(query, mapping?.tm2Description),
        fuzzyMatch(query, mapping?.biomedCode),
        fuzzyMatch(query, mapping?.biomedDescription)
      ];

      const maxConfidence = Math.max(...similarities);

      return {
        id: code.id,
        namasteCode: { 
          id: code.id, 
          name: code.name, 
          description: code.description, 
          category: code.category 
        },
        icd11Code: mapping,
        confidence: Math.round(maxConfidence * 100),
        status: 'pending' as const
      };
    })
    .filter(m => m.confidence > 20) // threshold to keep useful results
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, 5);

    res.status(200).json({ results: matches });
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}
