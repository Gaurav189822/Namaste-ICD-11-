import type { VercelRequest, VercelResponse } from '@vercel/node';

const DEMO_DOCTORS = [
  {
    id: 'DOC001',
    name: 'Dr. Anjali Verma',
    abhaId: 'DR-1001-2024-0001',
    role: 'doctor',
    specialty: 'Internal Medicine'
  },
  {
    id: 'DOC002',
    name: 'Dr. Suresh Gupta',
    abhaId: 'DR-1002-2024-0002',
    role: 'doctor',
    specialty: 'Ayurveda'
  }
];

const createToken = (user: any): string => {
  const header = { alg: 'HS256', typ: 'JWT' };
  const payload = {
    sub: user.id,
    name: user.name,
    abhaId: user.abhaId,
    role: user.role,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + (24 * 60 * 60) // 24 hours
  };

  const encodedHeader = Buffer.from(JSON.stringify(header)).toString('base64url');
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const signature = Buffer.from('mock-signature-' + user.id).toString('base64url');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { abhaId, password } = req.body;

    if (!abhaId || !password) {
      return res.status(400).json({ error: 'ABHA ID and password are required' });
    }

    // Mock authentication
    const doctor = DEMO_DOCTORS.find(d => d.abhaId === abhaId);
    
    if (!doctor || password !== 'demo123') {
      return res.status(401).json({ error: 'Invalid ABHA ID or password' });
    }

    const token = createToken(doctor);

    res.status(200).json({
      user: doctor,
      token,
      expiresIn: 86400 // 24 hours
    });
  } catch (error) {
    console.error('Auth error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}