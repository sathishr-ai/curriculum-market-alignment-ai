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
import { Users, UserPlus, Edit2, Trash2, CheckCircle2, XCircle } from 'lucide-react';

export default function UserManagementPage() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);

  // Form state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('faculty');
  const [department, setDepartment] = useState('Computer Science and Engineering');
  const [isActive, setIsActive] = useState(true);
  const [formError, setFormError] = useState('');

  // Fetch users list
  const { data: usersResponse, isLoading } = useQuery({
    queryKey: ['admin-users-list', searchTerm, roleFilter],
    queryFn: async () => {
      let url = '/users?size=100';
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      if (roleFilter) url += `&role=${encodeURIComponent(roleFilter)}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const usersList = usersResponse?.items || [];

  // Create User Mutation
  const createUserMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post('/users', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-users-list']);
      closeModal();
    },
    onError: (err) => {
      setFormError(err.response?.data?.detail || 'Failed to create user.');
    }
  });

  // Update User Mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({ id, payload }) => {
      const res = await api.put(`/users/${id}`, payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-users-list']);
      closeModal();
    },
    onError: (err) => {
      setFormError(err.response?.data?.detail || 'Failed to update user.');
    }
  });

  // Delete User Mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/users/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-users-list']);
    },
    onError: (err) => {
      alert(err.response?.data?.detail || 'Failed to delete user.');
    }
  });

  const openCreateModal = () => {
    setEditingUser(null);
    setFullName('');
    setEmail('');
    setPassword('');
    setRole('faculty');
    setDepartment('Computer Science and Engineering');
    setIsActive(true);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setFullName(u.full_name || '');
    setEmail(u.email || '');
    setPassword('');
    setRole(u.role || 'faculty');
    setDepartment(u.department || '');
    setIsActive(u.is_active ?? true);
    setFormError('');
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
    setFormError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError('');

    if (editingUser) {
      const payload = {
        full_name: fullName,
        role: role,
        department: department,
        is_active: isActive
      };
      if (password) payload.password = password;
      updateUserMutation.mutate({ id: editingUser.id, payload });
    } else {
      if (!password || password.length < 8) {
        setFormError('Password must be at least 8 characters.');
        return;
      }
      createUserMutation.mutate({
        full_name: fullName,
        email: email,
        password: password,
        role: role,
        department: department,
        is_active: isActive
      });
    }
  };

  const handleDelete = (u) => {
    if (window.confirm(`Are you sure you want to delete user ${u.full_name} (${u.email})?`)) {
      deleteUserMutation.mutate(u.id);
    }
  };

  const columns = [
    {
      key: 'full_name',
      label: 'Name & Email',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{row.full_name}</span>
          <span className="text-xs text-slate-500">{row.email}</span>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Role',
      sortable: true,
      render: (row) => {
        const variant = row.role === 'admin' ? 'danger' : row.role === 'hod' ? 'warning' : 'primary';
        return <Badge variant={variant} className="uppercase font-semibold text-[10px]">{row.role}</Badge>;
      }
    },
    {
      key: 'department',
      label: 'Department',
      sortable: true,
      render: (row) => <span className="text-xs text-slate-600 dark:text-slate-300">{row.department || 'N/A'}</span>
    },
    {
      key: 'is_active',
      label: 'Status',
      sortable: true,
      render: (row) => (
        row.is_active ? (
          <span className="inline-flex items-center gap-1 text-xs text-emerald-600 font-medium">
            <CheckCircle2 className="w-3.5 h-3.5" /> Active
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 text-xs text-rose-500 font-medium">
            <XCircle className="w-3.5 h-3.5" /> Inactive
          </span>
        )
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="p-1.5 text-slate-600 hover:text-indigo-600"
            onClick={() => openEditModal(row)}
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="p-1.5 text-slate-600 hover:text-rose-600"
            onClick={() => handleDelete(row)}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            User Directory & Access Control
            <Users className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Create, manage and assign institutional RBAC permissions for academic staff.
          </p>
        </div>

        <Button onClick={openCreateModal} className="flex items-center gap-1.5">
          <UserPlus className="w-4 h-4" /> Add User
        </Button>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={usersList}
          searchPlaceholder="Search users by name or email..."
          pageSize={10}
          csvFilename="academic_users_directory"
        />
      )}

      {/* User Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={closeModal}
        title={editingUser ? `Edit User: ${editingUser.full_name}` : 'Create New Academic User'}
      >
        {formError && (
          <div className="p-3 mb-4 text-xs bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 rounded-lg">
            {formError}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="e.g. Dr. Jane Smith"
            required
          />
          <Input
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="faculty@university.edu"
            disabled={!!editingUser}
            required
          />
          <Input
            label={editingUser ? 'Password (leave blank to keep current)' : 'Password'}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            required={!editingUser}
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Institutional Role
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="faculty">Faculty Member</option>
                <option value="hod">HOD (Curriculum Committee)</option>
                <option value="admin">Platform Administrator</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
                Account Status
              </label>
              <select
                value={isActive ? 'active' : 'inactive'}
                onChange={(e) => setIsActive(e.target.value === 'active')}
                className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="active">Active</option>
                <option value="inactive">Suspended / Inactive</option>
              </select>
            </div>
          </div>

          <Input
            label="Department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            placeholder="e.g. Computer Science and Engineering"
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={closeModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={createUserMutation.isPending || updateUserMutation.isPending}
            >
              {editingUser ? 'Update User' : 'Create User'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
