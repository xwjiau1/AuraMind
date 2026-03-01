import { Routes, Route } from 'react-router';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Memos from './pages/Memos';
import DeepDiary from './pages/DeepDiary';
import LearningTracker from './pages/LearningTracker';
import Settings from './pages/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="memos" element={<Memos />} />
        <Route path="diary" element={<DeepDiary />} />
        <Route path="learning" element={<LearningTracker />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}
