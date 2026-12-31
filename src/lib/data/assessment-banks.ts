export interface AssessmentItemDef {
  id: string;
  itemType: "mcq" | "sjt_best_worst" | "short_response" | "essay_prompt";
  prompt: string;
  stimulus?: string;
  options?: string[];
  correctIndex?: number;
  bestIndex?: number;
  worstIndex?: number;
  rubricKeywords?: string[];
  explanation: string;
  competencyTags: string[];
  maxScore: number;
}

export interface AssessmentBankDef {
  slug: string;
  title: string;
  category: "aptitude" | "psychometric_sjt" | "technical" | "essay";
  domain: string;
  disciplineSlug?: string;
  programmeSlug?: string;
  difficultyTier: "foundation" | "graduate" | "competitive";
  timeLimitSeconds: number;
  targetPaceSecondsPerItem: number;
  benchmarkPct: number;
  benchmarkLabel: string;
  description: string;
  items: AssessmentItemDef[];
}

export const ASSESSMENT_BANKS: AssessmentBankDef[] = [
  // ===================== APTITUDE ACADEMY =====================
  {
    slug: "aptitude-numerical",
    title: "Numerical reasoning",
    category: "aptitude",
    domain: "numerical",
    programmeSlug: "idc-2027-junior-analyst",
    difficultyTier: "competitive",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 100,
    benchmarkPct: 75,
    benchmarkLabel: "our practice target",
    description:
      "Percentages, ratios, exchange rates, growth and profit.",
    items: [
      {
        id: "num-1",
        itemType: "mcq",
        prompt:
          "For one programme, 500 people applied and 136 were shortlisted for aptitude testing. What percentage reached the aptitude stage?",
        options: ["22.4%", "25.0%", "27.2%", "31.6%"],
        correctIndex: 2,
        explanation: "136 ÷ 500 = 0.272 = 27.2%.",
        competencyTags: ["numerical", "percentages"],
        maxScore: 1,
      },
      {
        id: "num-2",
        itemType: "mcq",
        prompt:
          "A Lusaka SME grows monthly revenue from ZMW 240,000 to ZMW 300,000 while costs rise from ZMW 190,000 to ZMW 225,000. By how much did monthly profit grow in percentage terms?",
        options: ["25%", "40%", "50%", "60%"],
        correctIndex: 2,
        explanation:
          "Old profit = 240k − 190k = 50k. New profit = 300k − 225k = 75k. Growth = (75k − 50k) ÷ 50k = 50%.",
        competencyTags: ["numerical", "profitability"],
        maxScore: 1,
      },
      {
        id: "num-3",
        itemType: "mcq",
        prompt:
          "An importer pays USD 12,000 for machinery. If the exchange rate moves from ZMW 25.00/USD to ZMW 27.50/USD, how much additional kwacha is required?",
        options: ["ZMW 24,000", "ZMW 30,000", "ZMW 32,500", "ZMW 36,000"],
        correctIndex: 1,
        explanation: "Rate increase = ZMW 2.50/USD × 12,000 = ZMW 30,000.",
        competencyTags: ["numerical", "fx"],
        maxScore: 1,
      },
      {
        id: "num-4",
        itemType: "mcq",
        prompt:
          "Three branches process 40%, 35%, and 25% of daily transactions. Total volume is 1,600. How many transactions does the smallest branch handle?",
        options: ["320", "400", "560", "640"],
        correctIndex: 1,
        explanation: "25% of 1,600 = 1,600 ÷ 4 = 400 transactions.",
        competencyTags: ["numerical", "ratios"],
        maxScore: 1,
      },
      {
        id: "num-5",
        itemType: "mcq",
        prompt:
          "An investment returns 15% per year compounded for 2 years on an initial ZMW 100,000. What is the final value?",
        options: ["ZMW 125,000", "ZMW 130,000", "ZMW 132,250", "ZMW 135,000"],
        correctIndex: 2,
        explanation: "100,000 × 1.15 × 1.15 = 100,000 × 1.3225 = ZMW 132,250.",
        competencyTags: ["numerical", "compounding"],
        maxScore: 1,
      },
      {
        id: "num-6",
        itemType: "mcq",
        prompt:
          "Out of 80 loans in a portfolio, 6 are overdue. If 2 of the overdue loans are recovered and 1 new loan defaults, what is the new overdue rate?",
        options: ["5.00%", "6.25%", "7.50%", "8.75%"],
        correctIndex: 1,
        explanation: "New overdue = 6 − 2 + 1 = 5. Rate = 5 ÷ 80 = 0.0625 = 6.25%.",
        competencyTags: ["numerical", "risk"],
        maxScore: 1,
      },
    ],
  },
  {
    slug: "aptitude-verbal",
    title: "Verbal reasoning",
    category: "aptitude",
    domain: "verbal",
    difficultyTier: "graduate",
    timeLimitSeconds: 480,
    targetPaceSecondsPerItem: 95,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description:
      "Tell facts from assumptions, and spot weak arguments.",
    items: [
      {
        id: "ver-1",
        itemType: "mcq",
        stimulus:
          "Passage: 'Over the past three quarters, mobile-money agent deposits in rural districts grew by 28%, while branch cash withdrawals fell by 9%. Management concludes that rural customers no longer value physical banking branches.'",
        prompt: "Which statement best describes the flaw in management's conclusion?",
        options: [
          "The bank must keep every branch open whatever its costs.",
          "Lower withdrawals do not show that people need branches less for other services.",
          "Mobile money deposits must be counted as branch withdrawals.",
          "Three quarters of figures can never be compared with each other.",
        ],
        correctIndex: 1,
        explanation:
          "Fewer cash withdrawals shows channel shift for one transaction type, not absence of value for other branch services.",
        competencyTags: ["verbal", "critical-reasoning"],
        maxScore: 1,
      },
      {
        id: "ver-2",
        itemType: "mcq",
        stimulus:
          "Passage: 'All graduate trainees must complete compliance training within 30 days. Mwila passed compliance training on day 18.'",
        prompt: "Based strictly on the passage, which statement MUST be true?",
        options: [
          "Mwila is a graduate trainee, since only trainees take the course.",
          "If Mwila is a graduate trainee, the 30-day limit was met.",
          "Mwila was the first of the new trainees to finish.",
          "Every trainee needs about 18 days to finish the course.",
        ],
        correctIndex: 1,
        explanation:
          "Non-trainees might also pass compliance, so we cannot assume Mwila is a trainee — only that day 18 satisfies the 30-day rule if so.",
        competencyTags: ["verbal", "deduction"],
        maxScore: 1,
      },
      {
        id: "ver-3",
        itemType: "mcq",
        stimulus:
          "Passage: 'Pilot teams that adopted automated reconciliation reduced month-end errors by 42% and saved 11 staff hours per cycle.'",
        prompt: "Which action is most strongly supported as a next step?",
        options: [
          "Move every team to the new system by the end of the month.",
          "Extend the pilot to more teams, and track errors and training costs.",
          "Stop checking the month-end figures, since errors have fallen.",
          "End the pilot, because a small group cannot show anything useful.",
        ],
        correctIndex: 1,
        explanation:
          "Measured pilot gains justify controlled expansion with monitoring of both outcomes and adoption cost.",
        competencyTags: ["verbal", "judgement"],
        maxScore: 1,
      },
      {
        id: "ver-4",
        itemType: "mcq",
        prompt: "Choose the sentence with the clearest executive tone for a client memo:",
        options: [
          "Due to various unforeseen issues, the delivery you are expecting might possibly be a little later than planned.",
          "Delivery moves from Tuesday to Thursday because of customs. We will confirm dispatch by 09:00 on Wednesday.",
          "We are really sorry, but customs has caused problems again and there is nothing that we can do about it.",
          "Please note that delays are outside our control and that we accept no responsibility for the late delivery.",
        ],
        correctIndex: 1,
        explanation:
          "Executive communication states the revised timeline, clear cause, and next update commitment.",
        competencyTags: ["verbal", "communication"],
        maxScore: 1,
      },
      {
        id: "ver-5",
        itemType: "mcq",
        prompt:
          "If 'increasing ad spend always increases profit' is FALSE, which statement must be true?",
        options: [
          "Increasing ad spend never increases profit.",
          "At least once, increasing ad spend does not increase profit.",
          "Increasing ad spend always decreases profit.",
          "Profit depends on something other than ad spend.",
        ],
        correctIndex: 1,
        explanation:
          "The logical negation of 'always' is 'at least one counterexample exists'.",
        competencyTags: ["verbal", "logic"],
        maxScore: 1,
      },
    ],
  },
  {
    slug: "aptitude-logical",
    title: "Logical reasoning",
    category: "aptitude",
    domain: "logical",
    difficultyTier: "graduate",
    timeLimitSeconds: 480,
    targetPaceSecondsPerItem: 95,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description:
      "Number patterns, if-then rules, ordering and sets.",
    items: [
      {
        id: "log-1",
        itemType: "mcq",
        prompt: "What comes next in the sequence: 3, 6, 12, 21, 33, __?",
        options: ["45", "48", "51", "54"],
        correctIndex: 1,
        explanation: "Differences increase by +3 each time: +3, +6, +9, +12, so next is +15 → 33 + 15 = 48.",
        competencyTags: ["logical", "sequences"],
        maxScore: 1,
      },
      {
        id: "log-2",
        itemType: "mcq",
        prompt:
          "If the server is down, the dashboard shows 'Offline'. Today the dashboard does NOT show 'Offline'. What follows?",
        options: [
          "The server is definitely upgraded.",
          "The server is not down.",
          "Users have no internet.",
          "The database is empty.",
        ],
        correctIndex: 1,
        explanation: "If A always leads to B, and B has not happened, then A has not happened either.",
        competencyTags: ["logical", "conditionals"],
        maxScore: 1,
      },
      {
        id: "log-3",
        itemType: "mcq",
        prompt:
          "Five interviews (A, B, C, D, E) run sequentially. A is before B. C is immediately after D. E is first. B is not last. Who must be last?",
        options: ["A", "B", "C", "D"],
        correctIndex: 2,
        explanation: "E is 1st. Remaining: A before B, and D-C block. Since B cannot be last, order is E, A, B, D, C.",
        competencyTags: ["logical", "ordering"],
        maxScore: 1,
      },
      {
        id: "log-4",
        itemType: "mcq",
        prompt: "What number completes the pattern: 2, 5, 11, 23, 47, __?",
        options: ["89", "91", "95", "99"],
        correctIndex: 2,
        explanation: "Rule: multiply by 2 and add 1 → 47 × 2 + 1 = 95.",
        competencyTags: ["logical", "sequences"],
        maxScore: 1,
      },
      {
        id: "log-5",
        itemType: "mcq",
        prompt:
          "A team has 40 analysts. 26 know Excel, 18 know SQL, and 10 know both. How many know NEITHER?",
        options: ["4", "6", "8", "12"],
        correctIndex: 1,
        explanation: "Union = 26 + 18 − 10 = 34. Neither = 40 − 34 = 6.",
        competencyTags: ["logical", "sets"],
        maxScore: 1,
      },
    ],
  },

  // ===================== PSYCHOMETRIC LAB (SJTs) =====================
  {
    slug: "sjt-banking-compliance",
    title: "Banking and teamwork",
    category: "psychometric_sjt",
    domain: "sjt",
    disciplineSlug: "banking-finance",
    programmeSlug: "access-bank-zambia-eltp",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description:
      "Choose the best and worst response to pressure from clients, teams and rules.",
    items: [
      {
        id: "sjt-b1",
        itemType: "sjt_best_worst",
        prompt:
          "A high-value corporate client asks you to process an urgent transfer before submitting updated KYC verification documents, saying a senior manager usually waives it.",
        options: [
          "Pause the transfer, politely explain the regulatory requirement, and escalate through the compliance team with documented proof.",
          "Process the transfer immediately to protect the relationship and ask for documents next week.",
          "Tell the client angrily to stop wasting your time.",
          "Ask a junior colleague to approve it under their login instead.",
        ],
        bestIndex: 0,
        worstIndex: 3,
        explanation:
          "Escalating calmly while holding the KYC boundary protects both client trust and regulatory integrity. Sharing logins/shifting liability is the worst breach.",
        competencyTags: ["Integrity", "Compliance"],
        maxScore: 2,
      },
      {
        id: "sjt-b2",
        itemType: "sjt_best_worst",
        prompt:
          "During an Open Day group case, one vocal teammate dominates the discussion and dismisses a quieter member's data insight.",
        options: [
          "Stay silent so you don't create tension.",
          "Acknowledge the vocal member's point, then invite the quieter teammate to walk through the numbers and weigh both options against the brief.",
          "Interrupt sharply and argue with the vocal member for the rest of the session.",
          "Abandon the group and write a separate solution.",
        ],
        bestIndex: 1,
        worstIndex: 3,
        explanation:
          "Open Day assessors reward inclusive leadership that anchors conflict in evidence and keeps the team aligned.",
        competencyTags: ["Collaboration", "Leadership"],
        maxScore: 2,
      },
      {
        id: "sjt-b3",
        itemType: "sjt_best_worst",
        prompt:
          "You spot a small rounding discrepancy in a branch summary report 20 minutes before sending it to the Head of Operations.",
        options: [
          "Ignore it because it looks minor.",
          "Flag it immediately, trace the source formula, correct it, and verify totals before sending with a brief note if any prior figure changes.",
          "Blame the colleague who entered the raw sheet in a group email.",
          "Delay sending indefinitely without telling anyone.",
        ],
        bestIndex: 1,
        worstIndex: 0,
        explanation:
          "Small errors erode executive trust and can mask bigger formula defects; transparent verification protects data integrity.",
        competencyTags: ["Analytical Rigour", "Ownership"],
        maxScore: 2,
      },
      {
        id: "sjt-b4",
        itemType: "sjt_best_worst",
        prompt:
          "An upset customer complains loudly in a busy banking hall that mobile banking deducted funds twice.",
        options: [
          "Move the customer to a calm counter, empathise, log the reference ID, verify reversal status, and give a clear resolution timeline.",
          "Tell them it's probably their phone and walk away.",
          "Promise a cash refund from your drawer immediately.",
          "Mute their complaint until closing time.",
        ],
        bestIndex: 0,
        worstIndex: 1,
        explanation:
          "Structured de-escalation protects both customer confidence and internal cash-control rules.",
        competencyTags: ["Resilience", "Customer Focus"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "sjt-investment-ethics",
    title: "Investment ethics",
    category: "psychometric_sjt",
    domain: "sjt",
    disciplineSlug: "economics",
    programmeSlug: "idc-2027-junior-analyst",
    difficultyTier: "competitive",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 72,
    benchmarkLabel: "our practice target",
    description:
      "Conflicts of interest, honest analysis and public money.",
    items: [
      {
        id: "sjt-i1",
        itemType: "sjt_best_worst",
        prompt:
          "Your model shows a proposed project only breaks even under optimistic assumptions. A sponsor urges you to 'smooth out' the downside scenario before committee review.",
        options: [
          "Keep the realistic downside visible, clearly label assumptions, and present mitigation levers alongside base and optimistic cases.",
          "Delete the downside tab so the slide deck looks cleaner.",
          "Leak the model publicly on social media.",
          "Leave the team without completing the memo.",
        ],
        bestIndex: 0,
        worstIndex: 1,
        explanation:
          "Fiduciary duty requires transparent presentation of risks and sensitivities so committees allocate capital responsibly.",
        competencyTags: ["Integrity", "Analytical Rigour"],
        maxScore: 2,
      },
      {
        id: "sjt-i2",
        itemType: "sjt_best_worst",
        prompt:
          "You realise a relative owns shares in a supplier bidding on a portfolio company tender you are reviewing.",
        options: [
          "Disclose the potential conflict immediately in writing and recuse yourself from evaluating that bid.",
          "Say nothing because you think you can stay fair.",
          "Secretly share competitor pricing with your relative.",
          "Approve the bid quickly before anyone notices.",
        ],
        bestIndex: 0,
        worstIndex: 2,
        explanation:
          "Even perceived conflicts must be disclosed proactively; confidential tender leaks are severe misconduct.",
        competencyTags: ["Integrity", "Governance"],
        maxScore: 2,
      },
      {
        id: "sjt-i3",
        itemType: "sjt_best_worst",
        prompt:
          "You are assigned an unfamiliar agricultural value chain analysis due in 48 hours.",
        options: [
          "Scope the key questions quickly, pull verified local stats, interview an internal sector lead, and flag remaining data gaps clearly in your brief.",
          "Guess numbers so every chart looks full.",
          "Wait until the deadline to ask what the task means.",
          "Copy an unrelated foreign report verbatim.",
        ],
        bestIndex: 0,
        worstIndex: 1,
        explanation:
          "Resourcefulness combined with explicit transparency on data limits demonstrates junior-analyst maturity.",
        competencyTags: ["Initiative", "Analytical Rigour"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "sjt-workplace-engineering",
    title: "Safety and honesty at work",
    category: "psychometric_sjt",
    domain: "sjt",
    disciplineSlug: "mining-geology-ai",
    programmeSlug: "kobold-metals-2027-internship",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 72,
    benchmarkLabel: "our practice target",
    description:
      "Unsafe work, bad results and being challenged by a senior.",
    items: [
      {
        id: "sjt-e1",
        itemType: "sjt_best_worst",
        prompt:
          "An AI model you built dropped from 91% validation accuracy to 62% after switching to a spatial block split right before a sprint demo.",
        options: [
          "Present the honest 62% result, explain the spatial leakage you caught, and propose next steps to improve real-world generalisation.",
          "Revert to the leaky random split just so stakeholders stay impressed.",
          "Delete the evaluation script.",
          "Cancel the demo with zero notice.",
        ],
        bestIndex: 0,
        worstIndex: 1,
        explanation:
          "Scientific and engineering honesty saves real capital; hiding leakage creates catastrophic downstream failures.",
        competencyTags: ["Integrity", "Analytical Rigour"],
        maxScore: 2,
      },
      {
        id: "sjt-e2",
        itemType: "sjt_best_worst",
        prompt:
          "During a field site visit you notice a contractor bypassing a standard PPE safety check to save ten minutes.",
        options: [
          "Speak up politely to stop the unsafe action immediately and inform the site safety supervisor.",
          "Ignore it because you are only an intern.",
          "Film it secretly and post it online.",
          "Join them to fit in with the crew.",
        ],
        bestIndex: 0,
        worstIndex: 3,
        explanation:
          "Safety-first cultures empower every team member — including interns — to stop unsafe work immediately.",
        competencyTags: ["Safety", "Ownership"],
        maxScore: 2,
      },
      {
        id: "sjt-e3",
        itemType: "sjt_best_worst",
        prompt:
          "A senior engineer challenges your technical assumption during a review meeting.",
        options: [
          "Listen closely, test the assumption against available data, acknowledge any valid gap, and document the updated decision.",
          "Get defensive and refuse to re-check your math.",
          "Agree blindly without verifying if the math still holds.",
          "Walk out of the review.",
        ],
        bestIndex: 0,
        worstIndex: 3,
        explanation:
          "Intellectual humility anchored in evidence leads to stronger technical solutions.",
        competencyTags: ["Adaptability", "Collaboration"],
        maxScore: 2,
      },
    ],
  },

  // ===================== TECHNICAL ASSESSMENT CENTRE (7 Tracks) =====================
  {
    slug: "tech-business-admin",
    title: "Business administration",
    category: "technical",
    domain: "business_admin",
    disciplineSlug: "business-admin",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description: "Break-even, useful measures and priorities.",
    items: [
      {
        id: "tba-1",
        itemType: "mcq",
        prompt:
          "Fixed monthly costs are ZMW 120,000. Unit price is ZMW 200 and variable cost is ZMW 120. What is break-even volume?",
        options: ["600 units", "1,000 units", "1,500 units", "2,000 units"],
        correctIndex: 2,
        explanation: "Contribution margin = 200 − 120 = ZMW 80. 120,000 ÷ 80 = 1,500 units.",
        competencyTags: ["unit-economics"],
        maxScore: 1,
      },
      {
        id: "tba-2",
        itemType: "mcq",
        prompt:
          "Which KPI best diagnoses why revenue is flat even though lead volume doubled?",
        options: ["Office electricity bill", "Lead-to-customer conversion rate", "Total headcount", "Email font size"],
        correctIndex: 1,
        explanation: "Flat revenue despite doubled leads pinpoints a drop in conversion rate or average deal value.",
        competencyTags: ["kpis"],
        maxScore: 1,
      },
      {
        id: "tba-3",
        itemType: "mcq",
        prompt:
          "When prioritizing competing initiatives with fixed staff, which framework compares value versus effort cleanly?",
        options: [
          "Impact and effort matrix",
          "First in, first out list",
          "Five whys analysis",
          "Cash flow statement",
        ],
        correctIndex: 0,
        explanation: "Impact vs. Effort highlights quick wins and prevents low-return distractions.",
        competencyTags: ["strategy"],
        maxScore: 1,
      },
      {
        id: "tba-4",
        itemType: "short_response",
        prompt:
          "A Zambian retail chain sees Lusaka store queues hurting repeat sales. Outline 3 prioritized actions and 1 metric you would track for 30 days.",
        rubricKeywords: ["staff", "peak", "metric", "wait", "time", "checkout", "conversion", "shift", "customer", "pilot"],
        explanation:
          "Strong responses pair immediate root-cause actions (peak-hour shifts, express lane, digital payment) with a concrete KPI like average wait time or abandoned baskets.",
        competencyTags: ["operations", "kpi-design"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "tech-information-technology",
    title: "Information technology",
    category: "technical",
    domain: "it",
    disciplineSlug: "information-technology",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description: "Networks, security, backups and handling an outage.",
    items: [
      {
        id: "tit-1",
        itemType: "mcq",
        prompt:
          "A branch can ping a server's IP address directly, but fails to load its domain URL. Which layer should you check first?",
        options: ["DNS name resolution", "Monitor brightness", "Mouse USB port", "Power cable"],
        correctIndex: 0,
        explanation: "IP reachability succeeds, so hostname-to-IP translation (DNS) is the prime suspect.",
        competencyTags: ["networking"],
        maxScore: 1,
      },
      {
        id: "tit-2",
        itemType: "mcq",
        prompt: "What does the Principle of Least Privilege require?",
        options: [
          "Give every employee admin rights to save time.",
          "Grant only the minimum permissions needed to perform a role.",
          "Share one service password across all apps.",
          "Disable logging for speed.",
        ],
        correctIndex: 1,
        explanation: "Least privilege limits blast radius if an account or token is compromised.",
        competencyTags: ["security"],
        maxScore: 1,
      },
      {
        id: "tit-3",
        itemType: "mcq",
        prompt: "Which backup test actually proves disaster-recovery readiness?",
        options: [
          "Checking each morning that the backup file exists and has a size",
          "Regularly restoring a backup to a separate machine and checking it",
          "Reading the provider’s promise that the cloud storage is reliable",
          "Making two copies of each backup on the same server every night",
        ],
        correctIndex: 1,
        explanation: "Untested backups often fail during real outages; restore drills verify RTO/RPO.",
        competencyTags: ["reliability"],
        maxScore: 1,
      },
      {
        id: "tit-4",
        itemType: "short_response",
        prompt:
          "A core banking portal goes down for 3 branch offices at 09:30. Walk through your first 15 minutes of triage and communication.",
        rubricKeywords: ["scope", "impact", "network", "dns", "log", "escalat", "status", "update", "eta", "workaround", "restore"],
        explanation:
          "Cover blast radius check, layered isolation (network/DNS/app/DB), stakeholder status update with ETA, and escalation/workaround.",
        competencyTags: ["incident-triage"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "tech-software-engineering",
    title: "Software engineering",
    category: "technical",
    domain: "software_engineering",
    disciplineSlug: "software-engineering",
    difficultyTier: "graduate",
    timeLimitSeconds: 720,
    targetPaceSecondsPerItem: 180,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description: "APIs, databases, speed and safe design.",
    items: [
      {
        id: "tsw-1",
        itemType: "mcq",
        prompt:
          "Which HTTP status code should an API return when an authenticated user attempts to modify another user's private document?",
        options: ["200 OK", "400 Bad Request", "401 Unauthorized", "403 Forbidden"],
        correctIndex: 3,
        explanation: "403 Forbidden denotes authenticated identity without authorization to access that resource.",
        competencyTags: ["rest", "security"],
        maxScore: 1,
      },
      {
        id: "tsw-2",
        itemType: "mcq",
        prompt: "What trade-off comes with adding indexes to a write-heavy Postgres table?",
        options: [
          "Every read slows down, because each index is searched in turn",
          "Every write slows down a little, because each index is updated too",
          "Foreign keys stop working on the columns that have an index",
          "Backups fail when a table has more indexes than columns",
        ],
        correctIndex: 1,
        explanation: "Indexes accelerate reads at the cost of extra disk/RAM and write amplification.",
        competencyTags: ["databases"],
        maxScore: 1,
      },
      {
        id: "tsw-3",
        itemType: "mcq",
        prompt:
          "Replacing nested loops for ID matching with a Hash Map typically improves time complexity from O(n²) to:",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctIndex: 2,
        explanation: "Building a map is O(n) and lookups average O(1), yielding O(n) total.",
        competencyTags: ["algorithms"],
        maxScore: 1,
      },
      {
        id: "tsw-4",
        itemType: "short_response",
        prompt:
          "Design a safe retry mechanism for a mobile-money payment webhook that might arrive twice from a telecom provider.",
        rubricKeywords: ["idempoten", "key", "unique", "transaction", "constraint", "duplicate", "queue", "backoff", "database", "atomic"],
        explanation:
          "Best answers center on idempotency keys + unique database constraints, atomic updates, and exponential backoff.",
        competencyTags: ["system-design", "reliability"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "tech-marketing",
    title: "Marketing",
    category: "technical",
    domain: "marketing",
    disciplineSlug: "marketing",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 70,
    benchmarkLabel: "our practice target",
    description: "Customer value, sign-up problems and campaign budgets.",
    items: [
      {
        id: "tmk-1",
        itemType: "mcq",
        prompt:
          "A campaign spends ZMW 40,000 and acquires 200 new customers who each generate ZMW 150 monthly gross margin for 6 months. What is the LTV:CAC ratio?",
        options: ["2.0:1", "3.5:1", "4.5:1", "6.0:1"],
        correctIndex: 2,
        explanation: "CAC = 40,000 ÷ 200 = ZMW 200. LTV = 150 × 6 = ZMW 900. Ratio = 900 ÷ 200 = 4.5:1.",
        competencyTags: ["unit-economics"],
        maxScore: 1,
      },
      {
        id: "tmk-2",
        itemType: "mcq",
        prompt:
          "Your digital campaign delivers high clicks (CTR 4.8%) but near-zero completed signups (0.2%). Where should you investigate first?",
        options: [
          "The page they land on and the sign-up form",
          "The number of people who see the advert",
          "The daily budget set for the advert",
          "The colours and wording of the advert",
        ],
        correctIndex: 0,
        explanation: "High CTR proves message hook works; poor conversion points directly to post-click UX or offer mismatch.",
        competencyTags: ["funnel"],
        maxScore: 1,
      },
      {
        id: "tmk-3",
        itemType: "mcq",
        prompt: "Why should LTV be calculated using gross margin instead of raw revenue?",
        options: [
          "Revenue leaves out what it costs to deliver the product",
          "Gross margin is always larger, so it flatters the result",
          "Revenue cannot be measured for a single customer",
          "Gross margin already includes the cost of adverts",
        ],
        correctIndex: 0,
        explanation: "Spending acquisition cash against revenue rather than margin can scale unprofitable customers.",
        competencyTags: ["finance-acumen"],
        maxScore: 1,
      },
      {
        id: "tmk-4",
        itemType: "short_response",
        prompt:
          "You have ZMW 50,000 to launch a youth banking account across Lusaka and Copperbelt campuses. Explain your channel split, message, and primary KPI.",
        rubricKeywords: ["segment", "campus", "digital", "activation", "cac", "retention", "channel", "budget", "measure", "cohort"],
        explanation:
          "Tie budget split to student habits (ambassadors + mobile social + QR onboarding) and track funded active accounts, not just impressions.",
        competencyTags: ["gtm", "campaign-design"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "tech-economics",
    title: "Economics",
    category: "technical",
    domain: "economics",
    disciplineSlug: "economics",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 72,
    benchmarkLabel: "our practice target",
    description: "Copper, the kwacha, inflation and project value.",
    items: [
      {
        id: "tec-1",
        itemType: "mcq",
        prompt:
          "If Zambia experiences a sharp copper price drop reducing FX inflows, which immediate pressure is most likely on inflation?",
        options: [
          "Deflation from stronger kwacha",
          "Imported inflation via kwacha depreciation",
          "Zero impact on fuel costs",
          "Automatic drop in food prices",
        ],
        correctIndex: 1,
        explanation: "Lower copper FX inflows tend to weaken the kwacha, raising local prices for imported fuel and goods.",
        competencyTags: ["macro", "zambia"],
        maxScore: 1,
      },
      {
        id: "tec-2",
        itemType: "mcq",
        prompt:
          "ZMW 1.2M received in 1 year at a 20% discount rate has a Present Value closest to:",
        options: ["ZMW 960,000", "ZMW 1,000,000", "ZMW 1,200,000", "ZMW 1,440,000"],
        correctIndex: 1,
        explanation: "PV = 1,200,000 ÷ 1.20 = ZMW 1,000,000.",
        competencyTags: ["npv"],
        maxScore: 1,
      },
      {
        id: "tec-3",
        itemType: "mcq",
        prompt: "A central bank raises its Monetary Policy Rate primarily to:",
        options: [
          "Make borrowing cheaper so that businesses invest more",
          "Slow down demand and keep expected inflation in check",
          "Raise money for the government to spend on services",
          "Weaken the currency so that exports become cheaper",
        ],
        correctIndex: 1,
        explanation: "Higher funding rates moderate credit growth and support currency/inflation stability.",
        competencyTags: ["monetary-policy"],
        maxScore: 1,
      },
      {
        id: "tec-4",
        itemType: "short_response",
        prompt:
          "Briefly explain two risks an IDC Junior Analyst should test in a sensitivity analysis for a solar power plant investment in Zambia.",
        rubricKeywords: ["tariff", "fx", "currency", "discount", "rate", "cost", "delay", "demand", "offtake", "downside", "npv"],
        explanation:
          "Strong analysts flag FX mismatch (USD debt vs ZMW tariffs), capex/construction delays, discount rate shifts, and offtaker credit risk.",
        competencyTags: ["project-appraisal"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "tech-banking-finance",
    title: "Banking and finance",
    category: "technical",
    domain: "banking_finance",
    disciplineSlug: "banking-finance",
    difficultyTier: "graduate",
    timeLimitSeconds: 600,
    targetPaceSecondsPerItem: 150,
    benchmarkPct: 72,
    benchmarkLabel: "our practice target",
    description: "Statements, credit, cash and compliance.",
    items: [
      {
        id: "tbf-1",
        itemType: "mcq",
        prompt:
          "Which of the 5 Cs of Credit directly evaluates whether operating cash flow covers loan repayments?",
        options: ["Collateral", "Capacity", "Character", "Conditions"],
        correctIndex: 1,
        explanation: "Capacity assesses debt-servicing ability from recurring cash flows (e.g., DSCR).",
        competencyTags: ["credit-risk"],
        maxScore: 1,
      },
      {
        id: "tbf-2",
        itemType: "mcq",
        prompt:
          "Where does Net Income enter to link profitability to actual cash movement?",
        options: [
          "The financing section of the cash flow statement",
          "The operating section of the cash flow statement",
          "The investing section of the cash flow statement",
          "The fixed assets section of the balance sheet",
        ],
        correctIndex: 1,
        explanation: "The indirect Cash Flow Statement begins with Net Income and adjusts non-cash items and working capital.",
        competencyTags: ["financial-statements"],
        maxScore: 1,
      },
      {
        id: "tbf-3",
        itemType: "mcq",
        prompt: "Why can a profitable SME still run out of cash?",
        options: [
          "Profit ignores when customers pay and when stock and loans are paid for",
          "Profit is worked out after owners have already taken their money out",
          "Profitable companies must keep their cash in a separate bank account",
          "Profit counts only cash sales and leaves out every sale made on credit",
        ],
        correctIndex: 0,
        explanation: "Working capital lock-up and heavy debt service can drain cash even when accounting profit is positive.",
        competencyTags: ["liquidity"],
        maxScore: 1,
      },
      {
        id: "tbf-4",
        itemType: "short_response",
        prompt:
          "A profitable Lusaka distributor requests a ZMW 2M working-capital loan. List 3 items you would verify before recommending approval.",
        rubricKeywords: ["cash", "flow", "dscr", "kyc", "aml", "statement", "receivable", "collateral", "repayment", "debt", "audit"],
        explanation:
          "Prioritize cash-flow statements & DSCR, aged receivables/inventory quality, existing debt, KYC/AML compliance, and enforceable collateral.",
        competencyTags: ["credit-judgement"],
        maxScore: 2,
      },
    ],
  },
  {
    slug: "tech-mining-geology-ai",
    title: "Mining, geology and AI",
    category: "technical",
    domain: "mining_ai",
    disciplineSlug: "mining-geology-ai",
    programmeSlug: "kobold-metals-2027-internship",
    difficultyTier: "competitive",
    timeLimitSeconds: 720,
    targetPaceSecondsPerItem: 180,
    benchmarkPct: 75,
    benchmarkLabel: "our practice target",
    description: "Uncertain data, sampling and the limits of AI.",
    items: [
      {
        id: "tma-1",
        itemType: "mcq",
        prompt:
          "Why should spatial block cross-validation replace random row splits on drill-hole assay datasets?",
        options: [
          "Random splits use too few holes to train a model well",
          "Random splits leak nearby, similar holes into the test set",
          "Random splits need every assay to have the same length",
          "Random splits always make a model look worse than it is",
        ],
        correctIndex: 1,
        explanation: "Adjacent drill holes share geology; random splits let models interpolate and overstate true greenfield accuracy.",
        competencyTags: ["ml-validation"],
        maxScore: 1,
      },
      {
        id: "tma-2",
        itemType: "mcq",
        prompt: "What does a high-confidence ML target score represent in mineral exploration?",
        options: [
          "An ore reserve that is ready to be mined for profit",
          "A ranked hypothesis to check with geology and drilling",
          "A measured copper grade at the point the model chose",
          "Proof that the assays used for training were correct",
        ],
        correctIndex: 1,
        explanation: "Models prioritize exploration hypotheses under uncertainty; only physical assays confirm mineralisation.",
        competencyTags: ["exploration"],
        maxScore: 1,
      },
      {
        id: "tma-3",
        itemType: "mcq",
        prompt:
          "Historical drilling is heavily clustered around known mines. What risk does this create for AI models?",
        options: [
          "The model will have too much data to train on",
          "Sampling bias that under-ranks unexplored areas",
          "Assays near old mines will always read too low",
          "The model will only find metals other than copper",
        ],
        correctIndex: 1,
        explanation: "Non-random sampling biases learned features toward heavily drilled settings.",
        competencyTags: ["data-bias"],
        maxScore: 1,
      },
      {
        id: "tma-4",
        itemType: "short_response",
        prompt:
          "Name two concrete limitations when applying machine learning to sparse Zambian geological datasets and how you would mitigate each.",
        rubricKeywords: ["sparse", "bias", "leakage", "spatial", "uncertainty", "missing", "validate", "drill", "domain", "expert", "assay"],
        explanation:
          "Address spatial autocorrelation, sampling bias, lab/coordinate noise, and small-sample overfitting paired with block CV and geologist review.",
        competencyTags: ["ai-limitations", "first-principles"],
        maxScore: 2,
      },
    ],
  },

  // ===================== ESSAY PRACTICE =====================
  {
    slug: "essay-access-bank-eltp",
    title: "Timed essay",
    category: "essay",
    domain: "essay",
    disciplineSlug: "banking-finance",
    programmeSlug: "access-bank-zambia-eltp",
    difficultyTier: "graduate",
    timeLimitSeconds: 1800,
    targetPaceSecondsPerItem: 1800,
    benchmarkPct: 75,
    benchmarkLabel: "our practice target",
    description:
      "One essay about banking in Zambia, in 30 minutes.",
    items: [
      {
        id: "ess-1",
        itemType: "essay_prompt",
        prompt:
          "Write a clear, structured response (200–500 words): How can commercial banks in Zambia expand digital financial inclusion for SMEs without compromising credit risk or customer protection?",
        rubricKeywords: ["inclusion", "sme", "risk", "kyc", "digital", "mobile", "data", "cost", "protection", "compliance", "credit", "literacy", "balance"],
        explanation:
          "Strong essays open with a clear thesis, balance commercial opportunity against KYC/credit risk, cite practical Zambian SME realities (mobile money, cash-flow scoring), and close with a concrete recommendation.",
        competencyTags: ["writing", "commercial-awareness"],
        maxScore: 4,
      },
    ],
  },
];

export function getAssessmentBankBySlug(slug: string): AssessmentBankDef | undefined {
  return ASSESSMENT_BANKS.find((b) => b.slug === slug);
}

export function getSanitizedBankForClient(bank: AssessmentBankDef) {
  return {
    slug: bank.slug,
    title: bank.title,
    category: bank.category,
    domain: bank.domain,
    disciplineSlug: bank.disciplineSlug,
    programmeSlug: bank.programmeSlug,
    difficultyTier: bank.difficultyTier,
    timeLimitSeconds: bank.timeLimitSeconds,
    targetPaceSecondsPerItem: bank.targetPaceSecondsPerItem,
    benchmarkPct: bank.benchmarkPct,
    benchmarkLabel: bank.benchmarkLabel,
    description: bank.description,
    items: bank.items.map((item) => ({
      id: item.id,
      itemType: item.itemType,
      prompt: item.prompt,
      stimulus: item.stimulus,
      options: item.options,
      competencyTags: item.competencyTags,
      maxScore: item.maxScore,
    })),
  };
}

/** What the test list shows. No questions or answers. */
export function bankCards(categories: AssessmentBankDef["category"][]) {
  return ASSESSMENT_BANKS.filter((b) => categories.includes(b.category)).map((b) => ({
    slug: b.slug,
    title: b.title,
    disciplineSlug: b.disciplineSlug,
    timeLimitSeconds: b.timeLimitSeconds,
    itemCount: b.items.length,
    benchmarkPct: b.benchmarkPct,
    description: b.description,
  }));
}
