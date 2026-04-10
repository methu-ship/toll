import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Marketplace from './pages/Marketplace';
import AgentPlayground from './pages/AgentPlayground';

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Marketplace />} />
        <Route path="/demo" element={<AgentPlayground />} />
        <Route path="/playground" element={<AgentPlayground />} />
        <Route path="/agent-playground" element={<AgentPlayground />} />
        <Route path="/agent-simulator" element={<AgentPlayground />} />
        <Route path="/agent-a" element={<AgentPlayground />} />
      </Routes>
    </Router>
  );
}
