import { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { useAuth } from '../state/AuthContext';
import api from '../lib/api';
import { Course, Material } from '../types';
import {
  BookOpen,
  GraduationCap,
  FileText,
  Video,
  File,
  ChevronDown,
  ChevronRight,
  LogOut,
  Bell,
  Award,
  Clock,
  Calendar,
  TrendingUp,
  BookMarked,
  PlayCircle,
  Download,
  Eye,
  Menu,
  X,
  Home,
  Library,
  BarChart3,
  User,
  Settings,
  HelpCircle,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  CheckCircle,
  AlertCircle,
  Star,
  Heart,
  Share2,
  Bookmark,
  ThumbsUp,
  MessageCircle,
  Filter,
  Search,
  Grid,
  List,
  Layout,
  Maximize2,
  Minimize2,
  Sun,
  Moon,
  ChevronLeft,
  ChevronUp,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize,
  Minimize
} from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler);

interface Announcement {
  _id: string;
  title: string;
  message: string;
  date: string;
  priority?: 'high' | 'medium' | 'low';
  author?: string;
}

interface Assignment {
  _id: string;
  title: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded';
  courseId: string;
  courseName: string;
  grade?: number;
}

interface Progress {
  courseId: string;
  courseName: string;
  completedMaterials: number;
  totalMaterials: number;
  percentage: number;
}

