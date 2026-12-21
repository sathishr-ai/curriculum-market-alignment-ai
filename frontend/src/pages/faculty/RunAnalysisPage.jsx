import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { PlayCircle, Target, BookOpen, MapPin, Briefcase, Sparkles, AlertCircle } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Select from '../../components/Select';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';

export default function RunAnalysisPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [syllabi, setSyllabi] = useState([]);
  const [jobRoles, setJobRoles] = useState([]);
  const [selectedSyllabusId, setSelectedSyllabusId] = useState(searchParams.get('syllabus_id') || '');
  const [selectedRole, setSelectedRole] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPrerequisites = async () => {
      try {
        const [sylRes, rolesRes] = await Promise.all([
          api.get('/syllabi?size=50'),
          api.get('/jobs/roles')
        ]);
        const sylList = sylRes.data.items || [];
        setSyllabi(sylList);
        setJobRoles(rolesRes.data || []);

        if (!selectedSyllabusId && sylList.length > 0) {
          setSelectedSyllabusId(String(sylList[0].id));
        }
        if (rolesRes.data?.length > 0) {
          setSelectedRole(rolesRes.data[0]);
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchPrerequisites();
  }, []);

  const handleStartAnalysis = (e) => {
    e.preventDefault();
    if (!selectedSyllabusId || !selectedRole) {
      setError('Please select both a course syllabus and a target industry job role.');
      return;
    }

    // Redirect to animated analysis progress page with query params
    navigate(`/faculty/progress?syllabus_id=${selectedSyllabusId}&job_role=${encodeURIComponent(selectedRole)}&location=${encodeURIComponent(location)}&experience=${encodeURIComponent(experience)}`);
  };

  const currentSyllabus = syllabi.find(s => String(s.id) === String(selectedSyllabusId));

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Curriculum Alignment & Accreditation Analysis</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Quantify syllabus alignment against industry competency benchmarks using SBERT semantic embeddings and curriculum taxonomy mapping for Board of Studies (BoS) review.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleStartAnalysis} className="space-y-6">
        {/* Step 1: Syllabus Selection */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="w-6 h-6 rounded-full bg-primary-100 dark:bg-primary-950 text-primary-600 font-bold text-xs flex items-center justify-center">
              1
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Select Curriculum Syllabus
            </h3>
          </div>

          <Select
            label="Curriculum Course"
            value={selectedSyllabusId}
            onChange={(e) => setSelectedSyllabusId(e.target.value)}
            options={syllabi.map(s => ({
              value: String(s.id),
              label: `${s.course_code ? `[${s.course_code}] ` : ''}${s.course_name} (${s.department})`
            }))}
            required
          />

          {currentSyllabus && (
            <div className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">Extracted Metadata: </span>
              {currentSyllabus.skills_count} skills normalized &bull; Department of {currentSyllabus.department}
            </div>
          )}
        </Card>

        {/* Step 2: Target Industry Benchmark Profile */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="w-6 h-6 rounded-full bg-accent-100 dark:bg-accent-950 text-accent-600 font-bold text-xs flex items-center justify-center">
              2
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Target Graduate Career Track / Specialization Profile
            </h3>
          </div>

          <Select
            label="Industry Competency Track"
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            options={jobRoles.map(r => ({ value: r, label: `${r} Benchmark Track` }))}
            required
          />
        </Card>

        {/* Step 3: Geographic & Experience Filters */}
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <span className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 font-bold text-xs flex items-center justify-center">
              3
            </span>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Regional Benchmark & Industry Experience Scope
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Location"
              placeholder="e.g. Bengaluru, Chennai, Remote (Leave blank for All)"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              icon={MapPin}
            />

            <Select
              label="Experience Level"
              value={experience}
              onChange={(e) => setExperience(e.target.value)}
              options={[
                { value: '', label: 'All Experience Levels' },
                { value: '0-1 years', label: 'Entry Level (0-1 years)' },
                { value: '1-3 years', label: 'Junior / Mid (1-3 years)' },
                { value: '3-5 years', label: 'Mid-Senior (3-5 years)' }
              ]}
            />
          </div>
        </Card>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          icon={Sparkles}
        >
          Initiate Automated Alignment Pipeline
        </Button>
      </form>
    </div>
  );
}
