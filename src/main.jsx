import { StrictMode, lazy, Suspense } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

const WatchfaceCanvas = lazy(() => import('./components/ProjectDetail/WatchfaceCanvas.jsx'))
const watchfaceVariant = new URLSearchParams(window.location.search).get('watchface')

const goBack = () => {
  window.close()
  // window.close() greift nur bei per Link geöffneten Tabs, sonst zurück zur Startseite
  setTimeout(() => { window.location.href = import.meta.env.BASE_URL }, 150)
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {watchfaceVariant ? (
      <Suspense fallback={null}>
        <button type="button" className="watchface-back-button" onClick={goBack} aria-label="Zurück">
          ← Zurück
        </button>
        <WatchfaceCanvas variant={watchfaceVariant} />
      </Suspense>
    ) : (
      <App />
    )}
  </StrictMode>,
)
