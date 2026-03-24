# InnerOS Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete cognitive identity web app — adaptive test, archetype reveal, AI chat, multi-archetype debate — deployable to Netlify.

**Architecture:** Two-layer engine-driven. Pure TypeScript engines handle all logic (scoring, drift, persuasion, AI). React UI shell consumes engines via hooks. localStorage for persistence.

**Tech Stack:** Vite, React 18, TypeScript, CSS Modules, react-router-dom, Vitest

**Spec:** `docs/superpowers/specs/2026-03-24-inneros-archetype-intelligence-design.md`

---

## Task 1: Project Scaffold

**Files:**
- Create: `package.json`
- Create: `vite.config.ts`
- Create: `tsconfig.json`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Create: `src/router.tsx`
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Create: `netlify.toml`
- Create: `public/_redirects`

- [ ] **Step 1: Initialize Vite + React + TypeScript project**

```bash
npm create vite@latest . -- --template react-ts
```

- [ ] **Step 2: Install dependencies**

```bash
npm install react-router-dom
npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom
```

- [ ] **Step 3: Configure Vitest in vite.config.ts**

```typescript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
})
```

- [ ] **Step 4: Create test setup file**

Create `src/test-setup.ts`:
```typescript
import '@testing-library/jest-dom'
```

- [ ] **Step 5: Create design tokens CSS**

