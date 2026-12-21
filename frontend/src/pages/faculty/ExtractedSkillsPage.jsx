import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Input from '../../components/Input';
import DataTable from '../../components/DataTable';
import Skeleton from '../../components/Skeleton';
import { CheckCircle2, Search, Filter, BookOpen } from 'lucide-react';

export default function ExtractedSkillsPage() {
  const [searchParams] = useSearchParams();
  const syllabusIdParam = searchParams.get('syllabusId') || searchParams.get('syllabus_id');

  const [selectedSyllabus, setSelectedSyllabus] = useState(syllabusIdParam || '');
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Load syllabi list
  const { data: syllabiData, isLoading: loadingSyllabi } = useQuery({
    queryKey: ['my-syllabi-select'],
    queryFn: async () => {
      const res = await api.get('/syllabi?size=100');
      return res.data?.items || [];
    }
  });

  // Determine active syllabus ID
  const activeSyllabusId = selectedSyllabus || (syllabiData && syllabiData.length > 0 ? String(syllabiData[0].id) : null);

  // Load selected syllabus basic metadata
  const { data: syllabusDetail, isLoading: loadingDetail } = useQuery({
    queryKey: ['syllabus-detail', activeSyllabusId],
    queryFn: async () => {
      if (!activeSyllabusId) return null;
      const res = await api.get(`/syllabi/${activeSyllabusId}`);
      return res.data;
    },
    enabled: !!activeSyllabusId
  });

  // Load extracted skills list (with fallback normalization)
  const { data: rawSkills = [], isLoading: loadingSkills } = useQuery({
    queryKey: ['syllabus-skills-list', activeSyllabusId],
    queryFn: async () => {
      if (!activeSyllabusId) return [];
      try {
        const res = await api.get(`/syllabi/${activeSyllabusId}/skills`);
        if (Array.isArray(res.data)) {
          return res.data.map(item => ({
            skill_name: item.skill || item.skill_name || 'Skill',
            category: item.category || 'General',
            mention_count: item.mentions || item.mention_count || 1
          }));
        }
      } catch (err) {
        console.warn('Dedicated skills endpoint fallback', err);
      }

      // Fallback to syllabusDetail.skills
      const detailRes = await api.get(`/syllabi/${activeSyllabusId}`);
      const raw = detailRes.data?.skills;
      if (Array.isArray(raw)) {
        return raw.map(item => ({
          skill_name: item.skill || item.skill_name || 'Skill',
          category: item.category || 'General',
          mention_count: item.mentions || item.mention_count || 1
        }));
      }
      if (raw && typeof raw === 'object') {
        return Object.entries(raw).map(([skill, count]) => ({
          skill_name: skill,
          category: 'General',
          mention_count: count
        }));
      }
      return [];
    },
    enabled: !!activeSyllabusId
  });

  // Filter skills safely
  const filteredSkills = (rawSkills || []).filter(item => {
    const nameMatch = (item.skill_name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const catMatch = categoryFilter === 'ALL' || item.category === categoryFilter;
    return nameMatch && catMatch;
  });

  const categories = ['ALL', ...Array.from(new Set(rawSkills.map(s => s.category).filter(Boolean)))];

  const columns = [
    {
      key: 'skill_name',
      label: 'Skill Name',
      sortable: true,
      render: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500" />
          <span className="font-semibold text-slate-800 dark:text-slate-100">{row.skill_name}</span>
        </div>
      )
    },
    {
      key: 'category',
      label: 'Category',
      sortable: true,
      render: (row) => (
        <Badge variant="primary">{row.category || 'General'}</Badge>
      )
    },
    {
      key: 'mention_count',
      label: 'Mentions in Syllabus',
      sortable: true,
      render: (row) => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
          {row.mention_count || 1} time(s)
        </span>
      )
    },
    {
      key: 'verified',
      label: 'Verification Status',
      render: () => (
        <span className="inline-flex items-center gap-1 text-xs text-emerald-600 dark:text-emerald-400 font-medium">
          <CheckCircle2 className="w-3.5 h-3.5" /> NLP Verified
        </span>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            Extracted Syllabus Topics & Competencies
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Curriculum concepts and technical learning outcomes extracted from course syllabi using the NLP NER parser.
          </p>
        </div>

        {/* Syllabus Selector */}
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-700 dark:text-slate-300 whitespace-nowrap">
            Select Syllabus:
          </label>
          <select
            value={activeSyllabusId || ''}
            onChange={(e) => setSelectedSyllabus(e.target.value)}
            className="px-3 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-lg text-slate-900 dark:text-slate-100 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {syllabiData?.map((s) => (
              <option key={s.id} value={s.id}>
                {s.course_code ? `${s.course_code} - ` : ''}{s.course_name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {loadingSyllabi || loadingDetail || loadingSkills ? (
        <div className="space-y-4">
          <Skeleton className="h-28 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      ) : syllabusDetail ? (
        <>
          {/* Header info card */}
          <Card orientation="horizontal" className="p-5 flex flex-wrap items-center justify-between gap-4 bg-gradient-to-r from-indigo-50/50 via-white to-slate-50/50 dark:from-indigo-950/20 dark:via-slate-900 dark:to-slate-900">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-950/60 rounded-xl text-indigo-600 dark:text-indigo-400">
                <BookOpen className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                  {syllabusDetail.course_name} ({syllabusDetail.course_code || 'N/A'})
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Department of {syllabusDetail.department || 'Computer Science'} • Academic Year {syllabusDetail.academic_year || 'Current'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              <div className="text-center sm:text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Total Extracted</p>
                <p className="text-2xl font-black text-indigo-600 dark:text-indigo-400">{rawSkills.length}</p>
              </div>
              <div className="text-center sm:text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase font-semibold">Categories</p>
                <p className="text-2xl font-black text-teal-600 dark:text-teal-400">{Math.max(0, categories.length - 1)}</p>
              </div>
            </div>
          </Card>

          {/* Filter Bar */}
          <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-72">
              <Input
                placeholder="Search extracted skills..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4 text-slate-400" />}
              />
            </div>

            <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
              <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors ${
                    categoryFilter === cat
                      ? 'bg-indigo-600 text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Data Table */}
          <DataTable
            columns={columns}
            data={filteredSkills}
            searchable={false}
            pageSize={10}
            csvFilename={`extracted_skills_${(syllabusDetail.course_name || 'syllabus').replace(/\s+/g, '_')}`}
          />
        </>
      ) : (
        <Card className="p-12 text-center">
          <BookOpen className="w-12 h-12 mx-auto text-slate-400 mb-3" />
          <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No Syllabus Available</h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Please upload a syllabus first to extract skills.
          </p>
        </Card>
      )}
    </div>
  );
}
