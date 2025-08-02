import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import { FaEye, FaEyeSlash  } from 'react-icons/fa';


function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();
  const { setIsLoggedIn } = useAuth();

  const validateEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,3}$/.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setEmailError("");
    setPasswordError("");

    let valid = true;

    if (!email) {
      setEmailError("Email is required.");
      valid = false;
    } else if (!validateEmail(email)) {
      setEmailError("Invalid email.");
      valid = false;
    }

    if (!password) {
      setPasswordError("Invalid Credentials.");
      valid = false;
    }

    if (!valid) return;

    try {
      setLoading(true);
      const response = await axios.post("http://localhost:5000/login", {
        email,
        password,
      });

      const token = response.data.token;

      if (token) {
        localStorage.setItem("token", token);
        setIsLoggedIn(true);
        setMessage("Login successful!");
        setTimeout(() => navigate("/"), 1);
      } else {
        setError("Login failed: No token received");
      }
    } catch (error) {
      setError("Invalid Credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      
      <form onSubmit={handleSubmit}>
        <h1 style={{textAlign:"center" }}>Login</h1>

        <p style={{ marginBottom: "5px" }}>Email</p>
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className={emailError ? "input-red-border" : ""}

        />
        {emailError && <div className="input-error">{emailError}</div>}

        <p style={{ marginTop: "10px", marginBottom: "5px" }}>Password</p>
        <div style={{ position: "relative" }}>
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className={passwordError ? "input-red-border" : ""}
            style={{ paddingRight: "40px" }}
          />
          <span
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: "absolute",
              top: "50%",
              right: "10px",
              transform: "translateY(-50%)",
              cursor: "pointer",
              userSelect: "none",
            }}
          >
            {showPassword ?  <FaEye />: <FaEyeSlash />}
          </span>
        </div>
        {passwordError && <div className="input-error">{passwordError}</div>}

        {error && <div className="message-box error-message">{error}</div>}
        {message && <div className="message-box success-message">{message}</div>}

        <button style={{marginTop:"10px"}}type="submit" className={loading ? "loading" : ""}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p style={{ marginTop: "20px", textAlign: "center" }}>
          Don't have an account? <Link to="/signup">Sign up here</Link>
        </p>
      </form>
    </div>
  );
}

export default Login;
