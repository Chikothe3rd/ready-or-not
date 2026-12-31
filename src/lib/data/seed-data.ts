import type { DisciplineTrack, LearningModule, Programme } from "@/lib/types";

export const SEED_DISCIPLINE_TRACKS: DisciplineTrack[] = [
  {
    id: "dt-business-admin",
    slug: "business-admin",
    name: "Business Administration",
    shortName: "Business Admin",
    description:
      "Commercial operations, KPI and margin analysis, stakeholder management, and graduate management trainee readiness.",
    accentColor: "#C26D2D",
    competencies: [
      "Strategic Thinking",
      "Operations & KPIs",
      "Financial Literacy",
      "Stakeholder Management",
      "Leadership",
    ],
    recommendedStages: [
      "application",
      "aptitude",
      "psychometric",
      "technical",
      "panel_interview",
      "final_interview",
    ],
    interviewFocus: {
      emphasis:
        "resource allocation, operational bottlenecks, measurable business impact",
      sampleAngle:
        "Defend a prioritization trade-off under tight budget and deadline constraints.",
    },
    sortOrder: 1,
  },
  {
    id: "dt-it",
    slug: "information-technology",
    name: "Information Technology (IT)",
    shortName: "IT Systems",
    description:
      "Enterprise systems, networking, cloud fundamentals, cybersecurity hygiene, databases, and incident triage.",
    accentColor: "#0F172A",
    competencies: [
      "Networking & Cloud",
      "Cybersecurity Hygiene",
      "SQL & Systems",
      "Incident Triage",
      "Cross-Team Communication",
    ],
    recommendedStages: [
      "application",
      "aptitude",
      "psychometric",
      "technical",
      "screening_interview",
      "final_interview",
    ],
    interviewFocus: {
      emphasis:
        "uptime vs security trade-offs, troubleshooting flow, escalating incidents cleanly",
      sampleAngle:
        "Walk through diagnosing a slow enterprise application affecting branch users.",
    },
    sortOrder: 2,
  },
  {
    id: "dt-swe",
    slug: "software-engineering",
    name: "Software Engineering / Software Developer",
    shortName: "Software Eng",
    description:
      "Data structures, HTTP & REST APIs, database indexing, debugging, testing trade-offs, and maintainable system design.",
    accentColor: "#15803D",
    competencies: [
      "Algorithms & Big-O",
      "REST & API Design",
      "Database Indexing",
      "Testing & Reliability",
      "System Trade-offs",
    ],
    recommendedStages: [
      "application",
      "aptitude",
      "technical",
      "screening_interview",
      "panel_interview",
      "final_interview",
    ],
    interviewFocus: {
      emphasis:
        "first-principles debugging, architecture choices, defending CV project decisions",
      sampleAngle:
        "Why did you choose that database schema and indexing strategy over simpler alternatives?",
    },
    sortOrder: 3,
  },
  {
    id: "dt-marketing",
    slug: "marketing",
    name: "Marketing",
    shortName: "Marketing",
    description:
      "Go-to-market planning, brand positioning, digital funnel metrics (CAC/LTV/ROAS), and Zambian consumer insight.",
    accentColor: "#B45309",
    competencies: [
      "Funnel Analytics",
      "Brand Positioning",
      "Go-to-Market",
      "Consumer Insight",
      "Campaign ROI",
    ],
    recommendedStages: [
      "application",
      "aptitude",
      "psychometric",
      "essay",
      "technical",
      "panel_interview",
    ],
    interviewFocus: {
      emphasis:
        "data-backed campaign decisions, Zambian market segmentation, ethics in advertising",
      sampleAngle:
        "How would you allocate a limited launch budget across Lusaka and Copperbelt channels?",
    },
    sortOrder: 4,
  },
  {
    id: "dt-economics",
    slug: "economics",
    name: "Economics",
    shortName: "Economics",
    description:
      "Macro and micro reasoning, Zambian fiscal and monetary policy, inflation/FX data interpretation, and project appraisal.",
    accentColor: "#334155",
    competencies: [
      "Macro & Policy Analysis",
      "Data Interpretation",
      "Cost-Benefit & NPV",
      "Market Structure",
      "Evidence-Based Writing",
    ],
    recommendedStages: [
      "application",
      "aptitude",
      "psychometric",
      "essay",
      "technical",
      "final_interview",
    ],
    interviewFocus: {
      emphasis:
        "policy trade-offs, data limitations, linking theory to Zambian economic indicators",
      sampleAngle:
        "Explain how copper price swings transmit into exchange rates and local inflation.",
    },
    sortOrder: 5,
  },
  {
    id: "dt-banking",
    slug: "banking-finance",
    name: "Banking & Finance / Accounting",
    shortName: "Banking & Finance",
    description:
      "Financial statements, credit risk basics, KYC/AML compliance, retail and corporate banking, and investment appraisal.",
    accentColor: "#1E3A5F",
    competencies: [
      "Financial Statements",
      "Credit & Risk Basics",
      "KYC & AML Compliance",
      "Valuation & NPV",
      "Fiduciary Ethics",
    ],
    recommendedStages: [
      "application",
      "written_test",
      "open_day",
      "psychometric",
      "essay",
      "panel_interview",
      "final_interview",
    ],
    interviewFocus: {
      emphasis:
        "credit judgement, compliance under pressure, commercial awareness in banking",
      sampleAngle:
        "Assess whether a growing SME should receive a working-capital credit facility.",
    },
    sortOrder: 6,
  },
  {
    id: "dt-mining-ai",
    slug: "mining-geology-ai",
    name: "Mining, Geology, Engineering & AI/Data",
    shortName: "Mining & AI",
    description:
      "Geological sampling uncertainty, applied ML validation, data leakage prevention, engineering safety, and first-principles reasoning.",
    accentColor: "#7C2D12",
    competencies: [
      "Sampling Uncertainty",
      "ML Validation",
      "Data Leakage Control",
      "Safety First",
      "First-Principles Thinking",
    ],
    recommendedStages: [
      "application",
      "technical",
      "statement_defence",
      "final_interview",
    ],
    interviewFocus: {
      emphasis:
        "defending assumptions, failure modes on noisy data, boundaries of AI in exploration",
      sampleAngle:
        "Where would you avoid applying machine learning to sparse drill-hole data?",
    },
    sortOrder: 7,
  },
];

