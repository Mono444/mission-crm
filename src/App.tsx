import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppStateProvider } from '@/state/AppStateContext'
import { Layout } from '@/components/layout/Layout'
import { Dashboard } from '@/pages/Dashboard'
import { ThemePages } from '@/pages/ThemePages'
import { ThemePageDetail } from '@/pages/ThemePageDetail'
import { ClientDetail } from '@/pages/ClientDetail'
import { PersonalBrand } from '@/pages/PersonalBrand'
import { PostingPhase } from '@/pages/PostingPhase'
import { Kanban } from '@/pages/Kanban'
import { Reels } from '@/pages/Reels'
import { Finance } from '@/pages/Finance'
import { YoutubeAutomation } from '@/pages/YoutubeAutomation'
import { Notes } from '@/pages/Notes'

export default function App() {
  return (
    <BrowserRouter>
      <AppStateProvider>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="theme-pages" element={<ThemePages />} />
            <Route path="theme-pages/:id" element={<ThemePageDetail />} />
            <Route path="clients/:id" element={<ClientDetail />} />
            <Route path="personal-brand" element={<PersonalBrand />} />
            <Route path="posting-phase" element={<PostingPhase />} />
            <Route path="kanban" element={<Kanban />} />
            <Route path="reels" element={<Reels />} />
            <Route path="finance" element={<Finance />} />
            <Route path="youtube-automation" element={<YoutubeAutomation />} />
            <Route path="notes" element={<Notes />} />
          </Route>
        </Routes>
      </AppStateProvider>
    </BrowserRouter>
  )
}
