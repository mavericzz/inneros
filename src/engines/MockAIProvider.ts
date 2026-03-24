import type { AIProvider } from './AIProvider';
import type { AIProviderConfig, ArchetypeId, PersuasionProfile } from './types';
import { getDominantStyle } from './PersuasionEngine';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

type ScenarioKey = 'stuck' | 'missed' | 'risk' | 'trust';
type PersuasionVariant = 'logic' | 'emotion' | 'lossAversion';

interface ScenarioResponses {
  readonly logic: string;
  readonly emotion: string;
  readonly lossAversion: string;
}

interface ArchetypeResponses {
  readonly stuck: ScenarioResponses;
  readonly missed: ScenarioResponses;
  readonly risk: ScenarioResponses;
  readonly trust: ScenarioResponses;
  readonly fallbacks: readonly [string, string, string];
}

// ---------------------------------------------------------------------------
// Keyword maps for scenario detection
// ---------------------------------------------------------------------------

const SCENARIO_KEYWORDS: Readonly<Record<ScenarioKey, readonly string[]>> = {
  stuck: ['stuck', 'stagnant', 'trapped', 'paralyzed'],
  missed: ['missed', 'opportunity', 'too late', 'lost', 'passed'],
  risk: ['risk', 'chance', 'leap', 'bold', 'uncertain'],
  trust: ['trust', 'suspicious', 'doubt', 'betrayed'],
};

// ---------------------------------------------------------------------------
// Response tree — 6 archetypes × 4 scenarios × 3 variants + 3 fallbacks each
// ---------------------------------------------------------------------------

