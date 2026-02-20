import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import {
  Users,
  BookOpen,
  GraduationCap,
  DollarSign,
  Plus,
  Trash2,
  Edit,
  FileText,
  Video,
  File,
  CheckCircle,
  XCircle,
  Clock,
  Mail,
  Phone,
  Calendar,
  BookMarked,
  UserPlus,
  Upload,
  RefreshCw,
  Search,
  Filter,
  MoreVertical,
  Download,
  Settings,
  BarChart3,
  PieChart,
  TrendingUp,
  Award,
  Briefcase,
  Book,
  FileSpreadsheet,
  Link,
  AlertCircle,
  CheckCircle2,
  X,
  Save,
  Eye,
  EyeOff,
  ChevronDown,
  ChevronUp,
  Layers,
  Grid,
  List,
  Star,
  Users2,
  School,
  CalendarDays,
  Banknote,
  LineChart
} from 'lucide-react';
import api from '../lib/api';
import { Course, Material } from '../types';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

interface Stats {
  totalStudents: number;
  totalFaculty: number;
  totalAdmissions: number;
  totalCourses: number;
  revenue: number;
  pendingAdmissions?: number;
  activeCourses?: number;
  monthlyEnrollments?: number;
  monthlyRevenue?: { label: string; total: number }[];
}

interface TabItem {
  id: string;
  label: string;
  icon: any;
  count?: number;
}

