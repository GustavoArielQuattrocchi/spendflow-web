import { Route, Routes } from 'react-router-dom';

import { PersonalProvider } from '@/context/PersonalContext';
import { SharedProvider } from '@/context/SharedContext';
import { ConverterScreen } from '@/pages/Converter';
import { HomeScreen } from '@/pages/Home';
import { PersonalScreen } from '@/pages/Personal';
import { SharedScreen } from '@/pages/Shared';

export function App() {
  return (
    <PersonalProvider>
      <SharedProvider>
        <div className="app-shell">
          <Routes>
            <Route path="/" element={<HomeScreen />} />
            <Route path="/personal" element={<PersonalScreen />} />
            <Route path="/shared" element={<SharedScreen />} />
            <Route path="/converter" element={<ConverterScreen />} />
            <Route path="*" element={<HomeScreen />} />
          </Routes>
        </div>
      </SharedProvider>
    </PersonalProvider>
  );
}
