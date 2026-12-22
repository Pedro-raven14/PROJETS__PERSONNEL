import { BrowserRouter } from 'react-router-dom';
import Container from './Container';
import { NotifProvider } from './hooks/NotifProvider';
import { CongesProvider } from './hooks/CongesProvider';
import DemoBanner from './components/DemoBanner';

function App() {
  return (
    <BrowserRouter>
      <DemoBanner />
      <NotifProvider>
        <CongesProvider>
          <Container />
        </CongesProvider>
      </NotifProvider>
    </BrowserRouter>
  );
}

export default App;
