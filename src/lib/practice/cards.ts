export interface Card {
  id: string;
  front: string;
  back: string;
  source?: string;
}

export interface Deck {
  id: string;
  name: string;
  disciplines: string[];
  note: string;
  cards: Card[];
}

export const DECKS: Deck[] = [
  {
    "id": "mw",
    "name": "Mining words",
    "disciplines": [
      "mining-geology-ai",
      "software-engineering"
    ],
    "note": "",
    "cards": [
      {
        "id": "mw-1",
        "front": "Grade",
        "back": "How much metal is in the rock. 3% copper means 30 kg in every tonne."
      },
      {
        "id": "mw-2",
        "front": "Ore",
        "back": "Rock that can be mined for a profit. It changes with price and cost."
      },
      {
        "id": "mw-3",
        "front": "Collar",
        "back": "The point at the surface where a drill hole starts."
      },
      {
        "id": "mw-4",
        "front": "Dip and azimuth",
        "back": "Dip is how steeply a hole points. Azimuth is its compass direction, from 0 to 360 degrees."
      },
      {
        "id": "mw-5",
        "front": "Assay",
        "back": "A laboratory test of how much metal is in a sample."
      },
      {
        "id": "mw-6",
        "front": "Cut-off grade",
        "back": "The lowest grade counted as worth it. Below it, rock is treated as waste."
      },
      {
        "id": "mw-7",
        "front": "Intercept",
        "back": "A length of a drill hole with good enough grade, such as 12 m at 2.4% copper."
      },
      {
        "id": "mw-8",
        "front": "Core",
        "back": "The cylinder of rock a drill brings up. Geologists study and sample it."
      },
      {
        "id": "mw-9",
        "front": "Resource",
        "back": "An estimate of the metal in the ground that could reasonably be mined one day."
      },
      {
        "id": "mw-10",
        "front": "Reserve",
        "back": "The part of a resource shown to be worth mining, after costs and engineering are studied."
      },
      {
        "id": "mw-11",
        "front": "Geophysics",
        "back": "Measuring gravity, magnetism or electricity to learn about rock without digging."
      },
      {
        "id": "mw-12",
        "front": "Geochemistry",
        "back": "Testing soil, water or rock for traces that hint at metal nearby."
      }
    ]
  },
  {
    "id": "kb",
    "name": "KoBold Metals",
    "disciplines": [
      "mining-geology-ai",
      "software-engineering",
      "information-technology",
      "economics"
    ],
    "note": "Checked on 30 December 2026. Look for newer news before your interview.",
    "cards": [
      {
        "id": "kb-1",
        "front": "What is Mingomba?",
        "back": "KoBold’s copper project in Chililabombwe, on the Copperbelt, with ZCCM-IH as partner. Work on the project began in late 2022.",
        "source": "https://koboldmetals.com/2026/05/21/breaking-ground-at-mingomba-a-new-chapter-for-the-copperbelt/"
      },
      {
        "id": "kb-2",
        "front": "What happened on 29 April 2026?",
        "back": "KoBold and ZCCM-IH broke ground for the planned shaft at Mingomba.",
        "source": "https://koboldmetals.com/2026/05/21/breaking-ground-at-mingomba-a-new-chapter-for-the-copperbelt/"
      },
      {
        "id": "kb-3",
        "front": "How much copper is Mingomba planned to produce?",
        "back": "About 300,000 tonnes a year, with the first in the early 2030s.",
        "source": "https://koboldmetals.com/2026/05/21/breaking-ground-at-mingomba-a-new-chapter-for-the-copperbelt/"
      },
      {
        "id": "kb-4",
        "front": "How big is the investment?",
        "back": "KoBold says more than $2 billion.",
        "source": "https://koboldmetals.com/2026/05/21/breaking-ground-at-mingomba-a-new-chapter-for-the-copperbelt/"
      },
      {
        "id": "kb-5",
        "front": "When is shaft sinking expected to start?",
        "back": "Early 2027, reported in March 2026. Check for newer news before your interview.",
        "source": "https://news.metal.com/newscontent/103817139-KoBold-Metals-Begins-Development-of-Mingomba-Copper-Project-in-Zambia-Targets-Early-2030s-Production"
      },
      {
        "id": "kb-6",
        "front": "Who leads KoBold, and who leads it in Africa?",
        "back": "Dr. Kurt House is global CEO. Mfikeyi Makayi is CEO of KoBold Africa.",
        "source": "https://koboldmetals.com/2026/05/21/breaking-ground-at-mingomba-a-new-chapter-for-the-copperbelt/"
      },
      {
        "id": "kb-7",
        "front": "What does “AI and HI” mean at KoBold?",
        "back": "Artificial intelligence working with human intelligence. Geologists stay part of the decision.",
        "source": "https://koboldmetals.com/2026/05/21/breaking-ground-at-mingomba-a-new-chapter-for-the-copperbelt/"
      },
      {
        "id": "kb-8",
        "front": "What do KoBold’s software engineers do?",
        "back": "They work closely with geologists and data scientists, and make exploration data easy to use.",
        "source": "https://job-boards.greenhouse.io/koboldmetals/jobs/4510145005"
      }
    ]
  },
  {
    "id": "sw",
    "name": "Software words",
    "disciplines": [
      "software-engineering",
      "information-technology"
    ],
    "note": "",
    "cards": [
      {
        "id": "sw-1",
        "front": "API",
        "back": "A set of requests one program may send to another, and the answers it will get."
      },
      {
        "id": "sw-2",
        "front": "Idempotent",
        "back": "Doing it twice has the same effect as doing it once. Important for payments."
      },
      {
        "id": "sw-3",
        "front": "Index (database)",
        "back": "An extra sorted copy of a column. Reads get faster, and writes get a little slower."
      },
      {
        "id": "sw-4",
        "front": "401 and 403",
        "back": "401: I don’t know who you are. 403: I know who you are, and you may not do this."
      },
      {
        "id": "sw-5",
        "front": "Race condition",
        "back": "The result depends on which of two things happens first."
      },
      {
        "id": "sw-6",
        "front": "Big-O",
        "back": "How the work grows as the data grows. O(n) doubles when the data doubles."
      },
      {
        "id": "sw-7",
        "front": "Regression",
        "back": "Something that worked before and broke after a change."
      },
      {
        "id": "sw-8",
        "front": "Least privilege",
        "back": "Give each person or program only the access it needs."
      },
      {
        "id": "sw-9",
        "front": "Cache",
        "back": "A saved copy that avoids doing slow work again. It can go out of date."
      },
      {
        "id": "sw-10",
        "front": "Latency",
        "back": "How long you wait for one answer. Throughput is how many answers per second."
      }
    ]
  },
  {
    "id": "bk",
    "name": "Banking words",
    "disciplines": [
      "banking-finance",
      "economics",
      "business-admin"
    ],
    "note": "",
    "cards": [
      {
        "id": "bk-1",
        "front": "KYC",
        "back": "Know Your Customer: checking who someone is before serving them."
      },
      {
        "id": "bk-2",
        "front": "AML",
        "back": "Anti-money laundering: spotting and reporting money that may come from crime."
      },
      {
        "id": "bk-3",
        "front": "DSCR",
        "back": "Debt service coverage ratio: cash available divided by repayments due. Below 1 means the cash does not cover them."
      },
      {
        "id": "bk-4",
        "front": "Working capital",
        "back": "Current assets minus current liabilities. The money that keeps daily business moving."
      },
      {
        "id": "bk-5",
        "front": "Collateral",
        "back": "Something of value the bank can claim if a loan is not repaid."
      },
      {
        "id": "bk-6",
        "front": "Non-performing loan",
        "back": "A loan where repayments have stopped, usually for 90 days or more."
      },
      {
        "id": "bk-7",
        "front": "Liquidity",
        "back": "How quickly something can become cash without losing value."
      },
      {
        "id": "bk-8",
        "front": "The 5 Cs of credit",
        "back": "Character, capacity, capital, collateral and conditions."
      },
      {
        "id": "bk-9",
        "front": "Net interest margin",
        "back": "What a bank earns on loans, minus what it pays on deposits, as a share of its earning assets."
      },
      {
        "id": "bk-10",
        "front": "Accrual",
        "back": "Recording income or cost when it happens, not when cash moves."
      }
    ]
  },
  {
    "id": "bz",
    "name": "Business words",
    "disciplines": [
      "business-admin",
      "marketing",
      "economics"
    ],
    "note": "",
    "cards": [
      {
        "id": "bz-1",
        "front": "Contribution margin",
        "back": "What one sale leaves over after its own variable costs."
      },
      {
        "id": "bz-2",
        "front": "Break-even",
        "back": "The sales level where profit is exactly zero."
      },
      {
        "id": "bz-3",
        "front": "CAC",
        "back": "Customer acquisition cost: spending on winning customers, divided by customers won."
      },
      {
        "id": "bz-4",
        "front": "LTV",
        "back": "Lifetime value: the margin a customer brings for as long as they stay."
      },
      {
        "id": "bz-5",
        "front": "Conversion rate",
        "back": "The share of people who take the next step."
      },
      {
        "id": "bz-6",
        "front": "Segment",
        "back": "A group of customers with similar needs, reached in a similar way."
      },
      {
        "id": "bz-7",
        "front": "KPI",
        "back": "A number a team agrees to be judged on."
      },
      {
        "id": "bz-8",
        "front": "Elasticity",
        "back": "How strongly demand reacts when the price changes."
      },
      {
        "id": "bz-9",
        "front": "NPV",
        "back": "Net present value: future cash in today’s money, minus what you invest."
      },
      {
        "id": "bz-10",
        "front": "Opportunity cost",
        "back": "What you give up by choosing one option over the next best."
      }
    ]
  }
];
