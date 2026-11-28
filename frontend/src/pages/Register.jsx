import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const empty = { firstName: '', middleName: '', surname: '', phone: '', email: '', password: '', confirmPassword: '' };
export default function Register() {
  const navigate = useNavigate(); const [form, setForm] = useState(empty); const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  function togglePassword(setter, currentValue) {
    const nextValue = !currentValue;
    setter(nextValue);
    if (nextValue) window.setTimeout(() => setter(false), 5000);
  }
  async function submit(event) {
    event.preventDefault(); setMessage('');
    try { await api.post('/auth/register', form); navigate('/login'); }
    catch (error) { setMessage(error.response?.data?.message || 'Cannot connect to the backend. Start the server with: npm start'); }
  }
  return <main className="auth-page"><form onSubmit={submit}>
    <h1>Create account</h1><p>New accounts are registered as customers.</p>{message && <p role="alert">{message}</p>}
    <label>First name<input name="firstName" value={form.firstName} onChange={update} required /></label>
    <label>Middle name<input name="middleName" value={form.middleName} onChange={update} /></label>
    <label>Surname<input name="surname" value={form.surname} onChange={update} required /></label>
    <label>Phone number<input name="phone" type="tel" value={form.phone} onChange={update} required /></label>
    <label>Email address<input name="email" type="email" value={form.email} onChange={update} required /></label>
    <label>Password<div className="password-field"><input name="password" type={showPassword ? 'text' : 'password'} minLength="8" value={form.password} onChange={update} required /><button type="button" className="password-toggle" onClick={() => togglePassword(setShowPassword, showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? '◉' : '◌'}</button></div></label>
    <label>Confirm password<div className="password-field"><input name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} minLength="8" value={form.confirmPassword} onChange={update} required /><button type="button" className="password-toggle" onClick={() => togglePassword(setShowConfirmPassword, showConfirmPassword)} aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}>{showConfirmPassword ? '◉' : '◌'}</button></div></label>
    <button>Register</button><p>Already registered? <Link to="/login">Login here</Link></p>
  </form></main>;
}
