import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ShieldAlert, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Logo } from '../components/layout/Logo';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Input } from '../components/ui/input';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';

const DEMO_ACCOUNTS = [
  { label: 'Patient Demo', email: 'patient@mediconnect.demo', role: 'patient' },
  { label: 'Doctor Demo', email: 'doctor@mediconnect.demo', role: 'doctor' },
  { label: 'Admin Demo', email: 'admin@mediconnect.demo', role: 'admin' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const data = await login(email, password);
      if (data.user.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please verify your credentials.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Demo@1234');
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f0f7ff] via-white to-[#ecfeff] flex flex-col justify-center py-12 px-4">
      <div className="max-w-md w-full mx-auto space-y-6">
        <div className="flex justify-center">
          <Logo to="/" />
        </div>

        <Card className="p-2 shadow-soft border-sky-100">
          <CardHeader>
            <CardTitle className="text-2xl">Sign in to MediConnect</CardTitle>
            <CardDescription>
              Access your personalized healthcare relationship dashboard.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {error && (
              <div className="flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-700">
                <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-navy-800">Email Address</label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-navy-800">Password</label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" className="w-full" disabled={submitting}>
                <LogIn className="h-4 w-4" />
                {submitting ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            {/* Quick Demo Credentials for Evaluators */}
            <div className="pt-4 border-t border-sky-100 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-600 inline-flex items-center gap-1">
                  <Sparkles className="h-3.5 w-3.5 text-teal-600" />
                  Hackathon Demo Accounts
                </span>
                <Badge variant="slate">Pass: Demo@1234</Badge>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {DEMO_ACCOUNTS.map((acc) => (
                  <button
                    key={acc.email}
                    type="button"
                    onClick={() => fillDemo(acc.email)}
                    className="rounded-lg border border-sky-200 bg-sky-50/70 px-2 py-2 text-xs font-medium text-navy-800 hover:bg-sky-100 transition-colors"
                  >
                    {acc.label}
                  </button>
                ))}
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              Don’t have an account?{' '}
              <Link to="/register" className="font-semibold text-teal-600 hover:underline">
                Register as Patient or Doctor
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
