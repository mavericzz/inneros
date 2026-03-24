import { createBrowserRouter } from 'react-router-dom'

const LandingPage = () => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h1>InnerOS</h1>
    <p>Know Your Cognitive Identity</p>
  </div>
)

const TestPage = () => (
  <div style={{ padding: '2rem' }}>
    <h1>Assessment</h1>
    <p>Cognitive identity test — coming soon.</p>
  </div>
)

const ResultPage = () => (
  <div style={{ padding: '2rem' }}>
    <h1>Your Results</h1>
    <p>Result breakdown — coming soon.</p>
  </div>
)

const ChatPage = () => (
  <div style={{ padding: '2rem' }}>
    <h1>Chat</h1>
    <p>AI conversation — coming soon.</p>
  </div>
)

const DebatePage = () => (
  <div style={{ padding: '2rem' }}>
    <h1>Debate</h1>
    <p>Archetype debate arena — coming soon.</p>
  </div>
)

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/test',
    element: <TestPage />,
  },
  {
    path: '/result',
    element: <ResultPage />,
  },
  {
    path: '/chat',
    element: <ChatPage />,
  },
  {
    path: '/debate',
    element: <DebatePage />,
  },
])
