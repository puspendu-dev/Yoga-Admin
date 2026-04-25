
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import './App.css'
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';

function App() {


  return (
    <Router>
      <div className="min-h-screen bg-premium-gradient">
        {/* <Header /> */}
        <div className="min-h-screen">
          {/* <ScrollToTop /> */}
          <Routes>
            <Route path="/" element={<Login />} />
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="*" element={<Navigate to="/" />} />

          </Routes>
        </div>

        <Toaster
          position="top-center"
          reverseOrder={false}
          toastOptions={{
            duration: 5000,
          }}
        />

      </div>
    </Router>
  )
}

export default App
