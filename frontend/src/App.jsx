import { GreenCampusProvider } from './context/GreenCampusContext.jsx';
import AppRoutes from './routes/AppRoutes.jsx';

function App() {
  return (
    <GreenCampusProvider>
      <AppRoutes />
    </GreenCampusProvider>
  );
}

export default App;
