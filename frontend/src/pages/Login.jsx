import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../api';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      const message = err?.message || err?.errors?.[0]?.msg || 'Unable to login';
      setError(message);
    }
  };

  return (
    <div className="page-card">
      <h2>Login</h2>
      <form onSubmit={handleSubmit}>
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        <label>Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" required />
        <button type="submit">Sign In</button>
        {error && <p className="error">{error}</p>}
      </form>
      <p>Need an account? <Link to="/signup">Signup</Link></p>
    </div>
  );
}
