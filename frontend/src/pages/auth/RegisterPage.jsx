import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, Building, Phone, AlertCircle, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Select from '../../components/Select';
import Button from '../../components/Button';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'faculty',
    department: 'Computer Science and Engineering',
    phone: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (field) => (e) => {
    setFormData({ ...formData, [field]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (formData.password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    setLoading(true);
    try {
      const user = await register(formData);
      if (user.role === 'admin') navigate('/admin/overview');
      else if (user.role === 'hod') navigate('/hod/dashboard');
      else if (user.role === 'student') navigate('/student/dashboard');
      else navigate('/faculty/dashboard');
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="shadow-xl border-slate-200 dark:border-slate-800 p-6 sm:p-8">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Create an Account</h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Join your institution's curriculum alignment platform
        </p>
      </div>

      {error && (
        <div className="mb-5 p-3 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <Input
          label="Full Name"
          placeholder="Dr. Jane Smith"
          value={formData.full_name}
          onChange={handleChange('full_name')}
          icon={User}
          required
        />

        <Input
          label="Institutional Email"
          type="email"
          placeholder="faculty@university.edu"
          value={formData.email}
          onChange={handleChange('email')}
          icon={Mail}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Role"
            value={formData.role}
            onChange={handleChange('role')}
            options={[
              { value: 'student', label: 'Student / Placement Seeker' },
              { value: 'faculty', label: 'Faculty / Course Coordinator' },
              { value: 'hod', label: 'HOD / Curriculum Committee' }
            ]}
          />

          <Input
            label="Department"
            placeholder="CSE, IT, or DS"
            value={formData.department}
            onChange={handleChange('department')}
            icon={Building}
            required
          />
        </div>

        <Input
          label="Phone Number (Optional)"
          type="tel"
          placeholder="+1 (555) 000-0000"
          value={formData.phone}
          onChange={handleChange('phone')}
          icon={Phone}
        />

        <Input
          label="Password (min 8 characters)"
          type="password"
          placeholder="••••••••"
          value={formData.password}
          onChange={handleChange('password')}
          icon={Lock}
          required
        />

        <Button
          type="submit"
          variant="primary"
          className="w-full mt-2"
          loading={loading}
          icon={UserPlus}
        >
          Register Workspace Account
        </Button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-primary-600 hover:text-primary-700 dark:text-primary-400">
          Sign In
        </Link>
      </div>
    </Card>
  );
}