Create `src/styles/tokens.css` with all colors, spacing, typography, and archetype color variables from the spec (Background #F5F0EB, Card #FFFFFF, Text #1A1A2E, all 6 archetype colors + light tints, font families, radii, shadows).

- [ ] **Step 6: Create global CSS**

Create `src/styles/global.css` with reset, font imports (Space Grotesk + Inter from Google Fonts), body styling, and import of tokens.css.

- [ ] **Step 7: Create router.tsx with all routes**

```typescript
import { createBrowserRouter } from 'react-router-dom'

// Placeholder components for now
const Placeholder = ({ name }: { name: string }) => <div>{name}</div>

export const router = createBrowserRouter([
  { path: '/', element: <Placeholder name="Landing" /> },
  { path: '/test', element: <Placeholder name="Test" /> },
  { path: '/result', element: <Placeholder name="Result" /> },
  { path: '/chat', element: <Placeholder name="Chat" /> },
  { path: '/debate', element: <Placeholder name="Debate" /> },
])
```

- [ ] **Step 8: Wire App.tsx with RouterProvider**

```typescript
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import './styles/global.css'

export default function App() {
  return <RouterProvider router={router} />
}
```

- [ ] **Step 9: Create netlify.toml and _redirects**

`netlify.toml`:
```toml
[build]
  command = "npm run build"
  publish = "dist"
```

`public/_redirects`:
```
/*    /index.html   200
```

- [ ] **Step 10: Verify dev server runs**

```bash
npm run dev
```

Visit localhost — should show "Landing" placeholder.

- [ ] **Step 11: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TypeScript project with routing and design tokens"
```

---

## Task 2: Types & Archetype Definitions

**Files:**
- Create: `src/engines/types.ts`
- Create: `src/engines/archetypes.ts`
- Test: `src/engines/__tests__/archetypes.test.ts`

- [ ] **Step 1: Write test for archetype definitions**

Create `src/engines/__tests__/archetypes.test.ts`:
```typescript
import { describe, it, expect } from 'vitest'
import { ARCHETYPES, ArchetypeId } from '../archetypes'

describe('ARCHETYPES', () => {
  it('defines exactly 6 archetypes', () => {
    expect(Object.keys(ARCHETYPES)).toHaveLength(6)
  })

  it('each archetype has required fields', () => {
    for (const [id, arch] of Object.entries(ARCHETYPES)) {
      expect(arch.id).toBe(id)
      expect(arch.name).toBeTruthy()
      expect(arch.emoji).toBeTruthy()
      expect(arch.color).toMatch(/^#[0-9A-F]{6}$/i)
      expect(arch.lightTint).toMatch(/^#[0-9A-F]{6}$/i)
      expect(arch.coreBelief).toBeTruthy()
      expect(arch.strength).toBeTruthy()
      expect(arch.blindSpot).toBeTruthy()
      expect(arch.fear).toBeTruthy()
      expect(arch.contradiction).toBeTruthy()
      expect(arch.tone).toBeTruthy()
      expect(arch.referenceVector).toBeDefined()
    }
  })

  it('each reference vector has all 5 trait axes', () => {
    for (const arch of Object.values(ARCHETYPES)) {
      const v = arch.referenceVector
      expect(v).toHaveProperty('risk')
      expect(v).toHaveProperty('control')
      expect(v).toHaveProperty('emotion')
      expect(v).toHaveProperty('speed')
      expect(v).toHaveProperty('structure')
    }
  })
})
```

- [ ] **Step 2: Run test — verify it fails**

```bash
npx vitest run src/engines/__tests__/archetypes.test.ts
```

Expected: FAIL — modules don't exist.

- [ ] **Step 3: Create types.ts**

Create `src/engines/types.ts` with all shared types: `TraitVector`, `ArchetypeId` (union of 6 string literals), `Archetype`, `TestState`, `PersuasionProfile`, `DriftStatus`, `Message`, `StoredUserProfile`, `AIProviderConfig`. All types from the spec's TypeScript interfaces.

- [ ] **Step 4: Create archetypes.ts**

Create `src/engines/archetypes.ts` with `ARCHETYPES` record mapping each `ArchetypeId` to its full definition including: id, name, emoji, color, lightTint, coreBelief, strength, blindSpot, fear, contradiction, tone, and referenceVector (5D TraitVector derived from the archetype personality — e.g., Silent Strategist: `{ risk: -3, control: 8, emotion: -5, speed: -6, structure: 7 }`).

- [ ] **Step 5: Run test — verify it passes**

```bash
npx vitest run src/engines/__tests__/archetypes.test.ts
```

Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/engines/types.ts src/engines/archetypes.ts src/engines/__tests__/archetypes.test.ts
git commit -m "feat: add shared types and archetype definitions with reference vectors"
```

---

## Task 3: TraitVectorEngine

**Files:**
- Create: `src/engines/TraitVectorEngine.ts`
- Test: `src/engines/__tests__/TraitVectorEngine.test.ts`

- [ ] **Step 1: Write tests**

Create `src/engines/__tests__/TraitVectorEngine.test.ts`:

Test cases:
- `createEmpty()` returns all zeros
- `applyWeights()` adds partial weights to vector, returns new object (immutability)
- `applyWeights()` does not mutate original
- `normalize()` clamps all values to -10..+10
- `distance()` computes euclidean distance between two vectors
- `findClosestArchetype()` returns correct archetype ID for a given vector
- `findSecondary()` returns secondary if within 30% distance of primary, null otherwise

- [ ] **Step 2: Run tests — verify they fail**

```bash
npx vitest run src/engines/__tests__/TraitVectorEngine.test.ts
```

- [ ] **Step 3: Implement TraitVectorEngine.ts**

Pure functions:
- `createEmpty(): TraitVector`
- `applyWeights(vector: TraitVector, weights: Partial<TraitVector>, multiplier?: number): TraitVector`
- `normalize(vector: TraitVector): TraitVector`
- `distance(a: TraitVector, b: TraitVector): number`
- `findClosestArchetype(vector: TraitVector): ArchetypeId`
- `findSecondary(vector: TraitVector, primary: ArchetypeId): ArchetypeId | null`

- [ ] **Step 4: Run tests — verify they pass**

```bash
npx vitest run src/engines/__tests__/TraitVectorEngine.test.ts
```

- [ ] **Step 5: Commit**

```bash
git add src/engines/TraitVectorEngine.ts src/engines/__tests__/TraitVectorEngine.test.ts
git commit -m "feat: add TraitVectorEngine with distance, normalization, and archetype matching"
```

---

## Task 4: AdaptiveTestEngine

**Files:**
- Create: `src/engines/AdaptiveTestEngine.ts`
- Create: `src/engines/questionPool.ts`
- Test: `src/engines/__tests__/AdaptiveTestEngine.test.ts`

- [ ] **Step 1: Write tests**

Test cases:
- `createTestState()` returns initial state with empty weights and broad phase
- `selectNextQuestion()` in broad phase returns question covering unsampled axes
- `selectNextQuestion()` in narrowing phase targets highest-ambiguity axis
- `answerQuestion()` updates trait weights and advances index
- `answerQuestion()` transitions phase at correct boundaries (Q3→narrowing, Q7→confirmation)
- `resolveArchetype()` returns correct primary + secondary from known weight sets
- Questions are never repeated (answered IDs tracked)

- [ ] **Step 2: Run tests — verify they fail**

```bash
npx vitest run src/engines/__tests__/AdaptiveTestEngine.test.ts
```

- [ ] **Step 3: Create questionPool.ts**

Create `src/engines/questionPool.ts` with 25 scenario-based questions. Each question:
```typescript
interface Question {
  id: string
  scenario: string
  tags: (keyof TraitVector)[]
  answers: {
    text: string
    weights: Partial<TraitVector>
  }[]
}
```

Write psychologically nuanced scenarios — no obvious scoring. All 4 answers must feel valid. Cover all 5 trait axes multiple times.

- [ ] **Step 4: Implement AdaptiveTestEngine.ts**

Pure functions:
- `createTestState(): TestState`
- `selectNextQuestion(state: TestState): Question`
- `answerQuestion(state: TestState, questionId: string, answerIndex: number): TestState`
- `resolveArchetype(state: TestState): { primary: ArchetypeId, secondary: ArchetypeId | null, traitVector: TraitVector }`
- `isComplete(state: TestState): boolean`

Selection logic:
- Q1–Q3 (broad): sort questions by coverage of unsampled axes, pick top
- Q4–Q7 (narrowing): find top-2 archetype candidates, find axis with smallest gap, pick question tagged for that axis
- Q8–Q10 (confirmation): pick questions that maximize differentiation between top-2

- [ ] **Step 5: Run tests — verify they pass**

```bash
npx vitest run src/engines/__tests__/AdaptiveTestEngine.test.ts
```

- [ ] **Step 6: Commit**

```bash
git add src/engines/AdaptiveTestEngine.ts src/engines/questionPool.ts src/engines/__tests__/AdaptiveTestEngine.test.ts
git commit -m "feat: add AdaptiveTestEngine with question pool and adaptive selection logic"
```

---

## Task 5: DriftEngine

**Files:**
- Create: `src/engines/DriftEngine.ts`
- Test: `src/engines/__tests__/DriftEngine.test.ts`

- [ ] **Step 1: Write tests**

Test cases:
- `calculateDrift()` returns 0 when vectors are identical → status 'stable'
- `calculateDrift()` returns 'hybrid' when distance is 20–50
- `calculateDrift()` returns 'shift' when distance is 50+
- `calculateDrift()` identifies correct emerging archetype on shift
- `calculateDrift()` returns null emergingArchetype when stable

- [ ] **Step 2: Run tests — verify they fail**

- [ ] **Step 3: Implement DriftEngine.ts**

```typescript
function calculateDrift(original: TraitVector, current: TraitVector): DriftStatus
```

Uses `TraitVectorEngine.distance()` and `TraitVectorEngine.findClosestArchetype()`.

- [ ] **Step 4: Run tests — verify they pass**

- [ ] **Step 5: Commit**

```bash
git add src/engines/DriftEngine.ts src/engines/__tests__/DriftEngine.test.ts
git commit -m "feat: add DriftEngine with stable/hybrid/shift detection"
```

---

## Task 6: PersuasionEngine

**Files:**
- Create: `src/engines/PersuasionEngine.ts`
- Test: `src/engines/__tests__/PersuasionEngine.test.ts`

- [ ] **Step 1: Write tests**

Test cases:
- `createProfile()` returns all zeros
- `classifyMessage()` detects analytical language → increases logic
- `classifyMessage()` detects emotional language → increases emotion
- `classifyMessage()` detects hesitation → increases lossAversion
- `classifyMessage()` detects defensive tone → decreases challenge
- `classifyMessage()` detects certainty-seeking → increases authority
- `getDominantStyle()` returns axis with highest value
- `classifyMessage()` returns new profile (immutability)

- [ ] **Step 2: Run tests — verify they fail**

- [ ] **Step 3: Implement PersuasionEngine.ts**

Functions:
- `createProfile(): PersuasionProfile`
- `classifyMessage(profile: PersuasionProfile, message: string): PersuasionProfile`
- `getDominantStyle(profile: PersuasionProfile): keyof PersuasionProfile`

Use regex + word lists for classification. Word lists:
- Logic: "because", "therefore", "analyze", "data", "evidence", "ratio", "probability", "logically"
- Emotion: "feel", "afraid", "hurt", "love", "frustrated", "anxious", "worried", "angry"
- Hesitation: "maybe", "not sure", "what if", "might", "could", "don't know", "uncertain"
- Defensive: "but", "you don't understand", "that's not", "wrong", "disagree"
- Authority: "should I", "what's the right", "tell me", "is it correct", "best way"

- [ ] **Step 4: Run tests — verify they pass**

- [ ] **Step 5: Commit**

```bash
git add src/engines/PersuasionEngine.ts src/engines/__tests__/PersuasionEngine.test.ts
git commit -m "feat: add PersuasionEngine with message classification and profile tracking"
```

---

## Task 7: AIProvider Interface + MockAIProvider

**Files:**
- Create: `src/engines/AIProvider.ts`
- Create: `src/engines/MockAIProvider.ts`
- Test: `src/engines/__tests__/MockAIProvider.test.ts`

- [ ] **Step 1: Write tests**

Test cases:
- MockAIProvider returns a response for each scenario button text per archetype
- MockAIProvider returns a fallback response for unknown input
- MockAIProvider responses are in-character (contain no motivational language)
- MockAIProvider respects persuasion profile (logic-heavy input gets structured response)
- Response is max 6 sentences

- [ ] **Step 2: Run tests — verify they fail**

- [ ] **Step 3: Create AIProvider.ts interface**

```typescript
export interface AIProvider {
  generateResponse(config: AIProviderConfig): Promise<string>
}
```

- [ ] **Step 4: Create MockAIProvider.ts**

Implement `MockAIProvider` class. For each of the 6 archetypes, create response trees:
- 4 scenario responses (stuck, opportunity, risk, trust)
- 3 persuasion variants per scenario (logic, emotion, lossAversion)
- 3 fallback responses per archetype
- Keyword matching on user input to select branch
- Persuasion profile selects variant

Write all responses in-character per archetype tone. Sharp, confrontational, no fluff. Follow the AI response rules from the spec.

- [ ] **Step 5: Run tests — verify they pass**

- [ ] **Step 6: Commit**

```bash
git add src/engines/AIProvider.ts src/engines/MockAIProvider.ts src/engines/__tests__/MockAIProvider.test.ts
git commit -m "feat: add AIProvider interface and MockAIProvider with per-archetype response trees"
```

---

## Task 8: ConflictEngine

**Files:**
- Create: `src/engines/ConflictEngine.ts`
- Test: `src/engines/__tests__/ConflictEngine.test.ts`

- [ ] **Step 1: Write tests**

Test cases:
- `generatePerspectives()` returns one response per requested archetype
- `generatePerspectives()` calls AIProvider for each archetype
- `generateDebate()` adds critique field to each perspective
- Responses are distinct per archetype (not identical)

- [ ] **Step 2: Run tests — verify they fail**

- [ ] **Step 3: Implement ConflictEngine.ts**

```typescript
async function generatePerspectives(
  provider: AIProvider,
  archetypeIds: ArchetypeId[],
  userInput: string,
  context: { traitVector: TraitVector, persuasionProfile: PersuasionProfile, driftSignal: DriftStatus }
): Promise<{ archetypeId: ArchetypeId, response: string }[]>

async function generateDebate(
  provider: AIProvider,
  perspectives: { archetypeId: ArchetypeId, response: string }[],
  userInput: string,
  context: { traitVector: TraitVector, persuasionProfile: PersuasionProfile, driftSignal: DriftStatus }
): Promise<{ archetypeId: ArchetypeId, response: string, critique: string }[]>
```

Uses `Promise.all` for parallel archetype calls.

- [ ] **Step 4: Run tests — verify they pass**

- [ ] **Step 5: Commit**

```bash
git add src/engines/ConflictEngine.ts src/engines/__tests__/ConflictEngine.test.ts
git commit -m "feat: add ConflictEngine with multi-archetype perspectives and debate mode"
```

---

## Task 9: Persistence Layer + useUserProfile Hook

**Files:**
- Create: `src/engines/persistence.ts`
- Create: `src/hooks/useUserProfile.ts`
- Test: `src/engines/__tests__/persistence.test.ts`

- [ ] **Step 1: Write tests for persistence**

Test cases:
- `saveProfile()` writes to localStorage
- `loadProfile()` reads from localStorage, returns null if missing
- `loadProfile()` returns parsed StoredUserProfile
- `updateProfile()` returns new object (immutability), saves to localStorage
- `clearProfile()` removes from localStorage
- `incrementSession()` increases sessionCount

- [ ] **Step 2: Run tests — verify they fail**

- [ ] **Step 3: Implement persistence.ts**

Functions:
- `saveProfile(profile: StoredUserProfile): void`
- `loadProfile(): StoredUserProfile | null`
- `updateProfile(profile: StoredUserProfile, updates: Partial<StoredUserProfile>): StoredUserProfile` — returns new object, auto-saves
- `clearProfile(): void`
- `createInitialProfile(result: { primary, secondary, traitVector }): StoredUserProfile`

- [ ] **Step 4: Run tests — verify they pass**

- [ ] **Step 5: Create useUserProfile hook**

Create `src/hooks/useUserProfile.ts`:
- Wraps persistence functions in React state
- Provides: `profile`, `updateProfile`, `clearProfile`, `isReturningUser`
- Auto-loads on mount
- Auto-saves on every update

- [ ] **Step 6: Commit**

```bash
git add src/engines/persistence.ts src/engines/__tests__/persistence.test.ts src/hooks/useUserProfile.ts
git commit -m "feat: add persistence layer and useUserProfile hook"
```

---

## Task 10: Landing Page

**Files:**
- Create: `src/components/Landing/LandingPage.tsx`
- Create: `src/components/Landing/LandingPage.module.css`
- Modify: `src/router.tsx` — replace placeholder with LandingPage

- [ ] **Step 1: Create LandingPage.module.css**

Full-viewport layout. Gradient background (`linear-gradient(135deg, #2D3A8C 0%, #5B4BA8 40%, #B8336A 70%, #E07B39 100%)`). Radial white highlights. Centered content. Logo pill with frosted glass. Headline 56px Space Grotesk white. Subtext 18px 65% white. White pill CTA with shadow. Character emoji bubbles row with frosted glass circles.

- [ ] **Step 2: Create LandingPage.tsx**

Component renders the landing screen per spec. Uses `useUserProfile` to check returning user — if `isReturningUser`, redirect to `/chat` via `useNavigate`. "Begin the test" button navigates to `/test`.

- [ ] **Step 3: Update router.tsx**

Replace Landing placeholder with `<LandingPage />` import.

- [ ] **Step 4: Verify in browser**

```bash
npm run dev
```

Visit localhost — landing page with gradient, headline, CTA, emoji bubbles.

- [ ] **Step 5: Commit**

```bash
git add src/components/Landing/ src/router.tsx
git commit -m "feat: add landing page with gradient background and archetype emoji bubbles"
```

---

## Task 11: Test Flow UI + useTestEngine Hook

**Files:**
- Create: `src/hooks/useTestEngine.ts`
- Create: `src/components/TestFlow/TestFlow.tsx`
- Create: `src/components/TestFlow/QuestionCard.tsx`
- Create: `src/components/TestFlow/TestFlow.module.css`
- Modify: `src/router.tsx`

- [ ] **Step 1: Create useTestEngine hook**

Create `src/hooks/useTestEngine.ts`:
- Manages `TestState` in React state
- Exposes: `currentQuestion`, `questionIndex`, `totalQuestions`, `selectAnswer(index)`, `isComplete`, `result`
- `selectAnswer` calls `answerQuestion` + `selectNextQuestion` from AdaptiveTestEngine
- When `isComplete`, auto-calls `resolveArchetype`

- [ ] **Step 2: Create TestFlow.module.css**

White card on cream background. Gradient progress bar (6px, 100px radius). Counter muted. Question in Space Grotesk 24px. Options as rounded cards (14px radius, 2px border). Hover states. Selected state (archetype blue border + #E8EBFF bg). Micro-scale animation keyframe (98% → 100% over 200ms).

- [ ] **Step 3: Create QuestionCard.tsx**

Renders one question with 4 answer options. Props: `question`, `onSelect(index)`. Handles selected state animation. After 200ms delay, calls `onSelect`.

- [ ] **Step 4: Create TestFlow.tsx**

Uses `useTestEngine`. Renders progress bar, counter, current `QuestionCard`. On completion, saves profile via `useUserProfile.createInitialProfile(result)` and navigates to `/result`.

- [ ] **Step 5: Update router.tsx with TestFlow**

- [ ] **Step 6: Verify in browser**

Navigate through all 10 questions. Progress bar fills. Auto-advance works. Redirects to /result on completion.

- [ ] **Step 7: Commit**

```bash
git add src/hooks/useTestEngine.ts src/components/TestFlow/ src/router.tsx
git commit -m "feat: add adaptive test flow with progress bar and auto-advance"
```

---

## Task 12: Archetype Result Page

**Files:**
- Create: `src/components/Result/ArchetypeResult.tsx`
- Create: `src/components/Result/TraitCard.tsx`
- Create: `src/components/Result/PaywallTease.tsx`
- Create: `src/components/Result/Result.module.css`
- Modify: `src/router.tsx`

- [ ] **Step 1: Create Result.module.css**

Header section: archetype color background, radial highlight, centered. 96px emoji circle with frosted glass. Name 40px white. Secondary text 50% white. Insight 16px 70% white. Body: white background. 2-column trait grid on cream cards. Strength label green (#2A7B6F), Blind Spot label red (#C23838). Paywall blur. Pill CTAs.

- [ ] **Step 2: Create TraitCard.tsx**

Props: `label`, `value`, `type: 'strength' | 'blindSpot'`. Renders cream card with colored label + value text.

- [ ] **Step 3: Create PaywallTease.tsx**

Renders blurred "Shadow Traits" section. `filter: blur(5px)` on content. Floating white pill "See full pattern →" button (non-functional in V1).

- [ ] **Step 4: Create ArchetypeResult.tsx**

Uses `useUserProfile` to get primary archetype, secondary, trait vector. Looks up archetype data from `ARCHETYPES`. Renders header (archetype color bg, emoji, name, secondary, insight), trait cards, paywall tease, CTAs. "Talk to your archetype" navigates to `/chat`. "Challenge this" also navigates to `/chat`.

- [ ] **Step 5: Update router.tsx**

- [ ] **Step 6: Verify in browser**

Complete test → result page shows correct archetype with color, emoji, traits, blurred paywall.

- [ ] **Step 7: Commit**

```bash
git add src/components/Result/ src/router.tsx
git commit -m "feat: add archetype result page with traits, paywall tease, and CTAs"
```

---

## Task 13: Chat View + useChatEngine Hook

**Files:**
- Create: `src/hooks/useChatEngine.ts`
- Create: `src/hooks/useDriftEngine.ts`
- Create: `src/hooks/usePersuasionEngine.ts`
- Create: `src/components/Chat/ChatView.tsx`
- Create: `src/components/Chat/ArchetypeSwitcher.tsx`
- Create: `src/components/Chat/ScenarioSelector.tsx`
- Create: `src/components/Chat/MessageList.tsx`
- Create: `src/components/Chat/Chat.module.css`
- Modify: `src/router.tsx`

- [ ] **Step 1: Create useDriftEngine hook**

Wraps `DriftEngine.calculateDrift()`. Takes original + current trait vectors from profile. Returns `driftStatus`.

- [ ] **Step 2: Create usePersuasionEngine hook**

Manages `PersuasionProfile` in state. Exposes `profile`, `classifyAndUpdate(message)`, `dominantStyle`.

- [ ] **Step 3: Create useChatEngine hook**

Manages conversation state:
- `messages: Message[]`
- `activeArchetype: ArchetypeId`
- `isLoading: boolean`
- `sendMessage(text: string)`: classifies via persuasion engine, updates trait vector, generates response via MockAIProvider, appends to messages
- `switchArchetype(id: ArchetypeId)`: changes active archetype
- `injectScenario(text: string)`: calls sendMessage with scenario text
- Auto-persists conversation to profile

- [ ] **Step 4: Create Chat.module.css**

White card on cream. Switcher: horizontal pill row, active = archetype color bg + white text, inactive = gray. Scenarios: pill buttons with archetype tint. Transcript: left-aligned, user text dark/bold, AI text lighter. Input: cream bg, 14px radius. Compare button bottom-right.

- [ ] **Step 5: Create ArchetypeSwitcher.tsx**

Horizontal scrollable pill row. Shows primary archetype as active, all 6 available. Each pill: emoji + name. Active = archetype color fill. Props: `activeId`, `onSwitch(id)`.

- [ ] **Step 6: Create ScenarioSelector.tsx**

Row of 4 scenario pill buttons. Props: `onSelect(text)`. Buttons: "I missed an opportunity", "I want to take a risk", "I feel stuck", "I don't trust someone".

- [ ] **Step 7: Create MessageList.tsx**

Renders conversation messages. User messages: dark, bold. AI messages: lighter, wider line-height. Auto-scrolls to bottom on new message. Share button appears on hover over AI messages (see Task 15).

- [ ] **Step 8: Create ChatView.tsx**

Composes: ArchetypeSwitcher, ScenarioSelector, MessageList, input field. Uses useChatEngine, useDriftEngine, usePersuasionEngine, useUserProfile. Input field with submit on Enter. "Compare perspectives" button navigates to `/debate` with current input.

- [ ] **Step 9: Update router.tsx**

- [ ] **Step 10: Verify in browser**

Navigate to chat after test. Send messages. Switch archetypes. Click scenarios. Verify transcript style.

- [ ] **Step 11: Commit**

```bash
git add src/hooks/useChatEngine.ts src/hooks/useDriftEngine.ts src/hooks/usePersuasionEngine.ts src/components/Chat/ src/router.tsx
git commit -m "feat: add chat view with archetype switching, scenarios, and transcript UI"
```

---

## Task 14: Conflict Debate View

**Files:**
- Create: `src/components/Conflict/ConflictView.tsx`
- Create: `src/components/Conflict/DebateCard.tsx`
- Create: `src/components/Conflict/Conflict.module.css`
- Modify: `src/router.tsx`

- [ ] **Step 1: Create Conflict.module.css**

White card on cream. User prompt at top (label + quote, Space Grotesk 20px). Debate cards: 4px left border in archetype color, archetype color bg at 4% opacity, 16px radius. Name: emoji + name in archetype color. Response: 14px, 70% opacity. Debate toggle: pill button, muted.

- [ ] **Step 2: Create DebateCard.tsx**

Props: `archetypeId`, `response`, `critique?`. Renders card with archetype color left border, name, response. If critique exists, renders nested critique below.

- [ ] **Step 3: Create ConflictView.tsx**

Reads user's last message from URL search params or chat state. Uses ConflictEngine.generatePerspectives() with 3 default archetypes (primary + 2 others). Renders user prompt + stacked DebateCards. "Let them challenge each other" button calls ConflictEngine.generateDebate() and updates cards with critiques. Back button returns to chat.

- [ ] **Step 4: Update router.tsx**

- [ ] **Step 5: Verify in browser**

Click "Compare perspectives" in chat → debate view shows 3 archetype responses. Click debate toggle → critiques appear.

- [ ] **Step 6: Commit**

```bash
git add src/components/Conflict/ src/router.tsx
git commit -m "feat: add conflict debate view with multi-archetype perspectives and critique mode"
```

---

## Task 15: Share + Monetization UI

**Files:**
- Create: `src/components/Share/ShareButton.tsx`
- Create: `src/components/Share/Share.module.css`

- [ ] **Step 1: Create Share.module.css**

Share button: small, appears on hover/tap over AI messages. Tooltip style. Copied confirmation animation.

- [ ] **Step 2: Create ShareButton.tsx**

Props: `archetypeName`, `userInput`, `aiResponse`. On click: formats text as spec's share format, copies to clipboard via `navigator.clipboard.writeText()`. Shows "Copied" confirmation briefly.

Format:
```
"This is what my [Archetype] told me when I said '[input]':
[response]"
— InnerOS | [app URL]
```

- [ ] **Step 3: Integrate ShareButton into MessageList**

Add ShareButton to each AI message in MessageList.tsx. Appears on hover.

- [ ] **Step 4: Add Layer 2 monetization to ChatView**

After 3 AI messages in conversation, show a subtle banner: "Full persuasion profile available" with blurred partial insight. Non-functional CTA.

- [ ] **Step 5: Verify in browser**

Hover AI message → share button. Click → copies to clipboard. After 3 messages → paywall banner appears.

- [ ] **Step 6: Commit**

```bash
git add src/components/Share/ src/components/Chat/
git commit -m "feat: add share-to-clipboard and chat monetization banner"
```

---

## Task 16: Returning User Flow + Drift UI

**Files:**
- Create: `src/components/DriftInterstitial/DriftInterstitial.tsx`
- Create: `src/components/DriftInterstitial/DriftInterstitial.module.css`
- Modify: `src/components/Landing/LandingPage.tsx`
- Modify: `src/components/Chat/ChatView.tsx`

- [ ] **Step 1: Create DriftInterstitial**

Small interstitial shown before chat when drift is detected. Displays: "Your decisions are aligning with a different operating logic" + emerging archetype name + emoji. CTA: "Continue" → enters chat. Styled with emerging archetype's color.

- [ ] **Step 2: Update Landing to redirect returning users**

In LandingPage, if `isReturningUser`:
- If drift detected → show DriftInterstitial
- Otherwise → redirect to `/chat`

- [ ] **Step 3: Add drift indicator to ChatView**

Small subtle label below archetype switcher when drift status is 'hybrid' or 'shift': "Your pattern is shifting". No explanation. Uses muted text.

- [ ] **Step 4: Add Layer 3 monetization**

When drift is first detected in a session, show blurred card: "Your pattern is shifting... [see the full evolution]". Non-functional CTA.

- [ ] **Step 5: Verify in browser**

Complete test → chat → send several messages → reload → verify returning user flow. Manually adjust localStorage drift score to test interstitial.

- [ ] **Step 6: Commit**

```bash
git add src/components/DriftInterstitial/ src/components/Landing/ src/components/Chat/
git commit -m "feat: add returning user flow with drift interstitial and evolution indicators"
```

---

## Task 17: Polish, Integration Test, Deploy Prep

**Files:**
- Modify: various files for polish
- Create: `src/engines/__tests__/integration.test.ts`

- [ ] **Step 1: Write integration test**

Test the full flow in pure engine layer:
1. Create test state
2. Answer 10 questions with known weights
3. Verify resolved archetype matches expectations
4. Send chat messages
5. Verify persuasion profile updates
6. Verify drift calculation
7. Generate conflict perspectives

- [ ] **Step 2: Run integration test**

```bash
npx vitest run src/engines/__tests__/integration.test.ts
```

- [ ] **Step 3: Run full test suite**

```bash
npx vitest run
```

Fix any failures.

- [ ] **Step 4: Production build test**

```bash
npm run build
```

Verify no build errors.

- [ ] **Step 5: Visual polish pass**

Walk through entire flow in browser:
- Landing → Test → Result → Chat → Debate
- Check spacing, typography, colors match spec
- Test responsive behavior (narrow viewport)
- Fix any visual issues

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "test: add integration tests and polish visual details"
```

- [ ] **Step 7: Final verification**

```bash
npm run build && npx serve dist
```

Verify built app works. All routes load. localStorage persistence works across page reloads.

- [ ] **Step 8: Commit any final fixes**

```bash
git add -A
git commit -m "chore: final build verification and fixes"
```