export const SEED_LEARNING_MODULES: LearningModule[] = [
  {
    id: "lm-swe-1",
    disciplineTrackSlug: "software-engineering",
    slug: "swe-fundamentals-visual",
    title: "Core Software Engineering Visuals",
    summary:
      "Master HTTP lifecycles, database indexing, and Big-O complexity visually before technical assessments.",
    difficulty: "foundation",
    estimatedMinutes: 25,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-swe-1",
        moduleId: "lm-swe-1",
        slug: "http-rest-lifecycle",
        title: "HTTP Request–Response & REST APIs",
        conceptSummary:
          "Trace every step from a user clicking a button to a server validating auth, querying Postgres, and returning a typed JSON status code.",
        visualType: "flow",
        visualPayload: {
          steps: [
            {
              step: "01",
              label: "Client Request",
              detail: "Browser sends GET /api/orders with Authorization header",
              badge: "HTTPS",
            },
            {
              step: "02",
              label: "API Route & Gate",
              detail: "Validates session JWT, rate limit, and Zod input schema",
              badge: "401 / 400",
            },
            {
              step: "03",
              label: "Service Logic",
              detail: "Applies business rules inside a modular domain handler",
              badge: "Domain",
            },
            {
              step: "04",
              label: "Database Query",
              detail: "Executes parameterized SQL guarded by Postgres RLS",
              badge: "ACID",
            },
            {
              step: "05",
              label: "JSON Response",
              detail: "Returns 200 OK payload with Cache-Control header",
              badge: "200 / 404",
            },
          ],
        },
        keyTakeaways: [
          "Always validate user input server-side before hitting the database.",
          "Match HTTP status codes accurately: 201 Created, 400 Bad Request, 401 Unauthenticated, 403 Forbidden.",
          "Keep API routes stateless so cloud instances can scale horizontally.",
        ],
        quickCheck: {
          question:
            "A signed-in candidate tries to edit another candidate's draft. Which HTTP status code is most accurate?",
          options: [
            "401 Unauthorized",
            "403 Forbidden",
            "304 Not Modified",
            "500 Internal Server Error",
          ],
          correctIndex: 1,
          explanation:
            "401 means not authenticated; 403 Forbidden means the user is authenticated but lacks permission for that resource.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-swe-2",
        moduleId: "lm-swe-1",
        slug: "database-indexing-normalization",
        title: "Database Indexing & Normalization",
        conceptSummary:
          "Compare full table scans against B-Tree index lookups and understand the read-speed versus write-overhead trade-off.",
        visualType: "comparison",
        visualPayload: {
          leftTitle: "Sequential Scan (No Index)",
          leftSubtitle: "Reads every row on disk",
          leftPoints: [
            "O(n) time as table grows to millions of rows",
            "Zero extra index storage overhead",
            "Fastest for very small tables (<1,000 rows)",
            "Can stall dashboards during peak traffic",
          ],
          rightTitle: "B-Tree / GIN Index",
          rightSubtitle: "Balanced tree jump lookup",
          rightPoints: [
            "O(log n) lookup for WHERE & JOIN keys",
            "Uses extra RAM/disk for index pages",
            "Slightly slows heavy INSERT / UPDATE writes",
            "Partial indexes stay tiny & ultra-fast",
          ],
        },
        keyTakeaways: [
          "Index foreign keys and high-selectivity WHERE columns first.",
          "Use partial indexes (e.g., WHERE status = 'open') for common filtered lists.",
          "Avoid over-indexing write-heavy event logs.",
        ],
        quickCheck: {
          question:
            "What is the main downside of adding 12 indexes to a write-heavy table?",
          options: [
          "Every SELECT has to read all 12 indexes first",
          "Every INSERT and UPDATE has to change them too",
          "The primary key no longer has to be unique",
          "Old rows are removed to make space for them",
        ],
          correctIndex: 1,
          explanation:
            "Indexes speed up reads but add maintenance overhead to every write operation and consume extra storage.",
        },
        sortOrder: 2,
      },
      {
        id: "ll-swe-3",
        moduleId: "lm-swe-1",
        slug: "big-o-data-structures",
        title: "Big-O & Data Structure Trade-offs",
        conceptSummary:
          "Map real-world engineering problems directly to optimal lookup, insert, and ordering performance across core data structures.",
        visualType: "matrix",
        visualPayload: {
          cells: [
            {
              title: "Hash Map / Set",
              metric: "O(1) lookup",
              body: "Best for deduplication, caching, and ID lookups where order does not matter.",
              tag: "Fastest Read",
            },
            {
              title: "Sorted Array + Binary Search",
              metric: "O(log n)",
              body: "Compact memory footprint with predictable range queries; costly middle inserts.",
              tag: "Low Memory",
            },
            {
              title: "Queue (FIFO)",
              metric: "O(1) push/pop",
              body: "Ideal for background jobs, rate limiters, and breadth-first search (BFS).",
              tag: "Ordered Jobs",
            },
            {
              title: "Stack (LIFO)",
              metric: "O(1) push/pop",
              body: "Powers undo histories, DFS traversal, and balanced-bracket parsing.",
              tag: "Nested State",
            },
          ],
        },
        keyTakeaways: [
          "Mention both time AND space complexity in technical interviews.",
          "A Hash Map beats nested loops by collapsing O(n²) down to O(n).",
          "State real constraints: memory limits, data size, and read/write ratio.",
        ],
        quickCheck: {
          question:
            "Replacing a nested loop lookup with a Hash Map typically reduces time complexity from O(n²) to:",
          options: ["O(log n)", "O(n)", "O(n log n)", "O(2ⁿ)"],
          correctIndex: 1,
          explanation:
            "Pre-indexing elements into a Hash Map gives O(1) average lookup per item across a single O(n) pass.",
        },
        sortOrder: 3,
      },
    ],
  },
  {
    id: "lm-it-1",
    disciplineTrackSlug: "information-technology",
    slug: "it-systems-visual",
    title: "Enterprise IT & Security Visuals",
    summary:
      "Understand layered network troubleshooting and zero-trust security controls at a glance.",
    difficulty: "foundation",
    estimatedMinutes: 20,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-it-1",
        moduleId: "lm-it-1",
        slug: "layered-network-troubleshooting",
        title: "Layered Network Troubleshooting Stack",
        conceptSummary:
          "Diagnose outages systematically from physical connectivity up through DNS and application payloads instead of guessing.",
        visualType: "layers",
        visualPayload: {
          layers: [
            {
              tier: "L7 · Application",
              detail: "Check HTTP 5xx, TLS cert expiry, API logs & auth tokens",
            },
            {
              tier: "L4 · Transport",
              detail: "Verify TCP ports (443 / 5432), firewall rules & timeouts",
            },
            {
              tier: "L3 · Network & DNS",
              detail: "Confirm DNS resolution, IP routing, gateway & VPN tunnel",
            },
            {
              tier: "L1/L2 · Link & Physical",
              detail: "Inspect Wi-Fi/Ethernet link state, switch port & ISP modem",
            },
          ],
        },
        keyTakeaways: [
          "Work bottom-up or divide-and-conquer to isolate the failing layer quickly.",
          "Communicate blast radius, ETA, and workaround early during incidents.",
          "Document root cause in a blameless post-mortem.",
        ],
        quickCheck: {
          question:
            "A branch cannot reach a portal by URL, and ping to the IP works while hostname lookup fails. Which layer is suspect?",
          options: [
            "Physical cabling",
            "DNS name resolution",
            "Browser CSS rendering",
            "Database indexing",
          ],
          correctIndex: 1,
          explanation:
            "Reaching the IP proves network connectivity works; failing by hostname points directly to DNS resolution.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-it-2",
        moduleId: "lm-it-1",
        slug: "zero-trust-security-comparison",
        title: "Perimeter vs. Zero-Trust Security",
        conceptSummary:
          "See why modern banks and telecoms verify every request continuously instead of trusting everything inside the office VPN.",
        visualType: "comparison",
        visualPayload: {
          leftTitle: "Legacy Perimeter Model",
          leftSubtitle: "Castle-and-moat trust",
          leftPoints: [
            "Hard outer firewall, trusted internal LAN",
            "One stolen password enables lateral movement",
            "Struggles with remote and cloud workforces",
          ],
          rightTitle: "Zero-Trust Architecture",
          rightSubtitle: "Never trust, always verify",
          rightPoints: [
            "MFA + least-privilege access per resource",
            "Continuous device & session verification",
            "Encrypted traffic inside and outside the LAN",
          ],
        },
        keyTakeaways: [
          "Apply least privilege: users and apps get only the access they need.",
          "Combine MFA, secret rotation, and audit logs to shrink breach impact.",
        ],
        quickCheck: {
          question: "Which principle is central to Zero-Trust security?",
          options: [
            "Trust every laptop connected to office Wi-Fi",
            "Verify every request with least-privilege access",
            "Store API keys in frontend code",
            "Share one admin password per team",
          ],
          correctIndex: 1,
          explanation:
            "Zero-Trust eliminates implicit network trust and verifies identity and permissions on every request.",
        },
        sortOrder: 2,
      },
    ],
  },
  {
    id: "lm-ba-1",
    disciplineTrackSlug: "business-admin",
    slug: "ba-operations-visual",
    title: "Commercial Strategy & KPI Visuals",
    summary:
      "Visualise unit economics, break-even levers, and Eisenhower execution matrices.",
    difficulty: "foundation",
    estimatedMinutes: 20,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-ba-1",
        moduleId: "lm-ba-1",
        slug: "break-even-unit-economics",
        title: "Break-Even & Contribution Margin",
        conceptSummary:
          "Understand the exact number of units required to cover fixed operating costs before a single kwacha becomes net profit.",
        visualType: "formula",
        visualPayload: {
          equation: "Break-Even Units = Fixed Costs / (Price − Variable Cost)",
          parts: [
            {
              symbol: "Fixed Costs",
              meaning: "Rent, core salaries, software licences (constant per month)",
            },
            {
              symbol: "Price",
              meaning: "Revenue collected per unit sold",
            },
            {
              symbol: "Variable Cost",
              meaning: "Direct cost per unit (packaging, delivery, commission)",
            },
          ],
          example:
            "Zambia Example: Fixed costs ZMW 120,000 · price ZMW 200 · variable cost ZMW 120 → contribution ZMW 80/unit → Break-even = 1,500 units/month.",
        },
        keyTakeaways: [
          "Raising price or cutting variable cost widens contribution margin immediately.",
          "High fixed-cost businesses have stronger upside after break-even but higher downside risk.",
        ],
        quickCheck: {
          question:
            "Fixed costs are ZMW 100,000, price is ZMW 500, and variable cost is ZMW 300. What is break-even volume?",
          options: ["200 units", "333 units", "500 units", "1,000 units"],
          correctIndex: 2,
          explanation:
            "Contribution margin is ZMW 500 − ZMW 300 = ZMW 200. ZMW 100,000 / ZMW 200 = 500 units.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-ba-2",
        moduleId: "lm-ba-1",
        slug: "eisenhower-prioritization-matrix",
        title: "Eisenhower Prioritization Matrix",
        conceptSummary:
          "Structure management case answers and daily operations around urgency versus strategic business impact.",
        visualType: "matrix",
        visualPayload: {
          cells: [
            {
              title: "Urgent + Important",
              metric: "Do First",
              body: "Outages, regulatory deadlines, escalated key-client issues.",
              tag: "Act Now",
            },
            {
              title: "Not Urgent + Important",
              metric: "Schedule",
              body: "Process improvements, talent training, long-term strategy.",
              tag: "High Leverage",
            },
            {
              title: "Urgent + Not Important",
              metric: "Delegate",
              body: "Routine status asks, low-risk admin approvals with clear SOPs.",
              tag: "Empower Team",
            },
            {
              title: "Neither",
              metric: "Eliminate",
              body: "Duplicate reports nobody reads and unfocused meetings.",
              tag: "Drop",
            },
          ],
        },
        keyTakeaways: [
          "Strong managers protect Quadrant 2 time to prevent recurring Quadrant 1 fires.",
          "Always explain WHO owns delegated work and HOW success is checked.",
        ],
        quickCheck: {
          question:
            "Updating next quarter's risk mitigation plan before deadlines hit sits in which quadrant?",
          options: [
          "Do first",
          "Schedule",
          "Delegate",
          "Eliminate",
        ],
          correctIndex: 1,
          explanation:
            "Important strategic prevention that is not yet an emergency belongs in Schedule.",
        },
        sortOrder: 2,
      },
    ],
  },
  {
    id: "lm-mkt-1",
    disciplineTrackSlug: "marketing",
    slug: "mkt-funnel-visual",
    title: "Growth Funnel & Positioning Visuals",
    summary:
      "See how awareness converts into revenue and measure CAC versus LTV clearly.",
    difficulty: "foundation",
    estimatedMinutes: 20,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-mkt-1",
        moduleId: "lm-mkt-1",
        slug: "full-funnel-growth-flow",
        title: "Full-Funnel Acquisition Flow",
        conceptSummary:
          "Map every customer touchpoint from first impression to repeat referral and spot where conversion leaks cost money.",
        visualType: "flow",
        visualPayload: {
          steps: [
            {
              step: "01",
              label: "Awareness",
              detail: "Reach target segment via radio, search, social, or events",
              badge: "CPM",
            },
            {
              step: "02",
              label: "Consideration",
              detail: "Clear value proposition, proof points & product fit",
              badge: "CTR",
            },
            {
              step: "03",
              label: "Conversion",
              detail: "Low-friction signup, checkout, or branch onboarding",
              badge: "CVR",
            },
            {
              step: "04",
              label: "Retention",
              detail: "First-30-day experience, support & repeat usage",
              badge: "Churn",
            },
            {
              step: "05",
              label: "Advocacy",
              detail: "Reviews, word-of-mouth & referral incentives",
              badge: "NPS",
            },
          ],
        },
        keyTakeaways: [
          "Never pour ad spend into Awareness if Conversion or Retention is leaking.",
          "Diagnose the biggest drop-off step before proposing creative ideas.",
        ],
        quickCheck: {
          question:
            "High ad clicks but very few completed signups indicates a bottleneck mainly at:",
          options: [
          "Awareness",
          "Conversion",
          "Retention",
          "Referral",
        ],
          correctIndex: 1,
          explanation:
            "Clicks prove Awareness/Interest works; drop-off during signup signals friction at Conversion.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-mkt-2",
        moduleId: "lm-mkt-1",
        slug: "ltv-cac-unit-formula",
        title: "CAC vs. LTV Marketing Economics",
        conceptSummary:
          "Tie every creative marketing campaign back to commercial sustainability and payback discipline.",
        visualType: "formula",
        visualPayload: {
          equation: "LTV : CAC = (Avg Monthly Margin × Months Retained) / Acquisition Cost",
          parts: [
            {
              symbol: "LTV",
              meaning: "Total gross margin earned from one customer over their lifetime",
            },
            {
              symbol: "CAC",
              meaning: "Total sales + marketing spend divided by new customers acquired",
            },
            {
              symbol: "3:1 Rule",
              meaning: "Healthy benchmark for scalable customer acquisition",
            },
          ],
          example:
            "If a telecom data bundle nets ZMW 40/month margin for 12 months (LTV ZMW 480), CAC should stay near or below ZMW 160.",
        },
        keyTakeaways: [
          "Always calculate LTV using gross margin — never raw revenue.",
          "Cutting churn often lifts LTV:CAC faster than squeezing ad bids.",
        ],
        quickCheck: {
          question:
            "If a customer's LTV is ZMW 600 and CAC is ZMW 200, what is the LTV:CAC ratio?",
          options: ["1:3", "2:1", "3:1", "6:1"],
          correctIndex: 2,
          explanation:
            "600 divided by 200 equals 3:1, meeting the standard sustainability benchmark.",
        },
        sortOrder: 2,
      },
    ],
  },
  {
    id: "lm-econ-1",
    disciplineTrackSlug: "economics",
    slug: "econ-policy-visual",
    title: "Macro Transmission & Appraisal Visuals",
    summary:
      "Trace monetary policy shocks and compare NPV against payback visually.",
    difficulty: "foundation",
    estimatedMinutes: 20,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-econ-1",
        moduleId: "lm-econ-1",
        slug: "monetary-policy-transmission",
        title: "Monetary Policy Transmission Flow",
        conceptSummary:
          "Follow how a central bank policy rate adjustment ripples through lending, demand, exchange rates, and inflation.",
        visualType: "flow",
        visualPayload: {
          steps: [
            {
              step: "01",
              label: "Policy Rate Hike",
              detail: "Central bank raises benchmark rate (e.g., Bank of Zambia MPR)",
              badge: "Signal",
            },
            {
              step: "02",
              label: "Bank Funding Cost",
              detail: "Interbank and commercial lending rates adjust upward",
              badge: "Credit",
            },
            {
              step: "03",
              label: "Demand Cools",
              detail: "Borrowing slows; saving incentives rise for firms & households",
              badge: "AD",
            },
            {
              step: "04",
              label: "FX Channel",
              detail: "Higher local yields can support currency stability",
              badge: "FX",
            },
            {
              step: "05",
              label: "Inflation Eases",
              detail: "Slower demand & anchored expectations moderate price growth",
              badge: "CPI",
            },
          ],
        },
        keyTakeaways: [
          "Policy lags matter: rate changes typically take several quarters to hit CPI.",
          "Separate supply-side shocks (e.g., drought/fuel) from demand-pull inflation.",
        ],
        quickCheck: {
          question:
            "Why do central banks sometimes raise policy rates during high inflation?",
          options: [
          "To make loans cheaper so that businesses can grow",
          "To slow demand and keep expected inflation in check",
          "To raise more tax from banks and their customers",
          "To fix the exchange rate at a level they choose",
        ],
          correctIndex: 1,
          explanation:
            "Higher rates raise the cost of credit and encourage saving, moderating demand pressures.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-econ-2",
        moduleId: "lm-econ-1",
        slug: "npv-project-appraisal",
        title: "Net Present Value (NPV) Formula",
        conceptSummary:
          "Evaluate public and private investments fairly by discounting future cash flows back to today's kwacha.",
        visualType: "formula",
        visualPayload: {
          equation: "NPV = Σ [ Cash Flowₜ / (1 + r)ᵗ ] − Initial Investment",
          parts: [
            {
              symbol: "r",
              meaning: "Discount rate reflecting cost of capital and risk",
            },
            {
              symbol: "t",
              meaning: "Year or period of each future cash flow",
            },
            {
              symbol: "Rule",
              meaning: "Accept if NPV > 0; compare competing projects on equal horizon",
            },
          ],
          example:
            "ZMW 1.2M received next year at a 20% discount rate is worth ZMW 1.0M today — not ZMW 1.2M.",
        },
        keyTakeaways: [
          "Future money is worth less than money today due to risk, inflation, and opportunity cost.",
          "IDC-style analysts pair NPV with social impact, sensitivity tests, and downside cases.",
        ],
        quickCheck: {
          question:
            "If a project has a positive NPV at the required discount rate, it means the project:",
          options: [
            "Generates zero cash flow",
            "Earns more than the cost of capital",
            "Has zero risk",
            "Cannot be compared to other projects",
          ],
          correctIndex: 1,
          explanation:
            "A positive NPV indicates discounted inflows exceed the initial investment and required return.",
        },
        sortOrder: 2,
      },
    ],
  },
  {
    id: "lm-bf-1",
    disciplineTrackSlug: "banking-finance",
    slug: "bf-credit-visual",
    title: "Banking Credit & Financial Statements",
    summary:
      "Connect the three financial statements and apply the 5 Cs of credit risk.",
    difficulty: "foundation",
    estimatedMinutes: 20,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-bf-1",
        moduleId: "lm-bf-1",
        slug: "three-financial-statements",
        title: "How the 3 Financial Statements Link",
        conceptSummary:
          "Move fluently between profit, balance-sheet strength, and actual cash flow during banking and analyst interviews.",
        visualType: "layers",
        visualPayload: {
          layers: [
            {
              tier: "Income Statement",
              detail: "Revenue − Expenses = Net Income (measures performance over a period)",
            },
            {
              tier: "Cash Flow Statement",
              detail: "Starts with Net Income → adjusts non-cash & working capital → Ending Cash",
            },
            {
              tier: "Balance Sheet",
              detail: "Assets = Liabilities + Equity (Ending Cash & Retained Earnings update here)",
            },
          ],
        },
        keyTakeaways: [
          "Profit is not cash: fast-growing firms can fail if receivables swallow liquidity.",
          "Trace any event (e.g., ZMW 100 depreciation) across all three statements.",
        ],
        quickCheck: {
          question:
            "Where does Net Income flow to link performance with actual liquidity?",
          options: [
          "The investing section of the cash flow statement",
          "The operating section of the cash flow statement",
          "The inventory line on the balance sheet",
          "The share capital line on the balance sheet",
        ],
          correctIndex: 1,
          explanation:
            "The indirect Cash Flow Statement starts from Net Income and adjusts for non-cash items and working capital.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-bf-2",
        moduleId: "lm-bf-1",
        slug: "five-cs-of-credit",
        title: "The 5 Cs of Credit Risk",
        conceptSummary:
          "Structure SME and corporate lending decisions like a Zambian commercial bank credit analyst.",
        visualType: "matrix",
        visualPayload: {
          cells: [
            {
              title: "Character",
              metric: "Trust & Track Record",
              body: "Repayment history, governance integrity, and compliance record.",
              tag: "Ethics",
            },
            {
              title: "Capacity",
              metric: "Cash Flow Coverage",
              body: "Ability to service debt from operating cash flows (DSCR).",
              tag: "Repayment",
            },
            {
              title: "Capital",
              metric: "Skin in the Game",
              body: "Owner equity cushion absorbing unexpected losses first.",
              tag: "Buffer",
            },
            {
              title: "Collateral & Conditions",
              metric: "Security + Macro",
              body: "Asset quality, enforceability, FX exposure, and sector cycle.",
              tag: "Protection",
            },
          ],
        },
        keyTakeaways: [
          "Never rely on Collateral alone — cash flow (Capacity) pays the loan.",
          "Flag KYC/AML red flags early regardless of relationship size.",
        ],
        quickCheck: {
          question:
            "Which C primarily measures whether operating cash flow covers loan repayments?",
          options: ["Collateral", "Capacity", "Character", "Branding"],
          correctIndex: 1,
          explanation:
            "Capacity assesses actual cash-flow repayment ability, often measured with DSCR.",
        },
        sortOrder: 2,
      },
    ],
  },
  {
    id: "lm-mgai-1",
    disciplineTrackSlug: "mining-geology-ai",
    slug: "mgai-exploration-visual",
    title: "Data Leakage & Exploration Uncertainty",
    summary:
      "Separate real geological signal from overfitting and map drill-to-model workflows.",
    difficulty: "foundation",
    estimatedMinutes: 20,
    sortOrder: 1,
    lessons: [
      {
        id: "ll-mgai-1",
        moduleId: "lm-mgai-1",
        slug: "ai-mineral-exploration-flow",
        title: "AI-Assisted Exploration Workflow",
        conceptSummary:
          "Understand where models genuinely help geologists — and where human domain expertise and physical drilling stay irreplaceable.",
        visualType: "flow",
        visualPayload: {
          steps: [
            {
              step: "01",
              label: "Multi-Source Data",
              detail: "Assays, magnetics, gravity, geochemistry & historic logs",
              badge: "Inputs",
            },
            {
              step: "02",
              label: "QC & Uncertainty",
              detail: "Audit missing values, coordinate errors & lab bias",
              badge: "Data QA",
            },
            {
              step: "03",
              label: "Model & Hypothesis",
              detail: "Generate ranked prospectivity targets with confidence bounds",
              badge: "ML",
            },
            {
              step: "04",
              label: "Expert Review",
              detail: "Geologists challenge spatial assumptions & failure modes",
              badge: "Human",
            },
            {
              step: "05",
              label: "Test by Drilling",
              detail: "Ground-truth predictions & feed new assays back into data",
              badge: "Loop",
            },
          ],
        },
        keyTakeaways: [
          "Models rank probabilities — they never eliminate the need to drill and verify.",
          "Sparse, biased historical data easily produces confident but wrong targets.",
        ],
        quickCheck: {
          question:
            "Why must geological domain experts review AI-ranked exploration targets before drilling?",
          options: [
          "To make sure that the highest score is always drilled first",
          "To check that targets make geological sense and data is sound",
          "To raise the model’s scores for the areas that they prefer",
          "To replace the model’s ranking with one that uses no data",
        ],
          correctIndex: 1,
          explanation:
            "Models can overfit historical sampling bias; geological scrutiny prevents costly dry holes.",
        },
        sortOrder: 1,
      },
      {
        id: "ll-mgai-2",
        moduleId: "lm-mgai-1",
        slug: "data-leakage-comparison",
        title: "Honest Validation vs. Data Leakage",
        conceptSummary:
          "Defend model evaluation choices convincingly under technical questioning (a core KoBold-style interview check).",
        visualType: "comparison",
        visualPayload: {
          leftTitle: "Random Split (Leaky in Space)",
          leftSubtitle: "Inflates accuracy artificially",
          leftPoints: [
            "Nearby drill holes land in both train & test sets",
            "Model memorises local coordinates instead of physics",
            "Fails badly in unexplored greenfield blocks",
          ],
          rightTitle: "Spatial / Block Validation",
          rightSubtitle: "Tests real generalisation",
          rightPoints: [
            "Hold out entire geographic blocks or future campaigns",
            "Exposes true uncertainty and feature fragility",
            "Guides smarter, safer exploration spending",
          ],
        },
        keyTakeaways: [
          "Always match your validation split to how the model will be used in reality.",
          "Admitting known failure modes signals stronger engineering maturity than claiming 99% accuracy.",
        ],
        quickCheck: {
          question:
            "Why can random train/test splits mislead on geological drill-hole data?",
          options: [
          "Nearby holes are alike, so answers leak into the test set",
          "Deep holes are longer, so they are counted more than once",
          "Assays are in percent, so a random split changes the units",
          "Test sets are smaller, so their results are always lower",
        ],
          correctIndex: 0,
          explanation:
            "Spatial autocorrelation lets a model appear accurate by interpolating adjacent holes rather than generalising to new regions.",
        },
        sortOrder: 2,
      },
    ],
  },
];

