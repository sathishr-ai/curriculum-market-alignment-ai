import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { Globe, Key, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdzunaSettingsPage() {
  const queryClient = useQueryClient();

  const [appId, setAppId] = useState('');
  const [appKey, setAppKey] = useState('');
  const [country, setCountry] = useState('in');
  const [saveSuccess, setSaveSuccess] = useState('');
  const [saveError, setSaveError] = useState('');

  const { data: currentSettings, isLoading } = useQuery({
    queryKey: ['admin-adzuna-settings'],
    queryFn: async () => {
      const res = await api.get('/admin/settings/adzuna');
      return res.data;
    }
  });

  useEffect(() => {
    if (currentSettings) {
      if (currentSettings.country) setCountry(currentSettings.country);
    }
  }, [currentSettings]);

  const saveMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post('/admin/settings/adzuna', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-adzuna-settings']);
      setSaveSuccess('Adzuna API configuration updated successfully.');
      setAppId('');
      setAppKey('');
    },
    onError: (err) => {
      setSaveError(err.response?.data?.detail || 'Failed to update Adzuna settings.');
    }
  });

  const handleSave = (e) => {
    e.preventDefault();
    setSaveSuccess('');
    setSaveError('');

    if (!appId.trim() || !appKey.trim()) {
      setSaveError('Both App ID and App Key are required.');
      return;
    }

    saveMutation.mutate({
      app_id: appId.trim(),
      app_key: appKey.trim(),
      country: country.trim()
    });
  };

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Adzuna API Integration Settings
          <Globe className="w-5 h-5 text-indigo-500" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Configure real-time job market data feed credentials from developer.adzuna.com.
        </p>
      </div>

      {/* Integration Status Card */}
      <Card className="p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-950/40 rounded-xl text-indigo-600">
            <Key className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">API Connection Status</h3>
            <p className="text-xs text-slate-500">
              {currentSettings?.is_configured
                ? `Active credentials configured (ID: ${currentSettings.app_id_masked || 'Configured'})`
                : 'Using simulated offline fallback dataset (200+ seed jobs)'}
            </p>
          </div>
        </div>

        <Badge variant={currentSettings?.is_configured ? 'success' : 'warning'}>
          {currentSettings?.is_configured ? 'Live API Active' : 'Offline Fallback'}
        </Badge>
      </Card>

      {/* Settings Form */}
      <Card className="p-6 space-y-4">
        {saveSuccess && (
          <div className="p-3 text-xs bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-lg flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> {saveSuccess}
          </div>
        )}
        {saveError && (
          <div className="p-3 text-xs bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 rounded-lg flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> {saveError}
          </div>
        )}

        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Adzuna Application ID"
            value={appId}
            onChange={(e) => setAppId(e.target.value)}
            placeholder="e.g. 847d92a1"
            required
          />

          <Input
            label="Adzuna Application Key"
            type="password"
            value={appKey}
            onChange={(e) => setAppKey(e.target.value)}
            placeholder="••••••••••••••••••••••••••••••••"
            required
          />

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Country Market Target
            </label>
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              <option value="in">India (in)</option>
              <option value="us">United States (us)</option>
              <option value="gb">United Kingdom (gb)</option>
              <option value="ca">Canada (ca)</option>
              <option value="au">Australia (au)</option>
              <option value="sg">Singapore (sg)</option>
              <option value="de">Germany (de)</option>
            </select>
          </div>

          <div className="flex justify-end pt-3 border-t border-slate-100 dark:border-slate-800">
            <Button type="submit" loading={saveMutation.isPending}>
              Save API Configuration
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