export default function PortalPage() {
  const { user, login, register: signup, logout, refreshProfile } = useAuth();
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [openSubjects, setOpenSubjects] = useState<Record<string, boolean>>({});
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({});
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [videoPlayer, setVideoPlayer] = useState<{ url: string; title: string } | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [openText, setOpenText] = useState<Record<string, boolean>>({});

  const apiBase = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const assetBase = useMemo(() => apiBase.replace(/\/api\/?$/, ''), [apiBase]);

  const normalizeMediaUrl = (value?: string) => {
    if (!value) return undefined;
    if (/^https?:\/\//i.test(value)) return value;
    const pathValue = value.startsWith('/') ? value : `/${value}`;
    return `${assetBase}${pathValue}`;
  };

  const resolvedMaterials = useMemo(
    () =>
      materials.map((m) => ({
        ...m,
        url: normalizeMediaUrl(m.url),
        thumbnailUrl: normalizeMediaUrl(m.thumbnailUrl),
        attachmentUrl: normalizeMediaUrl(m.attachmentUrl)
      })),
    [materials, assetBase]
  );
  
  const loginForm = useForm<{ email: string; password: string }>();
  const signupForm = useForm<{ name: string; email: string; password: string }>();

  useEffect(() => {
    if (user) {
      // Fetch announcements
      api.get('/announcements').then(({ data }) => setAnnouncements(data));
      
      // Fetch assignments
      api.get('/assignments').then(({ data }) => setAssignments(data));
      
      // Fetch progress
      api.get('/dashboard/progress').then(({ data }) => setProgress(data));
      
      // Set default selected course
      if (user.enrolledCourses && user.enrolledCourses.length > 0) {
        setSelectedCourseId(user.enrolledCourses[0]._id);
      }
    }
  }, [user]);

  useEffect(() => {
    if (selectedCourseId) {
      api.get(`/materials?course=${selectedCourseId}`).then(({ data }) => setMaterials(data));
      setOpenSubjects({});
      setOpenChapters({});
    } else {
      setMaterials([]);
    }
  }, [selectedCourseId]);

  const groupedMaterials = useMemo(() => {
    return resolvedMaterials.reduce<Record<string, Record<string, Material[]>>>((acc, m) => {
      const subject = m.subject || 'General';
      const chapter = m.chapter || 'General';
      acc[subject] = acc[subject] || {};
      acc[subject][chapter] = acc[subject][chapter] || [];
      acc[subject][chapter].push(m);
      return acc;
    }, {});
  }, [resolvedMaterials]);

  const filteredMaterials = useMemo(() => {
    const filtered: Record<string, Record<string, Material[]>> = {};
    
    Object.entries(groupedMaterials).forEach(([subject, chapters]) => {
      Object.entries(chapters).forEach(([chapter, items]) => {
        const filteredItems = items.filter(m => 
          m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
          m.description?.toLowerCase().includes(searchTerm.toLowerCase())
        );
        
        if (filteredItems.length > 0) {
          if (!filtered[subject]) filtered[subject] = {};
          filtered[subject][chapter] = filteredItems;
        }
      });
    });
    
    return filtered;
  }, [groupedMaterials, searchTerm]);

  const chartData = useMemo(
    () => ({
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      datasets: [
        {
          label: 'Performance %',
          data: [65, 72, 78, 85, 90, 94],
          borderColor: '#3b82f6',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#3b82f6',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }
      ]
    }),
    []
  );

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: 12,
        titleColor: '#fff',
        bodyColor: '#ddd',
        borderColor: '#3b82f6',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        max: 100,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      x: {
        grid: {
          display: false
        }
      }
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400';
      case 'medium':
        return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'low':
        return 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400';
      default:
        return 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400';
    }
  };

  const getAssignmentStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900/20 dark:text-yellow-400';
      case 'submitted':
        return 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400';
      case 'graded':
        return 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400';
      default:
        return 'bg-gray-100 text-gray-600 dark:bg-gray-900/20 dark:text-gray-400';
    }
  };

  const getMaterialIcon = (type: string) => {
    switch (type) {
      case 'video':
        return <Video className="h-5 w-5 text-blue-500" />;
      case 'pdf':
        return <File className="h-5 w-5 text-red-500" />;
      case 'text':
        return <FileText className="h-5 w-5 text-green-500" />;
      default:
        return <FileText className="h-5 w-5" />;
    }
  };

  const getDaysUntil = (date: string) => {
    const due = new Date(date);
    const today = new Date();
    const diffTime = due.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays < 0) return 'Overdue';
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    return `${diffDays} days left`;
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
        <div className="mx-auto max-w-7xl px-4 py-20">
          <div className="text-center">
            <div className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-white shadow-xl">
              <GraduationCap className="h-10 w-10" />
            </div>
            <h1 className="mt-6 text-4xl font-bold text-slate-900 dark:text-white">Student Portal</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">Access your courses, materials, and track your progress</p>
          </div>

          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {/* Login Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-xl transition-all hover:shadow-2xl dark:border-slate-700 dark:bg-slate-800">
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              
              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-primary-100 p-3 dark:bg-primary-900/20">
                    <User className="h-6 w-6 text-primary-600 dark:text-primary-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Welcome Back</h2>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Sign in to access your dashboard</p>

                <form onSubmit={loginForm.handleSubmit((values) => login(values.email, values.password))} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                    <input
                      {...loginForm.register('email', { required: true })}
                      type="email"
                      placeholder="Enter your email"
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-primary-800"
                    />
                  </div>
                  
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                    <input
                      type="password"
                      {...loginForm.register('password', { required: true })}
                      placeholder="Enter your password"
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm transition-all focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-primary-800"
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2">
                      <input type="checkbox" className="rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                      <span className="text-sm text-slate-600 dark:text-slate-400">Remember me</span>
                    </label>
                    <button type="button" className="text-sm text-primary-600 hover:underline dark:text-primary-400">
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 focus:ring-offset-2"
                  >
                    Sign In
                  </button>
                </form>

                <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
                 
                </div>
              </div>
            </div>

            {/* Sign Up Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-8 shadow-xl transition-all hover:shadow-2xl dark:border-slate-700 dark:bg-slate-800">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
              
              <div className="relative">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-green-100 p-3 dark:bg-green-900/20">
                    <GraduationCap className="h-6 w-6 text-green-600 dark:text-green-400" />
                  </div>
                  <h2 className="text-2xl font-bold text-slate-900 dark:text-white">New Student</h2>
                </div>
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Create your account to get started</p>

                <form onSubmit={signupForm.handleSubmit((values) => signup(values))} className="mt-6 space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Full Name</label>
                    <input
                      {...signupForm.register('name', { required: true })}
                      placeholder="Enter your full name"
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm transition-all focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-green-800"
                    />
                  </div>
                  
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Email</label>
                    <input
                      {...signupForm.register('email', { required: true })}
                      type="email"
                      placeholder="Enter your email"
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm transition-all focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-green-800"
                    />
                  </div>
                  
                  <div>
                    <label className="mb-2 block text-sm font-medium text-slate-700 dark:text-slate-300">Password</label>
                    <input
                      type="password"
                      {...signupForm.register('password', { required: true })}
                      placeholder="Create a password"
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm transition-all focus:border-green-500 focus:outline-none focus:ring-2 focus:ring-green-200 dark:border-slate-700 dark:bg-slate-900 dark:focus:ring-green-800"
                    />
                  </div>

                  <div className="rounded-lg bg-blue-50 p-4 dark:bg-blue-900/20">
                    <p className="text-xs text-blue-700 dark:text-blue-300">
                      By signing up, you agree to our Terms of Service and Privacy Policy
                    </p>
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-lg bg-gradient-to-r from-green-600 to-green-500 px-4 py-3 text-sm font-semibold text-white shadow-lg transition-all hover:from-green-700 hover:to-green-600 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2"
                  >
                    Create Account
                  </button>
                </form>
              </div>
            </div>
          </div>

          {/* Features */}
          <div className="mt-16 grid gap-6 md:grid-cols-3">
            {[
              { icon: BookOpen, title: 'Access Courses', description: 'View all your enrolled courses in one place' },
              { icon: FileText, title: 'Study Materials', description: 'Download PDFs, watch videos, and read notes' },
              { icon: TrendingUp, title: 'Track Progress', description: 'Monitor your performance and growth' }
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary-100 text-primary-600 dark:bg-primary-900/20 dark:text-primary-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{feature.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-900 dark:to-slate-800">
      {/* Video Player Modal */}
      {videoPlayer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl dark:bg-slate-800">
            <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-700">
              <h3 className="font-semibold text-slate-900 dark:text-white">{videoPlayer.title}</h3>
              <button
                onClick={() => setVideoPlayer(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video bg-black">
              <video
                key={videoPlayer.url}
                src={videoPlayer.url}
                controls
                autoPlay
                className="h-full w-full"
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Sidebar for mobile */}
      <div className={`fixed inset-0 z-40 bg-black/50 transition-opacity lg:hidden ${sidebarOpen ? 'opacity-100' : 'pointer-events-none opacity-0'}`} onClick={() => setSidebarOpen(false)} />
      
      <div className={`fixed inset-y-0 left-0 z-40 w-64 transform bg-white shadow-xl transition-transform dark:bg-slate-800 lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4 dark:border-slate-700">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 text-primary-600 dark:text-primary-400" />
            <span className="font-bold text-slate-900 dark:text-white">Student Portal</span>
          </div>
          <button onClick={() => setSidebarOpen(false)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>
        
        <nav className="p-4">
          <div className="space-y-1">
            {[
              { icon: Home, label: 'Dashboard', active: true },
              { icon: BookOpen, label: 'My Courses' },
              { icon: Library, label: 'Library' },
              { icon: BarChart3, label: 'Progress' },
              { icon: Bell, label: 'Announcements' },
              { icon: User, label: 'Profile' },
              { icon: Settings, label: 'Settings' },
              { icon: HelpCircle, label: 'Help' }
            ].map((item, index) => {
              const Icon = item.icon;
              return (
                <button
                  key={index}
                  className={`flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm transition-all ${
                    item.active
                      ? 'bg-primary-50 text-primary-700 dark:bg-primary-900/20 dark:text-primary-300'
                      : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-700'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
          
          <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-700">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </button>
          </div>
        </nav>
      </div>

      {/* Main Content */}
      <div className="lg:pl-0">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/80 backdrop-blur-xl dark:border-slate-700 dark:bg-slate-900/80">
          <div className="flex h-16 items-center justify-between px-4">
            <div className="flex items-center gap-3">
              <button onClick={() => setSidebarOpen(true)} className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hidden">
                <Menu className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-primary-600 dark:text-primary-400 lg:hidden" />
                <h1 className="text-lg font-semibold text-slate-900 dark:text-white lg:text-xl">
                  Welcome back, {user.name.split(' ')[0]}!
                </h1>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700"
              >
                {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
              </button>
              
              <button className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700">
                <Bell className="h-5 w-5" />
                <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-red-500" />
              </button>
              
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-600 text-white flex items-center justify-center text-sm font-semibold">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="hidden md:block">
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{user.name}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 capitalize">{user.role}</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="p-4 lg:p-6">
          {/* Stats Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Enrolled Courses', value: user.enrolledCourses?.length || 0, icon: BookOpen, color: 'blue' },
              { label: 'Materials Accessed', value: materials.length, icon: FileText, color: 'green' },
              { label: 'Assignments', value: assignments.length, icon: Award, color: 'purple' },
              { label: 'Overall Progress', value: `${Math.round(
                progress.length
                  ? progress.reduce((sum, p) => sum + (p.percentage || 0), 0) / progress.length
                  : 0
              )}%`, icon: TrendingUp, color: 'orange' }
            ].map((stat, index) => {
              const Icon = stat.icon;
              const colors = {
                blue: 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400',
                green: 'bg-green-100 text-green-600 dark:bg-green-900/20 dark:text-green-400',
                purple: 'bg-purple-100 text-purple-600 dark:bg-purple-900/20 dark:text-purple-400',
                orange: 'bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'
              };
              
              return (
                <div
                  key={index}
                  className="group relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-6 shadow-lg transition-all hover:shadow-xl dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 transform rounded-full bg-gradient-to-br from-slate-100 to-transparent opacity-50 dark:from-slate-700" />
                  <div className="relative flex items-start justify-between">
                    <div>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{stat.label}</p>
                      <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{stat.value}</p>
                    </div>
                    <div className={`rounded-xl p-3 ${colors[stat.color as keyof typeof colors]}`}>
                      <Icon className="h-6 w-6" />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Main Grid */}
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {/* Performance Chart */}
            <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Performance Overview</h3>
                <select className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800">
                  <option>Last 6 months</option>
                  <option>Last year</option>
                  <option>All time</option>
                </select>
              </div>
              <div className="h-64">
                <Line data={chartData} options={chartOptions} />
              </div>
            </div>

            {/* Announcements */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Announcements</h3>
                <button className="text-sm text-primary-600 hover:underline dark:text-primary-400">View all</button>
              </div>
              
              <div className="space-y-4">
                {announcements.slice(0, 3).map((announcement) => (
                  <div key={announcement._id} className="group relative rounded-xl border border-slate-200 p-4 transition-all hover:border-primary-500 dark:border-slate-700">
                    <div className="flex items-start gap-3">
                      <div className={`rounded-lg p-2 ${getPriorityColor(announcement.priority)}`}>
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-slate-900 dark:text-white">{announcement.title}</h4>
                        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{announcement.message}</p>
                        <div className="mt-2 flex items-center gap-2 text-xs text-slate-500">
                          <Calendar className="h-3 w-3" />
                          <span>{new Date(announcement.date).toLocaleDateString()}</span>
                          {announcement.author && (
                            <>
                              <span>•</span>
                              <span>{announcement.author}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                
                {announcements.length === 0 && (
                  <div className="text-center py-8">
                    <Bell className="mx-auto h-12 w-12 text-slate-400" />
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No announcements yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Enrolled Courses and Materials */}
          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            {/* Enrolled Courses */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-900 dark:text-white">My Courses</h3>
                <button className="text-sm text-primary-600 hover:underline dark:text-primary-400">Browse all</button>
              </div>

              <div className="space-y-3">
                {user.enrolledCourses && user.enrolledCourses.length > 0 ? (
                  user.enrolledCourses.map((course: Course) => {
                    const courseProgress = progress.find(p => p.courseId === course._id);
                    
                    return (
                      <div
                        key={course._id}
                        onClick={() => setSelectedCourseId(course._id)}
                        className={`group cursor-pointer rounded-xl border p-4 transition-all hover:shadow-md ${
                          selectedCourseId === course._id
                            ? 'border-primary-500 bg-primary-50 dark:border-primary-700 dark:bg-primary-900/20'
                            : 'border-slate-200 hover:border-primary-300 dark:border-slate-700 dark:hover:border-primary-700'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex items-start gap-3">
                            <div className="rounded-lg bg-primary-100 p-2 dark:bg-primary-900/20">
                              <BookOpen className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-slate-900 dark:text-white">{course.title}</h4>
                              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{course.description}</p>
                              <div className="mt-2 flex items-center gap-3 text-xs">
                                <span className="flex items-center gap-1 text-slate-500">
                                  <Clock className="h-3 w-3" />
                                  {course.duration}
                                </span>
                                <span className="flex items-center gap-1 text-slate-500">
                                  <FileText className="h-3 w-3" />
                                  {course.syllabus?.length || 0} modules
                                </span>
                              </div>
                            </div>
                          </div>
                          
                          {courseProgress && (
                            <div className="text-right">
                              <div className="text-sm font-semibold text-primary-600 dark:text-primary-400">
                                {courseProgress.percentage}%
                              </div>
                              <div className="mt-1 h-1.5 w-20 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
                                <div
                                  className="h-full bg-primary-500 transition-all"
                                  style={{ width: `${courseProgress.percentage}%` }}
                                />
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="mx-auto h-12 w-12 text-slate-400" />
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">You're not enrolled in any courses yet</p>
                    <button className="mt-4 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
                      Browse Courses
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Study Materials */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
              <div className="mb-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Study Materials</h3>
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
                    <button
                      onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                      className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-700"
                    >
                      {viewMode === 'grid' ? <List className="h-4 w-4" /> : <Grid className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {selectedCourseId ? (
                  <div className="space-y-3">
                    {Object.entries(filteredMaterials).length > 0 ? (
                      Object.entries(filteredMaterials).map(([subject, chapters]) => (
                        <div key={subject} className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                          <button
                            onClick={() => setOpenSubjects(prev => ({ ...prev, [subject]: !prev[subject] }))}
                            className="flex w-full items-center justify-between bg-slate-50 px-4 py-3 text-left transition-colors hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700"
                          >
                            <span className="font-semibold text-slate-900 dark:text-white">{subject}</span>
                            {openSubjects[subject] ? (
                              <ChevronUp className="h-4 w-4 text-slate-500" />
                            ) : (
                              <ChevronDown className="h-4 w-4 text-slate-500" />
                            )}
                          </button>
                          
                          {openSubjects[subject] && (
                            <div className="divide-y divide-slate-200 dark:divide-slate-700">
                              {Object.entries(chapters).map(([chapter, items]) => (
                                <div key={chapter} className="p-4">
                                  <button
                                    onClick={() => {
                                      const key = `${subject}::${chapter}`;
                                      setOpenChapters(prev => ({ ...prev, [key]: !prev[key] }));
                                    }}
                                    className="flex w-full items-center justify-between text-left"
                                  >
                                    <span className="font-medium text-slate-700 dark:text-slate-300">{chapter}</span>
                                    {openChapters[`${subject}::${chapter}`] ? (
                                      <ChevronUp className="h-4 w-4 text-slate-400" />
                                    ) : (
                                      <ChevronDown className="h-4 w-4 text-slate-400" />
                                    )}
                                  </button>
                                  
                                  {openChapters[`${subject}::${chapter}`] && (
                                    <div className={`mt-3 ${viewMode === 'grid' ? 'grid grid-cols-2 gap-3' : 'space-y-3'}`}>
                                      {items.map((material) => (
                                        <div
                                          key={material._id}
                                          className="group relative overflow-hidden rounded-lg border border-slate-200 p-4 transition-all hover:border-primary-500 hover:shadow-md dark:border-slate-700"
                                        >
                                          <div className="flex items-start gap-3">
                                            <div className="rounded-lg bg-slate-100 p-2 dark:bg-slate-800">
                                              {getMaterialIcon(material.type)}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                              <h5 className="font-medium text-slate-900 dark:text-white truncate">
                                                {material.title}
                                              </h5>
                                              {material.description && (
                                                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                                                  {material.description}
                                                </p>
                                              )}
                                              <div className="mt-2 flex items-center gap-2">
                                                <span className="text-xs text-slate-400 capitalize">
                                                  {material.type}
                                                </span>
                                                {material.chapter && (
                                                  <span className="text-xs text-slate-400">• {material.chapter}</span>
                                                )}
                                              </div>
                                              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-semibold">
                                                {material.type === 'video' && material.url && (
                                                  <button
                                                    onClick={() => setVideoPlayer({ url: material.url!, title: material.title })}
                                                    className="flex items-center gap-1 rounded-full bg-primary-50 px-3 py-1 text-primary-700 transition hover:bg-primary-100 dark:bg-primary-900/20 dark:text-primary-300"
                                                  >
                                                    <PlayCircle className="h-3 w-3" />
                                                    Watch video
                                                  </button>
                                                )}
                                                {material.type === 'video' && material.url && (
                                                  <a
                                                    href={material.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-1 rounded-full bg-blue-50 px-3 py-1 text-blue-700 transition hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-300"
                                                  >
                                                    <Download className="h-3 w-3" />
                                                    Open video
                                                  </a>
                                                )}
                                                {material.type === 'pdf' && material.url && (
                                                  <a
                                                    href={material.url}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-amber-700 transition hover:bg-amber-100 dark:bg-amber-900/20 dark:text-amber-300"
                                                  >
                                                    <Download className="h-3 w-3" />
                                                    View PDF
                                                  </a>
                                                )}
                                                {material.attachmentUrl && (
                                                  <a
                                                    href={material.attachmentUrl}
                                                    target="_blank"
                                                    rel="noreferrer"
                                                    className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200"
                                                  >
                                                    <Download className="h-3 w-3" />
                                                    Attachment
                                                  </a>
                                                )}
                                                {material.type === 'text' && material.textContent && (
                                                  <button
                                                    onClick={() => setOpenText((prev) => ({ ...prev, [material._id]: !prev[material._id] }))}
                                                    className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-300"
                                                  >
                                                    <Eye className="h-3 w-3" />
                                                    {openText[material._id] ? 'Hide text' : 'Read text'}
                                                  </button>
                                                )}
                                                {!material.url && (material.type === 'video' || material.type === 'pdf') && (
                                                  <span className="text-xs text-red-500">No URL uploaded</span>
                                                )}
                                              </div>
                                              {material.type === 'text' && material.textContent && openText[material._id] && (
                                                <div className="mt-3 whitespace-pre-wrap rounded-lg bg-slate-50 p-3 text-xs text-slate-700 dark:bg-slate-900 dark:text-slate-200">
                                                  {material.textContent}
                                                </div>
                                              )}
                                            </div>
                                          </div>
                                          {material.type === 'video' && material.url && (
                                            <div className="mt-3 overflow-hidden rounded-lg bg-black">
                                              <video
                                                className="h-40 w-full bg-black"
                                                controls
                                                poster={material.thumbnailUrl || 'https://dummyimage.com/640x360/0f172a/ffffff&text=Video'}
                                                src={material.url}
                                              >
                                                Sorry, your browser does not support embedded videos.
                                              </video>
                                            </div>
                                          )}
                                          {material.type === 'pdf' && material.url && (
                                            <div className="mt-3 overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                                              <div className="flex items-center justify-between px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
                                                <div className="flex items-center gap-2">
                                                  <File className="h-4 w-4 text-red-500" />
                                                  <span>PDF</span>
                                                </div>
                                                <a
                                                  href={material.url}
                                                  target="_blank"
                                                  rel="noreferrer"
                                                  className="flex items-center gap-1 text-primary-600 hover:underline dark:text-primary-300"
                                                >
                                                  <Download className="h-4 w-4" />
                                                  Open
                                                </a>
                                              </div>
                                              <iframe title={`pdf-${material._id}`} src={material.url} className="h-48 w-full" />
                                            </div>
                                          )}
                                          <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                            <button className="rounded-lg bg-white p-1.5 text-slate-600 shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700">
                                              <Bookmark className="h-3 w-3" />
                                            </button>
                                            <button className="rounded-lg bg-white p-1.5 text-slate-600 shadow-sm hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700">
                                              <Share2 className="h-3 w-3" />
                                            </button>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <FileText className="mx-auto h-12 w-12 text-slate-400" />
                        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">No materials available for this course yet</p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="mx-auto h-12 w-12 text-slate-400" />
                    <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">Select a course to view materials</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Assignments Section */}
          {assignments.length > 0 && (
            <div className="mt-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-lg dark:border-slate-700 dark:bg-slate-800">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900 dark:text-white">Upcoming Assignments</h3>
                  <button className="text-sm text-primary-600 hover:underline dark:text-primary-400">View all</button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {assignments.slice(0, 3).map((assignment) => (
                    <div
                      key={assignment._id}
                      className="group relative overflow-hidden rounded-xl border border-slate-200 p-4 transition-all hover:border-primary-500 hover:shadow-md dark:border-slate-700"
                    >
                      <div className="flex items-start justify-between">
                        <div className="rounded-lg bg-primary-100 p-2 dark:bg-primary-900/20">
                          <Award className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                        </div>
                        <span className={`rounded-full px-2 py-1 text-xs font-medium ${getAssignmentStatusColor(assignment.status)}`}>
                          {assignment.status}
                        </span>
                      </div>
                      
                      <h4 className="mt-3 font-semibold text-slate-900 dark:text-white">{assignment.title}</h4>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{assignment.courseName}</p>
                      
                      <div className="mt-3 flex items-center gap-2 text-xs">
                        <Calendar className="h-3 w-3 text-slate-400" />
                        <span className="text-slate-500">Due: {new Date(assignment.dueDate).toLocaleDateString()}</span>
                      </div>
                      
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">
                          {getDaysUntil(assignment.dueDate)}
                        </span>
                        {assignment.grade && (
                          <span className="text-sm font-semibold text-green-600 dark:text-green-400">
                            Grade: {assignment.grade}%
                          </span>
                        )}
                      </div>
                      
                      <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-primary-500 to-primary-600 transform scale-x-0 transition-transform group-hover:scale-x-100" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Quick Actions */}
          <div className="mt-6 flex flex-wrap gap-3">
            <button className="flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-700">
              <MessageCircle className="h-4 w-4" />
              Message Faculty
            </button>
            <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700">
              <Calendar className="h-4 w-4" />
              View Schedule
            </button>
            <button className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400 dark:hover:bg-slate-700">
              <Download className="h-4 w-4" />
              Download Resources
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}