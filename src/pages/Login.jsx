import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { Eye, EyeOff } from 'lucide-react';
import './Login.css';

const Login = () => {
    const [role, setRole] = useState('student'); // 'student' or 'admin'
    const [id, setId] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const { login } = useAuth();
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        const loadingToast = toast.loading('Authenticating...'); // Optional loading state
        const result = await login(id, password, role);
        toast.dismiss(loadingToast); // Dismiss loading

        if (result.success) {
            toast.success(`Welcome back!`);
            if (role === 'admin') {
                navigate('/admin');
            } else {
                navigate('/dashboard');
            }
        } else {
            toast.error(result.message || 'Login failed');
            setError(result.message || 'Login failed');
        }
    };

    return (
        <div className="login-container">
            <div className="login-box">
                <div className="login-tabs">
                    <button
                        className={`tab-btn ${role === 'student' ? 'active' : ''}`}
                        onClick={() => setRole('student')}
                    >
                        Student Login
                    </button>
                    <button
                        className={`tab-btn ${role === 'admin' ? 'active' : ''}`}
                        onClick={() => setRole('admin')}
                    >
                        Faculty Login
                    </button>
                </div>

                <h2>{role === 'student' ? 'Student Portal' : 'Faculty Dashboard'}</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>{role === 'student' ? 'Student ID / Roll Number' : 'Username / Faculty ID'}</label>
                        <input
                            type="text"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            required
                            placeholder={role === 'student' ? "Enter your ID" : "Enter Faculty ID"}
                        />
                    </div>
                    <div className="form-group">
                        <label>Password</label>
                        <div className="password-input-wrapper">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="Enter your password"
                            />
                            <button
                                type="button"
                                className="password-toggle-btn"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>
                    </div>
                    <button type="submit" className="login-btn">
                        Login as {role === 'student' ? 'Student' : 'Faculty'}
                    </button>
                </form>
                <div className="login-footer-actions">
                    <p className="login-help">Forgot credentials? Contact Administration.</p>
                    <button onClick={() => navigate('/')} className="back-home-btn">
                        &larr; Back to Home
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;
