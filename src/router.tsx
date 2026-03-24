import { createBrowserRouter } from 'react-router-dom'
import { LandingPage } from './components/Landing/LandingPage'
import { TestFlow } from './components/TestFlow/TestFlow'
import { ArchetypeResult } from './components/Result/ArchetypeResult'
import { ConflictView } from './components/Conflict/ConflictView'
import { ChatView } from './components/Chat/ChatView'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/test',
    element: <TestFlow />,
  },
  {
    path: '/result',
    element: <ArchetypeResult />,
  },
  {
    path: '/chat',
    element: <ChatView />,
  },
  {
    path: '/debate',
    element: <ConflictView />,
  },
])
