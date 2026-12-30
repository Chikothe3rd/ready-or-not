export interface SpeakingQuestion {
  id: string;
  question: string;
  /** What a strong answer covers. Never a script to memorise. */
  covers: string[];
  followUp: string;
}

export interface SpeakingSet {
  id: string;
  name: string;
  /** Empty means the set suits every discipline. */
  disciplines: string[];
  questions: SpeakingQuestion[];
}

type Row = [question: string, covers: string[], followUp: string];
const make = (id: string, name: string, disciplines: string[], rows: Row[]): SpeakingSet => ({
  id,
  name,
  disciplines,
  questions: rows.map(([question, covers, followUp], i) => ({ id: `${id}-${i + 1}`, question, covers, followUp })),
});

export const SPEAKING_SETS: SpeakingSet[] = [
  make("you", "About you", [], [
    ["Tell me about yourself.", ["One minute: now, then, next", "Your degree, then the work or projects that match this role", "End with why this role is the next step"], "Which part of that are you most proud of?"],
    ["Why do you want to work here, and not at a competitor?", ["One fact about them that you truly care about", "A link to something you have done", "Your own reason, not praise"], "What worries you about working here?"],
    ["Tell me about a time something you did went wrong.", ["A real mistake with real consequences", "What you did, not what “we” did", "What you do differently now"], "Who did you tell, and when?"],
    ["Tell me about a disagreement in a team.", ["The other person’s view, explained fairly", "How you reached a decision", "How you worked together afterwards"], "Would you do it differently today?"],
    ["Tell me about a time you had too much to do.", ["What was at stake and by when", "How you chose what came first, and who you told", "What you dropped or delayed, and the result"], "What would you have done if two people both said theirs was urgent?"],
    ["How do you use AI tools, and when do you not?", ["A real example of checking the work", "What you never give it: private data and secrets", "Openness about where it helped you"], "Explain something it produced that you had to correct."],
    ["What would you like to learn in your first year?", ["One skill for the job and one about the industry", "How you would know you had learned them", "How they help the team"], "And after that?"],
  ]),
  make("project", "Defend your project", [], [
    ["What problem does {project} solve, and for whom?", ["Who has the problem, and what it costs them", "What it does in two plain sentences", "How you know it helps"], "What would you ask a user before building version two?"],
    ["Walk me through how {project} works, from start to finish.", ["Begin with what goes in and end with what comes out", "Name the main parts and what each one does", "Use words a non-specialist can follow"], "Which part would you find hardest to explain to a new teammate?"],
    ["What was the hardest decision in {project}?", ["The two options you had", "Why you chose one, and what you gave up", "Whether you would choose it again"], "What would have to change for the other option to win?"],
    ["How do you know {project} gives correct results?", ["Checks against cases you can work out by hand", "Edge cases: empty, one, very large", "What you have not checked yet"], "Tell me about a mistake those checks caught."],
    ["What did you do yourself, and what came from others or from AI?", ["Be exact and honest", "Name the parts you can explain line by line", "Say what you learned from the rest"], "Open it and explain any part I choose."],
    ["What breaks first if ten times more people use {project}?", ["The slowest or most expensive step", "How you would measure it", "The smallest change that would help"], "How would you find out before your users did?"],
  ]),
  make("se", "Software basics", ["software-engineering", "information-technology"], [
    ["Explain what happens when you open a website.", ["DNS finds the address", "The browser connects securely and sends a request", "The server answers, and the browser draws the page"], "Where could it be slow, and how would you find out?"],
    ["When would you use a dictionary and not a list?", ["Finding by key takes about the same time at any size", "Searching a list gets slower as it grows", "Lists keep order and suit going through everything"], "What makes a bad key?"],
    ["How do you find a bug you can’t reproduce?", ["Collect facts: who, when, which data, which version", "Read the logs and change one thing at a time", "Write a test that fails, then fix it"], "Tell me about a real one."],
    ["What makes a good test?", ["It checks one behavior and says which one failed", "It covers edges: empty, one, exact limits", "It fails when the code is wrong"], "Name an edge case in something you built."],
    ["How do you use Git in a team?", ["Branch, small commits, pull request, review, merge", "It keeps history, so a change can be undone", "Never commit passwords or keys"], "What do you do if a key is pushed? (Replace it first, then clean up.)"],
    ["Write SQL that gives the total sales for each branch.", ["SELECT branch, SUM(amount) FROM sales GROUP BY branch", "SUM skips NULL", "Join only when you need a column from another table"], "How do you show only branches above K1 million? (HAVING.)"],
    ["Design an app that collects readings from a place with poor internet.", ["Save on the device first, then send when there is signal", "Give each reading an ID so repeats are ignored", "Show people what has and hasn’t been sent"], "Two people edit the same record offline. Now what?"],
  ]),
  make("it", "IT support and systems", ["information-technology"], [
    ["A user says the internet is down. What do you do first?", ["Ask what fails, since when, and for how many people", "Check one step at a time: cable or Wi-Fi, address, gateway, DNS", "Tell the user what you are doing and when you will update them"], "One website fails and the rest work. What does that tell you?"],
    ["How do you decide which ticket comes first?", ["How many people are affected, and what stops working", "Urgency, separate from who shouts loudest", "Agreed response times, and clear updates to the rest"], "The CEO’s printer and the payroll system fail together. What now?"],
    ["Explain a DNS server to someone in accounts.", ["Compare it with a phone book", "Name in, number out", "Say what they would see if it stopped"], "How would you check it is DNS and not the website?"],
    ["Someone reports a strange email asking for their password. What do you do?", ["Thank them, and tell them not to click or reply", "Find out if anyone else received it or clicked", "Reset exposed accounts, report it, block the sender"], "They already typed their password. What changes?"],
    ["How would you prove that your backups work?", ["Restore one to a separate machine", "Time it, and compare the data", "Repeat on a schedule and write down the result"], "How much data can the business afford to lose?"],
  ]),
  make("mining", "Mining and data", ["mining-geology-ai", "software-engineering"], [
    ["What are the collar, survey and assay files from a drill hole?", ["Collar: where the hole starts, and its total depth", "Survey: which way the hole points at measured depths", "Assay: the grade for each length of core, from and to"], "What do you do with an assay that has no collar?"],
    ["Why should a blank grade stay blank and not become zero?", ["Blank means not measured. Zero means measured, with no metal", "Zeros would pull the average down and invent a fact", "Ask why it is blank before you decide"], "When might treating it as zero be the careful choice?"],
    ["Why is an average grade weighted by length?", ["Samples are not all the same length", "1 m at 4% and 3 m at 1% average 1.75%, not 2.5%", "Multiply grade by length, add up, divide by total length"], "Work out 2 m at 3% and 2 m at 1%. (2%.)"],
    ["A model says there is copper here. What do you do before drilling?", ["Ask what data it learned from and how near that data was", "Compare it with what geologists see on the ground", "Say how uncertain it is and what would change your mind"], "How would you explain that risk to a manager?"],
    ["Two files spell the same hole MG-01, MG01 and mg 01. What do you do?", ["Ask how names are given before changing anything", "Make one rule, and keep the originals", "List every match for a person to approve"], "What if MG1 and MG01 are different holes?"],
    ["You see a colleague skip a safety check to save time. What do you do?", ["Stop the work and speak to them calmly", "Report it to the supervisor", "Explain why ten minutes is not worth a life"], "What if the colleague is senior to you?"],
  ]),
  make("ba", "Business and operations", ["business-admin"], [
    ["Sales are up and profit is down. Where do you look?", ["Price and discounts, then cost per unit, then fixed costs", "Which products or branches moved", "Timing: costs paid now for sales made later"], "Which one number would you ask for first?"],
    ["Customers complain about long queues. How would you fix it?", ["Measure the wait by hour before changing anything", "Try the cheapest change first, in one branch", "Agree the number that shows it worked"], "The manager wants to hire two people today. What do you say?"],
    ["How do you choose between two projects with one team?", ["Value, cost, risk and time", "What happens if you do neither", "Write down the reason so people can challenge it"], "Your director prefers the other one. What now?"],
    ["Explain break-even to a shop owner.", ["Fixed costs divided by what each sale leaves over", "Use their own numbers", "Say what moves it: price, cost, rent"], "Fixed costs K120,000, price K200, cost K120. (1,500 units.)"],
    ["A supplier is late for the third time. What do you do?", ["Get the facts and the effect on customers", "Talk to them: cause, plan, date", "Start a second supplier quietly, and check the contract"], "They are the only supplier. What changes?"],
  ]),
  make("mkt", "Marketing", ["marketing"], [
    ["You have K50,000 to launch a student account. How do you spend it?", ["Who exactly, and where they already are", "A split you can defend, with some kept for what works", "Success is active accounts, not views"], "Half the money is gone and few accounts are active. What now?"],
    ["Many people click and few sign up. What do you check?", ["The page after the click: speed, length, trust", "Whether the advert promised something else", "Try the form yourself on a cheap phone with slow data"], "What is the first change you would test?"],
    ["Pick a Zambian brand you admire. What does it do well?", ["Who it speaks to, and what it promises", "An example you have seen yourself", "One thing you would change"], "How would its closest competitor respond?"],
    ["How do you know that a campaign caused the sales?", ["Compare with a similar place or time without it", "Watch for other causes, such as payday or price", "Say how sure you are"], "Your manager wants to claim all of the growth. What do you say?"],
    ["A customer’s angry post is spreading. What do you do?", ["Check the facts fast, and reply in public with respect", "Move the details to a private message", "Fix the cause, then say what changed"], "The customer is wrong. Does that change your reply?"],
  ]),
  make("eco", "Economics", ["economics"], [
    ["The copper price falls sharply. What happens in Zambia?", ["Fewer dollars come in, so the kwacha is under pressure", "Imports such as fuel cost more, which pushes prices up", "Government income falls. Say what could soften it"], "Who gains when the kwacha weakens?"],
    ["Explain inflation to a market trader.", ["The same money buys less over time", "Use mealie meal or transport, not a formula", "Falling inflation means prices rise more slowly, not that they fall"], "Why would the Bank of Zambia raise interest rates?"],
    ["Would you invest in a solar plant? What do you need to know?", ["What it costs, what it earns, and when", "Who buys the power, in which currency, and whether they pay", "What happens if it is late or the kwacha moves"], "Which one assumption worries you most?"],
    ["A project’s value looks good only in the best case. What do you tell the committee?", ["Show the base, best and worst cases side by side", "Say which assumption decides it", "Give a clear recommendation and your reasons"], "The sponsor asks you to leave out the worst case. What do you do?"],
    ["Two sources give different numbers for the same thing. Which do you use?", ["Compare definitions, dates and methods", "Prefer the original source, and say which you used", "Show how the answer changes with the other one"], "What if neither is reliable?"],
  ]),
  make("bf", "Banking and finance", ["banking-finance"], [
    ["Should we lend K2 million to a growing distributor?", ["Can cash from the business repay it? Look at the bank statements", "Who owes them, who they owe, and what they already borrowed", "Character, collateral and conditions, then a clear answer"], "They are profitable and always short of cash. Why?"],
    ["How do the three financial statements connect?", ["Profit flows into equity on the balance sheet", "The cash flow statement starts from profit and adjusts it", "Closing cash matches the balance sheet"], "A machine is bought for cash. What moves?"],
    ["A big client wants a transfer before giving their documents. What do you do?", ["Hold the transfer, and explain the rule politely", "Help them get the documents quickly", "Tell compliance, and write it down"], "Your manager says to let it go this once. What now?"],
    ["What does KYC protect the bank from?", ["Money laundering, fraud and fines", "Lending to someone who is not who they say", "It also protects customers"], "What would make a transaction look unusual?"],
    ["How is mobile money changing banks in Zambia?", ["Deposits, payments and small loans outside branches", "What banks still do better", "Where they work together"], "What would you build first for a bank?"],
  ]),
];

/** Questions to ask the employer at the end of an interview. */
export const QUESTIONS_TO_ASK = [
  "What would I work on in the first three months?",
  "What did your best past graduates do that others didn’t?",
  "How will I get feedback, and from whom?",
  "What is the hardest part of this job for a new person?",
  "What is the team trying to improve this year?",
];

export const ON_THE_DAY = [
  "Know the building or test the video link the day before.",
  "Bring your NRC and printed copies of your CV and certificates.",
  "Take five seconds to think before each answer. Silence is fine.",
  "If you don’t know, say so, then say how you would find out.",
];

export function setsFor(discipline: string): SpeakingSet[] {
  return SPEAKING_SETS.filter((s) => s.disciplines.length === 0 || s.disciplines.includes(discipline));
}