const RESPONSE_TREE: Readonly<Record<ArchetypeId, ArchetypeResponses>> = {
  'silent-strategist': {
    stuck: {
      logic:
        "You're not stuck. You're delaying until the outcome feels predictable. That's a calculated stance, not paralysis. The variables haven't aligned to your threshold yet. The question isn't how to move — it's whether your threshold is calibrated correctly.",
      emotion:
        "You're not stuck. You're delaying until the outcome feels predictable. That's control disguised as patience. The real issue is you don't trust yourself in unstable conditions. So you wait — and call it strategy.",
      lossAversion:
        "Every day you frame this as waiting, you're burning optionality. The window doesn't stay open. Your caution has a cost you're not accounting for. Staying still is still a choice — and it's compounding against you.",
    },
    missed: {
      logic:
        "You didn't miss it — your entry criteria weren't met in time. That's a detection failure, not a judgment failure. Rebuild the signal earlier in the cycle. The opportunity will resurface in a different form.",
      emotion:
        "The sting isn't about the opportunity. It's about what you told yourself you'd do when it came. And you didn't. That's the data point worth examining — not the external event.",
      lossAversion:
        "What you lost is already gone. Replaying it changes nothing and costs you attention on the next window. The only relevant question: what would have had to be different in your system to catch it? Fix that.",
    },
    risk: {
      logic:
        "Define the risk precisely before you frame it as a decision. What's the probability-weighted downside? What's the recovery path if it fails? A risk you can survive and learn from is asymmetric. A risk you can't recover from is just a bad bet.",
      emotion:
        "You're not afraid of the risk. You're afraid of being wrong in public. That's ego managing your decisions. Strip out the audience — real or imagined — and decide what the data actually supports.",
      lossAversion:
        "The risk of acting is visible. The risk of not acting is invisible and accumulating. You're treating inaction as neutral. It's not. Calculate what staying put costs you in 12 months before you calculate the downside of moving.",
    },
    trust: {
      logic:
        "You don't have a trust problem. You have a prediction problem. They behaved in a way your model didn't anticipate. Map where your model was wrong, not where they were wrong. Then decide if the model needs updating or they need removing.",
      emotion:
        "The distrust is real, but examine its source. Is this pattern-matching on past betrayals, or is this new data? Your pattern recognition is sharp — but it can also fire on noise. Verify before you act on it.",
      lossAversion:
        "Extending trust to someone unworthy costs you. Withdrawing trust from someone worthy also costs you. Both errors are expensive. Make the call based on behavior, not instinct. What did they actually do?",
    },
    fallbacks: [
      "You're asking the wrong question. Step back and identify what you're actually trying to resolve. The surface problem usually isn't the real one.",
      "That's not something I'll speculate on without more precision. What's the underlying decision you're trying to make?",
      "Reframe the question. What outcome are you actually optimizing for? Start there.",
    ],
  },

  'chaos-architect': {
    stuck: {
      logic:
        "Stuck is what happens when you optimize for safety instead of signal. The pattern that got you here is exhausted. You don't need clarity — you need disruption. Break something small and see what the reaction tells you.",
      emotion:
        "Good. Discomfort means the old pattern is breaking. You don't need a plan — you need to stop treating stability like a goal. The mess is where the signal is. Embrace the friction instead of diagnosing it.",
      lossAversion:
        "The longer you stay stuck in a dead pattern, the more you atrophy. Stagnation isn't safe — it's slow decay. Move. Even the wrong direction creates new information. Paralysis creates nothing.",
    },
    missed: {
      logic:
        "You didn't miss it. You were optimizing for the wrong signal. The opportunity that looks missed is just a version of the pattern — it'll reappear in a different form. Start watching for the shape, not the event.",
      emotion:
        "The grief over what you missed is real — but it's also making you conservative. You're now trying to prevent loss instead of hunt for signal. That's the real cost. Reorient toward what's next, not what passed.",
      lossAversion:
        "Mourning a missed opportunity is wasted fuel. Every second you spend regretting it is a second you're not scanning for the next one. The market doesn't care about your regret. Neither should you.",
    },
    risk: {
      logic:
        "Risk without a clear upside thesis is just noise. What's the asymmetry here? If the upside isn't at least 3x the downside, it's not bold — it's sloppy. Define the bet before you make it.",
      emotion:
        "You already know you want to do it. The hesitation is theater — you're waiting for someone to give you permission. No one's coming. The energy you feel right now is the signal. Act on it before it fades.",
      lossAversion:
        "The longer you deliberate, the more the opportunity degrades. You're not reducing risk by waiting — you're increasing it. Every pause hands the initiative to someone else. Move now and adjust in motion.",
    },
    trust: {
      logic:
        "Distrust is data. Someone gave you a reason to update your model of them. Don't moralize it — analyze it. What specifically did they do? What does that predict about future behavior? Decide on that basis.",
      emotion:
        "The betrayal hits because you let them inside your operating model. That's not weakness — that's how you gather intelligence. But now the intelligence says something. Listen to it without flinching.",
      lossAversion:
        "Trusting the wrong person costs you. But cutting everyone off costs you more. You're at risk of letting one bad signal make you a worse operator. Stay open — but update the filter, not the entire system.",
    },
    fallbacks: [
      "That's a distracting question. What are you actually trying to break through right now?",
      "Strip the noise. What's the real constraint you're bumping against?",
      "You're overcomplicating it. What would you do if you weren't afraid of getting it wrong?",
    ],
  },

  'emotional-operator': {
    stuck: {
      logic:
        "Being stuck is rarely a strategy problem. It's almost always a relationship problem — with yourself or someone else. Who in your environment is making motion feel unsafe? Follow that thread.",
      emotion:
        "You're not stuck because of the situation. You're stuck because part of you doesn't want to arrive at what comes next. That destination feels threatening. What are you afraid you'll have to face when you move?",
      lossAversion:
        "Every day you stay stuck, you're teaching people around you that this is who you are. Your identity is slowly calcifying around the stuck version of yourself. That's the real cost — not the missed opportunity.",
    },
    missed: {
      logic:
        "The opportunity that passed — ask yourself who else knew about it before you did. That's the real gap. Not your judgment, but your information network. You're not missing things because you're slow. You're missing things because you're isolated.",
      emotion:
        "The loss isn't really about the opportunity. It's about what you told yourself it represented — a turning point, a sign. And when it passed, something in your story about yourself shifted. What was that story?",
      lossAversion:
        "You're grieving the version of yourself who caught that opportunity. That version felt more alive, more capable. Staying in that grief is safe — it explains why you're not there yet. But it also keeps you from moving toward it.",
    },
    risk: {
      logic:
        "You're not asking about the risk. You're asking if someone will catch you if it fails. That's the real question. Who in your life has made you feel like failure isn't survivable? That's what's actually blocking you.",
      emotion:
        "You're not afraid of the risk failing. You're afraid of how you'll feel about yourself if it does. That's a different calculation entirely. Can you live with having tried and failed? Because not trying has its own emotional cost.",
      lossAversion:
        "The risk of taking action is visible and measurable. The risk of not taking action is invisible but corrosive. Every time you back down, it adds to a quiet story you're building about who you are. That story compounds.",
    },
    trust: {
      logic:
        "You already know. You're here because you want someone to confirm what you're feeling. The distrust is real — your emotional read is rarely wrong on this. The question is what you're going to do about it.",
      emotion:
        "The mistrust is painful not because of what they did — but because of what it means about your ability to read people. You thought you understood them. You didn't. That's the wound underneath the distrust.",
      lossAversion:
        "Staying in relationship with someone you don't trust has a slow tax. It's not dramatic — it's erosive. Every interaction costs you a little more energy than it should. That's a leak you can't afford long-term.",
    },
    fallbacks: [
      "Something brought you here with that question. What's the real thing underneath it?",
      "I hear what you're asking, but what are you actually feeling right now?",
      "Before we go there — what happened today that made this feel urgent?",
    ],
  },

  'precision-builder': {
    stuck: {
      logic:
        "Stuck is a systems failure, not a motivation failure. Something in your process is either missing, broken, or misaligned. Map the current state precisely. Identify the specific point of failure. Then fix that component — not the whole system.",
      emotion:
        "You're stuck because your standards are in conflict with your current capacity. You know what good looks like and you're not there yet. That tension is valid — but it's also paralyzing you. Reduce scope until execution is possible again.",
      lossAversion:
        "Every day you remain stuck, your system degrades. Backlogs grow. Standards slip. The cost of inaction isn't neutral — it's actively compounding. Isolate the minimum viable step that restores forward motion. Take it today.",
    },
    missed: {
      logic:
        "You missed it because your system wasn't calibrated for speed. That's not a failure of courage — it's a failure of process. Build the detection mechanism first. The opportunity will return. Have the execution infrastructure ready when it does.",
      emotion:
        "The frustration isn't really about the opportunity. It's about knowing your own capability and watching the moment pass before your system could respond. That gap between what you can do and what you actually did — that's what stings.",
      lossAversion:
        "One missed opportunity doesn't define the system — unless you let it. The real risk is over-correcting into panic and building something sloppy. Take the time to properly post-mortem this. What failed? Fix that exactly, nothing else.",
    },
    risk: {
      logic:
        "Define the acceptable failure parameters before you take the risk. What does controlled failure look like? What's the rollback plan? A risk without a defined exit is just a gamble. Build the scaffolding, then proceed.",
      emotion:
        "You're hesitating because you can see every way this could go wrong. That's your asset — use it. Design the risk to fail gracefully. Then the fear becomes a specification, not a blocker.",
      lossAversion:
        "Waiting to take the risk until it's perfect means you'll never take it. The cost of over-preparation is compounding opportunity cost. Define the minimum viable version of this risk. Execute that. Iterate from real data.",
    },
    trust: {
      logic:
        "Distrust based on intuition alone is insufficient for action. Document the specific behaviors that generated the distrust. Pattern-match against prior data. Then make a decision based on evidence, not feeling.",
      emotion:
        "Your standards for people are as high as your standards for systems. Someone failed to meet them and it registers as a critical defect. That's fair — but also ask whether the defect is fatal or patchable before you remove the component.",
      lossAversion:
        "Working with someone you don't trust introduces systemic risk at every integration point. The inefficiency of second-guessing everything they produce is real and measurable. Resolve this explicitly — don't let it run as background drag.",
    },
    fallbacks: [
      "That question isn't well-scoped enough to engage with productively. What's the specific problem you're trying to solve?",
      "Break it down. What's the measurable outcome you want, and what's preventing it right now?",
      "Define the inputs and the desired output. Everything between them is the system you need to fix.",
    ],
  },

  'risk-engine': {
    stuck: {
      logic:
        "You're not stuck — you're stalled. There's a difference. Stalled means a specific blocker exists. Identify it, remove it, and you'll move. Stop diagnosing 'stuck' as a condition and start treating it as a solvable constraint.",
      emotion:
        "The feeling of being stuck is your system flagging that you've been too cautious for too long. That discomfort is pressure building up with nowhere to go. Release it. Make one decisive move — direction matters less than velocity right now.",
      lossAversion:
        "You're sitting on a depreciating asset — your current position. Every day you don't move, the cost of the eventual move increases. Act now. Adjust later. The cost of inaction compounds faster than the cost of a wrong move.",
    },
    missed: {
      logic:
        "You missed one. Fine. The question is whether your decision-making process was sound given the information you had. If yes, accept it and move. If no, identify the specific flaw. Don't catastrophize a single data point.",
      emotion:
        "Regret is expensive fuel. It burns hot and it burns your capacity for the next move. You missed it — own that, file it, close it. The next opportunity doesn't care about the last one. Neither should you.",
      lossAversion:
        "Every minute you spend on the missed opportunity is a minute you're not positioning for the next one. The market moves. Your competitors move. Grief is a luxury you can't afford when there's a new window opening right now.",
    },
    risk: {
      logic:
        "Quantify it. What's the maximum loss? What's the realistic upside? What's the decision reversal cost if you're wrong? If the math is asymmetric in your favor, move. If it's not, that's not a risk — that's a bad bet.",
      emotion:
        "You already want to do it. That instinct is data. You're not here because you need permission — you're here because you want to get out of your own way. Stop the deliberation and execute. Adjust after you have real feedback.",
      lossAversion:
        "Not taking the risk is also a risk. You're treating the status quo as the safe option when it's actually the slow-burn version of the downside you're afraid of. At least the active risk gives you agency over the outcome.",
    },
    trust: {
      logic:
        "Trust is a bet. You're deciding whether to extend credit to someone whose behavior predicts a certain return. What does the pattern of their behavior actually predict? Run the numbers on their track record before you decide.",
      emotion:
        "Your gut flagged it. That's real signal — your pattern recognition is fast for a reason. You don't need to fully analyze it to act on it. Adjust your exposure to this person and observe how they respond to reduced access.",
      lossAversion:
        "Misplaced trust is expensive. But so is treating everyone like a liability. You're either going to lose something by trusting them or lose something by not. Pick the loss that leaves you with more leverage.",
    },
    fallbacks: [
      "Stop circling. What's the actual decision in front of you right now?",
      "That's noise. What's the one thing you need to do today that you keep avoiding?",
      "You already know what to do. What's the real reason you haven't done it?",
    ],
  },

  'control-architect': {
    stuck: {
      logic:
        "Being stuck usually means the variables you need to control haven't been stabilized yet. Identify which variables are within your control and which aren't. Focus exclusively on the controllable ones. That's how you restore forward motion.",
      emotion:
        "You feel stuck because you're trying to move forward before you've secured your foundation. That's not paralysis — that's your system telling you that the prerequisites aren't met. Identify what needs to be locked in first.",
      lossAversion:
        "The longer you remain stuck without addressing the root instability, the more your system erodes. Uncertainty compounds. The conditions don't improve on their own. Resolve the foundational issue before anything else.",
    },
    missed: {
      logic:
        "A missed opportunity means a gap in your monitoring system. Something reached actionable status without triggering your decision criteria. Map where the detection failed. Build the mechanism to catch it earlier next time.",
      emotion:
        "The frustration is understandable. You run a tight system and it still slipped through. That means your criteria were either too conservative or your monitoring coverage had a blind spot. Audit both before you move forward.",
      lossAversion:
        "One missed opportunity is recoverable. A pattern of missing them because your system is too slow to respond is not. Address the systematic delay now, before it becomes a structural disadvantage.",
    },
    risk: {
      logic:
        "A risk you can model is not truly a risk — it's a decision under uncertainty with calculable parameters. Map the failure modes, assign probabilities, define your exposure limits. Then decide. Unmodeled risk is the only kind that should give you pause.",
      emotion:
        "You don't distrust the risk itself — you distrust your ability to control the outcome once you commit. That's legitimate. Build in the checkpoints that let you course-correct. Then it becomes a managed process, not a leap.",
      lossAversion:
        "You don't trust this risk because you can't see the full downside map. That's the right instinct. Don't take it until you can. But also recognize that refining the map indefinitely is just another form of avoidance.",
    },
    trust: {
      logic:
        "You don't trust them because they operate outside your model. That's not intuition — that's your need for predictability rejecting what you can't map. Examine whether the distrust serves you or just protects your framework.",
      emotion:
        "The distrust isn't irrational — it's your system flagging an unresolvable variable. Someone whose behavior you can't predict is a risk to your operating model. You're right to take it seriously.",
      lossAversion:
        "An untrusted actor inside your system is a chronic vulnerability. Every interaction with them is a potential failure point. Resolve the trust gap explicitly — through evidence, agreements, or removal — before it compromises something critical.",
    },
    fallbacks: [
      "Before I can engage with that, I need to understand what outcome you're trying to preserve or protect.",
      "What variable is currently outside your control that's creating this uncertainty?",
      "Reframe it as a system problem. What's destabilized, and what does stability look like from the other side?",
    ],
  },
};