export default function AdminPage() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [admissions, setAdmissions] = useState<any[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [faculty, setFaculty] = useState<any[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [materialError, setMaterialError] = useState<string | null>(null);
  const [coursePosterFile, setCoursePosterFile] = useState<File | null>(null);
  const [syllabusEntries, setSyllabusEntries] = useState<Array<{ subject: string; topicsText: string }>>([
    { subject: '', topicsText: '' }
  ]);
  const [syllabusError, setSyllabusError] = useState<string | null>(null);
  const [materialFile, setMaterialFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [attachmentFile, setAttachmentFile] = useState<File | null>(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<string>('');
  const [selectedType, setSelectedType] = useState<string>('');

  const fallbackApi = window.location.origin.includes('localhost:5173')
    ? 'http://localhost:5000/api'
    : `${window.location.origin}/api`;
  const apiBase = import.meta.env.VITE_API_BASE_URL || fallbackApi;
  const assetBase = apiBase.replace(/\/api\/?$/, '');

  const normalizeUrl = (value?: string) => {
    if (!value) return undefined;
    if (/^https?:\/\//i.test(value)) return value;
    const pathValue = value.startsWith('/') ? value : `/${value}`;
    return `${assetBase}${pathValue}`;
  };

  const courseForm = useForm<{ title: string; description: string; duration: string; fees: number; eligibility: string; posterUrl?: string }>();
  const facultyForm = useForm<any>();
  const materialForm = useForm<{ title: string; description?: string; courseId: string; subject: string; chapter?: string; type: 'video' | 'pdf' | 'text'; url?: string; textContent?: string }>();
  const enrollForm = useForm<{ userId: string; courseId: string }>();
  
  const watchMaterialCourseId = materialForm.watch('courseId');
  const watchMaterialType = materialForm.watch('type');
  const watchMaterialSubject = materialForm.watch('subject');

  const updateSyllabusEntry = (index: number, field: 'subject' | 'topicsText', value: string) => {
    setSyllabusEntries((prev) => prev.map((entry, i) => (i === index ? { ...entry, [field]: value } : entry)));
  };

  const addSyllabusEntry = () => setSyllabusEntries((prev) => [...prev, { subject: '', topicsText: '' }]);

  const removeSyllabusEntry = (index: number) => {
    setSyllabusEntries((prev) => (prev.length === 1 ? prev : prev.filter((_, i) => i !== index)));
  };

  const tabs: TabItem[] = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'courses', label: 'Courses', icon: BookOpen, count: courses.length },
    { id: 'admissions', label: 'Admissions', icon: Users, count: admissions.filter(a => a.status === 'pending').length },
    { id: 'faculty', label: 'Faculty', icon: GraduationCap, count: faculty.length },
    { id: 'materials', label: 'Materials', icon: FileText, count: materials.length },
    { id: 'students', label: 'Students', icon: Users2, count: users.filter(u => u.role === 'student').length },
  ];

  const subjectSuggestions = useMemo(() => {
    const course = courses.find((c) => c._id === watchMaterialCourseId);
    if (!course) return [] as string[];
    const syllabusSeeds = Array.isArray(course.syllabus) && course.syllabus.length
      ? typeof course.syllabus[0] === 'string'
        ? (course.syllabus as string[])
        : (course.syllabus as { subject: string; topics: string[] }[]).flatMap((s) => [s.subject, ...(s.topics || [])])
      : [];
    const seeds = [course.title, ...syllabusSeeds];
    return Array.from(new Set(seeds.filter(Boolean)));
  }, [courses, watchMaterialCourseId]);

  const availableSubjects = useMemo(() => {
    const course = courses.find((c) => c._id === watchMaterialCourseId);
    if (!course) return [] as string[];
    if (Array.isArray(course.syllabus) && course.syllabus.length) {
      if (typeof course.syllabus[0] === 'string') return ['General'];
      return (course.syllabus as { subject: string; topics: string[] }[])
        .map((s) => s.subject)
        .filter(Boolean);
    }
    return [];
  }, [courses, watchMaterialCourseId]);

  const availableChapters = useMemo(() => {
    const course = courses.find((c) => c._id === watchMaterialCourseId);
    if (!course) return [] as string[];
    if (Array.isArray(course.syllabus) && course.syllabus.length) {
      if (typeof course.syllabus[0] === 'string') return course.syllabus as string[];
      const section = (course.syllabus as { subject: string; topics: string[] }[]).find((s) => s.subject === watchMaterialSubject);
      return section?.topics || [];
    }
    return [];
  }, [courses, watchMaterialCourseId, watchMaterialSubject]);

  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      const matchesSearch = m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCourse = !selectedCourse || m.course?._id === selectedCourse;
      const matchesType = !selectedType || m.type === selectedType;
      return matchesSearch && matchesCourse && matchesType;
    });
  }, [materials, searchTerm, selectedCourse, selectedType]);

  const refresh = async () => {
    const [
      { data: statData },
      { data: admissionData },
      { data: courseData },
      { data: facultyData },
      { data: materialData },
      { data: userData }
    ] = await Promise.all([
      api.get('/dashboard/stats'),
      api.get('/admissions'),
      api.get('/courses'),
      api.get('/faculty'),
      api.get('/materials'),
      api.get('/users')
    ]);
    setStats(statData);
    setAdmissions(admissionData);
    setCourses(courseData);
    setFaculty(facultyData);
    setMaterials(materialData);
    setUsers(userData);
  };

  useEffect(() => {
    refresh();
  }, []);

  const addCourse = async (values: { title: string; description: string; duration: string; fees: number; eligibility: string; posterUrl?: string }) => {
    const normalizedSections = syllabusEntries
      .map((entry) => {
        const subject = entry.subject.trim();
        const topics = entry.topicsText
          .split(/\r?\n|,/)
          .map((s) => s.trim())
          .filter(Boolean);
        if (!subject || topics.length === 0) return null;
        return { subject, topics };
      })
      .filter(Boolean) as { subject: string; topics: string[] }[];

    if (normalizedSections.length === 0) {
      setSyllabusError('Add at least one subject with topics');
      return;
    }
    setSyllabusError(null);

    try {
      const formData = new FormData();
      formData.append('title', values.title);
      formData.append('description', values.description);
      formData.append('duration', values.duration);
      formData.append('fees', values.fees.toString());
      formData.append('eligibility', values.eligibility);
      formData.append('syllabus', JSON.stringify(normalizedSections));
      if (values.posterUrl) formData.append('posterUrl', values.posterUrl);
      if (coursePosterFile) formData.append('poster', coursePosterFile);

      await api.post('/courses', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      courseForm.reset();
      setCoursePosterFile(null);
      setSyllabusEntries([{ subject: '', topicsText: '' }]);
      refresh();
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Failed to add course';
      courseForm.setError('title', { type: 'manual', message });
    }
  };

  const addFaculty = async (values: any) => {
    await api.post('/faculty', values);
    facultyForm.reset();
    refresh();
  };

  const addMaterial = async (values: any) => {
    setMaterialError(null);

    if ((values.type === 'video' || values.type === 'pdf') && !values.url && !materialFile) {
      setMaterialError('Provide a URL or upload a file for video/pdf materials');
      return;
    }
    if (values.type === 'video' && !thumbnailFile) {
      setMaterialError('Thumbnail is required for video');
      return;
    }
    if (values.type === 'text' && !values.textContent) {
      setMaterialError('Text content is required for text materials');
      return;
    }

    try {
      const formData = new FormData();
      formData.append('title', values.title);
      if (values.description) formData.append('description', values.description);
      formData.append('courseId', values.courseId);
      formData.append('subject', values.subject);
      if (values.chapter) formData.append('chapter', values.chapter);
      formData.append('type', values.type);
      if (values.url) formData.append('url', values.url);
      if (values.textContent) formData.append('textContent', values.textContent);
      if (materialFile) formData.append('file', materialFile);
      if (thumbnailFile) formData.append('thumbnail', thumbnailFile);
      if (attachmentFile) formData.append('attachment', attachmentFile);

      // optional attachment URL
      if (values.attachmentUrl) formData.append('attachmentUrl', values.attachmentUrl);

      await api.post('/materials', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      materialForm.reset();
      setMaterialFile(null);
      setThumbnailFile(null);
      setAttachmentFile(null);
      refresh();
    } catch (err: any) {
      const message = err?.response?.data?.message || 'Failed to add material';
      setMaterialError(message);
    }
  };

  const enrollStudent = async (values: { userId: string; courseId: string }) => {
    await api.put(`/users/${values.userId}/enroll`, { courseId: values.courseId });
    enrollForm.reset();
    refresh();
  };

  const updateAdmission = async (id: string, status: string) => {
    await api.put(`/admissions/${id}/status`, { status });
    refresh();
  };

  const deleteMaterialItem = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this material?')) {
      await api.delete(`/materials/${id}`);
      refresh();
    }
  };

  const deleteCourseItem = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this course?')) {
      await api.delete(`/courses/${id}`);
      refresh();
    }
  };

  const deleteFacultyItem = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this faculty member?')) {
      await api.delete(`/faculty/${id}`);
      refresh();
    }
  };

  const deleteStudentItem = async (id: string) => {
    if (window.confirm('Are you sure you want to remove this student?')) {
      await api.delete(`/users/${id}`);
      refresh();
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-4 w-4 text-blue-500" />;
      case 'pdf':
        return <File className="h-4 w-4 text-red-500" />;
      case 'text':
        return <FileText className="h-4 w-4 text-green-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Header */}
      <div className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-lg">
                <Settings className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Admin Dashboard</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400">Manage your institution with ease</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={refresh}
                className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
              <div className="h-8 w-px bg-slate-200 dark:bg-slate-700" />
              <div className="flex items-center gap-2 rounded-lg bg-primary-50 px-3 py-2 dark:bg-primary-900/20">
                <div className="h-2 w-2 rounded-full bg-green-500" />
                <span className="text-xs font-medium text-primary-700 dark:text-primary-300">Live</span>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mt-4 flex gap-1 overflow-x-auto pb-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.count !== undefined && tab.count > 0 && (
                    <span className={`rounded-full px-2 py-0.5 text-xs ${
                      activeTab === tab.id
                        ? 'bg-primary-100 text-primary-700 dark:bg-primary-800 dark:text-primary-300'
                        : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-400'
                    }`}>
                      {tab.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6">
        {/* Overview Tab */}
        {activeTab === 'overview' && stats && (
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'Total Students', value: stats.totalStudents, icon: Users2, color: 'blue', change: '+12%' },
                { label: 'Total Faculty', value: stats.totalFaculty, icon: GraduationCap, color: 'green', change: '+5%' },
                { label: 'Active Courses', value: stats.activeCourses || stats.totalCourses, icon: BookOpen, color: 'purple', change: '+8%' },
                { label: 'Pending Admissions', value: stats.pendingAdmissions || 0, icon: Clock, color: 'yellow', change: '-3%' },
                { label: 'Revenue', value: `₹${(stats.revenue || 0).toLocaleString()}`, icon: Banknote, color: 'emerald', change: '+15%' },
                { label: 'Monthly Enrollments', value: stats.monthlyEnrollments || 0, icon: TrendingUp, color: 'orange', change: '+10%' },
              ].map((item, index) => {
                const Icon = item.icon;
                const colors = {
                  blue: 'bg-blue-50 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
                  green: 'bg-green-50 text-green-600 dark:bg-green-900/20 dark:text-green-400',
                  purple: 'bg-purple-50 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
                  yellow: 'bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400',
                  emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400',
                  orange: 'bg-orange-50 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400',
                };
                
                return (
                  <div
                    key={index}
                    className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-lg transition-all hover:shadow-xl dark:border-slate-700 dark:bg-slate-800"
                  >
                    <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 transform rounded-full bg-gradient-to-br from-slate-100 to-transparent opacity-50 dark:from-slate-700" />
                    <div className="relative">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
                          <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{item.value}</p>
                        </div>
                        <div className={`rounded-xl p-3 ${colors[item.color as keyof typeof colors]}`}>
                          <Icon className="h-6 w-6" />
                        </div>
                      </div>
                      <div className="mt-4 flex items-center gap-2">
                        <span className="text-xs font-medium text-green-600 dark:text-green-400">{item.change}</span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">vs last month</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Charts Row */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* Revenue Chart */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Revenue Overview</h3>
                  <select className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800">
                    <option>Last 7 days</option>
                    <option>Last 30 days</option>
                    <option>Last 90 days</option>
                  </select>
                </div>
                <div className="h-64">
                  <Bar
                    data={{
                      labels: stats?.monthlyRevenue?.map((m) => m.label) || ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                      datasets: [
                        {
                          label: 'Revenue',
                          data: stats?.monthlyRevenue?.map((m) => m.total) || [0, 0, 0, 0, 0, 0],
                          backgroundColor: 'rgba(31, 59, 212, 0.5)',
                          borderRadius: 8,
                        }
                      ]
                    }}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { display: false }
                      }
                    }}
                  />
                </div>
              </div>

              {/* Recent Activity */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Recent Activity</h3>
                <div className="space-y-4">
                  {admissions.slice(0, 5).map((admission, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-50 dark:bg-primary-900/20">
                        <Users className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium text-slate-900 dark:text-white">
                          New admission from {admission.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {admission.course?.title} • {new Date(admission.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      {getStatusIcon(admission.status)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Courses Tab */}
        {activeTab === 'courses' && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Add Course Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-primary-50 p-2 dark:bg-primary-900/20">
                  <Plus className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Add New Course</h3>
              </div>
              
              <form onSubmit={courseForm.handleSubmit(addCourse)} className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    {...courseForm.register('title', { required: true })}
                    placeholder="Course Title"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    {...courseForm.register('duration', { required: true })}
                    placeholder="Duration (e.g., 6 months)"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                
                <input
                  {...courseForm.register('description', { required: true })}
                  placeholder="Course Description"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                />

                <input
                  {...courseForm.register('posterUrl')}
                  placeholder="Poster/thumbnail URL (optional)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                />

                <div className="rounded-lg border border-dashed border-slate-300 p-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                  <p className="font-semibold">Upload poster from device (optional)</p>
                  <input
                    type="file"
                    accept="image/png, image/jpeg, image/jpg, image/webp"
                    onChange={(e) => setCoursePosterFile(e.target.files?.[0] || null)}
                    className="mt-2 w-full text-xs"
                  />
                  <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Use either a URL or upload a poster image.</p>
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    type="number"
                    {...courseForm.register('fees', { valueAsNumber: true, required: true })}
                    placeholder="Course Fees (₹)"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    {...courseForm.register('eligibility', { required: true })}
                    placeholder="Eligibility Criteria"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">Syllabus</p>
                    <button
                      type="button"
                      onClick={addSyllabusEntry}
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      + Add subject
                    </button>
                  </div>
                  {syllabusEntries.map((entry, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <input
                          value={entry.subject}
                          onChange={(e) => updateSyllabusEntry(idx, 'subject', e.target.value)}
                          placeholder="Subject"
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-800"
                        />
                        <button
                          type="button"
                          onClick={() => removeSyllabusEntry(idx)}
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          aria-label="Remove subject"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <textarea
                        value={entry.topicsText}
                        onChange={(e) => updateSyllabusEntry(idx, 'topicsText', e.target.value)}
                        placeholder="Topics for this subject (one per line or comma separated)"
                        rows={3}
                        className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  ))}
                  {syllabusError && (
                    <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                      <AlertCircle className="h-4 w-4" />
                      <span>{syllabusError}</span>
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-600 focus:ring-offset-2 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-500"
                  >
                    <Save className="h-4 w-4" />
                    Create Course
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      courseForm.reset();
                      setSyllabusEntries([{ subject: '', topicsText: '' }]);
                      setSyllabusError(null);
                      setCoursePosterFile(null);
                    }}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>

            {/* Course List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Existing Courses</h3>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                  >
                    {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className={`space-y-3 ${viewMode === 'grid' ? 'grid grid-cols-2 gap-3 space-y-0' : ''}`}>
                {courses.map((course) => (
                  <div
                    key={course._id}
                    className="group relative rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex items-start gap-3 justify-between">
                      <div className="h-16 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                        {course.posterUrl ? (
                          <img src={normalizeUrl(course.posterUrl)} alt={`${course.title} poster`} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">No poster</div>
                        )}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <div className="rounded-lg bg-primary-50 p-2 dark:bg-primary-900/20">
                            <BookOpen className="h-4 w-4 text-primary-600 dark:text-primary-400" />
                          </div>
                          <div>
                            <h4 className="font-semibold text-slate-900 dark:text-white">{course.title}</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{course.duration}</p>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                            <Banknote className="h-3 w-3" />
                            ₹{course.fees}
                          </span>
                          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                            <Users className="h-3 w-3" />
                            {course.enrolledStudents || 0} students
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => deleteCourseItem(course._id)}
                        className="rounded-lg p-2 text-red-500 opacity-0 transition-opacity hover:bg-red-50 group-hover:opacity-100 dark:hover:bg-red-900/20"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Admissions Tab */}
        {activeTab === 'admissions' && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-6 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Add New Course</h3>
                <button
                  onClick={() => courseForm.reset()}
                  className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:border-slate-700 dark:text-primary-300 dark:hover:bg-primary-900/20"
                >
                  + New Course
                </button>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search admissions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                >
                  <Filter className="h-4 w-4" />
                </button>
              </div>
            </div>

            {showFilters && (
              <div className="mb-4 rounded-lg bg-slate-50 p-4 dark:bg-slate-900">
                <div className="grid gap-4 md:grid-cols-3">
                  <select className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
                    <option value="">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                  <select className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
                    <option value="">All Courses</option>
                    {courses.map(c => (
                      <option key={c._id} value={c._id}>{c.title}</option>
                    ))}
                  </select>
                  <select className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm dark:border-slate-700 dark:bg-slate-800">
                    <option value="">Sort By</option>
                    <option value="newest">Newest First</option>
                    <option value="oldest">Oldest First</option>
                  </select>
                </div>
              </div>
            )}

            <div className="space-y-3">
              {admissions.map((admission) => (
                <div
                  key={admission._id}
                  className="rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
                        {admission.name?.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900 dark:text-white">{admission.name}</h4>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs">
                          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                            <Mail className="h-3 w-3" />
                            {admission.email}
                          </span>
                          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                            <Phone className="h-3 w-3" />
                            {admission.phone}
                          </span>
                          <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                            <Calendar className="h-3 w-3" />
                            {new Date(admission.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="mt-2 text-sm font-medium text-primary-600 dark:text-primary-400">
                          {admission.course?.title}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {['approved', 'pending', 'rejected'].map((status) => (
                        <button
                          key={status}
                          onClick={() => updateAdmission(admission._id, status)}
                          className={`flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-medium transition-all ${
                            admission.status === status
                              ? status === 'approved'
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400'
                                : status === 'pending'
                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/20 dark:text-yellow-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400'
                              : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700'
                          }`}
                        >
                          {getStatusIcon(status)}
                          <span className="capitalize">{status}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Faculty Tab */}
        {activeTab === 'faculty' && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Add Faculty Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-green-50 p-2 dark:bg-green-900/20">
                  <UserPlus className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Add Faculty Member</h3>
              </div>

              <form onSubmit={facultyForm.handleSubmit(addFaculty)} className="space-y-4">
                <input
                  {...facultyForm.register('name', { required: true })}
                  placeholder="Full Name"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                />
                
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    {...facultyForm.register('subject', { required: true })}
                    placeholder="Subject/Specialization"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    {...facultyForm.register('qualification', { required: true })}
                    placeholder="Qualification"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <input
                    {...facultyForm.register('experience', { required: true })}
                    placeholder="Experience (e.g., 5 years)"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                  <input
                    {...facultyForm.register('photo')}
                    placeholder="Photo URL (optional)"
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                <button
                  type="submit"
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                >
                  <Save className="h-4 w-4" />
                  Add Faculty Member
                </button>
              </form>
            </div>

            {/* Faculty List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <h3 className="mb-4 text-lg font-semibold text-slate-900 dark:text-white">Faculty Members</h3>
              
              <div className="space-y-3">
                {faculty.map((member) => (
                  <div
                    key={member._id}
                    className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-lg font-semibold text-white">
                      {member.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-slate-900 dark:text-white">{member.name}</h4>
                      <div className="mt-1 flex items-center gap-3 text-xs">
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                          <Book className="h-3 w-3" />
                          {member.subject}
                        </span>
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                          <Award className="h-3 w-3" />
                          {member.qualification}
                        </span>
                        <span className="flex items-center gap-1 text-slate-600 dark:text-slate-400">
                          <Briefcase className="h-3 w-3" />
                          {member.experience}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => deleteFacultyItem(member._id)}
                      className="rounded-lg p-2 text-red-500 opacity-0 transition-opacity hover:bg-red-50 group-hover:opacity-100 dark:hover:bg-red-900/20"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Materials Tab */}
        {activeTab === 'materials' && (
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Add Material Form */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center gap-2">
                <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-900/20">
                  <Upload className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                </div>
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Upload Material</h3>
              </div>

              <form onSubmit={materialForm.handleSubmit(addMaterial)} className="space-y-4">
                <input
                  {...materialForm.register('title', { required: true })}
                  placeholder="Material Title"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                />
                
                <input
                  {...materialForm.register('description')}
                  placeholder="Short description (optional)"
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                />
                
                <select
                  {...materialForm.register('courseId', { required: true })}
                  className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                >
                  <option value="">Select Course</option>
                  {courses.map((c) => (
                    <option key={c._id} value={c._id}>{c.title}</option>
                  ))}
                </select>
                
                {availableSubjects.length > 0 ? (
                  <select
                    {...materialForm.register('subject', { required: true })}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Select subject</option>
                    {availableSubjects.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                    <option value="Other">Other (custom)</option>
                  </select>
                ) : (
                  <input
                    list="subject-suggestions"
                    {...materialForm.register('subject', { required: true })}
                    placeholder="Subject"
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                )}
                <datalist id="subject-suggestions">
                  {subjectSuggestions.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
                
                <div className="grid gap-4 md:grid-cols-2">
                  <select
                    {...materialForm.register('type', { required: true })}
                    className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  >
                    <option value="">Select Type</option>
                    <option value="video">Video</option>
                    <option value="pdf">PDF</option>
                    <option value="text">Text</option>
                  </select>
                  
                  {availableChapters.length > 0 ? (
                    <select
                      {...materialForm.register('chapter')}
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                    >
                      <option value="">Select chapter/topic</option>
                      {availableChapters.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                      <option value="Other">Other (custom)</option>
                    </select>
                  ) : (
                    <input
                      {...materialForm.register('chapter')}
                      placeholder="Chapter/Topic"
                      className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                    />
                  )}
                </div>
                
                {(watchMaterialType === 'video' || watchMaterialType === 'pdf') && (
                  <div className="space-y-2">
                    <input
                      {...materialForm.register('url')}
                      placeholder="URL (video or PDF)"
                      className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                    />
                    <div className="rounded-lg border border-dashed border-slate-300 p-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                      <p className="font-semibold">Upload file (optional)</p>
                      <input
                        type="file"
                        accept={watchMaterialType === 'pdf' ? 'application/pdf' : 'video/*'}
                        onChange={(e) => setMaterialFile(e.target.files?.[0] || null)}
                        className="mt-2 w-full text-xs"
                      />
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Max 50MB. Either URL or file is required.</p>
                      <div className="mt-3 rounded-lg border border-dashed border-slate-300 p-3 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300">
                        <p className="font-semibold">Attach additional PDF (optional)</p>
                        <input
                          type="file"
                          accept="application/pdf"
                          onChange={(e) => setAttachmentFile(e.target.files?.[0] || null)}
                          className="mt-2 w-full text-xs"
                        />
                        <input
                          {...materialForm.register('attachmentUrl')}
                          placeholder="Or attachment URL (PDF)"
                          className="mt-2 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                        />
                        <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">Optional PDF attachment alongside the main video/PDF.</p>
                      </div>
                    </div>
                  </div>
                )}
                
                {watchMaterialType === 'text' && (
                  <textarea
                    {...materialForm.register('textContent')}
                    placeholder="Text content"
                    rows={4}
                    className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                  />
                )}
                
                {materialError && (
                  <div className="flex items-center gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                    <AlertCircle className="h-4 w-4" />
                    <span>{materialError}</span>
                  </div>
                )}

                {watchMaterialType === 'video' && (
                  <div className="space-y-2">
                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">Thumbnail (required for video)</p>
                    <input
                      type="file"
                      accept="image/png, image/jpeg, image/jpg, image/webp"
                      onChange={(e) => setThumbnailFile(e.target.files?.[0] || null)}
                      className="w-full text-xs"
                    />
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Thumbnail is required for videos.</p>
                  </div>
                )}
                
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Material
                  </button>
                  <button
                    type="button"
                    onClick={() => materialForm.reset()}
                    className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-slate-700"
                  >
                    Reset
                  </button>
                </div>
              </form>
            </div>

            {/* Materials List */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Materials</h3>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Search materials..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="rounded-lg border border-slate-200 bg-white pl-9 pr-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                {filteredMaterials.map((material) => (
                  <div
                    key={material._id}
                    className="group relative rounded-xl border border-slate-200 bg-white p-4 transition-all hover:shadow-md dark:border-slate-700 dark:bg-slate-900"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
                          {getMaterialIcon(material.type)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900 dark:text-white">{material.title}</h4>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                            <span className="rounded-full bg-primary-50 px-2 py-0.5 text-primary-700 dark:bg-primary-900/20 dark:text-primary-400">
                              {material.course?.title}
                            </span>
                            <span className="text-slate-500 dark:text-slate-400">{material.subject}</span>
                            {material.chapter && (
                              <span className="text-slate-500 dark:text-slate-400">• {material.chapter}</span>
                            )}
                          </div>
                          {material.description && (
                            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{material.description}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {material.url && (
                          <a
                            href={material.url}
                            target="_blank"
                            rel="noreferrer"
                            className="rounded-lg p-2 text-primary-600 hover:bg-primary-50 dark:text-primary-400 dark:hover:bg-primary-900/20"
                          >
                            <Link className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          onClick={() => deleteMaterialItem(material._id)}
                          className="rounded-lg p-2 text-red-500 opacity-0 transition-opacity hover:bg-red-50 group-hover:opacity-100 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Enroll Student Section - Shown in Overview or as a separate section */}
        {(activeTab === 'overview' || activeTab === 'students') && (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
            <div className="mb-4 flex items-center gap-2">
              <div className="rounded-lg bg-blue-50 p-2 dark:bg-blue-900/20">
                <UserPlus className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Enroll Student to Course</h3>
            </div>

            <form onSubmit={enrollForm.handleSubmit(enrollStudent)} className="grid gap-4 md:grid-cols-3">
              <select
                {...enrollForm.register('userId', { required: true })}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Select Student</option>
                {users
                  .filter((u) => u.role === 'student')
                  .map((u) => (
                    <option key={u._id} value={u._id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
              </select>
              
              <select
                {...enrollForm.register('courseId', { required: true })}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900"
              >
                <option value="">Select Course</option>
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
              
              <button
                type="submit"
                className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                <UserPlus className="h-4 w-4" />
                Enroll Student
              </button>
            </form>

            {/* Student List */}
            {activeTab === 'students' && (
              <div className="mt-6">
                <h4 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Enrolled Students</h4>
                <div className="space-y-2">
                  {users
                    .filter((u) => u.role === 'student')
                    .map((student) => (
                      <div
                        key={student._id}
                        className="group flex items-center justify-between rounded-lg border border-slate-200 p-3 dark:border-slate-700"
                      >
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
                            {student.name?.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="text-sm font-medium text-slate-900 dark:text-white">{student.name}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">{student.email}</p>
                          </div>
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          {student.enrolledCourses?.length || 0} courses
                        </div>
                        <button
                          onClick={() => deleteStudentItem(student._id)}
                          className="rounded-lg p-2 text-red-500 opacity-0 transition-opacity hover:bg-red-50 group-hover:opacity-100 dark:hover:bg-red-900/20"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}