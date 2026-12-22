import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { installMockApi } from './demo/mockApi'
import { loadDb } from './demo/store'

// Mode démo : toutes les requêtes axios sont servies par la fausse API locale,
// et les données fictives sont créées dans le localStorage au premier lancement.
installMockApi()
loadDb()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
