
export interface ProblemStatement {
  id: string
  title: string
  description: string
  objective: string
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced'
}

export interface Track {
  id: string
  number: string
  coverImage: string
  title: string
  shortTitle: string
  subtitle: string
  description: string
  color: string
  accent: string
  textColor: string
  spineWidth: number
  height: number
  problems: ProblemStatement[]
}

export const tracks: Track[] = [
  {
    id: 'ai-ml',
    number: '01',
    coverImage: '/images/tracks/track-01-ai.png',
    title: 'Artificial Intelligence & Machine Learning',
    shortTitle: 'AI & ML',
    subtitle: 'INTELLIGENCE / AUTOMATION',
    description:
      'Build intelligent systems that learn from data, understand complex patterns and solve meaningful real-world problems.',
    color: '#182B36',
    accent: '#C5A45D',
    textColor: '#F2E8D5',
    spineWidth: 46,
    height: 340,
    problems: [
      {
        id: 'AI-01',
        title: 'AI-Powered Campus Assistant',
        description:
          'Students often struggle to find accurate information about campus facilities, academic procedures, events and administrative services.',
        objective:
          'Develop an intelligent assistant that understands student queries and provides relevant, reliable campus information.',
        difficulty: 'Intermediate',
      },
      {
        id: 'AI-02',
        title: 'Predictive Student Performance Analytics',
        description:
          'Identifying students who may need academic support early can be difficult when performance data is spread across multiple sources.',
        objective:
          'Create a predictive system that analyses academic patterns and identifies students who may benefit from timely intervention.',
        difficulty: 'Advanced',
      },
      {
        id: 'AI-03',
        title: 'Automated Waste Classification',
        description:
          'Incorrect waste segregation makes recycling and waste management less effective.',
        objective:
          'Build an image-based classification solution that identifies waste categories and helps users dispose of items correctly.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'cybersecurity',
    number: '02',
    coverImage: '/images/tracks/track-02-cybersecurity.png',
    title: 'Cybersecurity & Digital Trust',
    shortTitle: 'CYBERSECURITY',
    subtitle: 'SECURITY / PRIVACY',
    description:
      'Strengthen digital trust through secure systems, privacy-conscious technologies and intelligent threat detection.',
    color: '#252A38',
    accent: '#91A8C7',
    textColor: '#E8EDF5',
    spineWidth: 42,
    height: 365,
    problems: [
      {
        id: 'CY-01',
        title: 'Phishing Detection & Awareness Platform',
        description:
          'Deceptive emails, messages and websites can trick users into revealing sensitive information.',
        objective:
          'Develop a platform that analyses suspicious links or messages, highlights potential warning signs and educates users.',
        difficulty: 'Intermediate',
      },
      {
        id: 'CY-02',
        title: 'Secure Digital Identity Verification',
        description:
          'Digital services need reliable ways to verify identities while protecting sensitive personal information.',
        objective:
          'Design a privacy-conscious identity verification workflow with secure authentication and clear verification status.',
        difficulty: 'Advanced',
      },
      {
        id: 'CY-03',
        title: 'Suspicious Network Activity Monitoring',
        description:
          'Unusual network behaviour can indicate potential security incidents, but identifying meaningful anomalies is challenging.',
        objective:
          'Build a monitoring dashboard that analyses network activity and flags suspicious patterns for further investigation.',
        difficulty: 'Advanced',
      },
    ],
  },
  {
    id: 'fintech',
    number: '03',
    coverImage: '/images/tracks/track-03-fintech.png',
    title: 'FinTech & Blockchain',
    shortTitle: 'FINTECH',
    subtitle: 'FINANCE / DECENTRALISATION',
    description:
      'Explore transparent financial systems, decentralised applications and technology that makes financial services more accessible.',
    color: '#3A3023',
    accent: '#D5AD69',
    textColor: '#F5EBDD',
    spineWidth: 38,
    height: 325,
    problems: [
      {
        id: 'FT-01',
        title: 'Transparent Student Expense Management',
        description:
          'Students need a simple way to understand spending habits, organise expenses and manage shared costs.',
        objective:
          'Create an expense management application with categorisation, budgeting and transparent shared-expense tracking.',
        difficulty: 'Beginner',
      },
      {
        id: 'FT-02',
        title: 'Blockchain-Based Certificate Verification',
        description:
          'Verifying academic certificates can involve lengthy manual processes and uncertainty about document authenticity.',
        objective:
          'Build a blockchain-based verification prototype that allows institutions to issue verifiable credentials.',
        difficulty: 'Advanced',
      },
      {
        id: 'FT-03',
        title: 'Intelligent Personal Finance Tracker',
        description:
          'Many individuals find it difficult to understand spending patterns and make informed budgeting decisions.',
        objective:
          'Develop a finance tracker that analyses expenses and provides useful budgeting insights and spending summaries.',
        difficulty: 'Intermediate',
      },
    ],
  },
  {
    id: 'sustainability',
    number: '04',
    coverImage: '/images/tracks/track-04-sustainability.png',
    title: 'Smart Cities & Sustainability',
    shortTitle: 'SUSTAINABILITY',
    subtitle: 'SMART INFRASTRUCTURE / GREEN TECH',
    description:
      'Use technology and data-driven thinking to create more efficient, sustainable and responsive urban environments.',
    color: '#20372E',
    accent: '#9DBB91',
    textColor: '#EAF1E5',
    spineWidth: 44,
    height: 355,
    problems: [
      {
        id: 'SC-01',
        title: 'Smart Waste Collection Management',
        description:
          'Fixed waste collection schedules may not reflect actual bin usage, leading to inefficient collection routes.',
        objective:
          'Design a system that monitors bin status and helps optimise waste collection schedules and routes.',
        difficulty: 'Intermediate',
      },
      {
        id: 'SC-02',
        title: 'Energy Consumption Optimisation',
        description:
          'Buildings and institutions often lack accessible insights into where and when energy is being wasted.',
        objective:
          'Create an energy monitoring solution that identifies consumption patterns and recommends practical improvements.',
        difficulty: 'Intermediate',
      },
      {
        id: 'SC-03',
        title: 'Intelligent Traffic Monitoring',
        description:
          'Traffic congestion and inefficient signal management can increase travel time and fuel consumption.',
        objective:
          'Develop a traffic monitoring prototype that analyses traffic conditions and suggests ways to improve traffic flow.',
        difficulty: 'Advanced',
      },
    ],
  },
  {
    id: 'healthcare',
    number: '05',
    coverImage: '/images/tracks/track-05-social-impact.png',
    title: 'Healthcare & Social Impact',
    shortTitle: 'SOCIAL IMPACT',
    subtitle: 'HEALTH / ACCESSIBILITY',
    description:
      'Apply technology to improve accessibility, strengthen community services and address challenges that affect everyday lives.',
    color: '#382B38',
    accent: '#C6A0B8',
    textColor: '#F2E8F0',
    spineWidth: 40,
    height: 345,
    problems: [
      {
        id: 'HI-01',
        title: 'Healthcare Appointment Coordination',
        description:
          'Patients may face difficulties finding available appointments and keeping track of their healthcare visits.',
        objective:
          'Build a scheduling platform that simplifies appointment discovery, booking and visit management.',
        difficulty: 'Beginner',
      },
      {
        id: 'HI-02',
        title: 'Accessibility Assistant for Public Spaces',
        description:
          'People with accessibility requirements may not have enough information to plan visits to public spaces confidently.',
        objective:
          'Create a platform that communicates accessibility information and helps users identify suitable routes and facilities.',
        difficulty: 'Intermediate',
      },
      {
        id: 'HI-03',
        title: 'Community Health Information Platform',
        description:
          'Communities need accessible ways to discover trustworthy health information and relevant local services.',
        objective:
          'Develop an information platform that organises verified educational resources and helps users discover relevant services.',
        difficulty: 'Intermediate',
      },
    ],
  },
]
