import logo from './logo.svg';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import DocumentAnalysisDashboard from './pages/dashboard'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<DocumentAnalysisDashboard />} />
      </Routes>
    </Router>
  );
}

export default App;
