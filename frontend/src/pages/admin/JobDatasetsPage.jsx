import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { Briefcase, UploadCloud, RefreshCw, Trash2, Filter, CheckCircle2, Globe } from 'lucide-react';

export default function JobDatasetsPage() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [adzunaModalOpen, setAdzunaModalOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadStatus, setUploadStatus] = useState('');

  // Adzuna state
  const [adzunaRole, setAdzunaRole] = useState('Data Scientist');
  const [adzunaLocation, setAdzunaLocation] = useState('Remote');
  const [adzunaResultsCount, setAdzunaResultsCount] = useState(25);
  const [adzunaStatus, setAdzunaStatus] = useState('');

  // Distinct roles
  const { data: rolesList } = useQuery({
    queryKey: ['job-distinct-roles'],
    queryFn: async () => {
      const res = await api.get('/jobs/roles');
      return res.data || [];
    }
  });

  // Jobs query
  const { data: jobsResponse, isLoading } = useQuery({
    queryKey: ['admin-jobs-list', searchTerm, roleFilter, experienceFilter],
    queryFn: async () => {
      let url = '/jobs?size=100';
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      if (roleFilter) url += `&role=${encodeURIComponent(roleFilter)}`;
      if (experienceFilter) url += `&experience=${encodeURIComponent(experienceFilter)}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const jobsList = jobsResponse?.items || [];

  // Upload Mutation
  const uploadMutation = useMutation({
    mutationFn: async (file) => {
      const formData = new FormData();
      formData.append('file', file);
      const res = await api.post('/jobs/upload-dataset', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['admin-jobs-list']);
      setUploadStatus(data.message || 'Dataset imported successfully!');
      setTimeout(() => {
        setUploadModalOpen(false);
        setSelectedFile(null);
        setUploadStatus('');
      }, 1500);
    },
    onError: (err) => {
      setUploadStatus('Upload failed: ' + (err.response?.data?.detail || err.message));
    }
  });

  // Adzuna Collect Mutation
  const adzunaMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post('/jobs/collect-adzuna', payload);
      return res.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries(['admin-jobs-list']);
      setAdzunaStatus(data.message || 'Jobs fetched successfully!');
      setTimeout(() => {
        setAdzunaModalOpen(false);
        setAdzunaStatus('');
      }, 1500);
    },
    onError: (err) => {
      setAdzunaStatus('Collection error: ' + (err.response?.data?.detail || err.message));
    }
  });

  // Delete Job Mutation
  const deleteMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/jobs/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-jobs-list']);
    }
  });

  const handleDeleteJob = (job) => {
    if (window.confirm(`Delete posting "${job.job_title}" at ${job.company}?`)) {
      deleteMutation.mutate(job.id);
    }
  };

  const columns = [
    {
      key: 'job_title',
      label: 'Job Title & Company',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{row.job_title}</span>
          <span className="text-xs text-slate-500">{row.company} • {row.location || 'Remote'}</span>
        </div>
      )
    },
    {
      key: 'experience_level',
      label: 'Experience',
      sortable: true,
      render: (row) => (
        <Badge variant={row.experience_level === 'Senior' ? 'danger' : row.experience_level === 'Mid' ? 'warning' : 'primary'}>
          {row.experience_level || 'Mid'}
        </Badge>
      )
    },
    {
      key: 'required_skills',
      label: 'Mandatory Skills',
      render: (row) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(row.required_skills || []).slice(0, 3).map((s, idx) => (
            <span key={idx} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded text-[11px] font-medium">
              {s}
            </span>
          ))}
          {(row.required_skills?.length || 0) > 3 && (
            <span className="text-[10px] text-slate-400">+{row.required_skills.length - 3}</span>
          )}
        </div>
      )
    },
    {
      key: 'source',
      label: 'Source',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-slate-400 uppercase">{row.source || 'Adzuna'}</span>
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <Button
          size="sm"
          variant="ghost"
          className="text-rose-500 hover:text-rose-700 p-1"
          onClick={() => handleDeleteJob(row)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Labor Market Datasets
            <Briefcase className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Ingest live employer postings via Adzuna API or upload offline datasets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setAdzunaModalOpen(true)}
            className="flex items-center gap-1.5 text-xs"
          >
            <Globe className="w-3.5 h-3.5 text-teal-600" /> Collect from Adzuna
          </Button>
          <Button
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-1.5 text-xs"
          >
            <UploadCloud className="w-4 h-4" /> Upload Dataset
          </Button>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search title, company or skill..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          >
            <option value="">All Job Roles</option>
            {rolesList?.map(r => <option key={r} value={r}>{r}</option>)}
          </select>

          <select
            value={experienceFilter}
            onChange={(e) => setExperienceFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          >
            <option value="">All Experience</option>
            <option value="Junior">Junior</option>
            <option value="Mid">Mid Level</option>
            <option value="Senior">Senior Level</option>
          </select>
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={jobsList}
          searchable={false}
          pageSize={10}
          csvFilename="job_postings_dataset"
        />
      )}

      {/* Upload Dataset Modal */}
      <Modal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        title="Upload Job Dataset (CSV / JSON)"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Accepts CSV or JSON files with columns: <code>job_title</code>, <code>company</code>, <code>job_description</code>, <code>required_skills</code>.
          </p>

          <div className="border-2 border-dashed border-slate-300 dark:border-slate-700 p-6 rounded-xl text-center">
            <UploadCloud className="w-8 h-8 mx-auto text-indigo-500 mb-2" />
            <input
              type="file"
              accept=".csv,.json"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="text-xs"
            />
          </div>

          {uploadStatus && (
            <div className="p-3 text-xs bg-slate-100 dark:bg-slate-800 rounded-lg font-medium">
              {uploadStatus}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => setUploadModalOpen(false)}>Cancel</Button>
            <Button
              disabled={!selectedFile}
              loading={uploadMutation.isPending}
              onClick={() => selectedFile && uploadMutation.mutate(selectedFile)}
            >
              Start Ingestion
            </Button>
          </div>
        </div>
      </Modal>

      {/* Adzuna Live Collector Modal */}
      <Modal
        isOpen={adzunaModalOpen}
        onClose={() => setAdzunaModalOpen(false)}
        title="Ingest Live Jobs from Adzuna API"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Queries the Adzuna global API for real-time postings. If no API key is configured, securely falls back to simulated offline sample jobs.
          </p>

          <Input
            label="Job Role Search Query"
            value={adzunaRole}
            onChange={(e) => setAdzunaRole(e.target.value)}
            placeholder="e.g. Machine Learning Engineer"
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Location"
              value={adzunaLocation}
              onChange={(e) => setAdzunaLocation(e.target.value)}
              placeholder="e.g. Bangalore, Remote"
            />
            <Input
              label="Postings to Ingest"
              type="number"
              value={adzunaResultsCount}
              onChange={(e) => setAdzunaResultsCount(Number(e.target.value))}
            />
          </div>

          {adzunaStatus && (
            <div className="p-3 text-xs bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 rounded-lg font-medium">
              {adzunaStatus}
            </div>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => setAdzunaModalOpen(false)}>Cancel</Button>
            <Button
              loading={adzunaMutation.isPending}
              onClick={() => adzunaMutation.mutate({
                role: adzunaRole,
                location: adzunaLocation,
                results_per_page: adzunaResultsCount
              })}
            >
              Execute Ingestion
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
