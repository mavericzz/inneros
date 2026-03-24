# InnerOS — Archetype Intelligence System

## Overview

InnerOS is a cognitive identity engine where users discover their decision-making archetype through an adaptive psychological test, then interact with that archetype as a living AI personality. The system tracks behavior over time, detects cognitive drift, and creates insight through multi-archetype conflict debates.

This is not a quiz app. It is a self-perception system with replayability and depth.

## Tech Stack

- **Framework:** Vite + React 18 + TypeScript
- **Styling:** CSS Modules (no UI libraries)
- **State:** React Context + custom hooks bridging pure TS engines
- **Storage:** localStorage for persistence (no backend, no auth)
- **AI:** Pluggable AIProvider interface — ships with mocked response trees, swappable for OpenAI/Claude API via Netlify serverless function
- **Deploy:** Netlify (static site + optional functions)
- **Fonts:** Space Grotesk (headlines) + Inter (body) via Google Fonts

## Architecture

Two-layer engine-driven architecture:

```
┌──────────────────────────────────────────────┐
│              UI Shell (React)                 │
│  LandingPage · TestFlow · ArchetypeResult    │
│  ChatView · ConflictView · ShareView         │
├──────────────────────────────────────────────┤
│            React Hooks Bridge                 │
│  useTestEngine · useChatEngine               │
│  useDriftEngine · usePersuasionEngine        │
├──────────────────────────────────────────────┤
│          Pure TypeScript Engines              │
│  AdaptiveTestEngine · TraitVectorEngine      │
│  DriftEngine · PersuasionEngine              │
│  ConflictEngine · AIProvider (interface)      │
├──────────────────────────────────────────────┤
│        Persistence (localStorage)             │
│  UserProfile · ConversationHistory            │
│  TraitVector · DriftState                     │
└──────────────────────────────────────────────┘
```

**Rules:**
- Engines are pure TypeScript. Zero React imports. Zero DOM access. All functions are pure — input in, new state out (immutable).
- Hooks are thin wrappers bridging engines to React components.
- `UserProfile` is the shared state object. Persisted to localStorage on every mutation. Always returns new object (never mutated).
- `AIProvider` is an interface. Mock implementation ships by default. Real API implementation is a single file swap.

## Visual Design System

### Color Palette

| Element | Value |
|---------|-------|
| Background | #F5F0EB (warm cream) |
| Card surface | #FFFFFF |
| Text primary | #1A1A2E |
| Text secondary | rgba(26,26,46,0.5) |
| Text muted | rgba(26,26,46,0.35) |

### Archetype Colors

| Archetype | Color | Emoji | Light Tint |
|-----------|-------|-------|------------|
| Silent Strategist | #2D3A8C | 🧊 | #E8EBFF |
| Chaos Architect | #B8336A | 🔥 | #FFE4EF |
| Emotional Operator | #E07B39 | 🌊 | #FFF0E4 |
| Precision Builder | #2A7B6F | ⚙️ | #E0F5F0 |
| Risk Engine | #C23838 | ⚡ | #FFE4E4 |
| Control Architect | #5B4BA8 | 🏛️ | #EEEBFF |

### Typography

- Headlines: Space Grotesk, 700 weight, tight letter-spacing (-0.5px to -2px)
- Body: Inter, 400/500 weight
- Labels: Inter, 11px, uppercase, letter-spacing 1.5-2px
- Scale: 11px labels → 13px small → 14-15px body → 18-24px headings → 40-56px display

### Spacing & Shapes

- Border radius: 14px (cards, inputs), 20-24px (large cards, sections), 100px (pills, CTAs)
- Card shadows: `0 2px 24px rgba(26,26,46,0.06)`
- Section spacing: 48px between major sections
- Max content width: 1000px (container), 560px (chat/test content)
- Grid: 8pt spacing system

### Interaction

- Transitions: 150-200ms ease
- Hover: translateY(-2px) on cards, border-color shift on options
- Test flow transitions: instant cut with 98% → 100% scale over 200ms
- Selection: archetype color border + light tint background

## Archetype Definitions

### 1. Silent Strategist

- **Core belief:** Timing beats action
- **Strength:** Sees second-order consequences
- **Blind spot:** Misses opportunities due to over-calculation
- **Fear:** Acting too early and losing control
- **Contradiction:** Wants dominance but avoids exposure
- **Tone:** Minimal, precise, slightly cold
- **Color:** #2D3A8C | **Emoji:** 🧊

### 2. Chaos Architect

- **Core belief:** Disruption creates advantage
- **Strength:** Thrives in uncertainty
- **Blind spot:** Destroys stability unnecessarily
- **Fear:** Predictability = stagnation
- **Contradiction:** Needs chaos but suffers from it
- **Tone:** Sharp, provocative, unpredictable
- **Color:** #B8336A | **Emoji:** 🔥