// ---------------------------------------------------------------------------
// Scenario detection
// ---------------------------------------------------------------------------

function detectScenario(input: string): ScenarioKey | null {
  const lower = input.toLowerCase();
  for (const [scenario, keywords] of Object.entries(SCENARIO_KEYWORDS) as [
    ScenarioKey,
    readonly string[],
  ][]) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        return scenario;
      }
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Persuasion variant resolution
// Collapse the 5-way PersuasionProfile down to the 3-way variant keys
// ---------------------------------------------------------------------------

const PERSUASION_VARIANT_MAP: Readonly<Record<keyof PersuasionProfile, PersuasionVariant>> = {
  logic: 'logic',
  emotion: 'emotion',
  authority: 'logic',    // authority-seekers respond to structured reasoning
  challenge: 'emotion',  // challenge-oriented users respond to sharp personal insight
  lossAversion: 'lossAversion',
};

function resolveVariant(profile: PersuasionProfile): PersuasionVariant {
  const dominant = getDominantStyle(profile);
  return PERSUASION_VARIANT_MAP[dominant];
}

// ---------------------------------------------------------------------------
// MockAIProvider implementation
// ---------------------------------------------------------------------------

export class MockAIProvider implements AIProvider {
  async generateResponse(config: AIProviderConfig): Promise<string> {
    const archetypeResponses = RESPONSE_TREE[config.archetype];
    const scenario = detectScenario(config.userInput);

    if (scenario === null) {
      return this.pickFallback(archetypeResponses.fallbacks, config.conversationHistory.length);
    }

    const variant = resolveVariant(config.persuasionProfile);
    return archetypeResponses[scenario][variant];
  }

  private pickFallback(
    fallbacks: readonly [string, string, string],
    historyLength: number,
  ): string {
    return fallbacks[historyLength % fallbacks.length];
  }
}
