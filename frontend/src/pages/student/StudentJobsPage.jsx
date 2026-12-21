import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Briefcase, MapPin, Clock, Search, Filter, ExternalLink, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Skeleton from '../../components/Skeleton';

export default function StudentJobsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');

  // Fetch roles
  const { data: jobRoles = [] } = useQuery({
    queryKey: ['student-jobs-roles'],
    queryFn: async () => {
      const res = await api.get('/jobs/roles');
      return res.data || [];
    }
  });

  // Fetch jobs
  const { data: jobsResponse, isLoading } = useQuery({
    queryKey: ['student-all-jobs', selectedRole, selectedLocation, searchTerm],
    queryFn: async () => {
      let url = '/jobs?size=50';
      if (selectedRole) url += `&role=${encodeURIComponent(selectedRole)}`;
      if (selectedLocation) url += `&location=${encodeURIComponent(selectedLocation)}`;
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const jobsList = jobsResponse?.items || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
          Explore Live Industry Job Postings
          <Briefcase className="w-6 h-6 text-indigo-500" />
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Browse real job openings across tech companies, inspect the technical skills they require, and plan your study focus.
        </p>
      </div>

      {/* Filter Row */}
      <Card className="p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            placeholder="Search company, skills..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={Search}
          />

          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
          >
            <option value="">All Career Roles</option>
            {jobRoles.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>

          <Input
            placeholder="Filter location (e.g. Bengaluru, Remote)..."
            value={selectedLocation}
            onChange={(e) => setSelectedLocation(e.target.value)}
            icon={MapPin}
          />
        </div>
      </Card>

      {/* Jobs Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map(i => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : jobsList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {jobsList.map(job => (
            <Card key={job.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow space-y-3">
              <div>
                <div className="flex items-start justify-between gap-2 mb-1">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white text-base">
                      {job.job_title}
                    </h3>
                    <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                      {job.company}
                    </p>
                  </div>
                  <Badge variant="primary">{job.source || 'Verified'}</Badge>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" />
                    {job.location || 'India'}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {job.experience_required || '0-2 years'}
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-bold text-slate-500 uppercase mb-1">
                    Required Skills:
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {(job.required_skills || []).map((sk, idx) => (
                      <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                        {sk}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 font-mono">
                  #{job.id}
                </span>
                {job.job_url ? (
                  <a
                    href={job.job_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    View Details <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                ) : (
                  <span className="text-xs text-slate-400">Industry Dataset</span>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="text-center py-12">
          <Briefcase className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No jobs match your filter</p>
          <p className="text-xs text-slate-400 mt-1">Try selecting a different role or clearing the search terms.</p>
        </Card>
      )}
    </div>
  );
}
