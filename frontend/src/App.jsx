import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import YearView  from './pages/YearView';
import MonthView from './pages/MonthView';
import WeekView  from './pages/WeekView';
import DayView   from './pages/DayView';

const currentYear = new Date().getFullYear();

export default function App() {
  return (
    <BrowserRouter>
      <div className="app-wrapper">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Navigate to={`/year/${currentYear}`} replace />} />
            <Route path="/year/:year" element={<YearView />} />
            <Route path="/year/:year/month/:month" element={<MonthView />} />
            <Route path="/year/:year/month/:month/week/:weekStart" element={<WeekView />} />
            <Route path="/year/:year/month/:month/week/:weekStart/day/:date" element={<DayView />} />
            <Route path="*" element={<Navigate to={`/year/${currentYear}`} replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}
