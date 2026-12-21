import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UploadCloud, FileText, CheckCircle2, AlertCircle, ArrowRight, Tag, BookOpen } from 'lucide-react';
import api from '../../services/api';
import Card from '../../components/Card';
import Input from '../../components/Input';
import Button from '../../components/Button';
import Badge from '../../components/Badge';

export default function UploadSyllabusPage() {
  const navigate = useNavigate();

  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [department, setDepartment] = useState('Computer Science and Engineering');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [uploadResult, setUploadResult] = useState(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected) {
      if (selected.size > 10 * 1024 * 1024) {
        setError('File size exceeds 10MB limit.');
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selected = e.dataTransfer.files[0];
      if (selected.size > 10 * 1024 * 1024) {
        setError('File size exceeds 10MB limit.');
        return;
      }
      setFile(selected);
      setError('');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setError('Please choose a valid PDF, DOCX, or TXT file.');
      return;
    }

    setUploading(true);
    setError('');

    const formData = new FormData();
    formData.append('course_name', courseName);
    formData.append('course_code', courseCode);
    formData.append('department', department);
    formData.append('file', file);

    try {
      const res = await api.post('/syllabi/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || err.message || 'Upload and skill extraction failed.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Upload Course Syllabus</h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Upload course curricula to automatically parse course objectives, modules, practicals, and normalized industry skills.
        </p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 text-xs text-rose-700 dark:text-rose-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {!uploadResult ? (
        <form onSubmit={handleSubmit} className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary-600" /> Course Details
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Course Name"
                placeholder="e.g. Distributed Cloud Computing"
                value={courseName}
                onChange={(e) => setCourseName(e.target.value)}
                required
              />

              <Input
                label="Course Code (Optional)"
                placeholder="e.g. CS502"
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
              />
            </div>

            <Input
              label="Academic Department"
              placeholder="e.g. Computer Science and Engineering"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              required
            />
          </Card>

          {/* Drag & Drop File Upload Box */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Curriculum Document
            </h3>

            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-colors cursor-pointer ${
                file
                  ? 'border-primary-500 bg-primary-50/20 dark:bg-primary-950/20'
                  : 'border-slate-300 dark:border-slate-700 hover:border-primary-400 hover:bg-slate-50 dark:hover:bg-slate-900/40'
              }`}
              onClick={() => document.getElementById('syllabus-file-input').click()}
            >
              <input
                id="syllabus-file-input"
                type="file"
                accept=".pdf,.docx,.txt"
                onChange={handleFileChange}
                className="hidden"
              />

              <UploadCloud className="w-12 h-12 text-primary-600 mx-auto mb-3" />
              {file ? (
                <div>
                  <p className="text-sm font-bold text-slate-900 dark:text-white flex items-center justify-center gap-2">
                    <FileText className="w-4 h-4 text-primary-600" />
                    {file.name}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    {(file.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready for NLP parsing
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    Click to browse or drag and drop syllabus file
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Supported formats: PDF, Microsoft Word (.docx), or plain text (.txt) &bull; Up to 10MB
                  </p>
                </div>
              )}
            </div>
          </Card>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            className="w-full"
            loading={uploading}
            icon={UploadCloud}
          >
            Upload & Extract Curriculum Skills
          </Button>
        </form>
      ) : (
        /* Upload Success & Preview Screen */
        <div className="space-y-6">
          <Card className="bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 text-emerald-600 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="text-base font-bold text-emerald-900 dark:text-emerald-200">
                  Syllabus Uploaded & Extracted Successfully!
                </h3>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Extracted <b className="font-bold">{uploadResult.skills_count} industry skills</b> across{' '}
                  <b className="font-bold">{uploadResult.sections?.length || 0} curriculum sections</b>.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigate(`/faculty/run-analysis?syllabus_id=${uploadResult.id}`)}
                icon={ArrowRight}
              >
                Proceed to Analysis
              </Button>
            </div>
          </Card>

          {/* Extracted Skills Badges Preview */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <Tag className="w-4 h-4 text-primary-600" />
              Extracted Competencies Preview ({Object.keys(uploadResult.skills || {}).length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {Object.entries(uploadResult.skills || {}).map(([skill, count]) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-700"
                >
                  <span>{skill}</span>
                  <Badge variant="primary" className="text-[10px] px-1.5 py-0">
                    {count}
                  </Badge>
                </span>
              ))}
            </div>
          </Card>

          {/* Parsed Sections */}
          <Card>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-3 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-primary-600" />
              Detected Syllabus Sections ({uploadResult.sections?.length || 0})
            </h3>
            <div className="space-y-3">
              {uploadResult.sections?.map((sec) => (
                <div key={sec.id} className="p-3.5 rounded-lg bg-slate-50 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800">
                  <span className="text-xs font-bold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                    {sec.section_name}
                  </span>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 whitespace-pre-line line-clamp-3">
                    {sec.content}
                  </p>
                </div>
              ))}
            </div>
          </Card>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => {
                setUploadResult(null);
                setFile(null);
                setCourseName('');
                setCourseCode('');
              }}
            >
              Upload Another Syllabus
            </Button>
            <Button
              variant="primary"
              className="flex-1"
              onClick={() => navigate(`/faculty/run-analysis?syllabus_id=${uploadResult.id}`)}
              icon={ArrowRight}
            >
              Run Labor Market Analysis on {uploadResult.course_name}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
