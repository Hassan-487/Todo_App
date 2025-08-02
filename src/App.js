import { Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import PrivateRoute from './components/PrivateRoute';
import PublicRoute from './components/PublicRoute';
import About from './pages/About';  
import './App.css';
import { useAuth } from './context/AuthContext';
import logo from './mainlogo.png';
import { useNavigate } from "react-router-dom";


function App() {
  const { isLoggedIn,setIsLoggedIn } = useAuth();
  const navigate = useNavigate();
  
  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    navigate("/login");
  };

  return (
    <div>
      {isLoggedIn && (
        <nav> 
          <div className='cont'> 
          <div className="logo" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
  <Link 
    to="/" 
    style={{ 
      display: 'flex',   
      alignItems: 'center',   
      textDecoration: 'none', 
      color: '#007bff', 
      fontWeight: 'bold',
      fontSize: '25px'      
    }}
  >
    <img 
      src={logo} 
      alt="Logo" 
      style={{ width: '30px', height: '30px', objectFit: 'contain', marginRight: '10px' }} 
    />
    Todo App
  </Link>
</div>

            <div className="nav-links">
              <Link to="/">Todos</Link>
              <Link to="/about">About</Link>
              <Link to="/dashboard">Dashboard</Link>
              <button className="dashboardbutton" onClick={handleLogout}>
                Logout
               </button>
            </div>
          </div>
        </nav>
      )}

      <Routes>
        <Route path="/" element={
          <PrivateRoute>
            <Home />
          </PrivateRoute>
        } />
        
        <Route path="/about" element={
          <PrivateRoute>
            <About />
          </PrivateRoute>
        } />

        <Route path="/login" element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        } />

        <Route path="/signup" element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        } />

        <Route path="/dashboard" element={
          <PrivateRoute>
            <Dashboard />
          </PrivateRoute>
        } />
      </Routes>
    </div>
  );
}

export default App;