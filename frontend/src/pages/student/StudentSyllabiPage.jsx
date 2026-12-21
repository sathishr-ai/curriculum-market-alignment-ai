import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BookOpen, Tag, Calendar, Building2, Eye, Search } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Badge from '../../components/Badge';
import Input from '../../components/Input';
import Modal from '../../components/Modal';
import Skeleton from '../../components/Skeleton';

export default function StudentSyllabiPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSyllabus, setSelectedSyllabus] = useState(null);

  const { data: syllabiResponse, isLoading } = useQuery({
    queryKey: ['student-syllabi-full', searchTerm],
    queryFn: async () => {
      let url = '/syllabi?size=50';
      if (searchTerm) url += `&search=${encodeURIComponent(searchTerm)}`;
      const res = await api.get(url);
      return res.data;
    }
  });

  const syllabiList = syllabiResponse?.items || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
            Curriculum Subject Syllabi
            <BookOpen className="w-6 h-6 text-indigo-500" />
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
            Explore your college course syllabi and examine the technical skills currently taught in each subject.
          </p>
        </div>
        <div className="w-full sm:w-64">
          <Input
            placeholder="Search courses..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={Search}
          />
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : syllabiList.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {syllabiList.map(s => {
            const skillsMap = s.skills || {};
            const skillNames = Array.isArray(skillsMap)
              ? skillsMap.map(x => x.skill || x.skill_name || 'Skill')
              : Object.keys(skillsMap);

            return (
              <Card key={s.id} className="p-5 flex flex-col justify-between hover:shadow-md transition-shadow space-y-4">
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400">
                      {s.course_code || 'CS-COURSE'}
                    </span>
                    <Badge variant="secondary">{s.department || 'CSE'}</Badge>
                  </div>

                  <h3 className="font-bold text-base text-slate-900 dark:text-white leading-snug">
                    {s.course_name}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Academic Year: {s.academic_year || '2025-2026'} &bull; {s.skills_count || skillNames.length} Skills Extracted
                  </p>

                  <div className="mt-4">
                    <p className="text-[11px] font-bold text-slate-500 uppercase mb-1.5 flex items-center gap-1">
                      <Tag className="w-3.5 h-3.5" />
                      Core Technical Skills:
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {skillNames.slice(0, 6).map((sk, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[11px] font-medium">
                          {sk}
                        </span>
                      ))}
                      {skillNames.length > 6 && (
                        <span className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 text-[10px]">
                          +{skillNames.length - 6} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Uploaded by {s.uploader_name || 'Faculty'}
                  </span>
                  <button
                    onClick={() => setSelectedSyllabus(s)}
                    className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Syllabus
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="text-center py-12">
          <BookOpen className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No courses found</p>
        </Card>
      )}

      {/* Syllabus Modal */}
      {selectedSyllabus && (
        <Modal
          isOpen={!!selectedSyllabus}
          onClose={() => setSelectedSyllabus(null)}
          title={`${selectedSyllabus.course_name} (${selectedSyllabus.course_code || 'General'})`}
        >
          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1 text-xs">
            <div className="flex items-center gap-4 text-slate-500 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span>Department: <strong>{selectedSyllabus.department}</strong></span>
              <span>Year: <strong>{selectedSyllabus.academic_year || 'Current'}</strong></span>
            </div>

            <div>
              <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                All Extracted Skills ({selectedSyllabus.skills_count || 0})
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(Array.isArray(selectedSyllabus.skills)
                  ? selectedSyllabus.skills.map(x => x.skill || x.skill_name)
                  : Object.keys(selectedSyllabus.skills || {})
                ).map((sk, idx) => (
                  <span key={idx} className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 font-medium">
                    {sk}
                  </span>
                ))}
              </div>
            </div>

            {selectedSyllabus.sections && selectedSyllabus.sections.length > 0 && (
              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <h4 className="font-bold text-slate-900 dark:text-white uppercase tracking-wider">
                  Course Modules & Units
                </h4>
                {selectedSyllabus.sections.map((sec, idx) => (
                  <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 space-y-1">
                    <p className="font-bold text-slate-800 dark:text-slate-200">
                      {sec.title || `Unit ${idx + 1}`}
                    </p>
                    <p className="text-slate-600 dark:text-slate-400 whitespace-pre-line leading-relaxed">
                      {sec.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