### 3. Emotional Operator

- **Core belief:** People are the system
- **Strength:** Reads emotional dynamics instantly
- **Blind spot:** Overweights feelings vs reality
- **Fear:** Being irrelevant or unseen
- **Contradiction:** Empathetic but manipulative
- **Tone:** Insightful, intense, personal
- **Color:** #E07B39 | **Emoji:** 🌊

### 4. Precision Builder

- **Core belief:** Excellence is engineered
- **Strength:** Executes flawlessly
- **Blind spot:** Over-optimization kills speed
- **Fear:** Imperfection being exposed
- **Contradiction:** Wants scale but obsesses over details
- **Tone:** Structured, exact, disciplined
- **Color:** #2A7B6F | **Emoji:** ⚙️

### 5. Risk Engine

- **Core belief:** Leverage comes from bold moves
- **Strength:** Acts when others hesitate
- **Blind spot:** Underestimates downside
- **Fear:** Missing out on asymmetric upside
- **Contradiction:** Confident but internally volatile
- **Tone:** Direct, fast, decisive
- **Color:** #C23838 | **Emoji:** ⚡

### 6. Control Architect

- **Core belief:** Control creates safety
- **Strength:** Builds stable systems
- **Blind spot:** Resists necessary change
- **Fear:** Losing control to uncertainty
- **Contradiction:** Wants growth but fears disruption
- **Tone:** Firm, rational, slightly rigid
- **Color:** #5B4BA8 | **Emoji:** 🏛️

## Screen-by-Screen Specification

### Screen 1: Landing

- Full-viewport gradient background using all 6 archetype colors: `linear-gradient(135deg, #2D3A8C 0%, #5B4BA8 40%, #B8336A 70%, #E07B39 100%)`
- Radial white highlights for depth
- Logo pill: white dot + "InnerOS" in frosted glass pill
- Headline: "Discover your operating system" (Space Grotesk, 56px, white)
- Subtext: "Six cognitive archetypes. One is running your decisions. Find out which one — and talk to it."
- CTA: White pill button "Begin the test" with shadow
- 6 emoji character bubbles in a row below CTA, frosted glass circles
- Returning users (localStorage has `userProfile`): skip landing, drop into chat

### Screen 2: Test Flow

