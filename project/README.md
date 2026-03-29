# NAMASTE ↔ ICD-11 Dual Coding Microservice

A deployment-ready prototype for SIH (Student Innovation Project) that provides seamless mapping between NAMASTE (Ayurveda) codes and ICD-11 international medical codes.

## 🌟 Features

- **Secure Authentication**: Mock ABHA ID-based login with JWT tokens
- **Intelligent Search**: AI-powered auto-complete for disease codes with fuzzy matching
- **Dual Coding System**: Seamless mapping between NAMASTE, ICD-11 TM2, and ICD-11 Biomedicine codes
- **Patient Consent Management**: GDPR-compliant consent collection before data processing
- **FHIR R4 Compliance**: Generate standard FHIR Problem Lists for interoperability
- **Comprehensive Audit Logs**: Complete tracking of all mapping activities
- **Responsive Design**: Works perfectly on desktop, tablet, and mobile devices

## 🚀 Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Vercel Serverless Functions (Node.js)
- **Database**: JSON-based file storage (easily replaceable with MongoDB/PostgreSQL)
- **Authentication**: JWT tokens with mock ABHA integration
- **Deployment**: Vercel (zero-config deployment)

## 📱 Demo Flow

1. **Login**: Doctor logs in with ABHA ID (`DR-1001-2024-0001`, password: `demo123`)
2. **Search**: Type disease names (e.g., "Jwara", "Fever", "Cough") to get intelligent suggestions
3. **Review**: View NAMASTE → ICD-11 TM2 → ICD-11 Biomedicine code mappings
4. **Consent**: Collect patient consent before confirming mappings
5. **Generate**: Create FHIR R4-compliant Problem Lists
6. **Audit**: Track all activities in comprehensive audit logs

## 🛠️ Installation & Setup

### Local Development

1. **Clone the repository**
   ```bash
   git clone <your-repo-url>
   cd namaste-icd11-microservice
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```

4. **Start development server**
   ```bash
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - API: http://localhost:5173/api

### Demo Credentials

**Doctor Login:**
- ABHA ID: `DR-1001-2024-0001`
- Password: `demo123`

**Alternative Doctor:**
- ABHA ID: `DR-1002-2024-0002`
- Password: `demo123`

## 🌐 Deployment on Vercel

### One-Click Deploy
[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/your-username/namaste-icd11-microservice)

### Manual Deployment

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Deploy to Vercel**
   ```bash
   vercel --prod
   ```

3. **Set Environment Variables** (Optional)
   ```bash
   vercel env add VITE_API_BASE_URL
   ```

## 🏗️ Project Structure

```
├── src/
│   ├── components/          # React components
│   │   ├── Login.tsx       # Authentication interface
│   │   ├── SearchBox.tsx   # Intelligent disease search
│   │   ├── MappingTable.tsx # Code mapping interface
│   │   ├── ConsentPopup.tsx # Patient consent collection
│   │   ├── AuditTable.tsx  # Activity tracking
│   │   └── FHIRViewer.tsx  # FHIR JSON viewer
│   ├── types/              # TypeScript type definitions
│   ├── utils/              # Utility functions
│   │   ├── auth.ts         # JWT authentication
│   │   ├── api.ts          # API client
│   │   └── fuzzy-search.ts # AI-powered search
│   └── data/               # Sample datasets
├── api/                    # Serverless API routes
│   ├── auth.ts            # Authentication endpoint
│   ├── search.ts          # Disease code search
│   ├── mapping/           # Mapping management
│   ├── consent.ts         # Consent management
│   ├── audit.ts           # Audit log retrieval
│   └── fhir/              # FHIR generation
├── database/              # JSON-based data storage
│   ├── mappings.json      # Confirmed mappings
│   ├── audit-logs.json    # Activity logs
│   └── consent-records.json # Consent records
└── vercel.json           # Vercel deployment config
```

## 📊 Sample Data

The application includes comprehensive sample data:

### NAMASTE Codes (Traditional Ayurveda)
- **NAM001** - Jwara (Fever with constitutional symptoms)
- **NAM002** - Kasa (Cough with respiratory symptoms)  
- **NAM003** - Shwasa (Difficulty in breathing, dyspnea)
- **NAM004** - Atisara (Diarrhea with digestive disturbance)
- **NAM005** - Shirahshula (Headache and related pain)
- And more...

### ICD-11 Mappings
Each NAMASTE code is mapped to both:
- **TM2 Codes**: Traditional Medicine Module 2
- **Biomedicine Codes**: Standard biomedical classifications

### Sample Patients
- **Rajesh Kumar** (12-3456-7890-1234) - 45y, Male
- **Priya Sharma** (98-7654-3210-9876) - 32y, Female
- **Amit Patel** (55-1234-8765-4321) - 38y, Male

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth` | Doctor authentication |
| GET | `/api/search?q=term` | Disease code search |
| POST | `/api/mapping/confirm` | Confirm code mapping |
| GET/POST | `/api/consent` | Manage patient consent |
| GET | `/api/audit` | Retrieve audit logs |
| GET | `/api/fhir/[mappingId]` | Generate FHIR Problem List |

## 🎯 Key Features Explained

### AI-Powered Search
- Fuzzy string matching with Levenshtein distance
- Semantic similarity scoring
- Real-time auto-complete suggestions
- Support for both English and Sanskrit terms

### Patient Consent Management
- GDPR-compliant consent collection
- Purpose-based data processing
- Withdrawal options
- Audit trail maintenance

### FHIR R4 Compliance
- Standard Problem List resource structure
- Extension support for NAMASTE codes
- Proper patient and practitioner references
- Interoperability with other healthcare systems

### Audit & Compliance
- Complete activity tracking
- Doctor identification and timestamps
- Patient consent status monitoring
- Exportable audit reports (CSV format)

## 🚀 Performance & Scalability

- **Serverless Architecture**: Auto-scaling based on demand
- **Optimized Frontend**: Code splitting and lazy loading
- **Efficient Search**: O(n log n) fuzzy matching algorithm
- **Responsive Design**: Mobile-first approach with Tailwind CSS

## 🔒 Security Features

- JWT-based authentication with expiration
- Input validation and sanitization
- CORS protection for API routes
- Secure patient data handling

## 🧪 Testing

```bash
# Run all tests
npm run test

# Run specific test suites
npm run test:unit
npm run test:integration
```

## 📈 Future Enhancements

- [ ] Integration with real ABHA authentication
- [ ] Machine learning-based code suggestions
- [ ] Multi-language support (Hindi, Regional languages)
- [ ] Real-time collaboration between doctors
- [ ] Integration with hospital management systems
- [ ] Advanced analytics dashboard
- [ ] Mobile app development

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Ministry of AYUSH** for NAMASTE code specifications
- **WHO** for ICD-11 classification system
- **ABDM** for ABHA ID framework
- **HL7 FHIR** for interoperability standards

## 📞 Support

For support and queries:
- 📧 Email: support@namaste-icd11.gov.in
- 🌐 Documentation: https://docs.namaste-icd11.gov.in
- 💬 Discord: https://discord.gg/namaste-icd11

---

**Made with ❤️ for Smart India Hackathon 2024**

*Bridging Traditional Medicine with Modern Healthcare Standards*