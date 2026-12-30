export interface CodingTask {
  id: string;
  name: string;
  topic: "Basics" | "Business data" | "Drilling data";
  ask: string;
  start: string;
  /** [call, expected value], both in Python. */
  tests: Array<[string, string]>;
  hint: string;
  answer: string;
}

export const CODING_TASKS: CodingTask[] = [
  {
    "id": "count-words",
    "name": "Most common word",
    "topic": "Basics",
    "ask": "Return the most common word in the text, in lower case. Break ties by alphabet. Return None for empty text.",
    "start": "def common_word(text):\n    ",
    "tests": [
      [
        "common_word(\"Lusaka Ndola lusaka\")",
        "\"lusaka\""
      ],
      [
        "common_word(\"b a\")",
        "\"a\""
      ],
      [
        "common_word(\"  \")",
        "None"
      ]
    ],
    "hint": "Use split() and a dictionary of counts. Sort by (-count, word).",
    "answer": "def common_word(text):\n    counts = {}\n    for word in text.lower().split():\n        counts[word] = counts.get(word, 0) + 1\n    return min(counts, key=lambda w: (-counts[w], w)) if counts else None"
  },
  {
    "id": "branch-totals",
    "name": "Totals by branch",
    "topic": "Business data",
    "ask": "Each sale is (branch, amount). Return a dictionary with the total for each branch. Skip amounts that are None.",
    "start": "def branch_totals(sales):\n    ",
    "tests": [
      [
        "branch_totals([(\"Kitwe\", 50), (\"Lusaka\", 20), (\"Kitwe\", 30)])",
        "{\"Kitwe\": 80, \"Lusaka\": 20}"
      ],
      [
        "branch_totals([(\"Ndola\", None), (\"Ndola\", 5)])",
        "{\"Ndola\": 5}"
      ],
      [
        "branch_totals([])",
        "{}"
      ]
    ],
    "hint": "dict.get(key, 0) gives 0 the first time you see a branch.",
    "answer": "def branch_totals(sales):\n    totals = {}\n    for branch, amount in sales:\n        if amount is None:\n            continue\n        totals[branch] = totals.get(branch, 0) + amount\n    return totals"
  },
  {
    "id": "repeat-payments",
    "name": "Repeated payments",
    "topic": "Business data",
    "ask": "A provider may send the same payment twice. Each payment is (reference, amount). Keep the first of each reference, in order.",
    "start": "def unique_payments(payments):\n    ",
    "tests": [
      [
        "unique_payments([(\"A1\", 50), (\"B2\", 20), (\"A1\", 50)])",
        "[(\"A1\", 50), (\"B2\", 20)]"
      ],
      [
        "unique_payments([(\"C3\", 5), (\"D4\", 5)])",
        "[(\"C3\", 5), (\"D4\", 5)]"
      ],
      [
        "unique_payments([])",
        "[]"
      ]
    ],
    "hint": "Keep the references you have seen in a set. Two payments may share an amount.",
    "answer": "def unique_payments(payments):\n    seen, kept = set(), []\n    for reference, amount in payments:\n        if reference not in seen:\n            seen.add(reference)\n            kept.append((reference, amount))\n    return kept"
  },
  {
    "id": "break-even",
    "name": "Break-even units",
    "topic": "Business data",
    "ask": "Return the smallest whole number of units that covers the fixed costs. Return None if each sale leaves nothing over.",
    "start": "def break_even(fixed, price, cost):\n    ",
    "tests": [
      [
        "break_even(120000, 200, 120)",
        "1500"
      ],
      [
        "break_even(100, 9, 6)",
        "34"
      ],
      [
        "break_even(100, 5, 5)",
        "None"
      ],
      [
        "break_even(0, 9, 6)",
        "0"
      ]
    ],
    "hint": "Divide fixed costs by price minus cost, then round up. math.ceil helps.",
    "answer": "import math\n\ndef break_even(fixed, price, cost):\n    left_over = price - cost\n    if left_over <= 0:\n        return None\n    return math.ceil(fixed / left_over)"
  },
  {
    "id": "brackets",
    "name": "Matching brackets",
    "topic": "Basics",
    "ask": "Return True if every (, [ and { is closed by the right bracket in the right order. Ignore other characters.",
    "start": "def balanced(text):\n    ",
    "tests": [
      [
        "balanced(\"a(b[c])\")",
        "True"
      ],
      [
        "balanced(\"(]\")",
        "False"
      ],
      [
        "balanced(\"(\")",
        "False"
      ],
      [
        "balanced(\")\")",
        "False"
      ],
      [
        "balanced(\"\")",
        "True"
      ]
    ],
    "hint": "Push each opening bracket on a list. A closing bracket must match the last one you pushed.",
    "answer": "def balanced(text):\n    pairs = {\")\": \"(\", \"]\": \"[\", \"}\": \"{\"}\n    opened = []\n    for c in text:\n        if c in pairs.values():\n            opened.append(c)\n        elif c in pairs:\n            if not opened or opened.pop() != pairs[c]:\n                return False\n    return not opened"
  },
  {
    "id": "average-grade",
    "name": "Average grade",
    "topic": "Drilling data",
    "ask": "Each sample is (length, grade). Return the average grade weighted by length. Skip samples whose grade is None. Return None if nothing is left.",
    "start": "def average_grade(samples):\n    ",
    "tests": [
      [
        "average_grade([(1, 4), (3, 1)])",
        "1.75"
      ],
      [
        "average_grade([(2, 3), (5, None)])",
        "3"
      ],
      [
        "average_grade([(1, None)])",
        "None"
      ],
      [
        "average_grade([])",
        "None"
      ]
    ],
    "hint": "Add up length × grade and length separately. Test for None with “is None”, because a grade of 0 is real.",
    "answer": "def average_grade(samples):\n    metal = total = 0\n    for length, grade in samples:\n        if grade is None:\n            continue\n        metal += length * grade\n        total += length\n    return metal / total if total else None"
  },
  {
    "id": "tidy-names",
    "name": "Tidy hole names",
    "topic": "Drilling data",
    "ask": "Make “MG-01”, “mg 01” and “MG01” the same: capitals, letters and digits only.",
    "start": "def tidy(name):\n    ",
    "tests": [
      [
        "tidy(\"mg 01\")",
        "\"MG01\""
      ],
      [
        "tidy(\" MG-01 \")",
        "\"MG01\""
      ],
      [
        "tidy(\"\")",
        "\"\""
      ]
    ],
    "hint": "Strings have .isalnum() and .upper(). Join the characters you keep.",
    "answer": "def tidy(name):\n    return \"\".join(c for c in name if c.isalnum()).upper()"
  },
  {
    "id": "best-holes",
    "name": "Best holes",
    "topic": "Drilling data",
    "ask": "Each row is (hole, grade). Return the names of the n holes with the highest single grade, best first. Break ties by name.",
    "start": "def best_holes(rows, n):\n    ",
    "tests": [
      [
        "best_holes([(\"A\", 1), (\"B\", 3), (\"A\", 5)], 1)",
        "[\"A\"]"
      ],
      [
        "best_holes([(\"B\", 2), (\"A\", 2), (\"C\", 1)], 2)",
        "[\"A\", \"B\"]"
      ],
      [
        "best_holes([], 3)",
        "[]"
      ]
    ],
    "hint": "Keep the best grade for each hole in a dictionary. Sort by (-grade, name).",
    "answer": "def best_holes(rows, n):\n    best = {}\n    for hole, grade in rows:\n        if hole not in best or grade > best[hole]:\n            best[hole] = grade\n    return sorted(best, key=lambda h: (-best[h], h))[:n]"
  },
  {
    "id": "overlaps",
    "name": "Overlapping samples",
    "topic": "Drilling data",
    "ask": "Each sample is (start, end) in any order. Return True if any two overlap. Touching ends are fine.",
    "start": "def overlaps(samples):\n    ",
    "tests": [
      [
        "overlaps([(0, 2), (2, 4)])",
        "False"
      ],
      [
        "overlaps([(3, 5), (0, 4)])",
        "True"
      ],
      [
        "overlaps([(0, 10), (2, 3), (4, 5)])",
        "True"
      ],
      [
        "overlaps([])",
        "False"
      ]
    ],
    "hint": "Sort first. Then compare each start with the end before it.",
    "answer": "def overlaps(samples):\n    ordered = sorted(samples)\n    return any(b[0] < a[1] for a, b in zip(ordered, ordered[1:]))"
  },
  {
    "id": "gaps",
    "name": "Gaps in sampling",
    "topic": "Drilling data",
    "ask": "Each sample is (start, end), with no overlaps. Return the gaps from 0 to depth as (start, end).",
    "start": "def gaps(samples, depth):\n    ",
    "tests": [
      [
        "gaps([(0, 2), (5, 8)], 10)",
        "[(2, 5), (8, 10)]"
      ],
      [
        "gaps([], 4)",
        "[(0, 4)]"
      ],
      [
        "gaps([(2, 4), (0, 2)], 4)",
        "[]"
      ]
    ],
    "hint": "Walk down the sorted samples and remember how deep you have covered.",
    "answer": "def gaps(samples, depth):\n    found, covered = [], 0\n    for start, end in sorted(samples):\n        if start > covered:\n            found.append((covered, start))\n        covered = end\n    if covered < depth:\n        found.append((covered, depth))\n    return found"
  },
  {
    "id": "odd-values",
    "name": "Odd values",
    "topic": "Drilling data",
    "ask": "Return the numbers further than 5 times the median difference from the median. If that median difference is 0, return [].",
    "start": "from statistics import median\n\ndef odd_values(numbers):\n    ",
    "tests": [
      [
        "odd_values([1, 2, 2, 3, 50])",
        "[50]"
      ],
      [
        "odd_values([1, 2, 3, 4, 5])",
        "[]"
      ],
      [
        "odd_values([7, 7, 7, 7, 90])",
        "[]"
      ]
    ],
    "hint": "Find the median. Then find the median of the distances from it.",
    "answer": "from statistics import median\n\ndef odd_values(numbers):\n    middle = median(numbers)\n    usual = median(abs(n - middle) for n in numbers)\n    if usual == 0:\n        return []\n    return [n for n in numbers if abs(n - middle) > 5 * usual]"
  },
  {
    "id": "longest-run",
    "name": "Longest good run",
    "topic": "Drilling data",
    "ask": "Samples are 1 m each, from the top. Return the length of the longest run with every grade at or above the cut-off. None ends a run.",
    "start": "def longest_run(grades, cutoff):\n    ",
    "tests": [
      [
        "longest_run([1, 2, 0, 3, 3, 3], 1)",
        "3"
      ],
      [
        "longest_run([2, None, 2, 2], 2)",
        "2"
      ],
      [
        "longest_run([], 1)",
        "0"
      ],
      [
        "longest_run([0.1], 1)",
        "0"
      ]
    ],
    "hint": "Keep two numbers: the current run and the best so far.",
    "answer": "def longest_run(grades, cutoff):\n    best = run = 0\n    for grade in grades:\n        run = run + 1 if grade is not None and grade >= cutoff else 0\n        best = max(best, run)\n    return best"
  }
];