- White card (#FFF) on cream background (#F5F0EB)
- Gradient progress bar at top (6px height, 100px radius, archetype gradient fill)
- Counter: "4 of 10" in muted text
- Question: Space Grotesk, 24px, 600 weight
- 4 answer options as rounded cards (14px radius, 2px border)
- Hover: border shifts to archetype blue tint
- Selected: archetype blue border + light blue background (#E8EBFF) + blue text
- Auto-advance 200ms after selection with cut + micro-scale transition (98% → 100% over 200ms)
- No back button — decisions are final
- 10 questions total, adaptive selection (see AdaptiveTestEngine)

### Screen 3: Archetype Reveal

**Header section:**
- Background: user's primary archetype color
- Radial white highlight at top center
- Large emoji in frosted circle (96px)
- Archetype name: Space Grotesk, 40px, white, appears immediately (no animation — confrontational)
- Secondary influence: "with [archetype] tendencies" in 50% white
- Punch insight: 16px, 70% white, max 440px width

**Body section:**
- White background
- 2-column trait grid on cream cards:
  - Strength (label in #2A7B6F)
  - Blind Spot (label in #C23838)
- Blurred paywall tease: "Shadow Traits" section, filter:blur(5px), with floating "See full pattern →" unlock button in white pill
- Two pill CTAs: "Talk to your archetype" (primary, archetype color) + "Challenge this" (secondary, outlined)

### Screen 4: Chat + Scenarios

- White card on cream background
- **Archetype switcher:** Horizontal pill row at top. Active = archetype color fill + white text. Inactive = gray tint. Emoji prefix on each. "+3 more" pill for remaining archetypes. Scrollable overflow.
- **Scenario buttons:** Row of pill buttons below switcher. Archetype color tint background + archetype text color. Clicking injects text into conversation and triggers AI response.
  - "I missed an opportunity"
  - "I want to take a risk"
  - "I feel stuck"
  - "I don't trust someone"
- **Transcript:** Single column, left-aligned, no bubbles.
  - User messages: 15px, #1A1A2E, font-weight 500
  - AI messages: 15px, rgba(26,26,46,0.6), line-height 1.7
  - No archetype label repeated per message
- **Input:** Cream background rounded input at bottom, always visible
- **Compare button:** "Compare perspectives" in bottom-right triggers conflict/debate view

### Screen 5: Conflict Debate

- White card on cream background
- User prompt displayed at top: "You said:" label + quoted input (Space Grotesk, 20px)
- Stacked response cards, one per archetype (3 default, expandable):
  - Left border: 4px in archetype color
  - Background: archetype color at 4% opacity
  - Name: emoji + archetype name in archetype color, 13px bold
  - Response: 14px, 70% opacity
- "Let them challenge each other →" toggle: triggers second pass where each archetype critiques another
- Debate mode responses appear nested under original response cards

## Engine Specifications

### AdaptiveTestEngine

**State:**
```typescript
interface TestState {
  traitWeights: TraitVector
  answeredIds: string[]
  currentPhase: 'broad' | 'narrowing' | 'confirmation'
  questionIndex: number
}

interface TraitVector {
  risk: number
  control: number
  emotion: number
  speed: number
  structure: number
}
```

**Question pool:** ~25 scenario-based questions. Each has:
- `id`, `scenario` (question text), 4 `answers`
- Each answer has hidden `weights: Partial<TraitVector>`
- Tags for selection targeting

**Selection logic:**
- Q1–Q3 (broad): questions covering most unsampled axes
- Q4–Q7 (narrowing): target axis with highest ambiguity between top-2 archetype candidates
- Q8–Q10 (confirmation): differentiate top-2 + one contradiction question

**Resolution:**
- Map final `TraitVector` to closest archetype via vector distance
- Secondary influence = second-closest if within 30% distance of primary
- Output: `{ primary: ArchetypeId, secondary: ArchetypeId | null, traitVector: TraitVector }`

**Reference vectors:** Each archetype has a canonical 5D reference vector defining its ideal trait profile. These are derived during implementation from the archetype definitions (e.g., Silent Strategist = high control, high structure, low speed, low emotion, moderate risk). Exact values are an implementation detail.

**Question content:** The ~25 question pool is authored during implementation as a distinct task. The spec defines the structure and selection logic; question writing is content work.

### TraitVectorEngine

Owns the canonical `TraitVector`. Updated by:
- Test answers (initial seeding, highest weight)
- Chat message classification (ongoing, lower weight)
- Scenario selections (medium weight)

All updates return new vector (immutable). Values normalized to -10 to +10 range.

### DriftEngine

**Input:** Current `TraitVector` vs vector at archetype assignment.
**Logic:** Euclidean distance between current and original vectors.
**Thresholds:**
- 0–20: stable
- 20–50: hybrid ("drifting toward [archetype] patterns")
- 50+: shift (new archetype emerging)

**Output:** `{ driftScore: number, status: 'stable' | 'hybrid' | 'shift', emergingArchetype: ArchetypeId | null }`

**UI signals (subtle only):**
- "Your pattern is shifting" — small label, no explanation
- "Updated insight available" — on re-entry
- Never say "You changed archetype" — say "Your decisions are aligning with a different operating logic"

### PersuasionEngine

**Profile:**
```typescript
interface PersuasionProfile {
  logic: number
  emotion: number
  authority: number
  challenge: number
  lossAversion: number
}
```

**Classification:** Regex + word lists on user messages:
- Analytical language → logic++
- Emotional wording → emotion++
- Hesitation/uncertainty → lossAversion++
- Defensive tone → challenge--
- Seeking certainty → authority++

**Output:** `getDominantStyle()` returns the top persuasion axis. AIProvider uses this to modulate response tone.

### ConflictEngine

**Input:** User message + list of archetype IDs to generate perspectives from.
**Process:**
1. Calls `AIProvider.generateResponse()` for each archetype (parallel)
2. Optional second pass: each archetype critiques another's response
**Output:** Array of `{ archetypeId, response, critique?: string }`

### AIProvider Interface

```typescript
interface AIProvider {
  generateResponse(config: {
    archetype: ArchetypeId
    userInput: string
    traitVector: TraitVector
    persuasionProfile: PersuasionProfile
    driftSignal: DriftStatus
    conversationHistory: Message[]
  }): Promise<string>
}
```

**Mock implementation (ships by default):**
- Response trees per archetype: ~8-12 responses covering scenario buttons + common input patterns
- Keyword matching on user input to select response branch
- Persuasion profile modulates which variant of a response is returned (e.g., logic-heavy vs loss-aversion framing)
- Fallback responses per archetype that stay in-character for unmatched input

**AI response rules:**
- No "It depends"
- No motivational tone
- No long paragraphs
- Max 4–6 sentences
- Each response includes: insight, reframe, implicit judgment
- Responses must feel like thinking, not answering

**Real implementation (future swap):**
- Netlify serverless function at `/api/chat`
- System prompt per archetype includes: archetype definition, trait vector, persuasion style, drift signal
- Same interface, different import

## Persistence Schema (localStorage)

```typescript
interface StoredUserProfile {
  primaryArchetype: ArchetypeId
  secondaryInfluence: ArchetypeId | null
  traitVector: TraitVector
  persuasionProfile: PersuasionProfile
  driftScore: number
  driftStatus: 'stable' | 'hybrid' | 'shift'
  emergingArchetype: ArchetypeId | null
  originalTraitVector: TraitVector
  conversationHistory: Message[]
  lastScenario: string | null
  sessionCount: number
  createdAt: string
  updatedAt: string
}
```

**Returning user behavior:**
- If `userProfile` exists in localStorage: skip landing, drop into chat
- If drift detected since last session: show "Your pattern has evolved" interstitial before chat
- Session count increments on each visit

## Monetization Touchpoints

Three escalating layers. All use blurred content + teasing copy. No aggressive CTAs.

### Layer 1: Result Screen
- Blurred "Shadow Traits" card below strength/blind spot
- Unlock CTA: "See full pattern →"

### Layer 2: After 3 Chat Messages
- Subtle banner: "Full persuasion profile available"
- Shows partial insight: "You respond most to [X] — [unlock to see why]"

### Layer 3: At Drift Detection
- "Your pattern is shifting... [see the full evolution]"
- Blurred archetype evolution timeline

**CTA language (never use "Upgrade"):**
- "See the full pattern"
- "Unlock your full profile"
- "See why"

**Payment scope:** V1 builds the tease UI only. CTAs are non-functional — they show the blurred content and styled unlock buttons but do not wire to any payment system. Payment integration (Stripe, etc.) is deferred to a future iteration.

## Viral Sharing

Users share a **specific AI response**, not a result badge.

**Format:**
> "This is what my Silent Strategist told me when I said 'I feel stuck':
> [response text]"
> — InnerOS

**Implementation:**
- "Share this insight" button on any AI response (appears on hover/tap)
- Copies formatted text to clipboard
- Share card generation is deferred — V1 is clipboard copy only
- Link back to app included in copied text

## File Structure

```
src/
├── engines/
│   ├── types.ts                 # Shared types: TraitVector, ArchetypeId, etc.
│   ├── archetypes.ts            # Archetype definitions (all 6)
│   ├── AdaptiveTestEngine.ts    # Question pool, selection, scoring
│   ├── TraitVectorEngine.ts     # Trait vector management
│   ├── DriftEngine.ts           # Drift detection
│   ├── PersuasionEngine.ts      # Persuasion profile classification
│   ├── ConflictEngine.ts        # Multi-archetype debate generation
│   ├── AIProvider.ts            # Interface definition
│   └── MockAIProvider.ts        # Pre-written response trees
├── hooks/
│   ├── useTestEngine.ts
│   ├── useChatEngine.ts
│   ├── useDriftEngine.ts
│   ├── usePersuasionEngine.ts
│   └── useUserProfile.ts
├── components/
│   ├── Landing/
│   │   └── LandingPage.tsx
│   │   └── LandingPage.module.css
│   ├── TestFlow/
│   │   ├── TestFlow.tsx
│   │   ├── QuestionCard.tsx
│   │   └── TestFlow.module.css
│   ├── Result/
│   │   ├── ArchetypeResult.tsx
│   │   ├── TraitCard.tsx
│   │   ├── PaywallTease.tsx
│   │   └── Result.module.css
│   ├── Chat/
│   │   ├── ChatView.tsx
│   │   ├── ArchetypeSwitcher.tsx
│   │   ├── ScenarioSelector.tsx
│   │   ├── MessageList.tsx
│   │   └── Chat.module.css
│   ├── Conflict/
│   │   ├── ConflictView.tsx
│   │   ├── DebateCard.tsx
│   │   └── Conflict.module.css
│   └── Share/
│       ├── ShareButton.tsx
│       ├── ShareCard.tsx
│       └── Share.module.css
├── styles/
│   ├── global.css               # Reset, fonts, CSS variables
│   └── tokens.css               # Design tokens (colors, spacing, radii)
├── App.tsx                       # Router + context providers
├── main.tsx                      # Entry point
└── router.tsx                    # Route definitions
index.html
vite.config.ts
tsconfig.json
package.json
netlify.toml
```

## Routing

```
/           → LandingPage (or redirect to /chat if returning user)
/test       → TestFlow
/result     → ArchetypeResult
/chat       → ChatView (default: primary archetype)
/debate     → ConflictView
```

Client-side routing via react-router-dom. Netlify `_redirects` catches all routes to `index.html`.

## Testing Strategy

- **Engine unit tests:** Each engine tested in isolation. Pure functions, no React needed. Jest/Vitest.
- **Scoring accuracy:** Verify that specific answer combinations produce expected archetypes.
- **Drift thresholds:** Verify stable/hybrid/shift boundaries.
- **Component tests:** React Testing Library for key UI interactions (answer selection, archetype switching, scenario injection).
- **Target coverage:** 80%+ on engines, reasonable coverage on components.
