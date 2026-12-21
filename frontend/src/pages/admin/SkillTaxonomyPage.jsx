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
import { Database, Plus, Edit2, Trash2, Tag, BookOpen } from 'lucide-react';

export default function SkillTaxonomyPage() {
  const queryClient = useQueryClient();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [skillModalOpen, setSkillModalOpen] = useState(false);
  const [synonymModalOpen, setSynonymModalOpen] = useState(false);
  const [selectedSkill, setSelectedSkill] = useState(null);

  // Skill Form
  const [skillName, setSkillName] = useState('');
  const [category, setCategory] = useState('Programming');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  // Synonym Form
  const [newSynonym, setNewSynonym] = useState('');
  const [synError, setSynError] = useState('');

  // Fetch Taxonomy Categories
  const { data: taxonomyData } = useQuery({
    queryKey: ['admin-taxonomy-categories'],
    queryFn: async () => {
      const res = await api.get('/skills/taxonomy');
      return res.data || [];
    }
  });

  // Fetch Skills
  const { data: skillsResponse, isLoading } = useQuery({
    queryKey: ['admin-skills-list', searchTerm, categoryFilter],
    queryFn: async () => {
      let url = '/skills?size=100';
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      if (categoryFilter) url += `&category=${encodeURIComponent(categoryFilter)}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const skillsList = skillsResponse?.items || [];

  // Create Skill Mutation
  const createSkillMutation = useMutation({
    mutationFn: async (payload) => {
      const res = await api.post('/skills', payload);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-skills-list']);
      closeSkillModal();
    },
    onError: (err) => {
      setFormError(err.response?.data?.detail || 'Failed to save skill.');
    }
  });

  // Add Synonym Mutation
  const addSynonymMutation = useMutation({
    mutationFn: async ({ skillId, synonym }) => {
      const res = await api.post('/skills/synonyms', { skill_id: skillId, synonym });
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-skills-list']);
      setNewSynonym('');
      setSynonymModalOpen(false);
    },
    onError: (err) => {
      setSynError(err.response?.data?.detail || 'Failed to add synonym.');
    }
  });

  // Delete Skill Mutation
  const deleteSkillMutation = useMutation({
    mutationFn: async (id) => {
      const res = await api.delete(`/skills/${id}`);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['admin-skills-list']);
    }
  });

  const openCreateSkill = () => {
    setSelectedSkill(null);
    setSkillName('');
    setCategory('Programming');
    setDescription('');
    setFormError('');
    setSkillModalOpen(true);
  };

  const openEditSkill = (s) => {
    setSelectedSkill(s);
    setSkillName(s.name);
    setCategory(s.category);
    setDescription(s.description || '');
    setFormError('');
    setSkillModalOpen(true);
  };

  const closeSkillModal = () => {
    setSkillModalOpen(false);
    setSelectedSkill(null);
    setFormError('');
  };

  const openSynonymModal = (s) => {
    setSelectedSkill(s);
    setNewSynonym('');
    setSynError('');
    setSynonymModalOpen(true);
  };

  const handleSaveSkill = (e) => {
    e.preventDefault();
    if (selectedSkill) {
      api.put(`/skills/${selectedSkill.id}`, { name: skillName, category, description })
        .then(() => {
          queryClient.invalidateQueries(['admin-skills-list']);
          closeSkillModal();
        })
        .catch(err => setFormError(err.response?.data?.detail || 'Failed to update.'));
    } else {
      createSkillMutation.mutate({ name: skillName, category, description });
    }
  };

  const handleDeleteSkill = (s) => {
    if (window.confirm(`Delete skill "${s.name}" from taxonomy?`)) {
      deleteSkillMutation.mutate(s.id);
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Skill & Category',
      sortable: true,
      render: (row) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white block">{row.name}</span>
          <span className="text-xs text-slate-500">{row.description || 'Core taxonomy skill'}</span>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (row) => <Badge variant="primary">{row.category}</Badge>
    },
    {
      key: 'synonyms',
      label: 'NLP Synonyms & Aliases',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-1">
          {(row.synonyms || []).map((syn, idx) => (
            <span key={idx} className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded text-[11px]">
              {syn}
            </span>
          ))}
          <button
            onClick={() => openSynonymModal(row)}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold px-1 py-0.5"
          >
            + Add
          </button>
        </div>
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
            className="p-1 text-slate-600 hover:text-indigo-600"
            onClick={() => openEditSkill(row)}
          >
            <Edit2 className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="ghost"
            className="p-1 text-rose-500 hover:text-rose-700"
            onClick={() => handleDeleteSkill(row)}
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
            Skill Taxonomy & NLP Ontology
            <Database className="w-5 h-5 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Maintain the canonical 110+ technical taxonomy, regular expression aliases, and synonym sets.
          </p>
        </div>

        <Button onClick={openCreateSkill} className="flex items-center gap-1.5 text-xs">
          <Plus className="w-4 h-4" /> Add New Skill
        </Button>
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search skills or aliases..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
        >
          <option value="">All Categories</option>
          {taxonomyData?.map(t => {
            const catName = t.category_name || t.category || '';
            const count = t.skills_count ?? t.skill_count ?? 0;
            return (
              <option key={catName} value={catName}>
                {catName} ({count})
              </option>
            );
          })}
        </select>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full rounded-xl" />
      ) : (
        <DataTable
          columns={columns}
          data={skillsList}
          searchable={false}
          pageSize={10}
          csvFilename="skills_taxonomy_ontology"
        />
      )}

      {/* Create / Edit Skill Modal */}
      <Modal
        isOpen={skillModalOpen}
        onClose={closeSkillModal}
        title={selectedSkill ? `Edit Skill: ${selectedSkill.name}` : 'Add Canonical Skill to Taxonomy'}
      >
        {formError && (
          <div className="p-3 mb-3 text-xs bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 rounded-lg">
            {formError}
          </div>
        )}

        <form onSubmit={handleSaveSkill} className="space-y-4">
          <Input
            label="Skill Name"
            value={skillName}
            onChange={(e) => setSkillName(e.target.value)}
            placeholder="e.g. PyTorch"
            required
          />

          <div>
            <label className="block text-xs font-semibold uppercase text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100"
            >
              <option value="Programming">Programming</option>
              <option value="Machine Learning">Machine Learning</option>
              <option value="Data Engineering">Data Engineering</option>
              <option value="Cloud & DevOps">Cloud & DevOps</option>
              <option value="Web Development">Web Development</option>
              <option value="Cybersecurity">Cybersecurity</option>
              <option value="Databases">Databases</option>
              <option value="Mathematics">Mathematics</option>
            </select>
          </div>

          <Input
            label="Description / Context"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="e.g. Deep learning framework for tensor computation."
          />

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={closeSkillModal}>Cancel</Button>
            <Button type="submit" loading={createSkillMutation.isPending}>
              {selectedSkill ? 'Update Skill' : 'Create Skill'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Synonym Modal */}
      <Modal
        isOpen={synonymModalOpen}
        onClose={() => setSynonymModalOpen(false)}
        title={`Add Synonym for: ${selectedSkill?.name}`}
      >
        {synError && (
          <div className="p-3 mb-3 text-xs bg-rose-50 text-rose-700 rounded-lg">
            {synError}
          </div>
        )}
        <div className="space-y-4">
          <p className="text-xs text-slate-500">
            Synonyms are matched by the NLP extraction engine as equivalent variations of this skill.
          </p>
          <Input
            label="Synonym / Alias"
            value={newSynonym}
            onChange={(e) => setNewSynonym(e.target.value)}
            placeholder="e.g. torch, pytorch.org"
            required
          />
          <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
            <Button variant="ghost" onClick={() => setSynonymModalOpen(false)}>Cancel</Button>
            <Button
              disabled={!newSynonym.trim()}
              loading={addSynonymMutation.isPending}
              onClick={() => selectedSkill && addSynonymMutation.mutate({ skillId: selectedSkill.id, synonym: newSynonym })}
            >
              Add Synonym
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