const DEFAULT_STANDARD_STAGES = [
  {
    order: 1,
    stageType: "application",
    title: "Online Application & CV Check",
    description: "Tailored CV, cover letter, academic credentials, and NRC verification.",
    durationMinutes: 15,
    passBenchmarkPct: 100,
  },
  {
    order: 2,
    stageType: "aptitude",
    title: "Aptitude Assessment",
    description: "Timed numerical, verbal, and logical reasoning test.",
    durationMinutes: 30,
    passBenchmarkPct: 70,
  },
  {
    order: 3,
    stageType: "psychometric",
    title: "Psychometric / SJT",
    description: "Workplace situational judgement and competency alignment.",
    durationMinutes: 15,
    passBenchmarkPct: 70,
  },
  {
    order: 4,
    stageType: "technical",
    title: "Technical test",
    description: "Discipline-specific case study and core fundamentals.",
    durationMinutes: 25,
    passBenchmarkPct: 70,
  },
  {
    order: 5,
    stageType: "panel_interview",
    title: "Panel interview",
    description: "Three interviewers ask about your CV, your choices and your results.",
    durationMinutes: 15,
    passBenchmarkPct: 75,
  },
];

const DEFAULT_DOCS = [
  { code: "cv", type: "document" as const, label: "CV", mandatory: true },
  { code: "cover_letter", type: "document" as const, label: "Cover letter", mandatory: true },
  { code: "transcript", type: "document" as const, label: "Academic transcripts", mandatory: true },
  { code: "nrc", type: "identity" as const, label: "NRC", mandatory: true },
];

