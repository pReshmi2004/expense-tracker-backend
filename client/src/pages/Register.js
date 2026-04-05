import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const handleChange = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) { toast.error('Passwords do not match'); return; }
    if (form.password.length < 6)       { toast.error('Password must be at least 6 characters'); return; }
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      toast.success('Account created!');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>₹</div>
        <h2 style={styles.title}>Create account</h2>
        <p style={styles.sub}>Start tracking your expenses today</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          {[
            { name: 'name',     label: 'Full name',       type: 'text',     placeholder: 'Arjun Sharma' },
            { name: 'email',    label: 'Email',           type: 'email',    placeholder: 'you@example.com' },
            { name: 'password', label: 'Password',        type: 'password', placeholder: 'Min 6 characters' },
            { name: 'confirm',  label: 'Confirm password',type: 'password', placeholder: '••••••' },
          ].map(f => (
            <div key={f.name} style={styles.group}>
              <label style={styles.label}>{f.label}</label>
              <input name={f.name} type={f.type} value={form[f.name]}
                onChange={handleChange} placeholder={f.placeholder}
                required style={styles.input} />
            </div>
          ))}
          <button type="submit" disabled={loading} style={styles.btn}>
            {loading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account?{' '}
          <Link to="/login" style={{ color: '#1D9E75', textDecoration: 'none', fontWeight: 500 }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  page:  { minHeight: '100vh', background: '#f9fafb', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  card:  { background: '#fff', border: '1px solid #e5e7eb', borderRadius: 16, padding: '2rem', width: '100%', maxWidth: 400, textAlign: 'center' },
  logo:  { width: 48, height: 48, background: '#1D9E75', borderRadius: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: 22, margin: '0 auto 16px' },
  title: { fontSize: 20, fontWeight: 700, color: '#111827', margin: '0 0 4px' },
  sub:   { fontSize: 14, color: '#6b7280', margin: '0 0 24px' },
  form:  { display: 'flex', flexDirection: 'column', gap: 14, textAlign: 'left' },
  group: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 13, color: '#374151', fontWeight: 500 },
  input: { padding: '9px 12px', border: '1px solid #d1d5db', borderRadius: 8, fontSize: 14, outline: 'none' },
  btn:   { padding: '10px', background: '#1D9E75', color: '#fff', border: 'none', borderRadius: 8, fontSize: 15, fontWeight: 600, cursor: 'pointer', marginTop: 4 },
  footer:{ fontSize: 13, color: '#6b7280', marginTop: 20 },
};
