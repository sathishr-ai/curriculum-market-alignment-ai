import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../../services/api';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Input from '../../components/ui/Input';
import DataTable from '../../components/ui/DataTable';
import Skeleton from '../../components/ui/Skeleton';
import { ShieldAlert, Search, Filter } from 'lucide-react';

export default function AuditLogViewerPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('');

  const { data: logsResponse, isLoading } = useQuery({
    queryKey: ['admin-audit-logs', searchTerm, actionFilter],
    queryFn: async () => {
      let url = '/admin/audit-logs?size=100';
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      if (actionFilter) url += `&action=${encodeURIComponent(actionFilter)}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const logsList = logsResponse?.items || [];

  const columns = [
    {
      key: 'id',
      label: 'Log ID',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-slate-400">#{row.id}</span>
    },
    {
      key: 'action',
      label: 'Security Action',
      sortable: true,
      render: (row) => {
        let variant = 'secondary';
        if (row.action.includes('LOGIN') || row.action.includes('REGISTER')) variant = 'primary';
        if (row.action.includes('DELETE')) variant = 'danger';
        if (row.action.includes('CREATE') || row.action.includes('UPDATE')) variant = 'warning';
        return <Badge variant={variant} className="font-mono text-[10px]">{row.action}</Badge>;
      }
    },
    {
      key: 'user_name',
      label: 'Actor / User',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block text-xs">{row.user_name}</span>
          <span className="text-[11px] text-slate-400">{row.user_email || 'System Operation'}</span>
        </div>
      )
    },
    {
      key: 'resource',
      label: 'Target Resource / Details',
      render: (row) => (
        <span className="text-xs text-slate-700 dark:text-slate-300 font-mono">
          {row.resource}
        </span>
      )
    },
    {
      key: 'ip_address',
      label: 'Origin IP',
      sortable: true,
      render: (row) => <span className="font-mono text-xs text-slate-400">{row.ip_address || '127.0.0.1'}</span>
    },
    {
      key: 'created_at',
      label: 'Timestamp (UTC)',
      sortable: true,
      render: (row) => (
        <span className="text-xs font-mono text-slate-500">
          {new Date(row.created_at).toLocaleString()}
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            System Audit Trail
            <ShieldAlert className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Immutable compliance record of all institutional logins, uploads, deletions and API events.
          </p>
        </div>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search action, actor, resource..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={actionFilter}
          onChange={(e) => setActionFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
        >
          <option value="">All Actions</option>
          <option value="LOGIN">User Logins</option>
          <option value="UPLOAD">Syllabus Uploads</option>
          <option value="RUN_ANALYSIS">Analysis Runs</option>
          <option value="CREATE">Creation Events</option>
          <option value="DELETE">Deletion Events</option>
          <option value="UPDATE">Update Events</option>
        </select>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={logsList}
          searchable={false}
          pageSize={15}
          csvFilename="system_audit_trail_export"
        />
      )}
    </div>
  );
}
