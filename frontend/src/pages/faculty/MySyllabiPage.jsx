import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, UploadCloud, PlayCircle, Eye, Trash2, Calendar, Tag } from 'lucide-react';
import api from '../../services/api';
import DataTable from '../../components/DataTable';
import Button from '../../components/Button';
import Badge from '../../components/Badge';
import Modal from '../../components/Modal';

export default function MySyllabiPage() {
  const navigate = useNavigate();
  const [syllabi, setSyllabi] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSyllabus, setSelectedSyllabus] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchSyllabi = async () => {
    try {
      setLoading(true);
      const res = await api.get('/syllabi?size=100');
      setSyllabi(res.data.items || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSyllabi();
  }, []);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this syllabus? All associated analyses will also be removed.')) {
      try {
        await api.delete(`/syllabi/${id}`);
        setSyllabi(prev => prev.filter(s => s.id !== id));
      } catch (err) {
        alert(err.response?.data?.detail || 'Failed to delete syllabus');
      }
    }
  };

  const handleOpenDetail = async (id) => {
    try {
      const res = await api.get(`/syllabi/${id}`);
      setSelectedSyllabus(res.data);
      setModalOpen(true);
    } catch (err) {
      alert('Failed to load syllabus details');
    }
  };

  const columns = [
    {
      header: 'Course Name',
      accessor: 'course_name',
      render: (val, row) => (
        <div>
          <span className="font-semibold text-slate-900 dark:text-white">{val}</span>
          {row.course_code && (
            <span className="ml-2 text-xs font-mono text-slate-400">({row.course_code})</span>
          )}
        </div>
      )
    },
    {
      header: 'Department',
      accessor: 'department',
      render: (val) => <span className="text-xs text-slate-500">{val}</span>
    },
    {
      header: 'Skills Extracted',
      accessor: 'skills_count',
      render: (val) => (
        <Badge variant="primary">
          {val} competencies
        </Badge>
      )
    },
    {
      header: 'Status',
      accessor: 'analysis_status',
      render: (val) => (
        <Badge variant={val === 'analyzed' ? 'medium' : 'low'}>
          {val}
        </Badge>
      )
    },
    {
      header: 'Upload Date',
      accessor: 'upload_date',
      render: (val) => (
        <span className="text-xs text-slate-400">
          {val ? val.slice(0, 10) : '—'}
        </span>
      )
    },
    {
      header: 'Actions',
      accessor: 'id',
      sortable: false,
      render: (id, row) => (
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="sm"
            icon={Eye}
            onClick={() => handleOpenDetail(id)}
            title="View Details"
          />
          <Button
            variant="primary"
            size="sm"
            icon={PlayCircle}
            onClick={() => navigate(`/faculty/run-analysis?syllabus_id=${id}`)}
          >
            Analyze
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
            icon={Trash2}
            onClick={() => handleDelete(id)}
            title="Delete Syllabus"
          />
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Curriculum Syllabi</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Manage course syllabus documents and trigger automated labor alignment analyses.
          </p>
        </div>
        <Button
          variant="primary"
          icon={UploadCloud}
          onClick={() => navigate('/faculty/upload')}
        >
          Upload New Syllabus
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={syllabi}
        searchPlaceholder="Search syllabi by course name or code..."
        downloadFilename="my_syllabi_registry"
        pageSize={8}
      />

      {/* Syllabus Detail Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={selectedSyllabus ? `${selectedSyllabus.course_name} (${selectedSyllabus.course_code || 'N/A'})` : 'Syllabus Details'}
        maxWidth="max-w-2xl"
      >
        {selectedSyllabus && (
          <div className="space-y-5 max-h-[75vh] overflow-y-auto pr-1">
            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 dark:bg-slate-800/40 p-3.5 rounded-xl border border-slate-200/60 dark:border-slate-800">
              <div>
                <span className="text-slate-400">Department:</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedSyllabus.department}</p>
              </div>
              <div>
                <span className="text-slate-400">File Name:</span>
                <p className="font-semibold text-slate-800 dark:text-slate-200">{selectedSyllabus.file_name || 'Standard upload'}</p>
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Extracted Skills ({Object.keys(selectedSyllabus.skills || {}).length})
              </h4>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-2 rounded-lg border border-slate-200/80 dark:border-slate-800">
                {Object.entries(selectedSyllabus.skills || {}).map(([skill, count]) => (
                  <Badge key={skill} variant="primary" className="text-xs">
                    {skill} ({count})
                  </Badge>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5">
                Syllabus Sections ({selectedSyllabus.sections?.length || 0})
              </h4>
              <div className="space-y-3">
                {selectedSyllabus.sections?.map(sec => (
                  <div key={sec.id} className="p-3 rounded-lg border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                    <span className="text-xs font-bold text-primary-600 dark:text-primary-400 uppercase">
                      {sec.section_name}
                    </span>
                    <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-line">
                      {sec.content}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setModalOpen(false)}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                icon={PlayCircle}
                onClick={() => {
                  setModalOpen(false);
                  navigate(`/faculty/run-analysis?syllabus_id=${selectedSyllabus.id}`);
                }}
              >
                Run Alignment Analysis
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