export const SEED_PROGRAMMES: Programme[] = [
  {
    id: "prog-access-eltp",
    slug: "access-bank-zambia-eltp",
    title: "Entry Level Training Programme (ELTP)",
    programmeType: "entry_level",
    summary:
      "The bank publishes its steps: a written test, an open day, a psychometric test, an essay, a panel interview and a final interview.",
    organisation: {
      slug: "access-bank-zambia",
      name: "Access Bank Zambia",
      sector: "Banking",
      countryCode: "ZM",
      websiteUrl: "https://zambia.accessbankplc.com",
      logoInitials: "AB",
      brandColor: "#1E3A8A",
      isFeatured: true,
    },
    eligibleDisciplineSlugs: [
      "banking-finance",
      "business-admin",
      "economics",
      "marketing",
      "information-technology",
      "software-engineering",
    ],
    countryCode: "ZM",
    currencyCode: "ZMW",
    status: "evergreen",
    closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes:
      "The recruitment page says nothing about AI. The essay is written in person, so practice in your own words.",
    funnelMetrics: {},
    eligibilitySummary: [
      "Bachelor's Degree in any relevant discipline",
      "Strong written and oral communication skills",
      "Recent graduate (typically within 3 years of graduation)",
      "Zambian citizen or eligible work authorisation",
    ],
    stages: [
      { order: 1, stageType: "application", title: "Online Application", description: "Submit profile, academic credentials, and supporting documents.", durationMinutes: 20, passBenchmarkPct: 100 },
      { order: 2, stageType: "written_test", title: "Written Test", description: "Numerical, verbal, and banking awareness timed assessment.", durationMinutes: 30, passBenchmarkPct: 70 },
      { order: 3, stageType: "open_day", title: "Open Day Interactive Activities", description: "Teamwork, leadership, and customer-service group scenario SJTs.", durationMinutes: 20, passBenchmarkPct: 70 },
      { order: 4, stageType: "psychometric", title: "Psychometric Assessment", description: "Integrity, compliance, resilience, and workplace trait profile.", durationMinutes: 15, passBenchmarkPct: 70 },
      { order: 5, stageType: "essay", title: "Essay Writing", description: "Timed banking, economy, or ethics essay (400–600 words).", durationMinutes: 30, passBenchmarkPct: 75 },
      { order: 6, stageType: "panel_interview", title: "Panel Interview", description: "Three interviewers in turn: HR, a hiring manager and a technical lead.", durationMinutes: 15, passBenchmarkPct: 75 },
      { order: 7, stageType: "final_interview", title: "Final Interview (Head of HR)", description: "Executive alignment, career motivation, and composure check.", durationMinutes: 10, passBenchmarkPct: 80 },
      { order: 8, stageType: "offer", title: "Training School Readiness Review", description: "Consolidated ELTP readiness dossier and action plan.", durationMinutes: 5, passBenchmarkPct: 80 },
    ],
    requirements: [
      { code: "cv", type: "document", label: "CV", mandatory: true },
      { code: "cover_letter", type: "document", label: "Cover letter", mandatory: true },
      { code: "degree_certificate", type: "academic", label: "Degree certificate, or proof that you finished", mandatory: true },
      { code: "nrc", type: "identity", label: "NRC", mandatory: true },
    ],
    sources: [
      {
        title: "Access Bank Zambia Recruitment Process",
        url: "https://zambia.accessbankplc.com/careersold/recruitment-process",
        sourceType: "recruitment_guide",
        verifiedAt: "2026-12-30",
      },
    ],
    isFeatured: true,
    isFlagship: true,
    lastVerifiedAt: "2026-12-30",
    estimatedMinutes: 145,
  },
  {
    id: "prog-idc-2027",
    slug: "idc-2027-junior-analyst",
    title: "2027 Junior Analyst Graduate Trainee Programme",
    programmeType: "graduate_trainee",
    summary:
      "One of the most competitive graduate programmes in Zambia. Over 500 people applied for the 2025 group, and 10 were chosen.",
    organisation: {
      slug: "idc-zambia",
      name: "Industrial Development Corporation (IDC)",
      sector: "Investment & DFI",
      countryCode: "ZM",
      websiteUrl: "https://www.idc.co.zm",
      logoInitials: "ID",
      brandColor: "#14532D",
      isFeatured: true,
    },
    eligibleDisciplineSlugs: [
      "economics",
      "banking-finance",
      "business-admin",
    ],
    countryCode: "ZM",
    currencyCode: "ZMW",
    status: "open",
    closesAt: "2027-01-11",
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes:
      "The advert says nothing about AI. Write your own letter, and ask IDC if you are unsure.",
    funnelMetrics: {
      year: 2025,
      stages: [
        { label: "Applicants", count: 500, suffix: "+" },
        { label: "Aptitude test", count: 136 },
        { label: "Screening interview", count: 50 },
        { label: "Psychometric assessment", count: 20 },
        { label: "Final interview and selection", count: 10 },
      ],
    },
    eligibilitySummary: [
      "Zambian national, aged 25 or younger on 31 December 2026",
      "Degree or master’s with Merit or Distinction",
      "Fields such as business, economics, accounting, finance, engineering, law and agriculture. Computing is not on the list",
      "Qualifications validated by the Zambia Qualifications Authority before a job offer",
    ],
    stages: [
      { order: 1, stageType: "application", title: "Online application", description: "CV, cover letter, qualifications and NRC. Paper applications are not accepted.", durationMinutes: 20, passBenchmarkPct: 100 },
      { order: 2, stageType: "aptitude", title: "Aptitude test", description: "For the 2025 group, the Ministry of Labour and Social Security set and marked this test.", durationMinutes: 35, passBenchmarkPct: 75 },
      { order: 3, stageType: "screening_interview", title: "Screening interview", description: "The 50 best aptitude results reached this step for the 2025 group.", durationMinutes: 12, passBenchmarkPct: 75 },
      { order: 4, stageType: "psychometric", title: "Psychometric assessment", description: "Compares how you work with what the job needs.", durationMinutes: 15, passBenchmarkPct: 72 },
      { order: 5, stageType: "final_interview", title: "Final interview", description: "Your reasoning, your motivation and a business case.", durationMinutes: 18, passBenchmarkPct: 80 },
      { order: 6, stageType: "offer", title: "Review", description: "Finish every step above to see where you stand.", durationMinutes: 5, passBenchmarkPct: 82 },
    ],
    requirements: [
      { code: "cv", type: "document", label: "CV", mandatory: true },
      { code: "cover_letter", type: "document", label: "Cover letter", mandatory: true },
      { code: "qualifications", type: "academic", label: "Qualifications and transcripts", mandatory: true },
      { code: "nrc", type: "identity", label: "NRC", mandatory: true },
    ],
    sources: [
      {
        title: "2027 IDC Graduate Trainee Programme — Junior Analyst",
        url: "https://www.idc.co.zm/jobs/2027-idc-graduate-trainee-program-junior-analyst/",
        sourceType: "official_advert",
        verifiedAt: "2026-12-30",
      },
      {
        title: "IDC 2025 Graduate Trainee Recruitment Account",
        url: "https://www.idc.co.zm/idc-graduate-trainee-programme-a-commitment-towards-human-capital-development-in-zambia/",
        sourceType: "annual_account",
        verifiedAt: "2026-12-30",
      },
    ],
    isFeatured: true,
    isFlagship: true,
    lastVerifiedAt: "2026-12-30",
    estimatedMinutes: 105,
  },
  {
    id: "prog-kobold-2027",
    slug: "kobold-metals-2027-internship",
    title: "2027 Graduate Internship Programme",
    programmeType: "internship",
    summary:
      "A twelve-month internship for graduates, with a personal statement of up to 1,000 words that must be entirely your own work.",
    organisation: {
      slug: "kobold-metals-zambia",
      name: "KoBold Metals Zambia",
      sector: "Mining & AI",
      countryCode: "ZM",
      websiteUrl: "https://job-boards.greenhouse.io/zambold",
      logoInitials: "KM",
      brandColor: "#9A3412",
      isFeatured: true,
    },
    eligibleDisciplineSlugs: [
      "mining-geology-ai",
      "software-engineering",
      "information-technology",
      "economics",
    ],
    countryCode: "ZM",
    currencyCode: "ZMW",
    status: "open",
    closesAt: "2027-01-04",
    aiWritingPolicy: "strictly_prohibited",
    aiPolicyNotes:
      "KoBold does not allow generative AI to plan, write or improve your personal statement. This app only gives you a blank page and a word count.",
    funnelMetrics: {},
    eligibilitySummary: [
      "Final-year student or recent university graduate",
      "Personal statement written without generative AI",
      "Demonstrate problem-solving, curiosity, initiative & AI literacy",
      "Prepared to defend every claim orally during selection",
    ],
    stages: [
      { order: 1, stageType: "application", title: "Documents", description: "CV, transcripts, proof of your degree and Grade 12 certificate.", durationMinutes: 15, passBenchmarkPct: 100 },
      { order: 2, stageType: "essay", title: "Personal statement", description: "Up to 1,000 words, written by you without AI.", durationMinutes: 45, passBenchmarkPct: 75 },
      { order: 3, stageType: "technical", title: "Technical practice", description: "Problem solving with messy, uncertain data.", durationMinutes: 30, passBenchmarkPct: 70 },
      { order: 4, stageType: "screening_interview", title: "Screening interview", description: "Your background, your motivation and what you did yourself.", durationMinutes: 12, passBenchmarkPct: 75 },
      { order: 5, stageType: "statement_defence", title: "Defend your statement", description: "After you have submitted it, explain every claim aloud.", durationMinutes: 20, passBenchmarkPct: 80 },
      { order: 6, stageType: "offer", title: "Review", description: "Finish every step above to see where you stand.", durationMinutes: 5, passBenchmarkPct: 80 },
    ],
    requirements: [
      { code: "cv", type: "document", label: "CV", mandatory: true },
      { code: "transcript", type: "academic", label: "Academic transcripts", mandatory: true },
      { code: "degree_certificate", type: "academic", label: "Degree certificate, or proof that you finished", mandatory: true },
      { code: "grade_12_certificate", type: "academic", label: "Grade 12 certificate", mandatory: true },
      { code: "personal_statement", type: "essay_limit", label: "Personal statement", mandatory: true, constraintNote: "Up to 1,000 words, no AI" },
    ],
    sources: [
      {
        title: "KoBold Metals Zambia 2027 Graduate Internship Advert",
        url: "https://job-boards.greenhouse.io/zambold/jobs/4766528005",
        sourceType: "official_advert",
        verifiedAt: "2026-12-30",
      },
    ],
    isFeatured: true,
    isFlagship: true,
    lastVerifiedAt: "2026-12-30",
    estimatedMinutes: 115,
  },
  {
    id: "prog-stanbic",
    slug: "stanbic-bank-graduate-trainee",
    title: "Graduate Trainee Programme",
    programmeType: "graduate_trainee",
    summary:
      "Rotational Tier-1 banking trainee pathway covering corporate, retail, risk, digital engineering, and client coverage with strong numerical agility.",
    organisation: { slug: "stanbic-bank-zambia", name: "Stanbic Bank Zambia", sector: "Banking", countryCode: "ZM", websiteUrl: "https://www.stanbicbank.co.zm", logoInitials: "SB", brandColor: "#0033A1", isFeatured: false },
    eligibleDisciplineSlugs: ["banking-finance", "business-admin", "economics", "information-technology", "software-engineering", "marketing"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree with strong academic standing", "High numerical and commercial aptitude"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "Stanbic Bank Zambia Official Site", url: "https://www.stanbicbank.co.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 100,
  },
  {
    id: "prog-fnb",
    slug: "fnb-zambia-graduate-development",
    title: "Graduate Development Programme",
    programmeType: "graduate_trainee",
    summary:
      "Innovation-led banking graduate programme spanning digital product, software, data, risk, commercial banking, and marketing.",
    organisation: { slug: "fnb-zambia", name: "FNB Zambia", sector: "Banking & Fintech", countryCode: "ZM", websiteUrl: "https://www.fnbzambia.co.zm", logoInitials: "FN", brandColor: "#0F766E", isFeatured: false },
    eligibleDisciplineSlugs: ["software-engineering", "information-technology", "banking-finance", "marketing", "business-admin", "economics"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Recent graduate in Tech, Finance, Economics, Business, or Marketing", "Customer-focused problem solver"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "FNB Zambia Official Site", url: "https://www.fnbzambia.co.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 100,
  },
  {
    id: "prog-zanaco",
    slug: "zanaco-graduate-trainee",
    title: "Graduate Trainee Programme",
    programmeType: "graduate_trainee",
    summary:
      "Zambia's leading commercial bank pathway cultivating graduates across retail, corporate, digital banking, credit risk, and finance.",
    organisation: { slug: "zanaco", name: "Zanaco", sector: "Banking", countryCode: "ZM", websiteUrl: "https://www.zanaco.co.zm", logoInitials: "ZN", brandColor: "#B91C1C", isFeatured: false },
    eligibleDisciplineSlugs: ["banking-finance", "business-admin", "economics", "marketing", "information-technology"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree in a business, finance, or IT discipline", "Passion for Zambia's commercial banking sector"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "Zanaco Official Site", url: "https://www.zanaco.co.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 100,
  },
  {
    id: "prog-bancabc",
    slug: "bancabc-graduate-trainee",
    title: "Graduate Trainee Programme",
    programmeType: "graduate_trainee",
    summary:
      "Regional banking trainee programme targeting analytical graduates in credit, operations, treasury, digital, and commercial roles.",
    organisation: { slug: "bancabc-zambia", name: "BancABC Zambia", sector: "Banking", countryCode: "ZM", websiteUrl: "https://www.bancabc.co.zm", logoInitials: "BC", brandColor: "#1D4ED8", isFeatured: false },
    eligibleDisciplineSlugs: ["banking-finance", "economics", "business-admin", "information-technology"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree", "Analytical mindset and high ethical standards"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "BancABC Zambia Official Site", url: "https://www.bancabc.co.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 95,
  },
  {
    id: "prog-mtn",
    slug: "mtn-zambia-graduate-development",
    title: "Graduate Development Programme",
    programmeType: "graduate_trainee",
    summary:
      "Fast-paced telecoms and digital services programme across software engineering, IT/networks, fintech (MoMo), marketing, and commercial strategy.",
    organisation: { slug: "mtn-zambia", name: "MTN Zambia", sector: "Telecoms & Tech", countryCode: "ZM", websiteUrl: "https://www.mtn.zm", logoInitials: "MT", brandColor: "#A16207", isFeatured: false },
    eligibleDisciplineSlugs: ["software-engineering", "information-technology", "marketing", "business-admin", "economics"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree in Tech, Marketing, Business, or Economics", "Interest in telecoms & digital finance"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "MTN Zambia Official Site", url: "https://www.mtn.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 100,
  },
  {
    id: "prog-airtel",
    slug: "airtel-zambia-graduate-trainee",
    title: "Graduate Trainee Programme",
    programmeType: "graduate_trainee",
    summary:
      "Telecoms graduate track combining technical network/IT excellence with commercial marketing, distribution, and mobile money operations.",
    organisation: { slug: "airtel-zambia", name: "Airtel Zambia", sector: "Telecoms & Tech", countryCode: "ZM", websiteUrl: "https://www.airtel.co.zm", logoInitials: "AT", brandColor: "#DC2626", isFeatured: false },
    eligibleDisciplineSlugs: ["information-technology", "software-engineering", "marketing", "business-admin", "mining-geology-ai"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree in Engineering, IT, Marketing, or Business", "Execution mindset under tight timelines"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "Airtel Zambia Official Site", url: "https://www.airtel.co.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 95,
  },
  {
    id: "prog-pwc",
    slug: "pwc-zambia-graduate-associate",
    title: "Graduate Associate Programme",
    programmeType: "entry_level",
    summary:
      "Professional services intake across Assurance, Tax, Deals/Advisory, and Risk/Technology consulting with structured case and partner interviews.",
    organisation: { slug: "pwc-zambia", name: "PwC Zambia", sector: "Audit & Advisory", countryCode: "ZM", websiteUrl: "https://www.pwc.com/zm", logoInitials: "PW", brandColor: "#C2410C", isFeatured: false },
    eligibleDisciplineSlugs: ["banking-finance", "economics", "business-admin", "information-technology", "software-engineering"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree with strong academic record", "Clear client communication and attention to detail"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "PwC Zambia Official Site", url: "https://www.pwc.com/zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 105,
  },
  {
    id: "prog-deloitte",
    slug: "deloitte-zambia-graduate-recruitment",
    title: "Graduate Recruitment Programme",
    programmeType: "graduate_trainee",
    summary:
      "Multidisciplinary graduate pathway spanning Audit & Assurance, Risk Advisory, Tax, Strategy, and Technology Consulting.",
    organisation: { slug: "deloitte-zambia", name: "Deloitte Zambia", sector: "Audit & Consulting", countryCode: "ZM", websiteUrl: "https://www.deloitte.com/za/en/about/offices/zambia.html", logoInitials: "DL", brandColor: "#3F6212", isFeatured: false },
    eligibleDisciplineSlugs: ["banking-finance", "business-admin", "economics", "information-technology", "software-engineering"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree in Accounting, Finance, Economics, Business, or Tech", "Structured analytical thinking"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "Deloitte Zambia Office", url: "https://www.deloitte.com/za/en/about/offices/zambia.html", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 105,
  },
  {
    id: "prog-ey",
    slug: "ey-zambia-graduate-programme",
    title: "Graduate Programme",
    programmeType: "graduate_trainee",
    summary:
      "Global assurance, tax, strategy, and technology consulting track designed around critical thinking, ethics, and data fluency.",
    organisation: { slug: "ey-zambia", name: "EY Zambia", sector: "Audit & Consulting", countryCode: "ZM", websiteUrl: "https://www.ey.com/en_zm", logoInitials: "EY", brandColor: "#334155", isFeatured: false },
    eligibleDisciplineSlugs: ["banking-finance", "economics", "business-admin", "information-technology", "software-engineering"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree", "Data literacy, integrity, and client service mindset"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "EY Zambia Official Site", url: "https://www.ey.com/en_zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 100,
  },
  {
    id: "prog-zesco",
    slug: "zesco-graduate-trainee",
    title: "Graduate Engineer & Management Trainee Programme",
    programmeType: "graduate_trainee",
    summary:
      "National power utility trainee pathway spanning engineering, IT systems, finance, economics, and commercial operations.",
    organisation: { slug: "zesco", name: "ZESCO Limited", sector: "Energy & Utilities", countryCode: "ZM", websiteUrl: "https://www.zesco.co.zm", logoInitials: "ZE", brandColor: "#047857", isFeatured: false },
    eligibleDisciplineSlugs: ["mining-geology-ai", "information-technology", "software-engineering", "economics", "banking-finance", "business-admin"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree in Engineering, IT, Finance, Economics, or Business", "Safety awareness and public-service commitment"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "ZESCO Official Site", url: "https://www.zesco.co.zm", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 100,
  },
  {
    id: "prog-zambian-breweries",
    slug: "zambian-breweries-gmt",
    title: "Global Management Trainee (GMT) Programme",
    programmeType: "graduate_trainee",
    summary:
      "High-ownership AB InBev leadership track rotating across Commercial/Marketing, Supply Chain, Logistics, People, and Finance.",
    organisation: { slug: "zambian-breweries", name: "Zambian Breweries (AB InBev)", sector: "FMCG & Supply Chain", countryCode: "ZM", websiteUrl: "https://www.zambianbreweriesplc.com", logoInitials: "ZB", brandColor: "#7F1D1D", isFeatured: false },
    eligibleDisciplineSlugs: ["business-admin", "marketing", "economics", "banking-finance", "information-technology"],
    countryCode: "ZM", currencyCode: "ZMW", status: "evergreen", closesAt: null,
    aiWritingPolicy: "feedback_only",
    aiPolicyNotes: "We found no published rule about AI. Check the advert, and write in your own words.",
    funnelMetrics: {},
    eligibilitySummary: ["Bachelor's Degree in any discipline", "Mobility across operations, leadership drive & KPI focus"],
    stages: DEFAULT_STANDARD_STAGES,
    requirements: DEFAULT_DOCS,
    sources: [{ title: "Zambian Breweries Official Site", url: "https://www.zambianbreweriesplc.com", sourceType: "corporate_site", verifiedAt: "2026-12-30" }],
    isFeatured: false, isFlagship: false, lastVerifiedAt: "2026-12-30", estimatedMinutes: 110,
  },
];

export const TOTAL_LEARNING_LESSONS_COUNT = SEED_LEARNING_MODULES.reduce(
  (sum, mod) => sum + mod.lessons.length,
  0
);
