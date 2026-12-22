import './App.css'
import { BrowserRouter } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Container from './Components/Container';
import DemoBanner from './demo/DemoBanner';

function App() {

  return (
    <>
      <BrowserRouter>
        <DemoBanner />
        {/* Un seul Toaster pour toute l'application */}
        <Toaster
          position="top-right"
          containerStyle={{ top: 'calc(var(--demo-banner-h) + 12px)' }}
          toastOptions={{
            duration: 3500,
            style: { background: '#363636', color: '#fff', maxWidth: '420px' },
            success: { iconTheme: { primary: '#10B981', secondary: '#fff' } },
            error: { iconTheme: { primary: '#EF4444', secondary: '#fff' } },
          }}
        />
        <Container />
      </BrowserRouter>
    </>
  );
}

export default App
