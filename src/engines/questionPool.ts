import type { Question } from './types';

/**
 * 25 psychologically nuanced scenario questions.
 * Each has 4 plausible answers — none are obviously "right" or "wrong."
 * Hidden weights map to the 5 trait axes: risk, control, emotion, speed, structure.
 * Tags indicate which axes the question primarily probes.
 */
export const QUESTION_POOL: readonly Question[] = [
  // ── Q1 ── risk + speed
  {
    id: 'q-opportunity-fog',
    scenario:
      "You're offered a high-upside opportunity but the risks aren't fully clear yet. Your window to decide is 48 hours. What do you do?",
    tags: ['risk', 'speed'],
    answers: [
      {
        text: 'Commit now — clarity is a luxury; momentum is the asset.',
        weights: { risk: 3, speed: 2 },
      },
      {
        text: 'Ask for more time. A hasty yes can be worse than a slow no.',
        weights: { risk: -2, speed: -2, structure: 1 },
      },
      {
        text: 'Say yes conditionally — secure the option while you validate.',
        weights: { risk: 1, control: 2, structure: 1 },
      },
      {
        text: 'Talk to someone who has been in this situation before.',
        weights: { emotion: 2, control: 1, risk: -1 },
      },
    ],
  },

  // ── Q2 ── control + structure
  {
    id: 'q-project-late',
    scenario:
      "A project you're leading is two weeks behind. The team is tired, but the deadline is locked. How do you respond?",
    tags: ['control', 'structure'],
    answers: [
      {
        text: 'Take back control — reassign tasks, shorten loops, eliminate blockers.',
        weights: { control: 3, speed: 1, structure: 1 },
      },
      {
        text: 'Sit with the team and figure out what broke the process.',
        weights: { emotion: 2, structure: 2, control: 1 },
      },
      {
        text: 'Accept the delay, reset expectations publicly, and rebuild credibly.',
        weights: { emotion: 1, control: -1, structure: -1 },
      },
      {
        text: "Cut scope ruthlessly. Ship what's done and declare victory.",
        weights: { risk: 2, speed: 2, structure: -2 },
      },
    ],
  },

  // ── Q3 ── emotion + control
  {
    id: 'q-underperformer',
    scenario:
      "A team member is missing deadlines and delivering poor work. You learn they're going through a serious personal crisis. How do you handle it?",
    tags: ['emotion', 'control'],
    answers: [
      {
        text: 'Give them space and cover their work — people come before metrics.',
        weights: { emotion: 3, control: -2 },
      },
      {
        text: "Document the impact, set clear expectations, and check in weekly. Support doesn't mean no accountability.",
        weights: { control: 2, structure: 2, emotion: 1 },
      },
      {
        text: 'Have a direct conversation — ask what they need and what they can actually deliver.',
        weights: { emotion: 2, control: 1, speed: 1 },
      },
      {
        text: 'Quietly redistribute their work while being kind. Protect the output.',
        weights: { control: 2, emotion: 1, structure: 1 },
      },
    ],
  },

  // ── Q4 ── structure + speed
  {
    id: 'q-flawed-data',
    scenario:
      "Midway through execution, you discover your strategy was built on flawed assumptions. Changing course will cost time; staying the course may deepen the error. What do you do?",
    tags: ['structure', 'speed'],
    answers: [
      {
        text: 'Stop immediately, audit everything, rebuild from correct data.',
        weights: { structure: 3, control: 2, speed: -2 },
      },
      {
        text: 'Complete the current phase, then correct — momentum has value too.',
        weights: { speed: 2, risk: 1, structure: -1 },
      },
      {
        text: 'Run both tracks in parallel — course-correct while sustaining progress.',
        weights: { structure: 1, control: 2, risk: 1 },
      },
      {
        text: 'Bring the team in — collective intelligence surfaces better pivots.',
        weights: { emotion: 2, control: -1, structure: 1 },
      },
    ],
  },

  // ── Q5 ── risk + emotion
  {
    id: 'q-public-failure',
    scenario:
      "You make a high-visibility mistake. Your team saw it. Your peers heard about it. What happens next?",
    tags: ['risk', 'emotion'],
    answers: [
      {
        text: 'Own it publicly, fast. Mistakes you hide compound; ones you own deflate.',
        weights: { emotion: 2, risk: 1, speed: 2 },
      },
      {
        text: "Say nothing until you've fixed it. Then announce the solution, not the problem.",
        weights: { control: 3, risk: -1, structure: 1 },
      },
      {
        text: "Frame it as a learning moment and move on. Dwelling is the real failure.",
        weights: { speed: 2, risk: 1, emotion: 1 },
      },
      {
        text: "Analyze what broke in the system so it can't repeat.",
        weights: { structure: 3, control: 2, risk: -1 },
      },
    ],
  },

  // ── Q6 ── speed + structure
  {
    id: 'q-fast-imperfect',
    scenario:
      "You can ship something fast but rough, or delay two weeks to do it properly. The market window may close. What do you choose?",
    tags: ['speed', 'structure'],
    answers: [
      {
        text: 'Ship now. Real feedback from real users is worth more than speculation.',
        weights: { speed: 3, risk: 2, structure: -2 },
      },
      {
        text: 'Delay. Your reputation is built on quality, not speed.',
        weights: { structure: 3, control: 2, speed: -2 },
      },
      {
        text: 'Ship the minimal slice that is already polished. Not rough — just smaller.',
        weights: { structure: 2, speed: 1, control: 1 },
      },
      {
        text: 'Ask the people it affects most — their tolerance determines your timeline.',
        weights: { emotion: 2, control: 1 },
      },
    ],
  },

  // ── Q7 ── control + risk
  {
    id: 'q-delegation-trust',
    scenario:
      "You need to delegate a high-stakes task to someone capable but untested. How do you handle it?",
    tags: ['control', 'risk'],
    answers: [
      {
        text: 'Delegate fully with a clear outcome — trust is built by extending it.',
        weights: { risk: 2, emotion: 1, control: -2 },
      },
      {
        text: 'Delegate with checkpoints. Freedom within a framework.',
        weights: { control: 2, structure: 2, risk: -1 },
      },
      {
        text: "Start with a smaller pilot. Let them earn the full scope.",
        weights: { structure: 2, control: 2, risk: -2 },
      },
      {
        text: "Give them the task and stay available. Intervene only if they ask.",
        weights: { emotion: 2, risk: 1, control: -1 },
      },
    ],
  },

  // ── Q8 ── emotion + speed
  {
    id: 'q-conflict-real-time',
    scenario:
      "Two senior team members clash publicly during a meeting. Tension fills the room. What do you do?",
    tags: ['emotion', 'speed'],
    answers: [
      {
        text: 'Pause the meeting and address the tension directly, right now.',
        weights: { emotion: 3, speed: 1, control: 1 },
      },
      {
        text: 'Redirect the conversation — separate the emotional charge from the issue.',
        weights: { control: 2, emotion: 1, structure: 1 },
      },
      {
        text: 'Let it play out briefly; authentic tension can accelerate alignment.',
        weights: { risk: 2, speed: 1, control: -1 },
      },
      {
        text: "Note it, finish the meeting, then deal with each person separately.",
        weights: { structure: 2, control: 2, emotion: -1 },
      },
    ],
  },

  // ── Q9 ── structure + emotion
  {
    id: 'q-ambiguous-instructions',
    scenario:
      "You receive a directive with unclear scope from someone above you. Clarifying will take time. Acting without clarity is risky. What do you do?",
    tags: ['structure', 'emotion'],
    answers: [
      {
        text: 'Clarify before moving. Assumptions are expensive.',
        weights: { structure: 3, control: 2, speed: -2 },
      },
      {
        text: "Make your best interpretation, act, and surface what you did. It's faster.",
        weights: { speed: 2, risk: 2, structure: -1 },
      },
      {
        text: 'Ask one sharp clarifying question, then move.',
        weights: { control: 2, structure: 1, speed: 1 },
      },
      {
        text: 'Frame your interpretation and send it back for confirmation — covers both sides.',
        weights: { control: 2, emotion: 1, structure: 2 },
      },
    ],
  },

  // ── Q10 ── risk + control
  {
    id: 'q-zero-sum',
    scenario:
      "You're in a negotiation where conceding ground today could close the deal, but you suspect you're undervaluing yourself. What do you do?",
    tags: ['risk', 'control'],
    answers: [
      {
        text: "Hold firm. Anchoring matters more than one deal.",
        weights: { control: 3, risk: -1, structure: 1 },
      },
      {
        text: "Concede on this — the relationship and future deals matter more.",
        weights: { emotion: 2, risk: 1, control: -2 },
      },
      {
        text: "Propose a creative trade-off that reframes the value.",
        weights: { risk: 2, speed: 1, structure: 1 },
      },
      {
        text: "Walk away. If you were right about undervaluing, you'll have leverage later.",
        weights: { risk: 3, control: 2, speed: -1 },
      },
    ],
  },

  // ── Q11 ── emotion + structure
  {
    id: 'q-feedback-resisted',
    scenario:
      "You give someone honest feedback and they push back hard, defending their position. What's your next move?",
    tags: ['emotion', 'structure'],
    answers: [
      {
        text: 'Stand by your read — resistance is often a signal you hit something real.',
        weights: { control: 2, risk: 1, emotion: -1 },
      },
      {
        text: 'Explore their pushback — you might be missing context.',
        weights: { emotion: 3, control: -1, structure: 1 },
      },
      {
        text: 'Separate the emotion from the substance and focus on facts.',
        weights: { structure: 2, control: 2, emotion: -1 },
      },
      {
        text: 'Let them sit with it. Some feedback needs a second landing.',
        weights: { emotion: 2, speed: -1, control: 1 },
      },
    ],
  },

  // ── Q12 ── speed + risk
  {
    id: 'q-market-shift',
    scenario:
      "Your sector shifts dramatically overnight. Competitors pivot fast. You have a solid existing plan. What do you do?",
    tags: ['speed', 'risk'],
    answers: [
      {
        text: 'Pivot immediately — existing plans expire when conditions change.',
        weights: { speed: 3, risk: 2, structure: -2 },
      },
      {
        text: "Stay the course — reactive pivots based on noise cost more than they gain.",
        weights: { structure: 2, control: 2, risk: -2 },
      },
      {
        text: 'Open a side track to explore the new direction while protecting core operations.',
        weights: { risk: 1, control: 2, structure: 1 },
      },
      {
        text: 'Talk to your best customers first — let their pain signal the real priority.',
        weights: { emotion: 2, speed: 1, structure: 1 },
      },
    ],
  },

  // ── Q13 ── control + emotion
  {
    id: 'q-loyalty-dilemma',
    scenario:
      "A long-standing ally starts dragging down a project. They're loyal, skilled in other areas, and well-liked by the team. What do you do?",
    tags: ['control', 'emotion'],
    answers: [
      {
        text: 'Move them off the project quietly and find them a better-fit role.',
        weights: { control: 2, emotion: 1, structure: 1 },
      },
      {
        text: 'Have a direct, private conversation about the performance gap.',
        weights: { emotion: 2, control: 2, speed: 1 },
      },
      {
        text: "Remove them from the project — loyalty doesn't override output.",
        weights: { control: 3, risk: 1, emotion: -2 },
      },
      {
        text: 'Give them a final sprint with clear expectations before deciding.',
        weights: { structure: 2, emotion: 1, control: 1 },
      },
    ],
  },

  // ── Q14 ── structure + control
  {
    id: 'q-scale-vs-quality',
    scenario:
      "You can scale your operation 10x by standardizing everything, but it will reduce the nuance that makes your work distinct. What do you do?",
    tags: ['structure', 'control'],
    answers: [
      {
        text: 'Standardize fully — scale is the only moat in most markets.',
        weights: { speed: 2, risk: 1, structure: -1 },
      },
      {
        text: 'Protect the nuance — commoditized versions of great things get competed away.',
        weights: { structure: 2, control: 2, speed: -1 },
      },
      {
        text: 'Standardize the predictable parts, preserve nuance where it creates the most value.',
        weights: { structure: 2, control: 2, risk: 1 },
      },
      {
        text: "Ask the people who use it most — they'll tell you what they won't sacrifice.",
        weights: { emotion: 3, control: -1 },
      },
    ],
  },

  // ── Q15 ── risk + structure
  {
    id: 'q-no-precedent',
    scenario:
      "You face a situation where no one in your circle has done it before. No playbook, no role model. How do you proceed?",
    tags: ['risk', 'structure'],
    answers: [
      {
        text: "Treat it as an advantage — first movers write the playbook.",
        weights: { risk: 3, speed: 2, structure: -1 },
      },
      {
        text: "Build the framework first — operating without structure is reckless.",
        weights: { structure: 3, control: 2, risk: -1 },
      },
      {
        text: "Find adjacent examples. Nothing is truly without precedent.",
        weights: { structure: 2, control: 1, risk: -1 },
      },
      {
        text: "Trust your instincts — logic built on bad analogies is worse than none.",
        weights: { risk: 2, emotion: 2, structure: -2 },
      },
    ],
  },

  // ── Q16 ── emotion + speed
  {
    id: 'q-team-morale-dip',
    scenario:
      "After a hard quarter, morale is low. You see the numbers recovering. The team can't see it yet. What do you do?",
    tags: ['emotion', 'speed'],
    answers: [
      {
        text: "Share the data now — they deserve to see what you see.",
        weights: { emotion: 2, speed: 2, control: 1 },
      },
      {
        text: "Wait until the trend is undeniable — premature optimism backfires.",
        weights: { control: 2, structure: 1, speed: -2 },
      },
      {
        text: "Celebrate small wins loudly. Momentum is psychological before it's numerical.",
        weights: { emotion: 3, speed: 1, risk: 1 },
      },
      {
        text: "Give them a win to achieve — action is better therapy than reassurance.",
        weights: { speed: 2, control: 2, emotion: 1 },
      },
    ],
  },

  // ── Q17 ── control + speed
  {
    id: 'q-broken-system',
    scenario:
      "A key process in your operation keeps breaking. Fixing it properly takes a month. Workarounds keep things running. What do you do?",
    tags: ['control', 'speed'],
    answers: [
      {
        text: "Fix it properly now — workarounds compound into systems debt.",
        weights: { structure: 3, control: 2, speed: -2 },
      },
      {
        text: "Keep the workaround and schedule a clean fix for the next quiet period.",
        weights: { speed: 2, control: 1, structure: -1 },
      },
      {
        text: "Run both — fix it in the background while the workaround holds.",
        weights: { control: 2, structure: 2, risk: 1 },
      },
      {
        text: "Ask who's affected most. Their threshold tells you the urgency.",
        weights: { emotion: 2, control: 1 },
      },
    ],
  },

  // ── Q18 ── risk + emotion
  {
    id: 'q-contrarian-bet',
    scenario:
      "You believe in a direction that everyone around you thinks is wrong. You have evidence, but it's circumstantial. What do you do?",
    tags: ['risk', 'emotion'],
    answers: [
      {
        text: "Act on your conviction — consensus is where mediocrity lives.",
        weights: { risk: 3, control: 2, emotion: -1 },
      },
      {
        text: "Present your case and get aligned before moving — lone wolf moves create debt.",
        weights: { emotion: 2, control: 2, risk: -1 },
      },
      {
        text: "Make a small bet to stress-test the thesis without going all-in.",
        weights: { risk: 1, structure: 2, control: 1 },
      },
      {
        text: "Sit with the discomfort — if the evidence is circumstantial, so is your conviction.",
        weights: { structure: 2, control: 1, risk: -2 },
      },
    ],
  },

  // ── Q19 ── structure + risk
  {
    id: 'q-process-vs-outcome',
    scenario:
      "Your team followed the process perfectly but delivered a mediocre outcome. What does that tell you?",
    tags: ['structure', 'risk'],
    answers: [
      {
        text: "The process is wrong — rewrite it around the outcome you actually need.",
        weights: { risk: 2, speed: 1, structure: -2 },
      },
      {
        text: "The process is a foundation, not a guarantee — improve execution, not the framework.",
        weights: { structure: 2, control: 2, risk: -1 },
      },
      {
        text: "People followed the process but missed the intent — the skill gap is judgment, not compliance.",
        weights: { emotion: 2, control: 2, structure: 1 },
      },
      {
        text: "Mediocre outcomes can come from great processes — one data point doesn't convict.",
        weights: { structure: 1, control: 1, risk: -1 },
      },
    ],
  },

  // ── Q20 ── emotion + control
  {
    id: 'q-resistance-to-change',
    scenario:
      "You're introducing a major change. Most people are resisting it, not because it's wrong, but because it's unfamiliar. How do you move forward?",
    tags: ['emotion', 'control'],
    answers: [
      {
        text: "Push it through — if you needed unanimous buy-in, nothing would ever change.",
        weights: { control: 3, risk: 1, emotion: -2 },
      },
      {
        text: "Slow down and run a listening tour — resistance is information.",
        weights: { emotion: 3, speed: -2, control: -1 },
      },
      {
        text: "Find the informal leaders and convert them — change follows trust, not mandates.",
        weights: { emotion: 2, control: 1, speed: 1 },
      },
      {
        text: "Pilot it with willing early adopters. Proof beats persuasion.",
        weights: { structure: 2, speed: 1, risk: 1 },
      },
    ],
  },

  // ── Q21 ── speed + emotion
  {
    id: 'q-mentor-wrong',
    scenario:
      "A mentor you respect gives you advice you believe is wrong for your situation. What do you do?",
    tags: ['speed', 'emotion'],
    answers: [
      {
        text: "Thank them and trust your own read — their context isn't yours.",
        weights: { risk: 2, emotion: 1, control: 1 },
      },
      {
        text: "Respectfully push back and explain your reasoning — good mentors want that.",
        weights: { emotion: 2, control: 1, speed: 1 },
      },
      {
        text: "Run both paths in parallel and let results decide.",
        weights: { risk: 2, speed: 2, structure: -1 },
      },
      {
        text: "Sit with their advice longer before dismissing it — wisdom often looks wrong initially.",
        weights: { structure: 2, control: 1, speed: -2 },
      },
    ],
  },

  // ── Q22 ── control + structure
  {
    id: 'q-two-priorities',
    scenario:
      "You have two critical priorities and can only fully commit to one this quarter. How do you decide?",
    tags: ['control', 'structure'],
    answers: [
      {
        text: "Ruthlessly evaluate which one will matter more in 3 years, not 3 months.",
        weights: { structure: 2, control: 2, speed: -1 },
      },
      {
        text: "Choose the one with the worst downside if ignored.",
        weights: { control: 2, risk: -1, structure: 1 },
      },
      {
        text: "Ask your team — they often see leverage better than the person at the top.",
        weights: { emotion: 2, control: -1, structure: 1 },
      },
      {
        text: "Pick the one that creates momentum for everything else downstream.",
        weights: { speed: 2, risk: 1, structure: 1 },
      },
    ],
  },

  // ── Q23 ── risk + speed
  {
    id: 'q-early-signal',
    scenario:
      "You spot a weak early signal that something in your business is breaking. Nothing is measurable yet. Do you act?",
    tags: ['risk', 'speed'],
    answers: [
      {
        text: "Act on the signal immediately — pattern recognition is an edge, not a flaw.",
        weights: { risk: 2, speed: 3, control: 1 },
      },
      {
        text: "Wait for data. Acting on noise creates its own disruption.",
        weights: { structure: 3, control: 2, speed: -2 },
      },
      {
        text: "Investigate quietly without alarming the system.",
        weights: { control: 3, structure: 1, speed: -1 },
      },
      {
        text: "Name it to the team — shared vigilance is better than private suspicion.",
        weights: { emotion: 2, speed: 1, control: -1 },
      },
    ],
  },

  // ── Q24 ── emotion + risk
  {
    id: 'q-walk-away',
    scenario:
      "You're deep into something that no longer aligns with who you're becoming. Leaving will cost you — financially and socially. What do you do?",
    tags: ['emotion', 'risk'],
    answers: [
      {
        text: "Leave. Sunk costs are the oldest trap. Your future self is the only vote that counts.",
        weights: { risk: 3, emotion: 2, speed: 2 },
      },
      {
        text: "Honor your commitments first, then exit cleanly on your own terms.",
        weights: { control: 2, structure: 2, emotion: 1 },
      },
      {
        text: "Renegotiate before leaving — sometimes the misalignment is fixable.",
        weights: { emotion: 2, control: 2, risk: -1 },
      },
      {
        text: "Stay until you've built the replacement. Never leave a vacuum.",
        weights: { structure: 2, control: 2, risk: -2 },
      },
    ],
  },

  // ── Q25 ── structure + speed
  {
    id: 'q-solo-vs-system',
    scenario:
      "You can solve the problem faster yourself than explaining it and delegating. What do you do?",
    tags: ['structure', 'speed'],
    answers: [
      {
        text: "Do it yourself — speed compounds, and some things shouldn't be diluted.",
        weights: { speed: 2, control: 2, structure: -1 },
      },
      {
        text: "Delegate it — doing it yourself is how you become the bottleneck.",
        weights: { structure: 2, control: -1, emotion: 1 },
      },
      {
        text: "Document the solution while solving it, so this is the last time it's only in your head.",
        weights: { structure: 3, control: 2, speed: -1 },
      },
      {
        text: "Solve it this time, but use it as a coaching opportunity right after.",
        weights: { emotion: 2, speed: 1, structure: 1 },
      },
    ],
  },
] as const;
