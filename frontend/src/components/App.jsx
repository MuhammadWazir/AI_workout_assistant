import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import Login from './Login/Login';
import Register from './Register/Register';
import Home from "./Home/Home"
import Exercise from './Exercise/Exercise';
import Report from './Report/Report';
import WorkoutTrackerDate from './WorkoutTrackerDate/WorkoutTrackerDate';
import WorkoutTrackerByName from './WorkoutTrackerByName/WorkoutTrackerByName';
import Chatbot from './Chatbot/Chatbot';
import '../styles/main.css';


function App() {
  return (
    <Router>
      <div className="app-container">
        <Routes className ="routes-container">
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/exercise/:name" element={<Exercise />} />
          <Route path="/report/:name" element={<Report />} />
          <Route path="/workout-tracker-date" element={<WorkoutTrackerDate />} />
          <Route path="/workout-tracker-name" element={<WorkoutTrackerByName />} />
          <Route path="/chatbot" element={<Chatbot />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

