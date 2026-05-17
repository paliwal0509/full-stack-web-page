import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { signup } from '../api';

export default function Signup() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await signup({ name, email, password });
      navigate('/');
    } catch (err) {
      const message = err?.message || err?.errors?.[0]?.msg || 'Unable to signup';
      setError(message);
    }
  };

  return (
    <div className="page-card">
      <h2>Signup</h2>
      <form onSubmit={handleSubmit}>
        <label>Name</label>
        <input value={name} onChange={(e) => setName(e.target.value)} type="text" required />
        <label>Email</label>
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" required />
        <label>Password</label>
        <input value={password} onChange={(e) => setPassword(e.target.value)} type="password" minLength={6} required />
        <button type="submit">Create account</button>
        {error && <p className="error">{error}</p>}
      </form>
      <p>Already registered? <Link to="/login">Login</Link></p>
    </div>
  );
}
