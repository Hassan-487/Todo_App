import { useState } from "react";
import { useNavigate,Link } from 'react-router-dom';
import axios from 'axios';
import { FaEye, FaEyeSlash } from 'react-icons/fa';

function Signup() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [emailError, setEmailError] = useState('');
    const [passwordError, setPasswordError] = useState('');
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const navigate = useNavigate();

    const validateEmail = (email) => {
        return /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,3}$/.test(email);
    };

    const validatePassword = (password) => {
        return password.length >= 6;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setMessage('');
        setError('');
        setEmailError('');
        setPasswordError('');

        let valid = true;

        if (!email) {
            setEmailError("Email is required.");
            valid = false;
        } else if (!validateEmail(email)) {
            setEmailError("Invalid email.");
            valid = false;
        }

        if (!password) {
            setPasswordError("Password is required.");
            valid = false;
        } else if (!validatePassword(password)) {
            setPasswordError("Password must be at least 6 characters.");
            valid = false;
        }

        if (!valid) return;

        try {
            setLoading(true);
            await axios.post('http://localhost:5000/signup', { email, password });
            setMessage('Signup successful! Redirecting to login...');
            setTimeout(() => navigate('/login'), 1500);
        } catch (error) {
            setError(error.response?.data?.message || 'Signup failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page">
            <form onSubmit={handleSubmit}>
                <h1 style={{textAlign:"center" }}>Create Account</h1>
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

                <div style={{ position: "relative" }}>
                    <p style={{ marginTop: "10px", marginBottom: "5px" }}>Password</p>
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
              top: "66%",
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
             {message && <div className="message-box success-message">{message}</div>}
                {error && <div className="message-box error-message">{error}</div>}
                <button style={{marginTop:"10px"}} type="submit" className={loading ? "loading" : ""}>
                    {loading ? "Signing up..." : "Sign Up"}
                </button>
                <p style={{ marginTop: "20px", textAlign: "center" }}>
                          Already have an account? <Link to="/login">Log in here</Link>
                        </p>
            </form>
        </div>
    );
}

export default Signup;
