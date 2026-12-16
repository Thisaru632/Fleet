'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  RefreshCw,
  RotateCw,
  Clock,
  ShieldCheck,
  Home,
  Sliders,
  User,
  LogOut,
  Car,
  Send,
  MapPin,
  Fuel,
  Wrench,
  ClipboardCheck,
  Landmark,
  Receipt,
  Camera,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Check,
  XCircle,
  Loader2,
  IdCard,
  Phone,
  Download,
  X,
  Maximize2,
  Menu,
  Lock,
  TrendingUp,
  Users,
  DollarSign,
  Activity,
  History,
  Calendar,
  Database,
  Upload,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Filter,
  Trash2,
  Edit,
  Search,
  Eye,
  MoreVertical,
  Image as ImageIcon,
  FileText,
  Copy,
  Wallet,
  Leaf,
  Pause,
  Play
} from 'lucide-react';

import LoginModal from '@/components/LoginModal';
import LakMobileTable from '@/components/LakMobileTable';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar
} from 'recharts';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const safeJson = async (res: Response) => {
  if (!res) return { error: 'No response' };
  const contentType = res.headers ? (res.headers.get("content-type") || "") : "";
  if (!contentType.includes("application/json")) {
    return { error: `Server returned non-JSON response (${res.status} ${res.statusText || ''})` };
  }
  try {
    return await res.json();
  } catch (err: any) {
    return { error: err?.message || 'Invalid JSON' };
  }
};

const captureLocation = (): Promise<string> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          resolve(`https://maps.google.com/?q=${latitude},${longitude}`);
        },
        () => {
          resolve(''); // Resolve with empty string if user denies or error occurs
        },
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    } else {
      resolve('');
    }
  });
};

export default function FleetApp() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [userDriverLevel, setUserDriverLevel] = useState<string>('');
  const [adminOriginUser, setAdminOriginUser] = useState<any>(null);
  const [allDriversList, setAllDriversList] = useState<any[]>([]);
  const isAdminSession = user?.[2]?.toLowerCase() === 'admin' || !!adminOriginUser;
  const [stage, setStage] = useState<'dashboard' | 'new' | 'update' | 'last-trip' | 'salary' | 'contact-office' | 'admin' | 'bank-receipts' | 'driver-payment-list'>('dashboard');
  const isAdminAppView = isAdminSession && stage !== 'admin';
  const [loading, setLoading] = useState(false);
  const isSubmittingRef = useRef(false);
  const priorMonthSalaryCacheRef = useRef<Record<string, number>>({});
  const [fetchingDetails, setFetchingDetails] = useState(false);
  const [options, setOptions] = useState<{ vehicles: string[], purposes: string[] }>({
    vehicles: ['PK-3991'],
    purposes: ['Fuel', 'Hire', 'Office Use', 'Personal', 'Pick Me', 'Repair']
  });
  const [tripRefs, setTripRefs] = useState<any[]>([]);
  const [frRefs, setFrRefs] = useState<string[]>([]);
  const [historyFrRefs, setHistoryFrRefs] = useState<string[]>([]);
  const [currentRef, setCurrentRef] = useState<string | null>(null);
  const [alert, setAlert] = useState<{ type: 'success' | 'warning' | 'error', message: string } | null>(null);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallPopup, setShowInstallPopup] = useState(false);
  const [salaryYear, setSalaryYear] = useState(new Date().getFullYear().toString());
  const [salaryMonth, setSalaryMonth] = useState((new Date().getMonth() + 1).toString());
  const [expandedSalaryGroup, setExpandedSalaryGroup] = useState<string | null>(null);
  const [salaryData, setSalaryData] = useState<any[]>([]);
  const [totalSalary, setTotalSalary] = useState(0);
  const [fetchingSalary, setFetchingSalary] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [officeMessage, setOfficeMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);
  const [officeTab, setOfficeTab] = useState<'send' | 'inbox'>('send');
  const [sentMessages, setSentMessages] = useState<any[]>([]);
  const [fetchingSentMessages, setFetchingSentMessages] = useState(false);
  const [inboxMessages, setInboxMessages] = useState<any[]>([]);
  const [fetchingInboxMessages, setFetchingInboxMessages] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [showRefreshPopup, setShowRefreshPopup] = useState(false);

  const DriverMobileHeader = (_props?: {
    title?: string;
    subtitle?: string;
    showBack?: boolean;
  }) => {
    const driverName = (Array.isArray(user) ? user[4] : user?.name) || user?.[4] || user?.name || 'Driver';
    const driverVdNo = (Array.isArray(user) ? user[0] : user?.username) || user?.[0] || user?.username || 'VD No';

    return (
      <div className="md:hidden w-full flex items-center justify-between gap-2 bg-gradient-to-r from-[#e3f6ec] via-[#eefbf4] to-[#e3f6ec] border border-emerald-200/80 rounded-2xl px-3 py-2.5 mb-3 shadow-xs">
        <div className="flex items-center gap-2.5 min-w-0">
          <img src="/logo.jpg" alt="Logo" className="h-8 w-auto object-contain rounded-lg shadow-xs shrink-0" />
          <div className="flex flex-col min-w-0">
            <h1 className="text-xs sm:text-sm font-black tracking-tight text-emerald-950 uppercase truncate leading-tight">
              YSM FLEET
            </h1>
            <span className="text-[8.5px] font-bold text-emerald-700/80 uppercase tracking-widest leading-none mt-0.5 block">
              MANAGEMENT
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 bg-white/95 border border-emerald-200/90 rounded-2xl px-2.5 py-1.5 shadow-xs shrink-0 max-w-[155px]">
          <div className="w-6 h-6 rounded-lg bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
            <User className="w-3.5 h-3.5" />
          </div>
          <div className="flex flex-col text-right min-w-0">
            <span className="text-[11px] font-black text-emerald-950 leading-tight truncate">
              {driverName}
            </span>
            <span className="text-[8.5px] font-bold text-emerald-600 font-mono tracking-wider leading-none mt-0.5">
              {driverVdNo}
            </span>
          </div>
        </div>
      </div>
    );
  };

  const DriverMobileFooter = () => {
    return (
      <div className="md:hidden mt-auto pt-6">
        {/* Brand Footer Note */}
        <div className="text-center pb-2">
          <p className="text-[10px] font-bold text-slate-400 tracking-wider uppercase">
            YSM FLEET MANAGEMENT
          </p>
          <p className="text-[9px] text-slate-400/70 font-medium">
            © {new Date().getFullYear()} Senu Cabs • All Rights Reserved
          </p>
        </div>

        {/* Floating Bottom Navigation Bar */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white border border-slate-100 rounded-full p-2 shadow-xl flex items-center justify-around z-50">
          <button
            type="button"
            onClick={() => {
              window.history.pushState({ stage: 'dashboard' }, '');
              setStage('dashboard');
            }}
            className={cn(
              "p-2 rounded-full transition-colors cursor-pointer",
              stage === 'dashboard' ? "text-sky-500 bg-sky-50" : "text-slate-400 hover:text-sky-500 hover:bg-sky-50/50"
            )}
            title="Home"
          >
            <Home className="w-5 h-5" />
          </button>

          {isAdminSession && (
            <button
              type="button"
              onClick={() => {
                if (adminOriginUser) {
                  handleSwitchBackToAdmin();
                }
                window.history.pushState({ stage: 'admin' }, '');
                setAlert(null);
                setStage('admin');
              }}
              disabled={loading}
              className="p-2 rounded-full text-amber-500 hover:bg-amber-50 transition-colors cursor-pointer"
              title="Admin Dashboard"
            >
              <ShieldCheck className="w-5 h-5" />
            </button>
          )}

          {isVD0001User && (
            <button
              type="button"
              onClick={() => {
                fetchNoticeBanners();
                setShowNoticeBoardModal(true);
              }}
              className={cn(
                "p-2 rounded-full transition-colors cursor-pointer",
                showNoticeBoardModal
                  ? "text-emerald-600 bg-emerald-50"
                  : "text-emerald-600 hover:bg-emerald-50"
              )}
              title="Manage Notice Board Banners"
            >
              <ImageIcon className="w-5 h-5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleLogout}
            className="p-2 rounded-full text-rose-500 hover:bg-rose-50 transition-colors cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  };

  const isVD0001User = Boolean(
    user &&
      (String(user[0] || '').trim().toUpperCase() === 'VD0001' ||
        String(user[3] || '').trim().toUpperCase() === 'VD0001' ||
        String(user?.username || '').trim().toUpperCase() === 'VD0001' ||
        (String(user[0] || '').trim().toUpperCase() === 'SCD001' &&
          String(user[4] || '').trim().toLowerCase().includes('udara')))
  );

  const [noticeBanners, setNoticeBanners] = useState<any[]>([
    { _id: 'default', title: 'Notice Banner', imageUrl: '/notice/notice_banner.jpg' }
  ]);
  const [showNoticeBoardModal, setShowNoticeBoardModal] = useState(false);
  const [uploadingNoticeBanner, setUploadingNoticeBanner] = useState(false);
  const [deletingNoticeBannerId, setDeletingNoticeBannerId] = useState<string | null>(null);
  const [newNoticeBannerFile, setNewNoticeBannerFile] = useState<File | null>(null);

  const fetchNoticeBanners = async () => {
    try {
      const res = await fetch(`/api/fleet/notice-banners?_t=${Date.now()}`);
      const data = await safeJson(res);
      if (data && Array.isArray(data.banners)) {
        setNoticeBanners(data.banners);
      }
    } catch (err) {
      console.error('Error fetching notice banners:', err);
    }
  };

  const bannerFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 1400;
          const MAX_HEIGHT = 1400;
          let width = img.width;
          let height = img.height;
          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = (err) => reject(err);
    });
  };

  const handleAddNoticeBanner = async () => {
    if (!newNoticeBannerFile || uploadingNoticeBanner || !isVD0001User) return;
    setUploadingNoticeBanner(true);
    try {
      const imageUrl = await bannerFileToBase64(newNoticeBannerFile);
      const res = await fetch('/api/fleet/notice-banners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newNoticeBannerFile.name.replace(/\.[^/.]+$/, '') || 'Notice Banner',
          imageUrl,
          userId: 'VD0001',
        }),
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      if (Array.isArray(data.banners)) {
        setNoticeBanners(data.banners);
        setBannerSlide(Math.max(0, data.banners.length - 1));
      }
      setNewNoticeBannerFile(null);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to upload notice banner' });
    } finally {
      setUploadingNoticeBanner(false);
    }
  };

  const handleDeleteNoticeBanner = async (id: string) => {
    if (!id || deletingNoticeBannerId || !isVD0001User) return;
    setDeletingNoticeBannerId(id);
    try {
      const res = await fetch(`/api/fleet/notice-banners?id=${encodeURIComponent(id)}&userId=VD0001`, {
        method: 'DELETE',
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      if (Array.isArray(data.banners)) {
        setNoticeBanners(data.banners);
        setBannerSlide(0);
      }
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete notice banner' });
    } finally {
      setDeletingNoticeBannerId(null);
    }
  };

  const [showDevPopup, setShowDevPopup] = useState(false);
  const [dashMonthStats, setDashMonthStats] = useState<{
    hireCount: number;
    totalSalary: number;
    totalSalarySinceJuly: number;
    loading: boolean;
  }>({
    hireCount: 0,
    totalSalary: 0,
    totalSalarySinceJuly: 0,
    loading: false
  });
  const [bannerSlide, setBannerSlide] = useState(0);
  const [isBannerPaused, setIsBannerPaused] = useState(false);

  // Admin Dashboard States
  const [adminData, setAdminData] = useState<any>(null);
  const [fetchingAdmin, setFetchingAdmin] = useState(false);
  const [adminFilters, setAdminFilters] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return {
      startDate: `${y}-${m}-01`,
      endDate: `${y}-${m}-${d}`,
      purpose: 'All',
      status: 'All',
      vehicle: 'All',
      driver: 'All'
    };
  });
  const [recentTripsFilter, setRecentTripsFilter] = useState('All');
  const [adminTab, setAdminTab] = useState<'overview' | 'trips' | 'rankings' | 'fleet' | 'messages' | 'accounts' | 'vehicles' | 'driver-manage' | 'commission' | 'report' | 'salary' | 'lak-mobile' | 'owners'>('overview');
  const [ownersList, setOwnersList] = useState<any[]>([]);
  const [loadingOwners, setLoadingOwners] = useState(false);
  const [savingOwner, setSavingOwner] = useState(false);
  const [newOwnerForm, setNewOwnerForm] = useState({
    ownerCode: '',
    companyName: '',
    ownerName: '',
    username: '',
    password: '',
    phone: '',
  });
  const [showAdminMobileMenu, setShowAdminMobileMenu] = useState(false);
  const [reportCategory, setReportCategory] = useState<'Credit' | 'Invoice' | 'Recent Trips' | 'Tank wise fuel analyzing' | 'Daily Report'>('Credit');
  const [showSidebarReportCategories, setShowSidebarReportCategories] = useState(false);
  const [adminSidebarCollapsed, setAdminSidebarCollapsed] = useState(false);
  const [dailyReportPaymentFilter, setDailyReportPaymentFilter] = useState<'All' | 'Cash' | 'Credit'>('All');
  const [reportStartDate, setReportStartDate] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    return `${y}-${m}-01`;
  });
  const [reportEndDate, setReportEndDate] = useState(() => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  });
  const [reportVehicleFilter, setReportVehicleFilter] = useState('All');
  const [vehicleCommissions, setVehicleCommissions] = useState<Record<string, number>>({});
  const [vehicleLevel2Commissions, setVehicleLevel2Commissions] = useState<Record<string, number>>({});
  const [accountSheetData, setAccountSheetData] = useState<any>(null);
  const [fetchingAccountData, setFetchingAccountData] = useState(false);
  const [accountSearch, setAccountSearch] = useState('');
  const [fleetSearch, setFleetSearch] = useState('');
  const [activeActionRowRef, setActiveActionRowRef] = useState<string | null>(null);
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [messagesData, setMessagesData] = useState<any>(null);
  const [reportAccountData, setReportAccountData] = useState<any>(null);
  const [reportFleetData, setReportFleetData] = useState<any>(null);
  const [fetchingReportData, setFetchingReportData] = useState(false);
  const [reportLakMobileData, setReportLakMobileData] = useState<any[] | null>(null);
  const [fetchingLakReportData, setFetchingLakReportData] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<any>(null);
  const [fetchingMessages, setFetchingMessages] = useState(false);
  const [adminMessageTab, setAdminMessageTab] = useState<'inbox' | 'sent'>('inbox');
  const [showAdminMessageModal, setShowAdminMessageModal] = useState(false);
  const [adminMessageText, setAdminMessageText] = useState('');
  const [adminMessageDriver, setAdminMessageDriver] = useState<string[]>(['All']);
  const [showAdjustmentModal, setShowAdjustmentModal] = useState(false);
  const [selectedAdjustmentItem, setSelectedAdjustmentItem] = useState<any>(null);
  const [adjAdvance, setAdjAdvance] = useState<string>('');
  const [adjShorts, setAdjShorts] = useState<string>('');
  const [adjExcess, setAdjExcess] = useState<string>('');
  const [adjInclusions, setAdjInclusions] = useState<string>('');
  const [adjExclusions, setAdjExclusions] = useState<string>('');
  const [adjComment, setAdjComment] = useState<string>('');
  const [adjExclusionsComment, setAdjExclusionsComment] = useState<string>('');
  const [savingAdjustment, setSavingAdjustment] = useState(false);
  const [showDriverDropdown, setShowDriverDropdown] = useState(false);
  const driverDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (driverDropdownRef.current && !driverDropdownRef.current.contains(event.target as Node)) {
        setShowDriverDropdown(false);
      }
    };

    if (showDriverDropdown) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showDriverDropdown]);
  const [importingCsv, setImportingCsv] = useState(false);
  const [adminPage, setAdminPage] = useState(1);
  const [isSyncingAccounts, setIsSyncingAccounts] = useState(false);
  const [syncProgress, setSyncProgress] = useState(0);
  const [clearingFleet, setClearingFleet] = useState(false);
  const [editingTrip, setEditingTrip] = useState<any>(null);
  const [savingEdit, setSavingEdit] = useState<boolean>(false);
  const [viewingImages, setViewingImages] = useState<any>(null);
  const [fullscreenImage, setFullscreenImage] = useState<{ url: string; name?: string } | null>(null);

  useEffect(() => {
    if (!fullscreenImage) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setFullscreenImage(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [fullscreenImage]);
  const [addingImage, setAddingImage] = useState(false);
  const prevTripMap = useMemo(() => {
    if (!adminData?.tables?.fleetData) return new Map();
    const list = adminData.tables.fleetData;
    const map = new Map<any, any>();
    const vehicleLastTripMap = new Map<string, any>();

    for (let idx = list.length - 1; idx >= 0; idx--) {
      const t = list[idx];
      const vehicleNum = t?.values?.[4];
      if (vehicleNum) {
        if (vehicleLastTripMap.has(vehicleNum)) {
          map.set(t, vehicleLastTripMap.get(vehicleNum));
        }
        const statusStr = String(t?.values?.[0] || '').toLowerCase();
        if (!statusStr.includes('cancel')) {
          vehicleLastTripMap.set(vehicleNum, t);
        }
      }
    }
    return map;
  }, [adminData?.tables?.fleetData]);

  const [deletingImageIdx, setDeletingImageIdx] = useState<number | null>(null);
  const [imageLabelPrompt, setImageLabelPrompt] = useState<{
    file: File;
    dataUrl: string;
    defaultName: string;
    nameInput: string;
  } | null>(null);
  const [deleteImageConfirm, setDeleteImageConfirm] = useState<{
    index: number;
    name: string;
  } | null>(null);
  const [viewingTrip, setViewingTrip] = useState<any>(null);
  const [viewingDriver, setViewingDriver] = useState<any>(null);
  const [editingDriver, setEditingDriver] = useState<any>(null);
  const [addingDriver, setAddingDriver] = useState<any>(null);
  const [savingDriver, setSavingDriver] = useState(false);

  const handleAddImageFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !viewingImages || !viewingImages.rf) return;

    const defaultName = file.name.split('.')[0].toUpperCase().replace(/[^A-Z0-9_]/g, '_');

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        setImageLabelPrompt({
          file,
          dataUrl,
          defaultName,
          nameInput: defaultName
        });
      } else {
        setAlert({ type: 'error', message: 'Failed to process image file' });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleConfirmAddImage = async () => {
    if (!imageLabelPrompt || !viewingImages || !viewingImages.rf) return;

    const imageName = imageLabelPrompt.nameInput.trim() || imageLabelPrompt.defaultName;
    setAddingImage(true);

    try {
      const res = await fetch('/api/admin/trip-images', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ref: viewingImages.rf,
          name: imageName,
          dataUrl: imageLabelPrompt.dataUrl
        })
      });

      const data = await safeJson(res);
      if (data.success) {
        setViewingImages((prev: any) => ({
          ...prev,
          images: data.images || []
        }));
        setAlert({ type: 'success', message: 'Image added successfully!' });
        setImageLabelPrompt(null);
      } else {
        setAlert({ type: 'error', message: data.error || 'Failed to add image' });
      }
    } catch (err: any) {
      console.error("Error uploading image:", err);
      setAlert({ type: 'error', message: 'Failed to upload image' });
    } finally {
      setAddingImage(false);
    }
  };

  const handlePromptDeleteImage = (index: number, imgName: string) => {
    setDeleteImageConfirm({ index, name: imgName });
  };

  const handleConfirmDeleteImage = async () => {
    if (!deleteImageConfirm || !viewingImages || !viewingImages.rf) return;

    const { index, name } = deleteImageConfirm;
    setDeletingImageIdx(index);

    try {
      const res = await fetch('/api/admin/trip-images', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ref: viewingImages.rf,
          index,
          name
        })
      });

      const data = await safeJson(res);
      if (data.success) {
        setViewingImages((prev: any) => ({
          ...prev,
          images: data.images || []
        }));
        setAlert({ type: 'success', message: 'Image deleted successfully!' });
        setDeleteImageConfirm(null);
      } else {
        setAlert({ type: 'error', message: data.error || 'Failed to delete image' });
      }
    } catch (err: any) {
      console.error("Error deleting image:", err);
      setAlert({ type: 'error', message: 'Failed to delete image' });
    } finally {
      setDeletingImageIdx(null);
    }
  };
  const [vehicleDrivers, setVehicleDrivers] = useState<Record<string, string>>({});
  const [driverManageFilters, setDriverManageFilters] = useState({
    search: '',
    driver: 'All',
    status: 'All',
    vehicle: 'All'
  });

  const [appliedFleetSearch, setAppliedFleetSearch] = useState('');
  const [notEnteredGarageEndOnly, setNotEnteredGarageEndOnly] = useState(false);
  const [newVehicleNumber, setNewVehicleNumber] = useState('');
  const [addingVehicle, setAddingVehicle] = useState(false);

  const cumulativeSalesData = useMemo(() => {
    if (!adminData?.charts?.dailySales) return [];
    let runningTotal = 0;
    return adminData.charts.dailySales.map((d: any) => {
      runningTotal += (d.sales || 0);
      return { ...d, totalSales: runningTotal };
    });
  }, [adminData?.charts?.dailySales]);
  const [showCommentModal, setShowCommentModal] = useState(false);
  const [commentTarget, setCommentTarget] = useState<{ rf: string, comment: string } | null>(null);
  const [commentText, setCommentText] = useState('');
  const [savingComment, setSavingComment] = useState(false);

  const handleSaveComment = async () => {
    if (!commentTarget) return;
    setSavingComment(true);
    setAlert({ type: 'warning', message: 'Updating staff comment...' });

    try {
      const targetTrip = adminData.tables.fleetData.find((r: any) => r.rf === commentTarget.rf);
      if (!targetTrip) throw new Error("Trip not found");

      const newValues = [...targetTrip.values];
      newValues[27] = commentText;

      const res = await fetch('/api/admin/edit-trip', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reference: commentTarget.rf, rawValues: newValues })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setAlert({ type: 'success', message: 'Staff comment updated!' });

      const newFleetData = [...adminData.tables.fleetData];
      const rowIdx = newFleetData.findIndex((r: any) => r.rf === commentTarget.rf);
      if (rowIdx > -1) {
        newFleetData[rowIdx].values[27] = commentText;
        setAdminData({
          ...adminData,
          tables: {
            ...adminData.tables,
            fleetData: newFleetData
          }
        });
      }
      setShowCommentModal(false);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to update comment' });
    } finally {
      setSavingComment(false);
    }
  };

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(accountSearch);
    }, 500);
    return () => clearTimeout(handler);
  }, [accountSearch]);

  const handleExecuteFleetSearch = () => {
    setAdminPage(1);
    setAppliedFleetSearch(fleetSearch.trim());
  };

  const resetAdminFilters = () => {
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    setAdminFilters({
      startDate: `${y}-${m}-01`,
      endDate: `${y}-${m}-${d}`,
      purpose: 'All',
      status: 'All',
      vehicle: 'All',
      driver: 'All'
    });
    setPaymentSearch('');
    setPaymentStatusFilter('All');
  };

  useEffect(() => {
    resetAdminFilters();
  }, [adminTab]);

  useEffect(() => {
    if (adminTab === 'report' && (reportCategory === 'Recent Trips' || reportCategory === 'Tank wise fuel analyzing' || reportCategory === 'Daily Report')) {
      if (reportCategory === 'Daily Report') {
        fetchPaymentList();
      }
      let isCancelled = false;
      setFetchingReportData(true);
      const params = new URLSearchParams({ page: '1', limit: '5000' });
      if (reportCategory !== 'Daily Report') {
        if (reportStartDate) {
          const dObj = new Date(`${reportStartDate}T00:00:00`);
          if (!isNaN(dObj.getTime())) {
            dObj.setDate(dObj.getDate() - 60);
            const y = dObj.getFullYear();
            const m = String(dObj.getMonth() + 1).padStart(2, '0');
            const d = String(dObj.getDate()).padStart(2, '0');
            params.set('startDate', `${y}-${m}-${d}`);
          } else {
            params.set('startDate', reportStartDate);
          }
        }
        if (reportEndDate) {
          params.set('endDate', reportEndDate);
        }
      }
      fetch(`/api/admin/sales?${params.toString()}`)
        .then(safeJson)
        .then((fleetRes) => {
          if (isCancelled) return;
          if (fleetRes && !fleetRes.error) setReportFleetData(fleetRes);
          setFetchingReportData(false);
        })
        .catch(() => {
          if (isCancelled) return;
          setFetchingReportData(false);
        });
      return () => {
        isCancelled = true;
      };
    }
  }, [adminTab, reportCategory, reportStartDate, reportEndDate]);

  useEffect(() => {
    if (adminTab === 'report' && (reportCategory === 'Invoice' || reportCategory === 'Credit')) {
      let isCancelled = false;
      setFetchingLakReportData(true);
      const params = new URLSearchParams();
      if (reportStartDate) params.set('from', reportStartDate);
      if (reportEndDate) params.set('to', reportEndDate);
      params.set('fleetOnly', 'true');
      params.set('includeDetails', 'true');

      fetch(`/api/admin/external-bookings?${params.toString()}`)
        .then(safeJson)
        .then((res) => {
          if (isCancelled) return;
          if (res && Array.isArray(res.dataBundle)) {
            setReportLakMobileData(res.dataBundle);
          } else {
            setReportLakMobileData([]);
          }
          setFetchingLakReportData(false);
        })
        .catch(() => {
          if (isCancelled) return;
          setReportLakMobileData([]);
          setFetchingLakReportData(false);
        });

      return () => {
        isCancelled = true;
      };
    }
  }, [adminTab, reportCategory, reportStartDate, reportEndDate]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fleet_vehicle_drivers');
      if (saved) setVehicleDrivers(JSON.parse(saved));

    } catch (e) { }

    // Fetch commissions from DB
    fetch('/api/admin/commissions')
      .then(safeJson)
      .then(data => {
        if (data && data.commissions) setVehicleCommissions(data.commissions);
        if (data && data.level2Commissions) setVehicleLevel2Commissions(data.level2Commissions);
      })
      .catch(err => console.error("Error fetching commissions:", err));
  }, []);

  const handleDriverAssign = (vehicle: string, driver: string) => {
    const updated = { ...vehicleDrivers, [vehicle]: driver };
    setVehicleDrivers(updated);
    localStorage.setItem('fleet_vehicle_drivers', JSON.stringify(updated));
  };

  const assignVehicleToDriver = (driver: string, newVehicle: string) => {
    // We update vehicleDrivers locally and in localStorage
    setVehicleDrivers(prev => {
      let updated = { ...prev };
      // First clear this driver from any existing vehicle
      for (const [v, d] of Object.entries(updated)) {
        if (d === driver) delete updated[v];
      }
      // Assign the new vehicle if not unassigned
      if (newVehicle && newVehicle !== "Unassigned") {
        updated[newVehicle] = driver;
      }
      localStorage.setItem('fleet_vehicle_drivers', JSON.stringify(updated));
      return updated;
    });
  };

  // Form states
  const [formData, setFormData] = useState<any>({
    vehicle: '',
    purpose: '',
    garageStartMeter: '',
    garageEndMeter: '',
    tripRef: '',
    tripStartMeter: '',
    tripEndMeter: '',
    fuelCost: '',
    repairCost: '',
    comments: '',
    scDueAmount: '',
    drvComms: '',
    startLossMileage: '',
    endLossMileage: '',
    pkgBalanceMileage: '',
    tripPrice: '',
    folderUrl: '',
    folderId: '',
    startTs: '',
    endTs: '',
    totalMileage: '',
    finalPrice: '',
    pickMeIncome: '',
    fuelStationMeter: '',
    fuelLiterCount: '',
    repairStationMeter: '',
    paymentType: 'Office card',
    isShortHire: false,
  });

  // Bank Receipts state
  const [bankReceiptForm, setBankReceiptForm] = useState({
    reference: '',
    receiptValue: '',
    comments: '',
  });
  const [bankReceiptFile, setBankReceiptFile] = useState<File | null>(null);
  const [pendingFleetHireRefs, setPendingFleetHireRefs] = useState<any[]>([]);
  const [showUnpaidHiresWarning, setShowUnpaidHiresWarning] = useState(false);
  const [submittingBankReceipt, setSubmittingBankReceipt] = useState(false);
  const [selectedBankTripDetails, setSelectedBankTripDetails] = useState<any>(null);
  const [loadingBankTripDetails, setLoadingBankTripDetails] = useState(false);
  const [fleetSubTab, setFleetSubTab] = useState<'fleet' | 'payment-list' | 'not-paid-hires'>('fleet');
  const [paymentList, setPaymentList] = useState<any[]>([]);
  const [loadingPaymentList, setLoadingPaymentList] = useState(false);
  const [updatingPaymentId, setUpdatingPaymentId] = useState<string | null>(null);
  const [paymentSearch, setPaymentSearch] = useState('');
  const [paymentStatusFilter, setPaymentStatusFilter] = useState('All');
  const [paymentPage, setPaymentPage] = useState(1);
  const [driverPaymentList, setDriverPaymentList] = useState<any[]>([]);
  const [loadingDriverPaymentList, setLoadingDriverPaymentList] = useState(false);
  const [driverPaymentPage, setDriverPaymentPage] = useState(1);
  const getDriverPaymentDefaultRange = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth() + 1;
    const mm = String(m).padStart(2, '0');
    const lastDay = String(new Date(y, m, 0).getDate()).padStart(2, '0');
    return { from: `${y}-${mm}-01`, to: `${y}-${mm}-${lastDay}` };
  };
  const [driverPaymentFromDate, setDriverPaymentFromDate] = useState(() => getDriverPaymentDefaultRange().from);
  const [driverPaymentToDate, setDriverPaymentToDate] = useState(() => getDriverPaymentDefaultRange().to);
  const [rejectPaymentTarget, setRejectPaymentTarget] = useState<{ id: string; reference?: string } | null>(null);
  const [rejectReasonText, setRejectReasonText] = useState('');
  const [editingDriverPayment, setEditingDriverPayment] = useState<any | null>(null);
  const [editDriverReceiptValue, setEditDriverReceiptValue] = useState('');
  const [editDriverComments, setEditDriverComments] = useState('');
  const [editDriverReceiptFile, setEditDriverReceiptFile] = useState<File | null>(null);
  const [resubmittingDriverPayment, setResubmittingDriverPayment] = useState(false);

  const fetchDriverPaymentList = async (drvId?: string, fromDate?: string, toDate?: string) => {
    const idToUse = drvId || user?.[0];
    if (!idToUse) return;
    const start = fromDate ?? driverPaymentFromDate;
    const end = toDate ?? driverPaymentToDate;
    setLoadingDriverPaymentList(true);
    try {
      const params = new URLSearchParams({
        driverId: idToUse,
        ...(start ? { startDate: start } : {}),
        ...(end ? { endDate: end } : {}),
        _t: String(Date.now()),
      });
      const res = await fetch(`/api/fleet/bank-receipts?${params.toString()}`);
      const data = await safeJson(res);
      if (data && Array.isArray(data.receipts)) {
        const filtered = data.receipts.filter((r: any) => {
          if (!r.createdAt) return !start && !end;
          const submittedDate = new Date(r.createdAt).toLocaleString('sv-SE').slice(0, 10);
          if (start && submittedDate < start) return false;
          if (end && submittedDate > end) return false;
          return true;
        });
        setDriverPaymentList(filtered);
      }
    } catch (err) {
      console.error('Error fetching driver payment list:', err);
    } finally {
      setLoadingDriverPaymentList(false);
    }
  };

  const filteredPaymentList = useMemo(() => {
    return paymentList.filter((p: any) => {
      // 1. Status Filter (Submitted, Approved, Rejected)
      if (paymentStatusFilter !== 'All') {
        const pStatus = String(p.status || 'Submitted').toLowerCase();
        if (pStatus !== paymentStatusFilter.toLowerCase()) {
          return false;
        }
      }

      // 2. Separate Search for Payment List
      if (paymentSearch.trim()) {
        const query = paymentSearch.trim().toLowerCase();
        const refMatch = String(p.reference || '').toLowerCase().includes(query);
        const tripRefMatch = String(p.tripRef || '').toLowerCase().includes(query);
        const driverMatch = String(p.driverId || '').toLowerCase().includes(query);
        const vehicleMatch = String(p.vehicle || '').toLowerCase().includes(query);
        const commentsMatch = String(p.comments || '').toLowerCase().includes(query);
        const statusMatch = String(p.status || '').toLowerCase().includes(query);
        const receiptValMatch = String(p.receiptValue || '').toLowerCase().includes(query);
        const finalPriceMatch = String(p.finalPrice || '').toLowerCase().includes(query);
        const reviewedByMatch = String(p.reviewedBy || '').toLowerCase().includes(query);

        if (!refMatch && !tripRefMatch && !driverMatch && !vehicleMatch && !commentsMatch && !statusMatch && !receiptValMatch && !finalPriceMatch && !reviewedByMatch) {
          return false;
        }
      }

      return true;
    });
  }, [paymentList, paymentStatusFilter, paymentSearch]);

  const handleExportPaymentCSV = () => {
    if (!filteredPaymentList.length) return;
    const headers = ['Ref', 'Trip Ref', 'Driver', 'Vehicle', 'Final Price', 'Receipt Value', 'Balance', 'Comments', 'Submitted Date', 'Status', 'Approved / Rejected By'];
    const rows = filteredPaymentList.map((p: any) => {
      const fleetMatch = adminData?.tables?.fleetData?.find(
        (t: any) => (t.rf && t.rf === p.reference) || 
                    (t.values?.[1] && t.values[1] === p.reference) ||
                    (t.values?.[12] && p.tripRef && t.values[12] === p.tripRef)
      );
      const finalPriceRaw = (fleetMatch?.values?.[23] !== undefined && fleetMatch?.values?.[23] !== null && String(fleetMatch?.values?.[23]).trim() !== '')
        ? fleetMatch.values[23]
        : (p.finalPrice !== undefined && p.finalPrice !== null && String(p.finalPrice).trim() !== '' ? p.finalPrice : '');
      const cleanPriceNum = Number(String(finalPriceRaw).replace(/[^\d.-]/g, ''));
      const balance = !isNaN(cleanPriceNum) ? (Math.round((Number(p.receiptValue || 0) - cleanPriceNum) * 100) / 100) : 0;

      return [
        p.reference || '',
        p.tripRef || '',
        p.driverId || '',
        p.vehicle || '',
        cleanPriceNum || '0',
        p.receiptValue || '0',
        balance,
        `"${(p.comments || '').replace(/"/g, '""')}"`,
        p.createdAt ? new Date(p.createdAt).toISOString() : '',
        p.status || 'Submitted',
        `"${(p.reviewedBy || '-').replace(/"/g, '""')}"`
      ];
    });

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `payment_list_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const paymentMap = useMemo(() => {
    const map = new Map<string, any>();
    paymentList.forEach((p: any) => {
      if (p.reference) map.set(String(p.reference).trim().toUpperCase(), p);
      if (p.tripRef) map.set(String(p.tripRef).trim().toUpperCase(), p);
    });
    return map;
  }, [paymentList]);

  const handleUpdatePaymentStatus = async (
    id: string,
    newStatus: 'Approved' | 'Rejected',
    reference?: string,
    rejectionReason?: string
  ) => {
    if (updatingPaymentId) return;
    setUpdatingPaymentId(id);
    const reviewer = String(
      (Array.isArray(user) ? (user[4] || user[0]) : (user?.name || user?.username)) || 'Admin'
    ).trim();
    try {
      const res = await fetch('/api/fleet/bank-receipts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status: newStatus,
          reviewedBy: reviewer,
          ...(newStatus === 'Rejected' ? { rejectionReason: String(rejectionReason || '').trim() } : {})
        })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setPaymentList((prev: any[]) =>
        prev.map((p: any) =>
          p._id === id
            ? {
                ...p,
                status: newStatus,
                reviewedBy: reviewer,
                rejectionReason: newStatus === 'Rejected' ? String(rejectionReason || '').trim() : ''
              }
            : p
        )
      );

      if (reference) {
        setAdminData((prev: any) => {
          if (!prev?.tables?.fleetData) return prev;
          const updatedFleet = prev.tables.fleetData.map((row: any) => {
            if (row.rf === reference || row.values?.[1] === reference || row.values?.[12] === reference) {
              return { ...row, paymentStatus: newStatus };
            }
            return row;
          });
          return {
            ...prev,
            tables: { ...prev.tables, fleetData: updatedFleet }
          };
        });
      }

      setAlert({
        type: newStatus === 'Approved' ? 'success' : 'warning',
        message: `Payment ${reference ? `for ${reference} ` : ''}marked as ${newStatus}!`
      });
    } catch (err: any) {
      console.error('Error updating payment status:', err);
      setAlert({ type: 'error', message: err.message || 'Failed to update payment status' });
    } finally {
      setUpdatingPaymentId(null);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleResubmitDriverPayment = async () => {
    if (!editingDriverPayment || resubmittingDriverPayment) return;
    const numVal = Number(editDriverReceiptValue);
    if (!editDriverReceiptValue || isNaN(numVal) || numVal <= 0) {
      setAlert({ type: 'error', message: 'Please enter a valid Receipt Value.' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    setResubmittingDriverPayment(true);
    setAlert({ type: 'warning', message: 'Resubmitting bank receipt...' });
    try {
      let fileData: string | undefined;
      let fileName: string | undefined;
      if (editDriverReceiptFile) {
        fileData = await fileToBase64(editDriverReceiptFile);
        fileName = `${editingDriverPayment.reference}_BankReceipt_${Date.now()}`;
      }

      const res = await fetch('/api/fleet/bank-receipts', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingDriverPayment._id,
          action: 'resubmit',
          receiptValue: numVal,
          comments: editDriverComments,
          ...(fileData ? { fileData, fileName } : {})
        })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setAlert({ type: 'success', message: 'Payment receipt resubmitted successfully!' });
      setEditingDriverPayment(null);
      setEditDriverReceiptFile(null);
      if (user && user[0]) {
        fetchDriverPaymentList(user[0]);
      }
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to resubmit bank receipt' });
    } finally {
      setResubmittingDriverPayment(false);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const [files, setFiles] = useState<{ [key: string]: File | null }>({
    garageStartImage: null,
    garageEndImage: null,
    fuelReceipt: null,
    repairReceipt: null,
    fuelStationMeterImage: null,
    repairStationMeterImage: null,
    tripStartMeterImage: null,
    tripEndMeterImage: null,
  });

  const [isFuelSubmitted, setIsFuelSubmitted] = useState(false);
  const [fuelSubmitCount, setFuelSubmitCount] = useState(0);
  const [showRepairDetails, setShowRepairDetails] = useState(false);
  const [isRepairSubmitted, setIsRepairSubmitted] = useState(false);
  const [isTripStartSubmitted, setIsTripStartSubmitted] = useState(false);
  const [isTripEndSubmitted, setIsTripEndSubmitted] = useState(false);

  const handleAddMoreFuel = () => {
    if (fuelSubmitCount >= 2) {
      setAlert({ type: 'warning', message: 'You can only add up to 2 fuel records.' });
      return;
    }
    setIsFuelSubmitted(false);
    setFormData((prev: any) => ({
      ...prev,
      firstFuelCost: prev.firstFuelCost || prev.fuelCost,
      firstFuelComments: prev.firstFuelComments || prev.comments,
      firstFuelLocation: prev.firstFuelLocation || prev.fuelLocation || '',
      firstPaymentType: prev.firstPaymentType || prev.paymentType || 'Office card',
      fuelStationMeter: '',
      fuelLiterCount: '',
      fuelCost: '',
      comments: '',
    }));
    setFiles((prev: any) => ({
      ...prev,
      fuelStationMeterImage: null,
      fuelReceipt: null,
    }));
  };

  const handleFuelDetailsSubmit = async () => {
    if (loading || isSubmittingRef.current) return;
    if (!formData.fuelStationMeter || String(formData.fuelStationMeter).trim() === '') {
      setAlert({ type: 'error', message: 'Please enter Meter in the Fuel Station.' });
      return;
    }
    if (!files.fuelStationMeterImage) {
      setAlert({ type: 'error', message: 'Please upload the Meter Image.' });
      return;
    }
    if (!formData.fuelLiterCount || String(formData.fuelLiterCount).trim() === '') {
      setAlert({ type: 'error', message: 'Please enter Fuel Liter Count.' });
      return;
    }
    if (!formData.fuelCost || String(formData.fuelCost).trim() === '') {
      setAlert({ type: 'error', message: 'Please enter Fuel Cost.' });
      return;
    }
    if (!files.fuelReceipt) {
      setAlert({ type: 'error', message: 'Please upload the Fuel Receipt.' });
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setAlert({ type: 'warning', message: 'Submitting fuel details to database...' });

    try {
      const isSecondTime = fuelSubmitCount >= 1;

      let uploadFiles: any[] = [];
      const suffix = isSecondTime ? '_2' : '';
      if (files.fuelReceipt) {
        uploadFiles.push({ name: `${currentRef}_FuelReceipt${suffix}`, dataUrl: await fileToBase64(files.fuelReceipt as File) });
      }
      if (files.fuelStationMeterImage) {
        uploadFiles.push({ name: `${currentRef}_FuelStationMeter${suffix}`, dataUrl: await fileToBase64(files.fuelStationMeterImage as File) });
      }

      const locationUrl = await captureLocation();
      let array: any[] = new Array(30).fill('');
      array[0] = user[0];
      array[1] = formData.vehicle;
      array[2] = formData.purpose;
      array[3] = formData.garageStartMeter;
      array[4] = formData.endTs || '';
      array[5] = formData.garageEndMeter || '';

      let finalComments = formData.comments ? formData.comments.trim() : '';
      let fuelDetails = [];
      const meterToAppend = formData.firstFuelMeter || formData.fuelStationMeter;
      const litersToAppend = formData.firstFuelLiters || formData.fuelLiterCount;

      if (meterToAppend) fuelDetails.push(`Meter: ${meterToAppend} KM`);
      if (litersToAppend) fuelDetails.push(`Liters: ${litersToAppend}`);

      if (fuelDetails.length > 0) {
        const paymentInfo = formData.paymentType ? ` - Paid via: ${formData.paymentType}` : '';
        finalComments += (finalComments ? ' ' : '') + `(Fuel - ${fuelDetails.join(', ')}${paymentInfo})`;
      }

      const pType1 = String((isSecondTime ? (formData.firstPaymentType || formData.paymentType) : formData.paymentType) || 'Office card').trim().toLowerCase();
      const pType2 = String(isSecondTime ? formData.paymentType : (formData.secondPaymentType || '')).trim().toLowerCase();
      const fuel1Val = (pType1 === 'hire cash') ? (Number(isSecondTime ? formData.firstFuelCost : formData.fuelCost) || 0) : 0;
      const fuel2Val = (pType2 === 'hire cash') ? (Number(isSecondTime ? formData.fuelCost : formData.secondFuelCost) || 0) : 0;
      const repairVal = Number(formData.repairCost) || 0;
      const tripPriceVal = Number((formData.tripPrice || '').toString().replace(/[^\d.]/g, '')) || 0;
      const salaryVal = Number(formData.drvComms) || 0;
      const isHireTrip = formData.purpose === 'Hire';
      const calculatedScDue = isHireTrip ? Math.round(tripPriceVal - fuel1Val - fuel2Val - repairVal - salaryVal) : 0;

      if (isSecondTime) {
        array[6] = formData.firstFuelCost || '';
        array[7] = finalComments;
        array[21] = formData.fuelCost;
        array[22] = formData.fuelStationMeter;
        array[23] = formData.fuelLiterCount;
        array[25] = new Date().toLocaleString();
        array[28] = formData.firstFuelLocation || '';
        array[29] = formData.firstPaymentType || formData.paymentType || 'Office card';
        array[30] = locationUrl;
        array[31] = formData.paymentType || 'Office card';
        setFormData((prev: any) => ({
          ...prev,
          secondFuelLocation: locationUrl,
          secondPaymentType: formData.paymentType || 'Office card',
          secondFuelCost: formData.fuelCost,
          scDueAmount: calculatedScDue
        }));
      } else {
        array[6] = formData.fuelCost;
        array[7] = finalComments;
        array[21] = '';
        array[22] = '';
        array[23] = '';
        array[25] = new Date().toLocaleString();
        array[28] = locationUrl;
        array[29] = formData.paymentType || 'Office card';
        array[30] = '';
        array[31] = '';
        setFormData((prev: any) => ({
          ...prev,
          firstFuelLocation: locationUrl,
          firstPaymentType: formData.paymentType || 'Office card',
          firstFuelCost: formData.fuelCost,
          scDueAmount: calculatedScDue
        }));
      }

      array[8] = formData.purpose === 'Repair' ? formData.repairCost : 0;
      array[9] = formData.tripRef || '';
      array[10] = calculatedScDue;
      array[11] = formData.drvComms || '';
      array[12] = formData.tripStartMeter || '';
      array[13] = formData.tripEndMeter || '';
      array[14] = formData.pkgBalanceMileage || '';
      array[15] = formData.purpose === 'Hire' ? (formData.startLossMileage || '') : '';
      array[16] = formData.purpose === 'Hire' ? (formData.endLossMileage || '') : '';
      array[17] = formData.folderUrl || '';
      array[18] = formData.folderId || '';
      array[19] = formData.totalMileage || '';
      array[20] = formData.tripPrice || '';

      const updateRes = await fetch('/api/fleet/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'fuel', ref: currentRef, array, files: uploadFiles }),
      });
      const updateData = await safeJson(updateRes);
      if (updateData.error) throw new Error(updateData.error);

      setIsFuelSubmitted(true);
      setFuelSubmitCount(isSecondTime ? 2 : 1);
      setAlert({ type: 'success', message: 'Fuel details saved to database successfully!' });
      window.history.pushState({ stage: 'dashboard' }, '');
      setStage('dashboard');
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit fuel details' });
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleRepairDetailsSubmit = async () => {
    if (loading || isSubmittingRef.current) return;
    if (!formData.repairStationMeter && !formData.repairCost) {
      setAlert({ type: 'error', message: 'Please enter some repair details to submit.' });
      return;
    }
    if (formData.repairStationMeter && !files.repairStationMeterImage) {
      setAlert({ type: 'error', message: 'Please upload the Meter Image.' });
      return;
    }
    if (formData.repairCost && !files.repairReceipt) {
      setAlert({ type: 'error', message: 'Please upload the Repair Receipt.' });
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setAlert({ type: 'warning', message: 'Submitting repair details to database...' });

    try {
      let uploadFiles: any[] = [];
      if (files.repairReceipt) {
        const repairFiles = Array.isArray(files.repairReceipt) ? files.repairReceipt : [files.repairReceipt];
        for (let i = 0; i < repairFiles.length; i++) {
          uploadFiles.push({
            name: `${currentRef}_Repair_${Date.now()}_${i + 1}`,
            dataUrl: await fileToBase64(repairFiles[i] as File)
          });
        }
      }
      if (files.repairStationMeterImage) {
        uploadFiles.push({ name: `${currentRef}_RepairStationMeter`, dataUrl: await fileToBase64(files.repairStationMeterImage as File) });
      }

      let array: any[] = new Array(33).fill('');
      array[0] = user[0];
      array[1] = formData.vehicle;
      array[2] = formData.purpose;
      array[3] = formData.garageStartMeter;
      array[4] = formData.endTs || '';
      array[5] = formData.garageEndMeter || '';

      array[6] = formData.fuelCost || '';
      array[7] = formData.comments || '';
      array[8] = formData.repairCost || '';
      array[32] = formData.repairStationMeter || '';

      const updateRes = await fetch('/api/fleet/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'repair', ref: currentRef, array, files: uploadFiles }),
      });
      const updateData = await safeJson(updateRes);
      if (updateData.error) throw new Error(updateData.error);

      setIsRepairSubmitted(true);
      setAlert({ type: 'success', message: 'Repair details saved to database successfully!' });
      window.history.pushState({ stage: 'dashboard' }, '');
      setStage('dashboard');
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit repair details' });
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const fetchPaymentList = async () => {
    setLoadingPaymentList(true);
    try {
      const res = await fetch('/api/fleet/bank-receipts');
      const data = await safeJson(res);
      if (data && data.receipts) {
        setPaymentList(data.receipts);
      }
    } catch (err) {
      console.error('Error fetching payment list:', err);
    } finally {
      setLoadingPaymentList(false);
    }
  };

  const handleBankTripChange = async (ref: string) => {
    setBankReceiptForm(prev => ({ ...prev, reference: ref }));
    if (!ref) {
      setSelectedBankTripDetails(null);
      return;
    }

    const matched = pendingFleetHireRefs.find((p: any) => p.reference === ref);
    const fleetMatch = adminData?.tables?.fleetData?.find((t: any) => t.values?.[1] === ref || t.values?.[12] === ref);
    const rawScDue = matched?.scDueAmount ?? fleetMatch?.values?.[13] ?? '';
    const rawDrvComms = matched?.drvComms ?? fleetMatch?.values?.[14] ?? '';
    const scDueAmount = Number(String(rawScDue).replace(/[^\d.-]/g, '')) || 0;
    const drvComms = Number(String(rawDrvComms).replace(/[^\d.-]/g, '')) || 0;
    const totalScDue = (matched?.scDue !== undefined && matched?.scDue !== null && Number(matched.scDue) > 0)
      ? Number(matched.scDue)
      : (scDueAmount + drvComms);

    const initialDetails = {
      ...(matched || { reference: ref }),
      scDueAmount,
      drvComms,
      scDue: totalScDue
    };
    setSelectedBankTripDetails(initialDetails);

    const lookupRef = matched?.tripRef || ref;
    if (lookupRef) {
      setLoadingBankTripDetails(true);
      try {
        const res = await fetch(`/api/fleet/details?type=trip&ref=${encodeURIComponent(lookupRef)}`);
        const data = await safeJson(res);
        if (data && data.details) {
          const d = data.details;
          setSelectedBankTripDetails((prev: any) => ({
            ...prev,
            ...matched,
            scDueAmount,
            drvComms,
            scDue: totalScDue,
            startDate: d[13] || '',
            startTime: d[14] || '',
            endDate: d[15] || '',
            endTime: d[16] || '',
            vehicleType: d[17] || '',
            noOfPax: d[18] || '',
            pickupStreet: d[24] || '',
            dropoffStreet: d[25] || d[26] || '',
            journeyType: d[30] || '',
            finalPrice: d[4] || prev?.finalPrice || ''
          }));
        }
      } catch (err) {
        console.error("Error fetching trip details for bank receipt:", err);
      } finally {
        setLoadingBankTripDetails(false);
      }
    }
  };

  const handleBankReceiptSubmit = async () => {
    if (submittingBankReceipt) return;
    if (!bankReceiptForm.reference) {
      setAlert({ type: 'error', message: 'Please select a pending Fleet Hire Reference.' });
      return;
    }
    if (!bankReceiptForm.receiptValue || Number(bankReceiptForm.receiptValue) <= 0) {
      setAlert({ type: 'error', message: 'Please enter a valid Receipt Value.' });
      return;
    }
    if (!bankReceiptFile) {
      setAlert({ type: 'error', message: 'Please upload the bank receipt image.' });
      return;
    }

    setSubmittingBankReceipt(true);
    setAlert({ type: 'warning', message: 'Submitting bank receipt...' });

    try {
      const fileData = await fileToBase64(bankReceiptFile);
      const res = await fetch('/api/fleet/bank-receipts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: bankReceiptForm.reference,
          receiptValue: Number(bankReceiptForm.receiptValue),
          comments: bankReceiptForm.comments,
          fileData,
          fileName: `${bankReceiptForm.reference}_BankReceipt_${Date.now()}`,
          driverId: user?.[0] || 'Unknown'
        })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setAlert({ type: 'success', message: 'Bank receipt submitted successfully!' });
      setBankReceiptForm({ reference: '', receiptValue: '', comments: '' });
      setSelectedBankTripDetails(null);
      setBankReceiptFile(null);

      // Refresh pending references and driver payment list
      if (user && user[0]) {
        fetch(`/api/fleet/bank-receipts?type=pending-refs&driverId=${user[0]}`)
          .then(safeJson)
          .then((d) => {
            if (d && d.pendingRefs) setPendingFleetHireRefs(d.pendingRefs);
          });
        fetchDriverPaymentList(user[0]);
      }
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit bank receipt' });
    } finally {
      setSubmittingBankReceipt(false);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleTripStartMeterSubmit = async () => {
    if (loading || isSubmittingRef.current || !currentRef) return;
    if (!formData.tripStartMeter || String(formData.tripStartMeter).trim() === '') {
      setAlert({ type: 'error', message: 'Please enter Trip Start Meter.' });
      return;
    }
    if (!files.tripStartMeterImage && !isTripStartSubmitted) {
      setAlert({ type: 'error', message: 'Please upload the Start Meter Image.' });
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setAlert({ type: 'warning', message: 'Submitting trip start meter to database...' });

    try {
      let uploadFiles: any[] = [];
      if (files.tripStartMeterImage) {
        uploadFiles.push({
          name: `${currentRef}_TripStartMeter`,
          dataUrl: await fileToBase64(files.tripStartMeterImage)
        });
      }

      let array: any[] = new Array(30).fill('');
      array[12] = formData.tripStartMeter;
      if (formData.tripStartMeter !== '' && formData.garageStartMeter !== '') {
        array[15] = Number(formData.tripStartMeter) - Number(formData.garageStartMeter);
      }

      const updateRes = await fetch('/api/fleet/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'trip-start', ref: currentRef, array, files: uploadFiles }),
      });
      const updateData = await safeJson(updateRes);
      if (updateData.error) throw new Error(updateData.error);

      setIsTripStartSubmitted(true);
      setAlert({ type: 'success', message: 'Trip Start Meter submitted successfully!' });
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit trip start meter' });
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleTripEndMeterSubmit = async () => {
    if (loading || isSubmittingRef.current || !currentRef) return;
    if (!formData.tripEndMeter || String(formData.tripEndMeter).trim() === '') {
      setAlert({ type: 'error', message: 'Please enter Trip End Meter.' });
      return;
    }
    if (!files.tripEndMeterImage && !isTripEndSubmitted) {
      setAlert({ type: 'error', message: 'Please upload the End Meter Image.' });
      return;
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setAlert({ type: 'warning', message: 'Submitting trip end meter to database...' });

    try {
      let uploadFiles: any[] = [];
      if (files.tripEndMeterImage) {
        uploadFiles.push({
          name: `${currentRef}_TripEndMeter`,
          dataUrl: await fileToBase64(files.tripEndMeterImage)
        });
      }

      let array: any[] = new Array(30).fill('');
      array[13] = formData.tripEndMeter;
      if (formData.garageEndMeter !== '' && formData.tripEndMeter !== '') {
        array[16] = Number(formData.garageEndMeter) - Number(formData.tripEndMeter);
      }

      const updateRes = await fetch('/api/fleet/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'trip-end', ref: currentRef, array, files: uploadFiles }),
      });
      const updateData = await safeJson(updateRes);
      if (updateData.error) throw new Error(updateData.error);

      setIsTripEndSubmitted(true);
      setAlert({ type: 'success', message: 'Trip End Meter submitted successfully!' });
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to submit trip end meter' });
    } finally {
      setLoading(false);
      isSubmittingRef.current = false;
      setTimeout(() => setAlert(null), 3000);
    }
  };

  useEffect(() => {
    const normalizeUserCode = (u: any, storageKey: string) => {
      if (Array.isArray(u) && String(u[0] || '').trim().toUpperCase() === 'SCD001') {
        const normalized = ['VD0001', ...u.slice(1)];
        try {
          localStorage.setItem(storageKey, JSON.stringify(normalized));
        } catch {}
        return normalized;
      }
      return u;
    };

    const savedOriginAdmin = localStorage.getItem('fleetAdminOriginUser');
    if (savedOriginAdmin) {
      try {
        setAdminOriginUser(normalizeUserCode(JSON.parse(savedOriginAdmin), 'fleetAdminOriginUser'));
      } catch {}
    }
    const savedUser = localStorage.getItem('fleetUser');
    if (savedUser) {
      const parsedUser = normalizeUserCode(JSON.parse(savedUser), 'fleetUser');
      const syncAndLoad = async () => {
        try {
          const cachedLevel = localStorage.getItem('fleetUserLevel') || '';
          if (cachedLevel) setUserDriverLevel(cachedLevel);
          if (sessionStorage.getItem('fleetSessionUser') !== String(parsedUser?.[0] || '') || !cachedLevel) {
            const sRes = await fetch('/api/auth/session', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ username: parsedUser?.[0], password: parsedUser?.[1] }),
            });
            const sData = await safeJson(sRes);
            if (sData && sData.driverLevel !== undefined) {
              const lvl = String(sData.driverLevel || '');
              setUserDriverLevel(lvl);
              localStorage.setItem('fleetUserLevel', lvl);
            }
            sessionStorage.setItem('fleetSessionUser', String(parsedUser?.[0] || ''));
          }
        } catch {}
        setUser(parsedUser);
        fetchInitialData(parsedUser[0], true);
      };
      syncAndLoad();
      if (typeof window !== 'undefined' && String(parsedUser?.[2] || '').toLowerCase() === 'admin') {
        const sp = new URLSearchParams(window.location.search);
        const tabParam = sp.get('tab');
        const catParam = sp.get('category');
        if (tabParam) {
          setShowSplash(false);
          try {
            const cachedAdmin = sessionStorage.getItem('fleetAdminDataCache');
            if (cachedAdmin) {
              setAdminData(JSON.parse(cachedAdmin));
            }
          } catch {}
          setStage('admin');
          setAdminTab(tabParam as any);
          if (tabParam === 'report' && catParam) {
            setReportCategory(catParam as any);
            setShowSidebarReportCategories(true);
          }
        }
      }
    }

    // Request Location Permission on mobile devices
    if (typeof window !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent) && 'geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => console.log('Location access granted'),
        (err) => console.log('Location access denied/error', err),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }

    // Register Service Worker
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js');
    }

    // Capture Install Prompt
    window.addEventListener('beforeinstallprompt', (e: any) => {
      e.preventDefault();
      setDeferredPrompt(e);
    });

    window.addEventListener('appinstalled', () => {
      setDeferredPrompt(null);
      setShowInstallPopup(false);
    });
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (stage === 'admin') {
      const sp = new URLSearchParams(window.location.search);
      sp.set('tab', adminTab);
      if (adminTab === 'report') {
        sp.set('category', reportCategory);
      } else {
        sp.delete('category');
      }
      const nextUrl = `?${sp.toString()}`;
      if (window.location.search !== nextUrl) {
        window.history.replaceState(null, '', nextUrl);
      }
    } else if (window.location.search.includes('tab=')) {
      window.history.replaceState(null, '', '/');
    }
  }, [stage, adminTab, reportCategory]);

  useEffect(() => {
    if (user && deferredPrompt) {
      setShowInstallPopup(true);
    }
  }, [user, deferredPrompt]);

  useEffect(() => {
    const splashTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2500);
    return () => clearTimeout(splashTimer);
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setStage('dashboard');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const fetchInitialData = async (drvId: string, showWarningOnLoad = false) => {
    try {
      const optPromise = fetch('/api/fleet/options')
        .then(safeJson)
        .then((optData) => {
          if (optData && !optData.error) setOptions(optData);
        })
        .catch((err) => console.error('Error fetching options:', err));

      const tripPromise = fetch(`/api/fleet/trips?drvId=${drvId}`)
        .then(safeJson)
        .then((tripData) => {
          if (tripData && !tripData.error) {
            setTripRefs(tripData.tripRefs || []);
            setFrRefs(tripData.frRefs || []);
            setHistoryFrRefs(tripData.historyFrRefs || []);
          }
        })
        .catch((err) => console.error('Error fetching trips:', err));

      const bankPromise = fetch(`/api/fleet/bank-receipts?type=pending-refs&driverId=${drvId}`)
        .then(safeJson)
        .then((data) => {
          if (data && data.pendingRefs) {
            setPendingFleetHireRefs(data.pendingRefs);
            if (showWarningOnLoad) {
              const currYm = new Date().toLocaleString('sv-SE').slice(0, 7);
              const currMonthUnpaid = data.pendingRefs.filter((r: any) => r.isEndTimeExceeded === true && String(r.startTs || '').trim().slice(0, 7) === currYm);
              if (currMonthUnpaid.length > 0) {
                setShowUnpaidHiresWarning(true);
              } else {
                setShowUnpaidHiresWarning(false);
              }
            }
          }
        })
        .catch((err) => console.error('Error fetching pending fleet hire refs:', err));

      await Promise.all([optPromise, tripPromise, bankPromise]);
    } catch (err) {
      console.error('Error fetching initial data:', err);
    }
  };

  const fetchSalaryDetails = async () => {
    if (!user) return;
    setFetchingSalary(true);
    setAlert({ type: 'warning', message: 'Fetching salary details...' });
    try {
      const res = await fetch(`/api/fleet/salary?drvId=${user[0]}&year=${salaryYear}&month=${salaryMonth}`);
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setSalaryData(data.salaryDetails);
      setTotalSalary(data.totalSalary);
      setAlert(null);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to fetch salary details' });
    } finally {
      setFetchingSalary(false);
    }
  };

  useEffect(() => {
    if (stage === 'salary' && user) {
      fetchSalaryDetails();
    }
  }, [stage, salaryYear, salaryMonth, user]);

  const handleLogout = () => {
    setShowLogoutConfirm(true);
  };

  const confirmLogout = () => {
    localStorage.removeItem('fleetUser');
    localStorage.removeItem('fleetUserLevel');
    localStorage.removeItem('fleetAdminOriginUser');
    setUserDriverLevel('');
    try {
      sessionStorage.removeItem('fleetSessionUser');
      sessionStorage.removeItem('fleetAdminDataCache');
    } catch {}
    fetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setAdminOriginUser(null);
    setAdminData(null);
    setAllDriversList([]);
    setUser(null);
    setStage('dashboard');
    setShowLogoutConfirm(false);
  };

  const handleSwitchToDriverAccount = (driverObj: any) => {
    if (!driverObj || !driverObj.username) return;
    if (!adminOriginUser && user?.[2]?.toLowerCase() === 'admin') {
      setAdminOriginUser(user);
      localStorage.setItem('fleetAdminOriginUser', JSON.stringify(user));
    }
    const nextUser = [
      driverObj.username,
      driverObj.password || '',
      driverObj.role || 'Driver',
      driverObj.phone || '',
      driverObj.name || driverObj.username
    ];
    localStorage.setItem('fleetUser', JSON.stringify(nextUser));
    const nextLvl = String(driverObj.driverLevel || '');
    localStorage.setItem('fleetUserLevel', nextLvl);
    setUserDriverLevel(nextLvl);
    setUser(nextUser);
    fetchInitialData(nextUser[0], true);
  };

  const handleSwitchBackToAdmin = () => {
    if (!adminOriginUser) return;
    localStorage.setItem('fleetUser', JSON.stringify(adminOriginUser));
    localStorage.removeItem('fleetAdminOriginUser');
    const restored = adminOriginUser;
    setAdminOriginUser(null);
    setUserDriverLevel('');
    localStorage.removeItem('fleetUserLevel');
    setUser(restored);
    fetchInitialData(restored[0], true);
  };

  const fetchSentMessages = async () => {
    if (!user || !user[0]) return;
    setFetchingSentMessages(true);
    try {
      const res = await fetch(`/api/fleet/message?drvId=${user[0]}&type=sent&_t=${Date.now()}`);
      const data = await safeJson(res);
      if (data.messages) setSentMessages(data.messages);
    } catch (e) {
      console.error("Failed to fetch sent messages:", e);
    } finally {
      setFetchingSentMessages(false);
    }
  };

  const fetchInboxMessages = async () => {
    if (!user || !user[0]) return;
    setFetchingInboxMessages(true);
    try {
      const res = await fetch(`/api/fleet/message?drvId=${user[0]}&type=inbox&_t=${Date.now()}`);
      const data = await safeJson(res);
      if (data.messages) setInboxMessages(data.messages);
    } catch (e) {
      console.error("Failed to fetch inbox messages:", e);
    } finally {
      setFetchingInboxMessages(false);
    }
  };

  const fetchDashMonthStats = async () => {
    if (!user || !user[0]) return;
    setDashMonthStats(prev => ({ ...prev, loading: true }));
    try {
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1; // 1-12

      // Fetch current month salary & hires
      const currRes = await fetch(`/api/fleet/salary?drvId=${user[0]}&year=${currentYear}&month=${currentMonth}`);
      const currData = await safeJson(currRes);
      const currentSalary = currData && !currData.error ? (currData.totalSalary || 0) : 0;
      const hires = currData && !currData.error && currData.salaryDetails ? currData.salaryDetails.length : 0;

      // Fetch prior closed months starting from July (month 7) up to currentMonth - 1 (cached per driver/year/month)
      let sumSinceJuly = currentSalary;
      const monthPromises: Promise<{ key: string; val: number } | null>[] = [];
      for (let m = 7; m < currentMonth; m++) {
        const cacheKey = `${user[0]}_${currentYear}_${m}`;
        const cachedVal = priorMonthSalaryCacheRef.current[cacheKey];
        if (typeof cachedVal === 'number') {
          sumSinceJuly += cachedVal;
        } else {
          monthPromises.push(
            fetch(`/api/fleet/salary?drvId=${user[0]}&year=${currentYear}&month=${m}`)
              .then(safeJson)
              .then((res) => {
                if (res && !res.error && typeof res.totalSalary === 'number') {
                  return { key: cacheKey, val: res.totalSalary };
                }
                return null;
              })
              .catch(() => null)
          );
        }
      }

      if (monthPromises.length > 0) {
        const results = await Promise.all(monthPromises);
        results.forEach(item => {
          if (item) {
            priorMonthSalaryCacheRef.current[item.key] = item.val;
            sumSinceJuly += item.val;
          }
        });
      }

      setDashMonthStats({
        hireCount: hires,
        totalSalary: currentSalary,
        totalSalarySinceJuly: Math.max(sumSinceJuly, currentSalary),
        loading: false
      });
    } catch (err) {
      console.error("Failed to fetch dashboard month stats:", err);
      setDashMonthStats(prev => ({ ...prev, loading: false }));
    }
  };

  useEffect(() => {
    if (user && user[0]) {
      if (stage === 'dashboard') {
        fetchInboxMessages();
        fetchDashMonthStats();
        fetchNoticeBanners();
      } else if (stage === 'contact-office') {
        fetchInboxMessages();
        fetchSentMessages();
      } else if (stage === 'driver-payment-list') {
        fetchDriverPaymentList(user[0]);
      }
    }
  }, [stage, user]);

  useEffect(() => {
    if (isBannerPaused) return;
    const totalSlides = Math.max(1, noticeBanners.length) + 1;
    const timer = setInterval(() => {
      setBannerSlide(prev => (prev + 1) % totalSlides);
    }, 10000);
    return () => clearInterval(timer);
  }, [isBannerPaused, noticeBanners.length]);

  const handleSendMessage = async () => {
    if (!officeMessage.trim()) return;
    setSendingMessage(true);
    try {
      const res = await fetch('/api/fleet/message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          drvId: user[0],
          drvName: user[4],
          message: officeMessage
        }),
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setAlert({ type: 'success', message: 'Message sent to Senu Cabs Office successfully!' });
      setOfficeMessage('');
      fetchSentMessages();
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to send message' });
    } finally {
      setSendingMessage(false);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const fetchAdminSales = async (quiet = false) => {
    fetchPaymentList();
    if (!quiet) setFetchingAdmin(true);
    try {
      const params = new URLSearchParams({
        ...adminFilters,
        page: adminPage.toString(),
        limit: '50',
        ...(appliedFleetSearch ? { search: appliedFleetSearch } : {}),
        ...(notEnteredGarageEndOnly ? { notEnteredGarageEnd: 'true' } : {})
      });
      const res = await fetch(`/api/admin/sales?${params.toString()}`);
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAdminData(data);
      try {
        sessionStorage.setItem('fleetAdminDataCache', JSON.stringify(data));
      } catch {}
    } catch (err: any) {
      console.error('Error fetching admin sales:', err);
      if (!quiet) setAlert({ type: 'error', message: 'Failed to load dashboard data' });
    } finally {
      if (!quiet) setFetchingAdmin(false);
    }
  };

  useEffect(() => {
    if (stage === 'dashboard' && isAdminSession && allDriversList.length === 0) {
      fetch('/api/admin/drivers')
        .then(safeJson)
        .then((d) => {
          if (d && Array.isArray(d.drivers)) {
            setAllDriversList(d.drivers);
          }
        })
        .catch((err) => console.error('Failed to fetch drivers list:', err));
    }
  }, [stage, isAdminSession, allDriversList.length]);

  useEffect(() => {
    if (stage === 'admin' && user?.[2]?.toLowerCase() === 'admin') {
      if (adminTab !== 'messages') {
        fetchAdminMessages(true);
      }

      if (adminTab === 'messages') {
        fetchAdminMessages();
      } else if (adminTab === 'owners') {
        if (isVD0001User) {
          fetchOwnersList();
        }
      } else if (adminTab === 'accounts' || adminTab === 'lak-mobile') {
        // accounts handled below; lak-mobile handled internally in LakMobileTable
      } else {
        fetchAdminSales();
      }
    }
  }, [stage, adminFilters, adminPage, user, adminTab, appliedFleetSearch, notEnteredGarageEndOnly]);

  useEffect(() => {
    if (stage === 'admin' && user?.[2]?.toLowerCase() === 'admin' && adminTab === 'accounts') {
      fetchAccountSheetData();
    }
  }, [stage, adminTab, adminPage, user, debouncedSearch]);

  // Periodic polling to auto-update tables and views without manual refresh
  useEffect(() => {
    if (!user) return;

    const role = user?.[2]?.toLowerCase();
    const intervalTime = 30 * 1000; // 30 seconds

    const interval = setInterval(() => {
      if (typeof document !== 'undefined' && document.visibilityState === 'hidden') return;
      if (role === 'admin' && stage === 'admin') {
        if (adminTab === 'messages') {
          fetchAdminMessages(true);
        } else if (adminTab === 'accounts') {
          fetchAccountSheetData(true);
        }
      } else if (role === 'driver' && stage !== 'admin' && stage !== 'salary') {
        fetchInitialData(user[0]);
        if (stage === 'driver-payment-list') {
          fetchDriverPaymentList(user[0]);
        }
      }
    }, intervalTime);

    return () => clearInterval(interval);
  }, [stage, adminTab, user]);

  const fetchOwnersList = async () => {
    setLoadingOwners(true);
    try {
      const res = await fetch('/api/admin/owners');
      const data = await safeJson(res);
      if (data && Array.isArray(data.owners)) {
        setOwnersList(data.owners);
      }
    } catch (err) {
      console.error('Error fetching owners:', err);
    } finally {
      setLoadingOwners(false);
    }
  };

  const handleCreateOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isVD0001User || savingOwner) return;
    setSavingOwner(true);
    try {
      const res = await fetch('/api/admin/owners', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newOwnerForm),
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: `Fleet Owner ${data.owner?.ownerCode || newOwnerForm.ownerCode} added successfully!` });
      setNewOwnerForm({ ownerCode: '', companyName: '', ownerName: '', username: '', password: '', phone: '' });
      await fetchOwnersList();
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to add fleet owner' });
    } finally {
      setSavingOwner(false);
      setTimeout(() => setAlert(null), 3500);
    }
  };

  const handleToggleOwnerStatus = async (ownerCode: string, currentStatus: string) => {
    if (!isVD0001User || ownerCode === 'VD0001') return;
    const nextStatus = currentStatus === 'Active' ? 'Inactive' : 'Active';
    try {
      const res = await fetch('/api/admin/owners', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ownerCode, status: nextStatus }),
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: `Owner ${ownerCode} marked as ${nextStatus}.` });
      await fetchOwnersList();
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to update owner' });
    } finally {
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleDeleteOwner = async (ownerCode: string) => {
    if (!isVD0001User || ownerCode === 'VD0001') return;
    if (!window.confirm(`Delete fleet owner ${ownerCode} and its login account?`)) return;
    try {
      const res = await fetch(`/api/admin/owners?ownerCode=${encodeURIComponent(ownerCode)}`, {
        method: 'DELETE',
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: `Owner ${ownerCode} deleted.` });
      await fetchOwnersList();
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete owner' });
    } finally {
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const fetchAccountSheetData = async (quiet = false) => {
    if (!quiet) setFetchingAccountData(true);
    try {
      const res = await fetch(`/api/admin/account-data?page=${adminPage}&limit=50&search=${encodeURIComponent(debouncedSearch)}`);
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAccountSheetData(data);
    } catch (err: any) {
      if (!quiet) setAlert({ type: 'error', message: err.message || 'Failed to fetch account data' });
    } finally {
      if (!quiet) setFetchingAccountData(false);
    }
  };

  const handleSyncAccountSheet = async () => {
    setIsSyncingAccounts(true);
    setSyncProgress(0);
    setAlert({ type: 'warning', message: 'Syncing Account Sheet data from Lak Mobile... This may take a moment.' });

    const progressInterval = setInterval(() => {
      setSyncProgress(prev => {
        if (prev >= 99) return 99;

        let increment = 1;
        if (prev < 40) {
          increment = Math.floor(Math.random() * 8) + 4; // 4 to 11
        } else if (prev < 75) {
          increment = Math.floor(Math.random() * 5) + 2; // 2 to 6
        } else if (prev < 90) {
          increment = Math.floor(Math.random() * 3) + 1; // 1 to 3
        } else {
          increment = Math.random() > 0.6 ? 1 : 0; // Occasionally 1, mostly 0
        }

        return Math.min(99, prev + increment);
      });
    }, 600);

    try {
      const res = await fetch('/api/admin/sync-accounts');
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setSyncProgress(100);
      setAlert({ type: 'success', message: data.message || 'Account sheet synced successfully!' });
      fetchAccountSheetData(); // Refresh table
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to sync account sheet' });
    } finally {
      clearInterval(progressInterval);
      setTimeout(() => {
        setIsSyncingAccounts(false);
        setSyncProgress(0);
      }, 1000);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleClearFleetData = async () => {
    if (!confirm("Are you sure you want to clear ALL fleet data? This action cannot be undone.")) return;
    setClearingFleet(true);
    setAlert({ type: 'warning', message: 'Clearing fleet data...' });
    try {
      const res = await fetch('/api/admin/clear-fleet', { method: 'DELETE' });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: 'Fleet data cleared successfully!' });

      // Refresh admin data
      const queryParams = new URLSearchParams({
        page: adminPage.toString(),
        limit: "50"
      });
      if (adminFilters.purpose !== 'All') queryParams.append('purpose', adminFilters.purpose);
      if (adminFilters.status !== 'All') queryParams.append('status', adminFilters.status);
      if (adminFilters.vehicle !== 'All') queryParams.append('vehicle', adminFilters.vehicle);
      if (adminFilters.driver !== 'All') queryParams.append('driver', adminFilters.driver);

      const updatedDataRes = await fetch(`/api/admin/sales?${queryParams.toString()}`);
      const updatedData = await safeJson(updatedDataRes);
      setAdminData(updatedData);
    } catch (err: any) {
      console.error(err);
      setAlert({ type: 'error', message: err.message || 'Failed to clear fleet data' });
    } finally {
      setClearingFleet(false);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleOpenAdjustmentModal = (item: any) => {
    setSelectedAdjustmentItem(item);
    setAdjAdvance(item.salaryAdvance !== undefined && item.salaryAdvance !== null ? item.salaryAdvance.toString() : '0');
    setAdjShorts(item.shorts !== undefined && item.shorts !== null ? item.shorts.toString() : '0');
    setAdjExcess(item.excess !== undefined && item.excess !== null ? item.excess.toString() : '0');
    setAdjInclusions(item.inclusions !== undefined && item.inclusions !== null ? item.inclusions.toString() : '0');
    setAdjExclusions(item.exclusions !== undefined && item.exclusions !== null ? item.exclusions.toString() : '0');
    setAdjComment(item.comment || '');
    setAdjExclusionsComment(item.exclusionsComment || '');
    setShowAdjustmentModal(true);
  };

  const handleSaveAdjustment = async () => {
    if (!selectedAdjustmentItem) return;
    setSavingAdjustment(true);
    try {
      const res = await fetch('/api/admin/driver-adjustment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverCode: selectedAdjustmentItem.driverCode,
          month: selectedAdjustmentItem.month,
          salaryAdvance: parseFloat(adjAdvance) || 0,
          shorts: parseFloat(adjShorts) || 0,
          excess: parseFloat(adjExcess) || 0,
          inclusions: parseFloat(adjInclusions) || 0,
          exclusions: parseFloat(adjExclusions) || 0,
          comment: adjComment,
          exclusionsComment: adjExclusionsComment
        })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: 'Driver salary adjustments updated successfully!' });
      setShowAdjustmentModal(false);
      fetchAdminSales(); // Refresh table data
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to save adjustment' });
    } finally {
      setSavingAdjustment(false);
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleExportPaysheetPDF = async (item: any) => {
    if (!item) return;

    const driverName = item.driverName || 'Driver';
    const driverCode = item.driverCode || '';
    const month = item.month || '';
    const trips = item.trips || [];

    const baseCommNum = item.baseComm !== undefined ? item.baseComm : trips.reduce((sum: number, t: any) => sum + (parseFloat(String(t.comm).replace(/[^\d.-]/g, '')) || 0), 0);
    const salaryAdvanceNum = item.salaryAdvance || 0;
    const shortsNum = item.shorts || 0;
    const excessNum = item.excess || 0;
    const inclusionsNum = item.inclusions || 0;
    const exclusionsNum = item.exclusions || 0;
    const totalCommNum = item.totalComm !== undefined ? item.totalComm : (baseCommNum - salaryAdvanceNum - shortsNum + excessNum + inclusionsNum - exclusionsNum);

    const baseComm = baseCommNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const salaryAdvance = salaryAdvanceNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const shorts = shortsNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const excess = excessNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const inclusions = inclusionsNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const exclusions = exclusionsNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    const totalComm = totalCommNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const incComment = (item.comment || item.inclusionsComment || '').trim();
    const excComment = (item.exclusionsComment || '').trim();

    const tripRowsHtml = trips.map((t: any) => `
      <tr>
        <td style="padding: 4px 8px; border-bottom: 1px solid #e2e8f0; font-family: monospace; font-weight: 700; color: #0f172a; font-size: 10px;">${t.tripRef || '-'}</td>
        <td style="padding: 4px 8px; border-bottom: 1px solid #e2e8f0; color: #475569; font-size: 10px;">${t.tripEndDate || '-'}</td>
        <td style="padding: 4px 8px; border-bottom: 1px solid #e2e8f0; text-align: right; font-weight: 700; color: #059669; font-size: 10px;">Rs. ${parseFloat(String(t.comm).replace(/[^\d.-]/g, '') || '0').toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
      </tr>
    `).join('');

    const element = document.createElement('div');
    element.style.width = '200mm';
    element.style.padding = '8mm 10mm';
    element.style.backgroundColor = '#ffffff';
    element.style.color = '#0f172a';
    element.style.fontFamily = "'Segoe UI', system-ui, -apple-system, sans-serif";
    element.style.fontSize = '11px';
    element.style.lineHeight = '1.2';
    element.style.boxSizing = 'border-box';

    element.innerHTML = `
      <style>
        .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2px solid #0f172a; padding-bottom: 6px; margin-bottom: 10px; }
        .brand { font-size: 18px; font-weight: 900; color: #0f172a; letter-spacing: 0.5px; }
        .meta-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; background: #f8fafc; padding: 8px 12px; border-radius: 6px; border: 1px solid #e2e8f0; margin-bottom: 10px; }
        .meta-label { font-weight: 800; color: #64748b; text-transform: uppercase; font-size: 8px; letter-spacing: 0.5px; margin-bottom: 2px; }
        .meta-val { font-size: 12px; font-weight: 700; color: #0f172a; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 10px; }
        th { background: #0f172a; color: #ffffff; font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; padding: 6px 8px; text-align: left; }
        th.right { text-align: right; }
        td { padding: 4px 8px; border-bottom: 1px solid #e2e8f0; font-size: 10px; }
        .breakdown-card { background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px 14px; margin-top: 8px; }
        .breakdown-title { font-size: 9px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; color: #475569; margin-bottom: 6px; border-bottom: 1px solid #e2e8f0; padding-bottom: 4px; }
        .breakdown-row { display: flex; justify-content: space-between; padding: 3px 0; font-size: 11px; }
        .breakdown-row.total { border-top: 1.5px solid #0f172a; padding-top: 6px; margin-top: 4px; font-size: 13px; font-weight: 900; color: #059669; }
      </style>
      <div class="header">
        <div style="display: flex; align-items: center; gap: 10px;">
          <img src="${typeof window !== 'undefined' ? window.location.origin : ''}/logo.jpg" style="height: 36px; width: auto; object-fit: contain; border-radius: 4px;" alt="YSM Transport" />
          <div>
            <div class="brand">YSM Transport</div>
          </div>
        </div>
        <div style="text-align: right; font-size: 10px; color: #64748b; font-weight: 600;">
          Issued Date: ${new Date().toLocaleDateString()}
        </div>
      </div>

      <div class="meta-grid">
        <div><div class="meta-label">Driver Name</div><div class="meta-val">${driverName}</div></div>
        <div><div class="meta-label">Driver Code</div><div class="meta-val">${driverCode}</div></div>
        <div><div class="meta-label">Salary Month</div><div class="meta-val">${month}</div></div>
        <div><div class="meta-label">Total Trips</div><div class="meta-val">${trips.length}</div></div>
      </div>

      <div style="font-size: 10px; font-weight: 800; text-transform: uppercase; letter-spacing: 0.5px; margin-bottom: 6px; color: #334155;">Trip Earnings Details</div>
      <table>
        <thead>
          <tr>
            <th>Hire Ref</th>
            <th>Trip End Date</th>
            <th class="right">Driver Commission</th>
          </tr>
        </thead>
        <tbody>
          ${tripRowsHtml.length > 0 ? tripRowsHtml : '<tr><td colspan="3" style="text-align:center; padding: 12px; color: #94a3b8;">No trip records</td></tr>'}
        </tbody>
      </table>

      <div class="breakdown-card">
        <div class="breakdown-title">Salary Calculation Breakdown</div>
        <div class="breakdown-row"><span>Sum of Trip Commissions</span><strong style="font-family: monospace;">Rs. ${baseComm}</strong></div>
        <div class="breakdown-row" style="color: #d97706;"><span>(-) Salary Advance</span><strong style="font-family: monospace;">- Rs. ${salaryAdvance}</strong></div>
        <div class="breakdown-row" style="color: #dc2626;"><span>(-) Shorts</span><strong style="font-family: monospace;">- Rs. ${shorts}</strong></div>
        <div class="breakdown-row" style="color: #0d9488;"><span>(+) Excess</span><strong style="font-family: monospace;">+ Rs. ${excess}</strong></div>
        <div class="breakdown-row" style="color: #2563eb;">
          <span>(+) Inclusions ${incComment ? `<span style="color: #475569; font-weight: normal; font-style: italic; font-size: 9px; margin-left: 4px;">(${incComment})</span>` : ''}</span>
          <strong style="font-family: monospace;">+ Rs. ${inclusions}</strong>
        </div>
        <div class="breakdown-row" style="color: #9333ea;">
          <span>(-) Exclusions ${excComment ? `<span style="color: #475569; font-weight: normal; font-style: italic; font-size: 9px; margin-left: 4px;">(${excComment})</span>` : ''}</span>
          <strong style="font-family: monospace;">- Rs. ${exclusions}</strong>
        </div>
        <div class="breakdown-row total"><span>Total Driver Commission</span><span style="font-family: monospace;">Rs. ${totalComm}</span></div>
      </div>
    `;

    try {
      let html2pdf = (window as any).html2pdf;
      if (!html2pdf) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
          script.onload = () => resolve(true);
          script.onerror = reject;
          document.head.appendChild(script);
        });
        html2pdf = (window as any).html2pdf;
      }

      if (html2pdf) {
        const opt = {
          margin: [5, 5, 5, 5],
          filename: `Paysheet_${driverCode}_${month}.pdf`,
          image: { type: 'jpeg', quality: 0.98 },
          html2canvas: { scale: 2, useCORS: true, logging: false },
          jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        await html2pdf().set(opt).from(element).save();
      } else {
        throw new Error('PDF generator unavailable');
      }
    } catch (e) {
      console.warn('html2pdf download failed, falling back to print window:', e);
      const printWin = window.open('', '_blank');
      if (printWin) {
        printWin.document.write(`<!DOCTYPE html><html><head><title>Paysheet - ${driverName}</title></head><body>${element.outerHTML}<script>window.onload=function(){window.print();}</script></body></html>`);
        printWin.document.close();
      }
    }
  };

  const handleExportCSV = async () => {
    try {
      setAlert({ type: 'warning', message: 'Preparing CSV export for fleet data...' });

      // Ensure past two months are covered by default if startDate is unset or more recent than two months ago
      const twoMonthsAgo = new Date();
      twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
      const twoMonthsAgoStr = twoMonthsAgo.toISOString().split('T')[0];

      const exportParams = new URLSearchParams({
        ...adminFilters,
        page: '1',
        limit: '10000',
        ...(appliedFleetSearch ? { search: appliedFleetSearch } : {})
      });

      if (!adminFilters.startDate || adminFilters.startDate > twoMonthsAgoStr) {
        exportParams.set('startDate', twoMonthsAgoStr);
      }

      let exportFleetData = adminData?.tables?.fleetData || [];

      try {
        const res = await fetch(`/api/admin/sales?${exportParams.toString()}`);
        const data = await safeJson(res);
        if (data && data.tables && Array.isArray(data.tables.fleetData) && data.tables.fleetData.length > 0) {
          exportFleetData = data.tables.fleetData;
        }
      } catch (fetchErr) {
        console.error('Failed to fetch full dataset for export, using current page:', fetchErr);
      }

      if (!exportFleetData || exportFleetData.length === 0) {
        setAlert({ type: 'warning', message: 'No fleet data available to export.' });
        setTimeout(() => setAlert(null), 3000);
        return;
      }

      const headers = [
        'Status',
        'STAFF COMMENT',
        'FR Ref',
        'Purpose',
        'Start TS',
        'Start Loc',
        'Driver',
        'Vehicle Num',
        'Garage Start',
        'Garage End',
        'End TS',
        'End Loc',
        'Fuel Update TS',
        '1st Fuel Loc',
        'Fuel Cost',
        'Fuel Meter',
        'Fuel Liters',
        'Payment Type',
        '2nd Fuel Cost',
        '2nd Fuel Meter',
        '2nd Fuel Liters',
        '2nd Fuel Loc',
        '2nd Payment Type',
        'Comments',
        'Repair Cost',
        'Repair Meter',
        'Folder URL',
        'Folder ID',
        'Trip Ref',
        'SC Due Amount',
        'Drv Comms',
        'Trip Start Meter',
        'Trip End Meter',
        'Pkg Balance Mileage',
        'Loss (Start)',
        'Loss (End)',
        'Total Mileage',
        'Final Price'
      ];

      const csvRows = [];
      csvRows.push(headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','));

      exportFleetData.forEach((t: any) => {
        let staffComment = t.values?.[27] || '';
        let fuelUpdateTS = t.values?.[28] || '';

        // Older records had Fuel Update TS stored at index 27 before STAFF COMMENT was added at index 27
        if (/^\d{1,2}\/\d{1,2}\/\d{4}/.test(String(staffComment).trim()) && (!fuelUpdateTS || fuelUpdateTS.trim() === '')) {
          fuelUpdateTS = staffComment;
          staffComment = '';
        }

        const rawComments = t.values?.[10] || '';
        const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
        let fuelMeter = '-';
        let fuelLiters = '-';
        if (fuelMatches.length > 0) {
          const fuelStr = fuelMatches[fuelMatches.length - 1][1];
          const mM = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
          fuelMeter = mM ? mM[1] : '-';
          const mL = fuelStr.match(/Liters:\s*([\d.]+)/i);
          fuelLiters = mL ? mL[1] : '-';
        } else {
          const oldFuelRegex = /\(Fuel Meter:\s*([\d.]+)\s*KM\)/i;
          const oldFuelMatch = rawComments.match(oldFuelRegex);
          if (oldFuelMatch) fuelMeter = oldFuelMatch[1];
        }

        let cleanComments = (t.values?.[10] || '').toString();
        cleanComments = cleanComments.replace(/\(Fuel - (.*?)\)/g, '').replace(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/ig, '').trim();
        if (!cleanComments) cleanComments = '-';

        const hasFuel = Boolean(
          (t.values?.[9] !== undefined && t.values?.[9] !== null && String(t.values[9]).trim() !== '' && t.values[9] !== '0' && t.values[9] !== 0) ||
          (t.values?.[28] !== undefined && t.values?.[28] !== null && String(t.values[28]).trim() !== '') ||
          (t.values?.[10] && String(t.values[10]).includes('(Fuel'))
        );
        const paymentType = hasFuel ? (t.values?.[32] || t.paymentType || 'Office card') : (t.values?.[32] || '-');

        const hasSecondFuel = Boolean(
          (t.values?.[24] !== undefined && t.values?.[24] !== null && String(t.values[24]).trim() !== '' && t.values[24] !== '0' && t.values[24] !== 0) ||
          (t.values?.[25] !== undefined && t.values?.[25] !== null && String(t.values[25]).trim() !== '') ||
          (t.values?.[26] !== undefined && t.values?.[26] !== null && String(t.values[26]).trim() !== '')
        );
        const secondPaymentType = hasSecondFuel ? (t.values?.[34] || 'Office card') : (t.values?.[34] || '-');

        const repairMeter = t.values?.[5] === 'Repair'
          ? (t.values?.[6] || t.values?.[8] || t.values?.[35] || '-')
          : (t.values?.[35] || '-');

        const lossStart = (t.values?.[18] === undefined || t.values?.[18] === null || String(t.values?.[18]).trim() === '') ? '0' : String(t.values[18]);

        const rowValues = [
          t.values?.[0] || t.status || 'Pending',
          staffComment,
          t.values?.[1] || t.rf || '',
          t.values?.[5] || t.purpose || '',
          t.values?.[2] || '',
          t.values?.[29] || '',
          t.values?.[3] || t.driver || '',
          t.values?.[4] || t.vehicle || '',
          t.values?.[6] ?? '-',
          t.values?.[8] ?? '-',
          t.values?.[7] || '',
          t.values?.[30] || '',
          fuelUpdateTS,
          t.values?.[31] || '',
          t.values?.[9] ?? '-',
          fuelMeter,
          fuelLiters,
          paymentType,
          t.values?.[24] ?? '-',
          t.values?.[25] ?? '-',
          t.values?.[26] ?? '-',
          t.values?.[33] || '',
          secondPaymentType,
          cleanComments,
          t.values?.[11] ?? '-',
          repairMeter,
          t.values?.[20] || '',
          t.values?.[21] || '',
          t.values?.[12] || '',
          t.values?.[13] ?? '-',
          t.values?.[14] || '',
          t.values?.[15] ?? '-',
          t.values?.[16] ?? '-',
          t.values?.[17] ?? '-',
          lossStart,
          t.values?.[19] ?? '-',
          t.values?.[22] ?? '-',
          t.values?.[23] ?? '-'
        ];

        const escapedRow = rowValues.map((v) => {
          const str = (v === undefined || v === null) ? '-' : String(v);
          return `"${str.replace(/"/g, '""')}"`;
        });
        csvRows.push(escapedRow.join(','));
      });

      const csvString = csvRows.join("\n");
      const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.setAttribute("href", url);
      link.setAttribute("download", `fleet_data_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setAlert({ type: 'success', message: `Exported ${exportFleetData.length} fleet records successfully!` });
      setTimeout(() => setAlert(null), 3000);
    } catch (err: any) {
      console.error('Export CSV error:', err);
      setAlert({ type: 'error', message: err.message || 'Failed to export CSV.' });
    }
  };

  const handleDeleteFleetRow = async (ref: string) => {
    if (!confirm(`Are you sure you want to delete trip ${ref}?`)) return;
    try {
      const res = await fetch(`/api/admin/delete-trip?ref=${ref}`, { method: 'DELETE' });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: 'Trip deleted successfully!' });
      fetchAdminSales(true);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete trip' });
    }
  };

  const handleDeleteDriver = async (username: string) => {
    if (!confirm(`Are you sure you want to delete driver ${username}?`)) return;
    try {
      const res = await fetch(`/api/admin/delete-driver`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setAlert({ type: 'success', message: 'Driver deleted successfully!' });
      fetchAdminSales(true);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to delete driver' });
    }
  };

  const handleEditDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDriver) return;
    setSavingDriver(true);
    try {
      const res = await fetch('/api/admin/edit-driver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editingDriver)
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      if (editingDriver.originalUsername && editingDriver.originalUsername !== editingDriver.username) {
        assignVehicleToDriver(editingDriver.originalUsername, 'Unassigned');
      }
      if (editingDriver.vehicle !== undefined) {
        assignVehicleToDriver(editingDriver.username, editingDriver.vehicle);
      }

      setAlert({ type: 'success', message: 'Driver updated successfully!' });
      setEditingDriver(null);
      fetchAdminSales(true);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to update driver' });
    } finally {
      setSavingDriver(false);
    }
  };

  const handleAddDriverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addingDriver) return;

    if (!addingDriver.username || !addingDriver.password) {
      setAlert({ type: 'error', message: 'Username and password are required' });
      return;
    }

    setSavingDriver(true);
    try {
      const res = await fetch('/api/admin/add-driver', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(addingDriver)
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      if (addingDriver.vehicle !== undefined) {
        assignVehicleToDriver(addingDriver.username, addingDriver.vehicle);
      }

      setAlert({ type: 'success', message: 'Driver added successfully!' });
      setAddingDriver(null);
      fetchAdminSales(true);
    } catch (err: any) {
      setAlert({ type: 'error', message: 'Failed to add driver' });
    } finally {
      setSavingDriver(false);
    }
  };

  const handleSaveEditedTrip = async () => {
    if (!editingTrip) return;
    setSavingEdit(true);
    try {
      let finalValues = [...editingTrip.values];
      let fuelDetails = [];
      if (editingTrip.fMeter !== undefined && editingTrip.fMeter !== null && String(editingTrip.fMeter).trim() !== '') {
        fuelDetails.push(`Meter: ${String(editingTrip.fMeter).trim()} KM`);
      }
      if (editingTrip.fLiters !== undefined && editingTrip.fLiters !== null && String(editingTrip.fLiters).trim() !== '') {
        fuelDetails.push(`Liters: ${String(editingTrip.fLiters).trim()}`);
      }
      let finalComments = (editingTrip.cleanComments || '')
        .toString()
        .replace(/\(Fuel - (.*?)\)/g, '')
        .replace(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/ig, '')
        .trim();

      const paymentType = editingTrip.values[32];
      const paymentInfo = paymentType ? ` - Paid via: ${paymentType}` : '';

      if (fuelDetails.length > 0) {
        finalComments += (finalComments ? ' ' : '') + `(Fuel - ${fuelDetails.join(', ')}${paymentInfo})`;
      }
      finalValues[10] = finalComments;

      const res = await fetch('/api/admin/edit-trip', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          reference: editingTrip.rf,
          rawValues: finalValues
        })
      });
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      // Optimistically update the fleet table in local state
      setAdminData((prev: any) => {
        if (!prev?.tables?.fleetData) return prev;
        const newFleetData = [...prev.tables.fleetData];
        const rowIdx = newFleetData.findIndex((r: any) => r.rf === editingTrip.rf);
        if (rowIdx > -1) {
          newFleetData[rowIdx] = {
            ...newFleetData[rowIdx],
            values: finalValues
          };
        }
        return {
          ...prev,
          tables: {
            ...prev.tables,
            fleetData: newFleetData
          }
        };
      });

      setAlert({ type: 'success', message: 'Trip updated successfully!' });
      setEditingTrip(null);
      fetchAdminSales(true);
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to update trip' });
    } finally {
      setSavingEdit(false);
    }
  };

  const fetchAdminMessages = async (quiet = false) => {
    if (!quiet) setFetchingMessages(true);
    try {
      const res = await fetch(`/api/admin/messages?page=${adminPage}&limit=50&_t=${Date.now()}`);
      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);
      setMessagesData(data);
    } catch (err: any) {
      if (!quiet) setAlert({ type: 'error', message: err.message || 'Failed to fetch messages' });
    } finally {
      if (!quiet) setFetchingMessages(false);
    }
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportingCsv(true);
    setAlert({ type: 'warning', message: 'Importing CSV data...' });

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch('/api/admin/import-csv', {
        method: 'POST',
        body: formData,
      });

      const data = await safeJson(res);
      if (data.error) throw new Error(data.error);

      setAlert({ type: 'success', message: data.message });
      fetchAdminSales(); // Refresh data
    } catch (err: any) {
      setAlert({ type: 'error', message: err.message || 'Failed to import CSV' });
    } finally {
      setImportingCsv(false);
      e.target.value = ''; // Reset input
    }
  };

  const handleInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
      setShowInstallPopup(false);
    }
  };

  const handleNewRecord = () => {
    isSubmittingRef.current = false;
    setLoading(false);
    setCurrentRef('TBD'); // Temporary value until submit
    setFormData({
      vehicle: '', purpose: '', garageStartMeter: '', garageEndMeter: '',
      tripRef: '', tripStartMeter: '', tripEndMeter: '', fuelCost: '',
      repairCost: '', comments: '', scDueAmount: '', drvComms: '',
      startLossMileage: '', endLossMileage: '', pkgBalanceMileage: '',
      tripPrice: '', fuelStationMeter: '', fuelLiterCount: '',
    });
    setFiles({
      garageStartImage: null, garageEndImage: null,
      fuelReceipt: null, repairReceipt: null, fuelStationMeterImage: null,
    });
    setIsFuelSubmitted(false);
    if (user && user[0]) {
      fetchInitialData(user[0]);
    }
    window.history.pushState({ stage: 'new' }, '');
    setStage('new');
    setAlert(null);
  };

  const handleUpdateBtnClick = () => {
    isSubmittingRef.current = false;
    setLoading(false);
    setCurrentRef(null);
    setFormData({
      vehicle: '',
      purpose: '',
      garageStartMeter: '',
      garageEndMeter: '',
      tripRef: '',
      tripStartMeter: '',
      tripEndMeter: '',
      fuelCost: '',
      repairCost: '',
      comments: '',
      scDueAmount: '',
      drvComms: '',
      startLossMileage: '',
      endLossMileage: '',
      pkgBalanceMileage: '',
      tripPrice: '',
      fuelStationMeter: '',
      fuelLiterCount: '',
    });
    setFiles({
      garageStartImage: null,
      garageEndImage: null,
      fuelReceipt: null,
      repairReceipt: null,
      fuelStationMeterImage: null,
      tripStartMeterImage: null,
      tripEndMeterImage: null,
    });
    setIsFuelSubmitted(false);
    setIsTripStartSubmitted(false);
    setIsTripEndSubmitted(false);
    window.history.pushState({ stage: 'update' }, '');
    setStage('update');
  };

  const handleFrRefChange = async (ref: string) => {
    setFetchingDetails(true);
    setAlert({ type: 'warning', message: 'Retrieving reference details...' });
    try {
      const res = await fetch(`/api/fleet/details?type=fr&ref=${ref}`);
      const data = await safeJson(res);
      const details = data.details;

      if (!details) {
        setAlert({ type: 'error', message: 'FR details not found.' });
        setLoading(false);
        return;
      }

      const fetchedTripRef = details[12] || '';

      let rawComments = details[10] || '';
      let extractedMeter = '';
      let extractedLiters = '';

      const fuelRegex = /\(Fuel - (.*?)\)/;
      const fuelMatch = rawComments.match(fuelRegex);
      if (fuelMatch) {
        const fuelStr = fuelMatch[1];
        const meterMatch = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
        if (meterMatch) extractedMeter = meterMatch[1];
        const literMatch = fuelStr.match(/Liters:\s*([\d.]+)/i);
        if (literMatch) extractedLiters = literMatch[1];
        rawComments = rawComments.replace(fuelMatch[0], '').trim();
      } else {
        // Backward compatibility for older formatting
        const oldFuelRegex = /\(Fuel Meter:\s*([\d.]+)\s*KM\)/i;
        const oldFuelMatch = rawComments.match(oldFuelRegex);
        if (oldFuelMatch) {
          extractedMeter = oldFuelMatch[1];
          rawComments = rawComments.replace(oldFuelMatch[0], '').trim();
        }
      }

      const firstFuelCost = details[9] || '';
      const secondFuelCost = details[24] || '';

      let count = 0;
      if (extractedMeter || extractedLiters || firstFuelCost) {
        count = 1;
      }
      if (secondFuelCost) {
        count = 2;
      }

      setFormData((prev: any) => ({
        ...prev,
        vehicle: details[4] || '',
        purpose: details[5] || '',
        garageStartMeter: details[6] || '',
        garageEndMeter: details[8] || '',
        tripRef: fetchedTripRef,
        folderUrl: details[20] || '',
        folderId: details[21] || '',
        startTs: details[2] || '',
        endTs: details[7] || '',
        fuelCost: count === 2 ? secondFuelCost : firstFuelCost,
        comments: rawComments,
        fuelStationMeter: count === 2 ? (details[25] || '') : extractedMeter,
        fuelLiterCount: count === 2 ? (details[26] || '') : extractedLiters,
        firstFuelCost: firstFuelCost,
        firstFuelComments: details[10] || '',
        firstFuelMeter: extractedMeter,
        firstFuelLiters: extractedLiters,
        firstFuelLocation: details[31] || '',
        firstPaymentType: details[32] || '',
        secondFuelCost: secondFuelCost,
        secondFuelMeter: details[25] || '',
        secondFuelLiters: details[26] || '',
        secondFuelLocation: details[33] || '',
        secondPaymentType: details[34] || '',
        paymentType: (count === 2 ? details[34] : details[32]) || details[32] || 'Office card',
        repairCost: details[11] || '',
        scDueAmount: details[13] || '',
        drvComms: stage === 'last-trip' ? (details[14] || '') : '',
        tripStartMeter: details[15] || '',
        tripEndMeter: details[16] || '',
        pkgBalanceMileage: details[17] || '',
        startLossMileage: details[18] || '',
        endLossMileage: details[19] || '',
        totalMileage: details[22] || '',
        finalPrice: details[23] || '',
        tripPrice: details[23] || '',
        pickMeIncome: details[23] || '',
        repairStationMeter: details[35] || details[27] || '',
      }));
      setCurrentRef(ref);

      // Auto-disable Fuel section if it was already filled
      setFuelSubmitCount(count);
      if (count > 0) {
        setIsFuelSubmitted(true);
      } else {
        setIsFuelSubmitted(false);
        setIsTripStartSubmitted(false);
        setIsTripEndSubmitted(false);
      }

      if (data.hasStartMeterImage || (details[15] !== undefined && details[15] !== null && String(details[15]).trim() !== '')) {
        setIsTripStartSubmitted(true);
      } else {
        setIsTripStartSubmitted(false);
      }

      if (data.hasEndMeterImage || (details[16] !== undefined && details[16] !== null && String(details[16]).trim() !== '')) {
        setIsTripEndSubmitted(true);
      } else {
        setIsTripEndSubmitted(false);
      }

      setAlert(null);

      if (stage !== 'last-trip' && fetchedTripRef && String(details[5] || '').trim().toLowerCase() === 'hire') {
        await handleTripRefChange(fetchedTripRef);
      }
    } catch (err) {
      setAlert({ type: 'error', message: 'Failed to fetch details' });
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleTripRefChange = async (ref: string) => {
    const matchedRef = tripRefs.find((t: any) => (t.ref || t) === ref);
    const isDifferentRef = Boolean(formData.tripRef && formData.tripRef !== ref);
    setFormData((prev: any) => ({
      ...prev,
      tripRef: ref,
      isShortHire: matchedRef?.hireType === 0,
      tripStartMeter: matchedRef?.hireType === 0
        ? (isDifferentRef ? '' : prev.tripStartMeter)
        : (matchedRef?.startMeter || (isDifferentRef ? '' : prev.tripStartMeter)),
      tripEndMeter: matchedRef?.hireType === 0
        ? (isDifferentRef ? '' : prev.tripEndMeter)
        : (matchedRef?.endMeter || (isDifferentRef ? '' : prev.tripEndMeter))
    }));

    if (!ref) return;

    setFetchingDetails(true);
    try {
      const res = await fetch(`/api/fleet/details?type=trip&ref=${ref}`);
      const data = await safeJson(res);
      const details = data.details;
      if (details) {
        const cleanNum = (val: any) => val ? val.toString().replace(/[^\d.]/g, '') : '';
        const parseNumVal = (val: any) => {
          if (val === null || val === undefined || val === '') return 0;
          const cleaned = val.toString().replace(/[^\d.-]/g, '');
          const n = parseFloat(cleaned);
          return isNaN(n) ? 0 : n;
        };
        const accStartMeter = cleanNum(details[54]);
        const accEndMeter = cleanNum(details[57]);
        const rawFinalPrice = cleanNum(details[4]);
        const finalPriceNum = Number(rawFinalPrice) || 0;

        const pkgKms = parseNumVal(details[33]);
        const distance = parseNumVal(details[58]);
        const rawPkgBalance = (Math.round((pkgKms - distance) * 100) / 100).toString();
        const isShortHire = data.hireType === 0 || details[59] === 0 || matchedRef?.hireType === 0;

        setFormData((prev: any) => {
          // Calculate Driver Salary based on Form Vehicle Number (Fleet Data) & Dynamic Commission Rate
          const vehicleNumber = prev.vehicle ? prev.vehicle.toString().trim().toUpperCase() : '';
          // Normalize Level 1 & Level 2 commission keys
          const normalizedComms: Record<string, number> = {};
          for (const key in vehicleCommissions) {
            normalizedComms[key.trim().toUpperCase()] = vehicleCommissions[key];
          }
          const normalizedLevel2Comms: Record<string, number> = {};
          for (const key in vehicleLevel2Commissions) {
            normalizedLevel2Comms[key.trim().toUpperCase()] = vehicleLevel2Commissions[key];
          }

          const activeDriverObj = (allDriversList || []).find((d: any) => String(d.username || '').trim().toUpperCase() === String(user?.[0] || '').trim().toUpperCase())
            || (adminData?.tables?.driversList || []).find((d: any) => String(d.username || '').trim().toUpperCase() === String(user?.[0] || '').trim().toUpperCase());
          const effectiveLevel = String(activeDriverObj?.driverLevel || userDriverLevel || '').trim().toLowerCase();
          const isLevel2Driver = effectiveLevel === 'level 2';

          const lvl2Rate = normalizedLevel2Comms[vehicleNumber];
          const commissionRate = isLevel2Driver && lvl2Rate !== undefined && lvl2Rate > 0
            ? lvl2Rate
            : normalizedComms[vehicleNumber];

          let rawSalary = '';
          if (commissionRate !== undefined && commissionRate > 0) {
            rawSalary = Math.round(finalPriceNum * (commissionRate / 100)).toString();
          } else {
            const vehicleType = details[17] ? details[17].toString().trim().toUpperCase() : '';
            if (vehicleType === 'WAGON R | 3 SEATER' || vehicleType === 'MINI VAN | 6 SEATER') {
              rawSalary = Math.round(finalPriceNum * 0.20).toString();
            } else if (vehicleType === 'KDH HIGH ROOF VAN | 14 SEATER' || vehicleType === 'BUS | NON AC 32 SEATER') {
              rawSalary = Math.round(finalPriceNum * 0.15).toString();
            } else {
              rawSalary = cleanNum(details[2]); // Fallback to default Driver Comm in account sheet
            }
          }

          const pType1 = String(prev.firstPaymentType || prev.paymentType || details[32] || '').trim().toLowerCase();
          const pType2 = String(prev.secondPaymentType || details[34] || '').trim().toLowerCase();
          const fuel1 = (pType1 === 'hire cash') ? (Number(prev.firstFuelCost) || Number(prev.fuelCost) || 0) : 0;
          const fuel2 = (pType2 === 'hire cash') ? (Number(prev.secondFuelCost) || 0) : 0;
          const repair = Number(prev.repairCost) || 0;
          const isHire = (prev.purpose || details[5]) === 'Hire';
          const dueAmount = isHire ? Math.round(finalPriceNum - fuel1 - fuel2 - repair - Number(rawSalary)) : 0;

          const startDate = details[13] || '';
          const startTime = details[14] || '';
          const endDate = details[15] || '';
          const endTime = details[16] || '';
          const vehicleType = details[17] || '';
          const noOfPax = details[18] || '';
          const pickupStreet = details[24] || '';
          const dropoffStreet = details[25] || details[26] || details[27] || '';
          const journeyType = details[30] || (details[27] ? 'Round tour' : '');

          return {
            ...prev,
            isShortHire,
            tripStartMeter: prev.tripStartMeter || accStartMeter,
            tripEndMeter: prev.tripEndMeter || accEndMeter,
            drvComms: rawSalary,
            tripPrice: rawFinalPrice,
            pkgBalanceMileage: rawPkgBalance,
            scDueAmount: dueAmount,
            accStartDate: startDate,
            accStartTime: startTime,
            accEndDate: endDate,
            accEndTime: endTime,
            accVehicleType: vehicleType,
            accNoOfPax: noOfPax,
            accPickupStreet: pickupStreet,
            accDropoffStreet: dropoffStreet,
            accJourneyType: journeyType,
          };
        });
      }
    } catch (err) {
      console.error("Error fetching trip details:", err);
    } finally {
      setFetchingDetails(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { id, value, type } = e.target as any;

    // Prevent negative numbers for price and mileage fields
    if (type === 'number' && Number(value) < 0) return;

    if (id === 'comments') {
      const words = value.trim().split(/\s+/).filter(Boolean);
      if (words.length > 50) {
        const currentWords = (formData.comments || "").trim().split(/\s+/).filter(Boolean);
        if (words.length > currentWords.length) return;
      }
    }

    if (id === 'purpose' && value !== 'Hire') {
      setFormData((prev: any) => ({
        ...prev,
        purpose: value,
        tripRef: '',
        isShortHire: false,
        tripStartMeter: '',
        tripEndMeter: '',
        accStartDate: '',
        accStartTime: '',
        accEndDate: '',
        accEndTime: '',
        accVehicleType: '',
        accNoOfPax: '',
        accPickupStreet: '',
        accDropoffStreet: '',
        accJourneyType: '',
        tripPrice: '',
        pkgBalanceMileage: '',
        drvComms: '',
        scDueAmount: 0
      }));
      return;
    }

    setFormData((prev: any) => ({ ...prev, [id]: value }));

    // Auto-calcs
    if (['fuelCost', 'firstFuelCost', 'secondFuelCost', 'tripPrice', 'drvComms', 'repairCost', 'paymentType', 'firstPaymentType', 'secondPaymentType', 'purpose'].includes(id)) {
      // Calc scDueAmount = Final price - deductible fuel (Hire cash only) - repair cost - driver salary (for Hire purpose only)
      setFormData((prev: any) => {
        const isSecond = fuelSubmitCount === 1;
        const pType1 = String(prev.firstPaymentType || (!isSecond ? prev.paymentType : '') || '').trim().toLowerCase();
        const cost1 = Number(prev.firstFuelCost || (!isSecond ? prev.fuelCost : 0)) || 0;
        const fuel1 = (pType1 === 'hire cash') ? cost1 : 0;

        const pType2 = String(prev.secondPaymentType || (isSecond ? prev.paymentType : '') || '').trim().toLowerCase();
        const cost2 = Number(prev.secondFuelCost || (isSecond ? prev.fuelCost : 0)) || 0;
        const fuel2 = (pType2 === 'hire cash') ? cost2 : 0;

        const repair = Number(prev.repairCost) || 0;
        const tripPrice = Number((prev.tripPrice || '').toString().replace(/[^\d.]/g, '')) || 0;
        const salary = Number(prev.drvComms) || 0;
        const isHire = prev.purpose === 'Hire';
        const due = isHire ? Math.round(tripPrice - fuel1 - fuel2 - repair - salary) : 0;
        return { ...prev, scDueAmount: due };
      });
    }

    if (['garageEndMeter', 'garageStartMeter', 'tripStartMeter', 'tripEndMeter'].includes(id)) {
      setFormData((prev: any) => {
        const gStartStr = id === 'garageStartMeter' ? value : prev.garageStartMeter;
        const gEndStr = id === 'garageEndMeter' ? value : prev.garageEndMeter;
        const tStartStr = id === 'tripStartMeter' ? value : prev.tripStartMeter;
        const tEndStr = id === 'tripEndMeter' ? value : prev.tripEndMeter;
        const gStart = Number(gStartStr);
        const gEnd = Number(gEndStr);
        const tStart = Number(tStartStr);
        const tEnd = Number(tEndStr);
        return {
          ...prev,
          startLossMileage: prev.purpose === 'Hire' && tStartStr !== '' && gStartStr !== '' ? tStart - gStart : '',
          endLossMileage: prev.purpose === 'Hire' && gEndStr !== '' && tEndStr !== '' ? gEnd - tEnd : '',
        };
      });
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, files: selectedFiles } = e.target;
    if (selectedFiles && selectedFiles.length > 0) {
      if (id === 'repairReceipt') {
        // Append files for repairReceipt instead of overwriting
        setFiles((prev: any) => ({
          ...prev,
          [id]: [...(Array.isArray(prev[id]) ? prev[id] : []), ...Array.from(selectedFiles)]
        }));
      } else {
        setFiles((prev: any) => ({ ...prev, [id]: selectedFiles[0] }));
      }
    }
  };

  const removeFile = (id: string, index: number) => {
    setFiles((prev: any) => ({
      ...prev,
      [id]: Array.isArray(prev[id]) ? prev[id].filter((_: any, i: number) => i !== index) : null
    }));
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (debouncedSearch !== accountSearch) {
        setDebouncedSearch(accountSearch);
        setAdminPage(1); // Reset to first page on search
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [accountSearch, debouncedSearch]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = (event) => {
        const img = new Image();
        img.src = event.target?.result as string;
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 800;
          const MAX_HEIGHT = 800;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height = Math.round((height *= MAX_WIDTH / width));
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width = Math.round((width *= MAX_HEIGHT / height));
              height = MAX_HEIGHT;
            }
          }

          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx?.drawImage(img, 0, 0, width, height);

          // Compress with 0.5 quality
          const dataUrl = canvas.toDataURL('image/jpeg', 0.5);
          resolve(dataUrl);
        };
        img.onerror = (err) => reject(err);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmit = async () => {
    if (loading || isSubmittingRef.current) return;

    // Validation
    if (stage === 'new') {
      if (!formData.vehicle || !formData.purpose || !formData.garageStartMeter || !files.garageStartImage) {
        setAlert({ type: 'error', message: 'Please fill all required fields (Vehicle, Purpose, Start KM, and Start Image).' });
        return;
      }
      if (formData.purpose === 'Hire' && !formData.tripRef) {
        setAlert({ type: 'error', message: 'Please select a Trip Reference for Hire records.' });
        return;
      }
    } else {
      // Update stage validation
      if (!formData.garageEndMeter || !files.garageEndImage) {
        setAlert({ type: 'error', message: 'Please enter Garage End KM and upload the End Image.' });
        return;
      }

      if (formData.purpose === 'Hire') {
        if (formData.isShortHire) {
          if (
            formData.tripStartMeter === '' || formData.tripStartMeter === null || formData.tripStartMeter === undefined ||
            formData.tripEndMeter === '' || formData.tripEndMeter === null || formData.tripEndMeter === undefined
          ) {
            setAlert({ type: 'error', message: 'Please enter Trip Start Meter and Trip End Meter for Short Hire.' });
            return;
          }
          if (
            formData.tripPrice === '' || formData.tripPrice === null || formData.tripPrice === undefined ||
            formData.drvComms === '' || formData.drvComms === null || formData.drvComms === undefined
          ) {
            setShowRefreshPopup(true);
            return;
          }
        } else if (
          formData.tripStartMeter === '' || formData.tripStartMeter === null || formData.tripStartMeter === undefined ||
          formData.tripEndMeter === '' || formData.tripEndMeter === null || formData.tripEndMeter === undefined ||
          formData.tripPrice === '' || formData.tripPrice === null || formData.tripPrice === undefined ||
          formData.drvComms === '' || formData.drvComms === null || formData.drvComms === undefined
        ) {
          setShowRefreshPopup(true);
          return;
        }
      }

      if (formData.purpose === 'Repair') {
        if (!files.repairReceipt || (Array.isArray(files.repairReceipt) && files.repairReceipt.length === 0)) {
          setAlert({ type: 'error', message: 'Please upload the repair bill before submitting.' });
          return;
        }
      }
    }

    isSubmittingRef.current = true;
    setLoading(true);
    setAlert({ type: 'warning', message: 'Submitting record, please hold on...' });

    try {
      const now = new Date();
      const endTs = now.toLocaleString('sv-SE').replace('T', ' ');

      let uploadFiles: any[] = [];
      let actualRef = currentRef;

      if (stage === 'new') {
        setAlert({ type: 'warning', message: 'Creating record and uploading data...' });
        const fileData = await fileToBase64(files.garageStartImage!);
        // We use TBD so the backend can replace it with the generated FR number
        uploadFiles.push({ name: `TBD Garage Start`, dataUrl: fileData });
        if (files.tripStartMeterImage) {
          uploadFiles.push({ name: `TBD_TripStartMeter`, dataUrl: await fileToBase64(files.tripStartMeterImage) });
        }
        if (files.tripEndMeterImage) {
          uploadFiles.push({ name: `TBD_TripEndMeter`, dataUrl: await fileToBase64(files.tripEndMeterImage) });
        }

        const locationUrl = await captureLocation();
        let array: any[] = new Array(30).fill('');
        array[0] = user[0]; // Driver
        array[1] = formData.vehicle;
        array[2] = formData.purpose;
        array[3] = formData.garageStartMeter;

        if (formData.purpose === 'Hire') {
          array[9] = formData.tripRef;
          if (formData.tripStartMeter !== '' && formData.tripStartMeter !== undefined) array[12] = formData.tripStartMeter;
          if (formData.tripEndMeter !== '' && formData.tripEndMeter !== undefined) array[13] = formData.tripEndMeter;
          if (formData.tripStartMeter !== '' && formData.garageStartMeter !== '') {
            array[15] = Number(formData.tripStartMeter) - Number(formData.garageStartMeter);
          }
        }
        if (formData.purpose === 'Repair') array[8] = formData.repairCost;
        if (formData.purpose === 'Fuel') array[6] = formData.fuelCost;

        // Capture Start Location at index 26
        array[26] = locationUrl;
        if (formData.purpose === 'Fuel' || formData.fuelCost) {
          array[29] = formData.paymentType || 'Office card';
        } else {
          array[29] = '';
        }

        const createRes = await fetch('/api/fleet/create-record', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ timestamp: endTs, drvId: user[0], array, files: uploadFiles }),
        });
        const createData = await safeJson(createRes);
        if (createData.error) throw new Error(createData.error);

        actualRef = createData.reference;
        setCurrentRef(actualRef);
        if (formData.purpose === 'Hire' && formData.tripRef) {
          const usedRef = formData.tripRef;
          setTripRefs(prev => (prev || []).filter((t: any) => (t.ref || t) !== usedRef));
        }
      } else {
        // Stage update
        if (files.fuelReceipt && !isFuelSubmitted) uploadFiles.push({ name: `${currentRef}_FuelReceipt`, dataUrl: await fileToBase64(files.fuelReceipt) });
        if (files.fuelStationMeterImage && !isFuelSubmitted) uploadFiles.push({ name: `${currentRef}_FuelStationMeter`, dataUrl: await fileToBase64(files.fuelStationMeterImage) });
        if (files.garageEndImage) uploadFiles.push({ name: `${currentRef}_GarageEnd`, dataUrl: await fileToBase64(files.garageEndImage) });
        if (formData.purpose === 'Pick Me' && files.pickMeScreenshot) uploadFiles.push({ name: `${currentRef}_PickMeScreenshot`, dataUrl: await fileToBase64(files.pickMeScreenshot) });
        if (files.tripStartMeterImage) uploadFiles.push({ name: `${currentRef}_TripStartMeter`, dataUrl: await fileToBase64(files.tripStartMeterImage) });
        if (files.tripEndMeterImage) uploadFiles.push({ name: `${currentRef}_TripEndMeter`, dataUrl: await fileToBase64(files.tripEndMeterImage) });
        if (files.repairReceipt) {
          const repairFiles = Array.isArray(files.repairReceipt) ? files.repairReceipt : [files.repairReceipt];
          for (let i = 0; i < repairFiles.length; i++) {
            uploadFiles.push({
              name: `${currentRef}_Repair_${Date.now()}_${i + 1}`,
              dataUrl: await fileToBase64(repairFiles[i] as File)
            });
          }
        }

        // Calculate Total Mileage
        const totalMileage = Number(formData.garageEndMeter) - Number(formData.garageStartMeter);

        let array: any[] = new Array(32).fill('');
        array[0] = user[0];
        array[1] = formData.vehicle;
        array[2] = formData.purpose;
        array[3] = formData.garageStartMeter;
        array[4] = endTs;
        array[5] = formData.garageEndMeter;
        let finalComments = formData.comments ? formData.comments.trim() : '';
        let fuelDetails = [];
        const meterToAppend = formData.firstFuelMeter || formData.fuelStationMeter;
        const litersToAppend = formData.firstFuelLiters || formData.fuelLiterCount;

        if (meterToAppend) fuelDetails.push(`Meter: ${meterToAppend} KM`);
        if (litersToAppend) fuelDetails.push(`Liters: ${litersToAppend}`);

        if (fuelDetails.length > 0) {
          finalComments += (finalComments ? ' ' : '') + `(Fuel - ${fuelDetails.join(', ')})`;
        }

        if (fuelSubmitCount >= 1) {
          array[6] = formData.firstFuelCost || (fuelSubmitCount === 1 ? formData.fuelCost : '');
          array[7] = finalComments;
          array[21] = formData.secondFuelCost || (fuelSubmitCount === 2 ? formData.fuelCost : '');
          array[22] = formData.secondFuelMeter || (fuelSubmitCount === 2 ? formData.fuelStationMeter : '');
          array[23] = formData.secondFuelLiters || (fuelSubmitCount === 2 ? formData.fuelLiterCount : '');
        } else {
          array[6] = formData.fuelCost;
          array[7] = finalComments;
        }
        array[8] = formData.repairCost || '';
        array[9] = formData.tripRef || '';
        array[10] = formData.scDueAmount || '';
        array[11] = formData.drvComms || '';
        array[12] = formData.tripStartMeter || '';
        array[13] = formData.tripEndMeter || '';
        array[14] = formData.pkgBalanceMileage || '';
        array[15] = formData.purpose === 'Hire'
          ? (formData.startLossMileage !== '' && formData.startLossMileage !== undefined
            ? formData.startLossMileage
            : (formData.tripStartMeter !== '' && formData.garageStartMeter !== '' ? Number(formData.tripStartMeter) - Number(formData.garageStartMeter) : ''))
          : '';
        array[16] = formData.purpose === 'Hire'
          ? (formData.endLossMileage !== '' && formData.endLossMileage !== undefined
            ? formData.endLossMileage
            : (formData.garageEndMeter !== '' && formData.tripEndMeter !== '' ? Number(formData.garageEndMeter) - Number(formData.tripEndMeter) : ''))
          : '';
        array[17] = formData.folderUrl || '';
        array[18] = formData.folderId || '';
        array[19] = totalMileage || '';
        array[20] = formData.purpose === 'Pick Me' ? (formData.pickMeIncome || formData.tripPrice || '') : (formData.tripPrice || '');
        array[32] = formData.repairStationMeter || '';
        if (formData.firstFuelLocation) array[28] = formData.firstFuelLocation;
        if (formData.secondFuelLocation) array[30] = formData.secondFuelLocation;
        if (formData.secondPaymentType) array[31] = formData.secondPaymentType;

        if (isFuelSubmitted || formData.fuelCost || fuelSubmitCount >= 1 || formData.firstFuelCost) {
          array[29] = formData.firstPaymentType || formData.paymentType || 'Office card';
        } else {
          array[29] = '';
        }

        const endLocationUrl = await captureLocation();
        // Capture End Location at index 27
        array[27] = endLocationUrl;

        await fetch('/api/fleet/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stage: 'end', ref: currentRef, array, files: uploadFiles }),
        });
      }

      setAlert({ type: 'success', message: 'Record successfully updated!' });
      setTimeout(() => {
        setStage('dashboard');
        setAlert(null);
        setFormData({
          vehicle: '', purpose: '', garageStartMeter: '', garageEndMeter: '', tripRef: '', isShortHire: false,
          tripStartMeter: '', tripEndMeter: '', fuelCost: '', repairCost: '', comments: '',
          scDueAmount: '', drvComms: '', startLossMileage: '', endLossMileage: '', pkgBalanceMileage: '', fuelStationMeter: '', fuelLiterCount: '',
        });
        setFiles({ garageStartImage: null, garageEndImage: null, fuelReceipt: null, repairReceipt: null, fuelStationMeterImage: null, tripStartMeterImage: null, tripEndMeterImage: null, pickMeScreenshot: null });
        setIsFuelSubmitted(false);
        setIsTripStartSubmitted(false);
        setIsTripEndSubmitted(false);
        if (user && user[0]) {
          fetchInitialData(user[0]);
        }
        setLoading(false);
        isSubmittingRef.current = false;
      }, 3000);
    } catch (err) {
      setAlert({ type: 'error', message: 'Submission failed' });
      setLoading(false);
      isSubmittingRef.current = false;
    }
  };

  if (showSplash) {
    return (
      <div className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-[#f4f7fb]">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="relative w-64 h-64 sm:w-80 sm:h-80 mb-12"
        >
          <img
            src="/logo.jpg"
            alt="Fleet App Splash"
            className="w-full h-full object-contain drop-shadow-2xl rounded-[2.5rem]"
          />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="flex flex-col items-center gap-4"
        >
          <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
          <h2 className="text-sm sm:text-base font-black text-slate-800 tracking-[0.4em] uppercase">YSM Fleet</h2>
        </motion.div>
      </div>
    );
  }

  const getDailyReportRows = () => {
    const nowMs = Date.now();
    const fleetRows = reportFleetData?.tables?.fleetData || [];
    const drvNamesMap = reportFleetData?.driverNames || adminData?.driverNames || {};

    return fleetRows
      .reduce((acc: any[], t: any) => {
        const purposeStr = String(t.purpose || t.values?.[5] || '').trim();
        if (purposeStr !== 'Hire') return acc;

        const statusStr = String(t.values?.[0] || t.status || '').toLowerCase();
        if (statusStr.includes('cancel')) return acc;

        if (dailyReportPaymentFilter === 'Credit' && !t.isCreditHire) return acc;
        if (dailyReportPaymentFilter === 'Cash' && t.isCreditHire) return acc;

        const lakEndTime = String(t.lakEndTime || '').trim();
        const lakEndNorm = lakEndTime.slice(0, 16);
        if (!/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}$/.test(lakEndNorm)) return acc;

        const [lakDate, lakTime] = lakEndNorm.split(/\s+/);
        const lakEndMs = new Date(`${lakDate}T${lakTime}:00+05:30`).getTime();
        if (isNaN(lakEndMs) || lakEndMs >= nowMs) return acc;
        if (reportStartDate && lakDate < reportStartDate) return acc;
        if (reportEndDate && lakDate > reportEndDate) return acc;

        const tripRefKey = String(t.rf || t.values?.[1] || '').trim().toUpperCase();
        const tripBookingKey = String(t.values?.[12] || '').trim().toUpperCase();
        const matchedPayment =
          (tripRefKey && paymentMap.get(tripRefKey)) ||
          (tripBookingKey && paymentMap.get(tripBookingKey)) ||
          null;

        const effectiveStatus = matchedPayment?.status || t.paymentStatus || '';
        const paymentDisplay =
          effectiveStatus === 'Approved'
            ? 'Paid'
            : effectiveStatus === 'Rejected'
            ? 'Rejected'
            : effectiveStatus === 'Submitted'
            ? 'Submitted'
            : t.isCreditHire
            ? 'Credit Hire'
            : 'Not Paid';

        const drvId = String(t.driver || t.values?.[3] || '').trim();
        const driverName = drvNamesMap[drvId] || drvNamesMap[drvId.toUpperCase()] || drvId || '-';

        const rawFinalPrice =
          t.values?.[23] !== undefined && t.values?.[23] !== null && String(t.values[23]).trim() !== ''
            ? t.values[23]
            : matchedPayment?.finalPrice ?? '';
        const cleanPriceNum = Number(String(rawFinalPrice).replace(/[^\d.-]/g, ''));
        const hasFinalPrice = String(rawFinalPrice).trim() !== '' && !isNaN(cleanPriceNum);

        const rawReceiptVal = matchedPayment?.receiptValue ?? t.paymentValue ?? '';
        const receiptNum = Number(rawReceiptVal);
        const hasReceiptVal =
          Boolean(matchedPayment || t.paymentStatus) &&
          rawReceiptVal !== '' &&
          rawReceiptVal !== null &&
          rawReceiptVal !== undefined &&
          !isNaN(receiptNum) &&
          receiptNum > 0;

        acc.push({
          rf: t.rf || t.values?.[1] || '',
          tripRef: String(t.values?.[12] || '').trim() || '-',
          vehicle: String(t.vehicle || t.values?.[4] || '-').trim(),
          driverName,
          lakEndTime: lakEndNorm,
          paymentStatus: paymentDisplay,
          finalPrice: hasFinalPrice ? cleanPriceNum : null,
          receiptValue: hasReceiptVal ? receiptNum : null,
        });
        return acc;
      }, [])
      .sort((a: any, b: any) => String(b.lakEndTime).localeCompare(String(a.lakEndTime)));
  };

  const generateDailyReportCSV = () => {
    const rows = getDailyReportRows();
    if (rows.length === 0) {
      setAlert({ type: 'error', message: 'No hires found for the selected date range.' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }
    const headers = ['Trip Reference', 'Vehicle', 'Driver Name', 'Lak End Time', 'Payment Status', 'Final Price', 'Receipt Value'];
    const csvRows = [
      headers.join(','),
      ...rows.map((r: any) =>
        [
          r.tripRef,
          r.vehicle,
          r.driverName,
          r.lakEndTime,
          r.paymentStatus,
          r.finalPrice !== null ? r.finalPrice : '-',
          r.receiptValue !== null ? r.receiptValue : '-',
        ]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      ),
    ];
    const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `Daily_Report_${reportStartDate || 'all'}_to_${reportEndDate || 'all'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setAlert({ type: 'success', message: 'Daily Report CSV downloaded!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const generateCreditReportCSV = () => {
    const completedBookings = (reportLakMobileData || []).filter((b: any) => {
      const s = String(b.status || '').toUpperCase();
      if (s !== 'PAYMENT_COMPLETE' && s !== 'COMPLETED') return false;
      const endTimeVal = b.estimatedCompletedAt || b.completedAt;
      if (!endTimeVal) return false;
      const endDateStr = String(endTimeVal).split('T')[0].split(' ')[0].trim();
      if (reportStartDate && endDateStr < reportStartDate) return false;
      if (reportEndDate && endDateStr > reportEndDate) return false;
      return true;
    });

    if (completedBookings.length === 0) {
      setAlert({ type: 'error', message: 'No completed Lak Mobile fleet bookings available to generate report.' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    // Headers
    const headers = [
      "", "*CreditMemoNo", "*Customer", "*CreditMemoDate", "Location",
      "Memo", "Item(Product/Service)", "ItemDescription", "ItemQuantity",
      "ItemRate", "*ItemAmount", "Service Date"
    ];

    let csvContent = headers.join(",") + "\n";

    const formatLakDateTime = (dt?: string | null) => {
      if (!dt) return '';
      try {
        const parts = String(dt).split('T');
        if (parts.length === 2) {
          return `${parts[0]} ${parts[1].substring(0, 5)}`;
        }
        return String(dt);
      } catch {
        return String(dt);
      }
    };

    completedBookings.forEach((b: any) => {
      const tripRef = b.id ?? '';
      const endTimestamp = formatLakDateTime(b.estimatedCompletedAt || b.completedAt);
      const description = b.pickDropBrief || '';

      let fleetFinalPrice: number | null =
        b.fleetFinalPrice !== undefined && b.fleetFinalPrice !== null && !isNaN(Number(b.fleetFinalPrice))
          ? Number(b.fleetFinalPrice)
          : null;
      if (fleetFinalPrice === null) {
        const fleetList = reportFleetData?.tables?.fleetData || adminData?.tables?.fleetData || [];
        const fleetMatch = fleetList.find(
          (t: any) =>
            !String(t.values?.[0] || t.status || '').toLowerCase().includes('cancel') &&
            String(t.values?.[12] || '').trim() === String(tripRef).trim()
        );
        if (fleetMatch) {
          const rawPrice = String(fleetMatch.values?.[23] ?? fleetMatch.finalPrice ?? '').replace(/[^\d.-]/g, '').trim();
          const parsed = parseFloat(rawPrice);
          if (rawPrice !== '' && !isNaN(parsed)) {
            fleetFinalPrice = parsed;
          }
        }
      }

      let incVal = 0;
      if (b.increment !== null && b.increment !== undefined && String(b.increment).trim() !== '' && String(b.increment).trim() !== '—') {
        const parsedInc = Number(b.increment);
        if (!isNaN(parsedInc)) {
          incVal = Math.abs(parsedInc) > 0 && Math.abs(parsedInc) < 1 ? parsedInc * 100 : parsedInc;
        }
      }
      const cabCommPercent = 10 + incVal;
      let itemAmount = '';
      if (fleetFinalPrice !== null) {
        const calc = fleetFinalPrice * (cabCommPercent / 100);
        itemAmount = Number.isInteger(calc) ? String(calc) : String(Math.round(calc * 100) / 100);
      }

      const row = [
        tripRef,
        tripRef ? `C${tripRef}` : "",
        "Senu Cabs and Tours",
        endTimestamp,
        "",
        "",
        "CAB COMMISSION",
        description,
        "",
        "",
        itemAmount,
        ""
      ];
      csvContent += row.map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Credit_Report_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setAlert({ type: 'success', message: 'Report generated and downloaded successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const generateInvoiceReportCSV = () => {
    const completedBookings = (reportLakMobileData || []).filter((b: any) => {
      const s = String(b.status || '').toUpperCase();
      if (s !== 'PAYMENT_COMPLETE' && s !== 'COMPLETED') return false;
      const endTimeVal = b.estimatedCompletedAt || b.completedAt;
      if (!endTimeVal) return false;
      const endDateStr = String(endTimeVal).split('T')[0].split(' ')[0].trim();
      if (reportStartDate && endDateStr < reportStartDate) return false;
      if (reportEndDate && endDateStr > reportEndDate) return false;
      return true;
    });

    if (completedBookings.length === 0) {
      setAlert({ type: 'error', message: 'No Lak Mobile fleet booking data available to generate report.' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    // Headers
    const headers = [
      "*InvoiceNo", "*Customer", "*InvoiceDate", "*DueDate", "Terms",
      "Location", "Memo", "Item(Product/Service)", "ItemDescription",
      "ItemQuantity", "ItemRate", "*ItemAmount", "DRIVER COMM"
    ];

    let csvContent = headers.join(",") + "\n";

    const formatLakDateTime = (dt?: string | null) => {
      if (!dt) return '';
      try {
        const parts = String(dt).split('T');
        if (parts.length === 2) {
          return `${parts[0]} ${parts[1].substring(0, 5)}`;
        }
        return String(dt);
      } catch {
        return String(dt);
      }
    };

    completedBookings.forEach((b: any) => {
      const invoiceNo = b.id ?? '';
      const driverCode = String(b.driverId || b.driver?.userId || '').trim();
      const driverName =
        b.fleetDriverName ||
        reportFleetData?.driverNames?.[driverCode] ||
        reportFleetData?.driverNames?.[driverCode.toUpperCase()] ||
        adminData?.driverNames?.[driverCode] ||
        adminData?.driverNames?.[driverCode.toUpperCase()] ||
        b.driver?.name ||
        driverCode;

      const isCredit =
        String(b.paymentType || '').toUpperCase() === 'CP' ||
        String(b.settlementType || '').toUpperCase() === 'CREDIT' ||
        Boolean(b.isCorporate);

      const customerName = isCredit
        ? 'Senu Cabs and Tours'
        : (driverName ? `${driverName} - Cash` : '- Cash');

      const endTimestamp = formatLakDateTime(b.estimatedCompletedAt || b.completedAt);
      const vehicleNum = b.vehiclePlate || b.vehicle?.plateNo || '';

      let itemAmount =
        b.fleetFinalPrice !== undefined && b.fleetFinalPrice !== null
          ? String(b.fleetFinalPrice)
          : '';
      let driverComm = b.fleetDrvComm || '';
      if (!itemAmount || !driverComm) {
        const fleetList = reportFleetData?.tables?.fleetData || adminData?.tables?.fleetData || [];
        const fleetMatch = fleetList.find(
          (t: any) =>
            !String(t.values?.[0] || t.status || '').toLowerCase().includes('cancel') &&
            String(t.values?.[12] || '').trim() === String(invoiceNo).trim()
        );
        if (fleetMatch) {
          if (!itemAmount) {
            const rawPrice = String(fleetMatch.values?.[23] ?? fleetMatch.finalPrice ?? '').replace(/Rs\.?\s*/gi, '').trim();
            if (rawPrice) itemAmount = rawPrice;
          }
          if (!driverComm) {
            driverComm = String(fleetMatch.values?.[14] || '').replace(/Rs\.?\s*/gi, '').trim();
          }
        }
      }

      const row = [
        invoiceNo,
        customerName,
        endTimestamp,
        endTimestamp,
        "",
        "",
        "",
        vehicleNum,
        "",
        "",
        "",
        itemAmount,
        driverComm
      ];
      csvContent += row.map(val => `"${String(val ?? '').replace(/"/g, '""')}"`).join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Invoice_Report_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setAlert({ type: 'success', message: 'Invoice Report generated successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const generateRecentTripsCSV = () => {
    if (!adminData?.tables?.fleetData) {
      setAlert({ type: 'error', message: 'No fleet data available to generate report.' });
      setTimeout(() => setAlert(null), 3000);
      return;
    }

    const headers = [
      "FR", "Date", "Vehicle", "Driver Code", "Trip Ref", "Payment Type", "SC Due Amount", "Hire Income"
    ];
    let csvContent = headers.join(",") + "\n";

    const parseDateToLocalMs = (dateStr: string | undefined): number => {
      if (!dateStr) return 0;
      const raw = String(dateStr).split(' ')[0].trim();
      if (!raw) return 0;
      if (raw.includes('-')) {
        const parts = raw.split('-');
        if (parts.length === 3) {
          if (parts[0].length === 4) return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
          if (parts[2].length === 4) return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
        }
      }
      if (raw.includes('/')) {
        const parts = raw.split('/');
        if (parts.length === 3) {
          if (parts[0].length === 4) return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
          if (parts[2].length === 4) return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
        }
      }
      const d = new Date(raw);
      if (!isNaN(d.getTime())) return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      return 0;
    };

    const startMs = reportStartDate ? parseDateToLocalMs(reportStartDate) : 0;
    const endMs = reportEndDate ? parseDateToLocalMs(reportEndDate) + 86399999 : Infinity;

    const records = (reportFleetData?.tables?.fleetData || adminData?.tables?.fleetData || []).filter((t: any) => {
      const statusStr = String(t.values[0] || '').toLowerCase();
      if (statusStr.includes('cancel')) return false;
      const purposeStr = String(t.purpose || t.values[5] || '');
      if (purposeStr !== 'Hire') return false;

      const paymentTypeStr = String(t.paymentType || 'cash').toLowerCase();
      if (recentTripsFilter !== 'All' && paymentTypeStr !== recentTripsFilter.toLowerCase()) return false;

      if (startMs || endMs !== Infinity) {
        const endDateVal = t.values?.[7] || t.tripEndDate || t.date;
        const recordMs = endDateVal ? parseDateToLocalMs(endDateVal) : 0;
        if (!recordMs || recordMs < startMs || recordMs > endMs) return false;
      }

      return true;
    });

    records.forEach((t: any) => {
      const fr = t.values[1] || '';
      const date = t.date ? String(t.date).split(',')[0] : 'N/A';
      const vehicle = t.values[4] || '';
      const driver = t.values[3] || '';
      const ref = t.values[12] || '';
      const pType = String(t.paymentType || 'cash');
      const pTypeCap = pType.charAt(0).toUpperCase() + pType.slice(1);

      const scDueStr = String(t.values[13] || '0').replace(/[^\d.-]/g, '');
      const scDue = Number(scDueStr) || 0;

      const hireIncomeStr = String(t.values[23] || t.finalPrice || '0').replace(/[^\d.-]/g, '');
      const hireIncome = Number(hireIncomeStr) || 0;

      const row = [fr, date, vehicle, driver, ref, pTypeCap, scDue, hireIncome];
      csvContent += row.map(val => `"${String(val || '').replace(/"/g, '""')}"`).join(",") + "\n";
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `Recent_Trips_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setAlert({ type: 'success', message: 'Recent Trips Report generated successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const renderAdminSidebarNav = (closeOnSelect: boolean, isCollapsed = false) => {
    const navItems = [
      { id: 'app-view', label: 'App View', icon: Home },
      { id: 'overview', label: 'Overview', icon: Activity },
      { id: 'trips', label: 'Income Summary', icon: History },
      { id: 'rankings', label: 'Rankings', icon: Users },
      { id: 'fleet', label: 'Fleet Data', icon: Database },
      {
        id: 'messages',
        label: 'Messages',
        icon: MessageSquare,
        badge: messagesData?.messages?.some(
          (m: any) => !m.isRead && !(m.sender === 'Admin' || (!m.sender && !m.driverName && !m.phoneNumber))
        ),
      },
      { id: 'accounts', label: 'Account Sheet', icon: IdCard },
      { id: 'lak-mobile', label: 'Lak Mobile', icon: Car },
      { id: 'driver-manage', label: 'Driver Manage', icon: Users },
      { id: 'commission', label: 'Vehicle & Commissions', icon: Activity },
      { id: 'report', label: 'Reports', icon: ClipboardCheck },
      { id: 'salary', label: 'Salary', icon: Wallet },
      ...(isVD0001User ? [{ id: 'owners', label: 'Fleet Owners', icon: ShieldCheck }] : []),
    ];

    const reportCategories: Array<{
      value: 'Credit' | 'Invoice' | 'Recent Trips' | 'Tank wise fuel analyzing' | 'Daily Report';
      label: string;
    }> = [
      { value: 'Credit', label: 'Credit Report' },
      { value: 'Invoice', label: 'Invoice Report' },
      { value: 'Recent Trips', label: 'Recent Trips' },
      { value: 'Tank wise fuel analyzing', label: 'Tank wise fuel analyzing' },
      { value: 'Daily Report', label: 'Daily Report' },
    ];

    return (
      <div className="space-y-0.5">
        {navItems.map((item) => {
          const ItemIcon = item.icon;
          const isActive = item.id === 'app-view' ? stage === 'dashboard' : (stage === 'admin' && adminTab === item.id);
          if (item.id === 'report') {
            const isExpanded = !isCollapsed && (showSidebarReportCategories || isActive);
            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    if (isCollapsed) {
                      setAdminSidebarCollapsed(false);
                      setShowSidebarReportCategories(true);
                    } else {
                      setShowSidebarReportCategories((prev) => !prev);
                    }
                  }}
                  className={cn(
                    "w-full flex items-center rounded-lg text-[11px] font-bold tracking-wide transition-all border cursor-pointer",
                    isCollapsed ? "justify-center p-1.5" : "justify-between px-2.5 py-1.5",
                    isActive
                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                      : "bg-transparent text-slate-300 hover:bg-white/5 hover:text-white border-transparent"
                  )}
                >
                  <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-2")}>
                    <ItemIcon className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-emerald-400" : "text-slate-400")} />
                    {!isCollapsed && <span>{item.label}</span>}
                  </div>
                  {!isCollapsed && <ChevronDown className={cn("w-3 h-3 transition-transform", isExpanded ? "rotate-180" : "")} />}
                </button>
                {isExpanded && (
                  <div className="pl-4 space-y-0.5">
                    {reportCategories.map((cat) => {
                      const isCatActive = isActive && reportCategory === cat.value;
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => {
                            if (cat.value === 'Daily Report') {
                              if (closeOnSelect) setShowAdminMobileMenu(false);
                              router.push('/dailyreport');
                              return;
                            }
                            setReportCategory(cat.value);
                            setAdminTab('report');
                            setStage('admin');
                            setShowSidebarReportCategories(true);
                            if (closeOnSelect) setShowAdminMobileMenu(false);
                          }}
                          className={cn(
                            "w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold tracking-wide transition-all border text-left cursor-pointer",
                            isCatActive
                              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                              : "bg-transparent text-slate-400 hover:text-white hover:bg-white/5 border-transparent"
                          )}
                        >
                          <span className={cn("w-1 h-1 rounded-full shrink-0", isCatActive ? "bg-emerald-400" : "bg-slate-600")} />
                          <span>{cat.label}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          }

          return (
            <button
              key={item.id}
              type="button"
              title={isCollapsed ? item.label : undefined}
              onClick={() => {
                if (item.id === 'app-view') {
                  setStage('dashboard');
                } else {
                  if (adminOriginUser) {
                    handleSwitchBackToAdmin();
                  }
                  setAdminTab(item.id as any);
                  setStage('admin');
                }
                if (closeOnSelect) setShowAdminMobileMenu(false);
              }}
              className={cn(
                "relative w-full flex items-center rounded-lg text-[11px] font-bold tracking-wide transition-all border cursor-pointer",
                isCollapsed ? "justify-center p-1.5" : "justify-between px-2.5 py-1.5",
                isActive
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                  : "bg-transparent text-slate-300 hover:bg-white/5 hover:text-white border-transparent"
              )}
            >
              <div className={cn("flex items-center", isCollapsed ? "justify-center" : "gap-2")}>
                <ItemIcon className={cn("w-3.5 h-3.5 shrink-0", isActive ? "text-emerald-400" : "text-slate-400")} />
                {!isCollapsed && <span>{item.label}</span>}
              </div>
              {item.badge && (
                <span
                  className={cn(
                    "w-2 h-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.8)]",
                    isCollapsed && "absolute top-1.5 right-1.5"
                  )}
                />
              )}
            </button>
          );
        })}
      </div>
    );
  };

  if (!user) return <LoginModal onLogin={(u, lvl) => { try { sessionStorage.setItem('fleetSessionUser', String(u?.[0] || '')); sessionStorage.removeItem('fleetAdminDataCache'); } catch {} setUserDriverLevel(String(lvl || '')); setUser(u); fetchInitialData(u[0], true); }} />;

  return (
    <>
      <AnimatePresence>
        {isSyncingAccounts && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-md flex flex-col items-center justify-center"
          >
            <div className="relative flex items-center justify-center mb-6">
              <svg className="w-32 h-32 transform -rotate-90 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)]" viewBox="0 0 36 36">
                <path
                  className="opacity-20 text-emerald-500"
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
                <path
                  className="text-emerald-500 transition-all duration-300 ease-out"
                  strokeDasharray={`${syncProgress}, 100`}
                  strokeWidth="3"
                  stroke="currentColor"
                  fill="none"
                  strokeLinecap="round"
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                />
              </svg>
              <span className="absolute text-2xl font-bold text-white">{syncProgress}%</span>
            </div>
            <h2 className="text-2xl font-black tracking-widest text-emerald-500 animate-pulse uppercase">Syncing Data</h2>
            <p className="text-slate-400 text-sm mt-3 font-medium text-center px-6">Please wait while your account details are updated...</p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Light Background Override for Non-Admin stages */}
      {stage !== 'admin' && (
        <div className="fixed inset-0 bg-[#f4f7f9] z-[-1] md:hidden" />
      )}

      <main className={cn("container mx-auto px-4 py-8", (stage === 'admin' || isAdminAppView) ? "max-w-full p-0 pb-0" : "max-w-xl", stage !== 'admin' && !isAdminAppView && "max-w-full md:max-w-xl p-0 md:p-4", isAdminAppView && "md:max-w-full md:p-0")}>
        {/* Desktop Header (non-admin stages) */}
        {stage !== 'admin' && !isAdminAppView && (
        <div className="hidden md:flex flex-col md:flex-row md:items-center justify-between gap-4 mb-10">
          <div className="flex items-center gap-3">
            <img src="/logo.jpg" alt="Logo" className="h-12 w-auto object-contain rounded-md" />
            <h1 className="text-xl md:text-2xl font-black tracking-tight text-white uppercase">
              YSM FLEET MANAGEMENT
            </h1>
          </div>

        </div>
        )}

        {/* Refresh Popup Modal */}
        <AnimatePresence>
          {showRefreshPopup && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="glass-card p-8 w-full max-w-sm text-center space-y-6 border-rose-500/20"
              >
                <div className="w-20 h-20 rounded-full bg-rose-500/10 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-10 h-10 text-rose-500" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-black text-white">à¶¯à¶­à·Šà¶­ à¶ºà· à·€à¶­à·Š à¶šà· à¶½à·“à¶± à·€à·“à¶¸à·š à¶¯à·œà· à¶ºà¶šà·’</h3>
                  <p className="text-slate-400 text-sm">à·€à¶»à¶šà·Š App à¶‘à¶š Refresh à¶šà¶» à¶±à· à·€à¶­ à¶‹à¶­à·Šà·ƒà·„ à¶šà¶»à¶±à·Šà¶±</p>
                </div>
                <div className="flex gap-4">
                  <button
                    onClick={() => window.location.reload()}
                    className="flex-1 py-3 rounded-xl border border-rose-500/50 bg-rose-500/10 text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 transition-all font-bold text-sm"
                  >
                    REFRESH
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Admin Dashboard Burger Menu Modal */}
        {/* Admin Dashboard Burger Menu Left Drawer */}
        <AnimatePresence>
          {showAdminMobileMenu && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowAdminMobileMenu(false)}
                className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-sm cursor-pointer"
              />

              {/* Left Drawer Panel */}
              <motion.div
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 220 }}
                className="fixed top-0 left-0 bottom-0 z-[130] w-[85%] max-w-xs bg-slate-900 border-r border-emerald-500/20 p-5 shadow-2xl flex flex-col justify-between overflow-y-auto"
              >
                <div className="space-y-5">
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                        <Menu className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-white uppercase tracking-wider">ADMIN MENU</h3>
                        <p className="text-[10px] text-slate-400 font-medium">Select a dashboard module</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowAdminMobileMenu(false)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="max-h-[65vh] overflow-y-auto pr-1">
                    {renderAdminSidebarNav(true)}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-col gap-2 mt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setAlert(null);
                      setStage('dashboard');
                      setShowAdminMobileMenu(false);
                    }}
                    className="w-full py-3 px-4 rounded-xl text-xs font-bold uppercase tracking-wider bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white flex items-center justify-center gap-2 border border-red-500/20 transition-all"
                  >
                    <LogOut className="w-4 h-4" />
                    Exit Admin Control
                  </button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {/* Under Development Modal */}
        <AnimatePresence>
          {showDevPopup && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white p-6 sm:p-8 w-full max-w-sm text-center space-y-5 rounded-3xl shadow-2xl border border-slate-100"
              >
                <div className="w-16 h-16 rounded-2xl bg-amber-50 border border-amber-100 flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8 text-amber-500" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">COMING SOON</h3>
                  <p className="text-slate-500 text-xs font-bold leading-relaxed">This feature is still under development. Please check back later!</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDevPopup(false)}
                    className="w-full py-3 rounded-2xl bg-amber-500 text-white hover:bg-amber-600 transition-all font-extrabold text-xs uppercase tracking-wider shadow-sm cursor-pointer"
                  >
                    OKAY, GOT IT
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Logout Confirmation Modal */}
        <AnimatePresence>
          {showLogoutConfirm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white p-6 sm:p-8 w-full max-w-sm text-center space-y-5 rounded-3xl shadow-2xl border border-slate-100"
              >
                <div className="w-16 h-16 rounded-2xl bg-rose-50 border border-rose-100 flex items-center justify-center mx-auto">
                  <LogOut className="w-8 h-8 text-rose-500" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-lg font-black text-slate-800 uppercase tracking-tight">ARE YOU SURE?</h3>
                  <p className="text-slate-500 text-xs font-bold leading-relaxed">You will need to login again to access your fleet records.</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutConfirm(false)}
                    className="flex-1 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all font-extrabold text-xs uppercase tracking-wider shadow-sm cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    onClick={confirmLogout}
                    className="flex-1 py-3 rounded-2xl bg-rose-500 text-white hover:bg-rose-600 transition-all font-extrabold text-xs uppercase tracking-wider shadow-sm cursor-pointer"
                  >
                    YES, LOGOUT
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Notice Board Banner Manager Modal (Only for VD0001) */}
        <AnimatePresence>
          {showNoticeBoardModal && isVD0001User && (
            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="bg-white p-5 sm:p-6 w-full max-w-md rounded-3xl shadow-2xl border border-slate-100 space-y-4 max-h-[85vh] flex flex-col text-slate-800"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-2xl bg-emerald-50 border border-emerald-200/70 flex items-center justify-center text-emerald-600">
                      <ImageIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Notice Board Banners</h3>
                      <p className="text-[10px] font-semibold text-slate-400">Upload or delete notice board banners</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNoticeBoardModal(false);
                      setNewNoticeBannerFile(null);
                    }}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Upload New Banner Section */}
                <div className="p-3.5 rounded-2xl bg-emerald-50/50 border border-emerald-200/80 space-y-2.5">
                  <label className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider block">
                    Add New Banner
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setNewNoticeBannerFile(e.target.files[0]);
                      }
                    }}
                    className="w-full bg-white border border-emerald-200 rounded-xl p-2 text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-extrabold file:uppercase file:bg-emerald-600 file:text-white hover:file:bg-emerald-500 cursor-pointer"
                  />
                  <button
                    type="button"
                    disabled={!newNoticeBannerFile || uploadingNoticeBanner}
                    onClick={handleAddNoticeBanner}
                    className={cn(
                      "w-full py-2.5 rounded-xl font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all",
                      !newNoticeBannerFile || uploadingNoticeBanner
                        ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                        : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm cursor-pointer"
                    )}
                  >
                    {uploadingNoticeBanner ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Uploading...
                      </>
                    ) : (
                      <>
                        <Upload className="w-4 h-4" />
                        Upload Banner
                      </>
                    )}
                  </button>
                </div>

                {/* Active Banners List */}
                <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider">
                      Active Banners ({noticeBanners.length})
                    </span>
                  </div>

                  {noticeBanners.length === 0 ? (
                    <div className="py-8 text-center bg-slate-50 rounded-2xl border border-slate-100">
                      <p className="text-xs font-bold text-slate-400">No banners in Notice Board</p>
                    </div>
                  ) : (
                    noticeBanners.map((b: any, idx: number) => (
                      <div
                        key={b._id || idx}
                        className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-slate-50 border border-slate-200/80"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={b.imageUrl}
                            alt={b.title || `Banner ${idx + 1}`}
                            className="w-20 h-12 object-cover rounded-xl border border-slate-200 shrink-0 bg-white"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-800 truncate">
                              Banner {idx + 1}
                            </p>
                            <p className="text-[10px] text-slate-400 truncate">
                              {b.title || 'Notice Board'}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={deletingNoticeBannerId === b._id}
                          onClick={() => handleDeleteNoticeBanner(b._id)}
                          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/70 transition-colors shrink-0 cursor-pointer disabled:opacity-50"
                          title="Delete Banner"
                        >
                          {deletingNoticeBannerId === b._id ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Trash2 className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>


        {/* Staff Comment Modal */}
        <AnimatePresence>
          {showCommentModal && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white p-6 w-full max-w-md text-center space-y-5 rounded-3xl shadow-2xl border border-slate-100"
              >
                <div className="flex items-center gap-2.5 text-slate-800 font-extrabold text-sm mb-1 justify-center">
                  <MessageSquare className="w-5 h-5 text-[#18859c]" />
                  STAFF COMMENT
                </div>
                <p className="text-xs font-bold text-slate-500 mb-2">Enter or update the staff comment for this trip.</p>

                <textarea
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#18859c] transition-all resize-none font-medium shadow-inner"
                  placeholder="Enter staff comment here..."
                  rows={4}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                />

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowCommentModal(false)}
                    disabled={savingComment}
                    className="flex-1 py-3 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all font-extrabold text-xs uppercase tracking-wider shadow-sm cursor-pointer"
                  >
                    CANCEL
                  </button>
                  <button
                    onClick={handleSaveComment}
                    disabled={savingComment || commentText === commentTarget?.comment}
                    className="flex-1 py-3 rounded-2xl bg-[#18859c] hover:bg-[#157489] disabled:opacity-50 text-white transition-all font-extrabold text-xs uppercase tracking-wider shadow-sm flex justify-center items-center gap-2 cursor-pointer"
                  >
                    {savingComment ? <Loader2 className="w-4 h-4 animate-spin" /> : 'SAVE'}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Admin Web Shell for App View & its sub-pages (desktop only - mobile untouched) */}
        {isAdminAppView && (
          <div className={cn("hidden md:block", stage === 'dashboard' ? "min-h-screen" : "")}>
            <aside
              className={cn(
                "hidden lg:flex fixed top-0 left-0 bottom-0 z-[90] bg-slate-900 border-r border-white/10 flex-col justify-between transition-all duration-200",
                adminSidebarCollapsed ? "w-12" : "w-52"
              )}
            >
              <div className="flex flex-col flex-1 min-h-0">
                <div className={cn("h-11 border-b border-white/10 flex items-center shrink-0", adminSidebarCollapsed ? "justify-center px-1" : "justify-between px-3")}>
                  {!adminSidebarCollapsed && <span className="text-xs font-black text-white tracking-tight">Admin Portal</span>}
                  <button
                    type="button"
                    onClick={() => setAdminSidebarCollapsed((prev) => !prev)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title={adminSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                  >
                    {adminSidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className={cn("flex-1 overflow-y-auto custom-scrollbar", adminSidebarCollapsed ? "p-1.5" : "p-2")}>
                  {renderAdminSidebarNav(false, adminSidebarCollapsed)}
                </div>
              </div>

              <div className={cn("border-t border-white/10 shrink-0", adminSidebarCollapsed ? "p-1.5" : "p-2")}>
                <button
                  type="button"
                  title={adminSidebarCollapsed ? "Logout" : undefined}
                  onClick={handleLogout}
                  className={cn(
                    "w-full py-1.5 rounded-lg text-[11px] font-bold text-slate-300 hover:bg-red-500/15 hover:text-red-400 flex items-center transition-all cursor-pointer",
                    adminSidebarCollapsed ? "justify-center px-1.5" : "gap-2 px-2.5"
                  )}
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  {!adminSidebarCollapsed && <span>Logout</span>}
                </button>
              </div>
            </aside>

            <div className={cn("transition-all duration-200 flex flex-col", stage === 'dashboard' ? "min-h-screen" : "", adminSidebarCollapsed ? "lg:pl-12" : "lg:pl-52")}>
              <header className="sticky top-0 z-40 h-11 px-3 bg-slate-900/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowAdminMobileMenu(true)}
                    className="lg:hidden p-1.5 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-all cursor-pointer shrink-0"
                    title="Open Menu"
                  >
                    <Menu className="w-3.5 h-3.5" />
                  </button>
                  <img src="/logo.jpg" alt="Logo" className="h-6 w-auto object-contain rounded shrink-0" />
                  <h1 className="text-xs sm:text-sm font-black tracking-tight text-white uppercase truncate">
                    YSM FLEET MANAGEMENT
                  </h1>
                  <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300 shrink-0">
                    <Home className="w-3 h-3 text-emerald-400" />
                    {stage === 'dashboard'
                      ? 'App View'
                      : `App View • ${
                          stage === 'new' ? 'New Record'
                          : stage === 'update' ? 'Update Record'
                          : stage === 'last-trip' ? 'Last Trip'
                          : stage === 'salary' ? 'Salary'
                          : stage === 'bank-receipts' ? 'Bank Receipts'
                          : stage === 'driver-payment-list' ? 'Payment List'
                          : stage === 'contact-office' ? 'Contact Office'
                          : stage
                        }`}
                  </span>
                  {stage !== 'dashboard' && (
                    <button
                      type="button"
                      onClick={() => {
                        window.history.pushState({ stage: 'dashboard' }, '');
                        setStage('dashboard');
                      }}
                      className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold transition-colors cursor-pointer shrink-0"
                    >
                      <ChevronLeft className="w-3 h-3" />
                      <span>Back to App View</span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  {/* Admin-only Driver Code Account Switcher */}
                  <div className="flex items-center gap-1.5">
                    <select
                      value={Array.isArray(user) ? String(user[0] || '') : ''}
                      onChange={(e) => {
                        const code = e.target.value;
                        if (!code) return;
                        if (adminOriginUser && String(adminOriginUser[0]) === code) {
                          handleSwitchBackToAdmin();
                          return;
                        }
                        const switcherDrivers = (allDriversList.length > 0 ? allDriversList : (adminData?.driversList || [])).filter((d: any) => String(d.status || 'Active').trim().toLowerCase() === 'active');
                        const found = switcherDrivers.find((d: any) => String(d.username) === code);
                        if (found) {
                          handleSwitchToDriverAccount(found);
                        }
                      }}
                      className="bg-slate-800 border border-white/15 text-white text-[11px] font-bold rounded-lg px-2.5 py-1 outline-none focus:border-emerald-500 cursor-pointer max-w-[210px]"
                      title="Switch to Driver Fleet Account"
                    >
                      {(() => {
                        const switcherDrivers = (allDriversList.length > 0 ? allDriversList : (adminData?.driversList || [])).filter((d: any) => String(d.status || 'Active').trim().toLowerCase() === 'active');
                        return (
                          <>
                            {adminOriginUser && !switcherDrivers.some((d: any) => String(d.username) === String(adminOriginUser[0])) && (
                              <option value={String(adminOriginUser[0])}>
                                {adminOriginUser[0]} — {adminOriginUser[4] || 'Own Admin'} (Admin)
                              </option>
                            )}
                            {!switcherDrivers.some((d: any) => String(d.username) === String(user?.[0])) && user?.[0] && (
                              <option value={String(user[0])}>
                                {user[0]} — {user[4] || user[0]}
                              </option>
                            )}
                            {[...switcherDrivers]
                              .sort((a: any, b: any) => String(a.username || '').localeCompare(String(b.username || '')))
                              .map((d: any) => (
                                <option key={d.username} value={d.username}>
                                  {d.username} — {d.name || d.username}
                                </option>
                              ))}
                          </>
                        );
                      })()}
                    </select>
                    {adminOriginUser && (
                      <button
                        type="button"
                        onClick={handleSwitchBackToAdmin}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                        title={`Return to own admin account (${adminOriginUser[0]})`}
                      >
                        <RotateCw className="w-3 h-3" />
                        <span>Back to Own Account</span>
                      </button>
                    )}
                  </div>

                  <div className="hidden sm:block text-right leading-tight">
                    <p className="text-[11px] font-bold text-white">{(Array.isArray(user) ? (user[4] || user[0]) : 'Admin')}</p>
                    <p className="text-[9px] text-slate-400">@{(Array.isArray(user) ? user[0] : 'admin')}</p>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center uppercase shadow-sm">
                    {String(Array.isArray(user) ? (user[4] || user[0] || 'A') : 'A').charAt(0)}
                  </div>
                </div>
              </header>

              {stage === 'dashboard' && (
              <div className="p-4 lg:p-5 flex-1">
                <div className="max-w-6xl mx-auto space-y-4">
                  {/* Overview & Notice Board Row */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {/* Notice Board Card */}
                    {(() => {
                      const bannerCount = Math.max(1, noticeBanners.length);
                      const activeBannerIdx = bannerSlide % bannerCount;
                      const activeBanner = noticeBanners[activeBannerIdx] || null;
                      return (
                        <div className="glass-card p-3.5 flex flex-col justify-between space-y-2.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider">
                              <span className="w-6 h-6 rounded-full bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
                                <MessageSquare className="w-3.5 h-3.5" />
                              </span>
                              <span>Notice Board</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {inboxMessages.some((m: any) => !m.isRead) ? (
                                <span className="px-2 py-0.5 text-[9px] font-black bg-rose-500 text-white rounded-full uppercase tracking-wider animate-pulse">
                                  New Notice
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                              )}
                              {isVD0001User && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    fetchNoticeBanners();
                                    setShowNoticeBoardModal(true);
                                  }}
                                  className="px-2 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                                  title="Manage Notice Board Banners"
                                >
                                  <ImageIcon className="w-3.5 h-3.5" />
                                  <span>Manage Banners</span>
                                </button>
                              )}
                            </div>
                          </div>

                          {activeBanner ? (
                            <div
                              onClick={() => {
                                window.history.pushState({ stage: 'contact-office' }, '');
                                setStage('contact-office');
                              }}
                              className="rounded-xl overflow-hidden border border-white/10 group cursor-pointer bg-slate-950/40"
                            >
                              <img
                                src={activeBanner.imageUrl}
                                alt={activeBanner.title || "Notice Banner"}
                                className="w-full h-44 object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                              />
                            </div>
                          ) : (
                            <div className="h-44 rounded-xl bg-slate-950/40 border border-white/10 flex flex-col items-center justify-center text-slate-400 gap-1.5">
                              <MessageSquare className="w-6 h-6 text-slate-500" />
                              <span className="text-xs font-bold">No active notices</span>
                            </div>
                          )}

                          {noticeBanners.length > 1 && (
                            <div className="flex items-center justify-between pt-1 border-t border-white/10">
                              <div className="flex items-center gap-1.5">
                                {noticeBanners.map((_, sIdx) => (
                                  <button
                                    key={sIdx}
                                    onClick={() => setBannerSlide(sIdx)}
                                    className={cn(
                                      "h-1.5 rounded-full transition-all duration-300 cursor-pointer",
                                      activeBannerIdx === sIdx ? "w-5 bg-emerald-400" : "w-1.5 bg-white/20 hover:bg-white/40"
                                    )}
                                    aria-label={`Banner ${sIdx + 1}`}
                                  />
                                ))}
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  onClick={() => setIsBannerPaused(prev => !prev)}
                                  className={cn(
                                    "p-1 rounded-md transition-colors cursor-pointer",
                                    isBannerPaused
                                      ? "text-rose-400 bg-rose-500/15 border border-rose-500/30"
                                      : "text-slate-400 hover:text-white hover:bg-white/10"
                                  )}
                                  title={isBannerPaused ? "Resume Auto-Slide" : "Stop Auto-Slide"}
                                >
                                  {isBannerPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                                </button>
                                <button
                                  onClick={() => setBannerSlide(prev => (prev - 1 + bannerCount) % bannerCount)}
                                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => setBannerSlide(prev => (prev + 1) % bannerCount)}
                                  className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Current Month Overview Card */}
                    <div className="glass-card p-3.5 flex flex-col justify-between space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white font-bold text-xs uppercase tracking-wider">
                          <span className="w-6 h-6 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                            <TrendingUp className="w-3.5 h-3.5" />
                          </span>
                          <span>Current Month Overview</span>
                        </div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 flex-1">
                        {/* Salary Sum & Monthly Hires */}
                        <div className="bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl flex flex-col justify-between space-y-2">
                          <div>
                            <div className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                              <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                              Salary Sum
                            </div>
                            <div className="text-base font-black text-white mt-1 truncate" title={`Rs. ${dashMonthStats.totalSalary.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}>
                              {dashMonthStats.loading ? (
                                <Loader2 className="w-4 h-4 animate-spin text-emerald-400 inline" />
                              ) : (
                                `Rs. ${dashMonthStats.totalSalary.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
                              )}
                            </div>
                          </div>

                          <div className="pt-2 border-t border-emerald-500/20">
                            <div className="text-[10px] font-extrabold text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                              <Car className="w-3.5 h-3.5 text-emerald-400" />
                              Monthly Hires
                            </div>
                            <div className="text-base font-black text-white mt-1">
                              {dashMonthStats.loading ? (
                                <Loader2 className="w-4 h-4 animate-spin text-emerald-400 inline" />
                              ) : (
                                `${dashMonthStats.hireCount} Hires`
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Since July 1st Donut Chart */}
                        <div className="bg-slate-950/40 border border-white/10 p-3 rounded-xl flex flex-col justify-between relative overflow-hidden">
                          <div className="flex items-center justify-between">
                            <span className="text-[9px] font-extrabold text-slate-300 uppercase tracking-wider truncate" title="Since July 1st">
                              Since July 1st
                            </span>
                            <span className="text-[9px] font-black text-emerald-300 bg-emerald-500/15 px-1.5 py-0.5 rounded border border-emerald-500/30">
                              {dashMonthStats.totalSalarySinceJuly > 0
                                ? `${Math.round((dashMonthStats.totalSalary / dashMonthStats.totalSalarySinceJuly) * 100)}%`
                                : '100%'}
                            </span>
                          </div>

                          <div className="relative flex-1 flex items-center justify-center my-1">
                            {dashMonthStats.loading ? (
                              <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
                            ) : (
                              <div className="w-full h-20 relative flex items-center justify-center">
                                <ResponsiveContainer width="100%" height="100%">
                                  <PieChart>
                                    <Pie
                                      data={[
                                        { name: 'Current Month', value: Math.max(0, dashMonthStats.totalSalary) },
                                        { name: 'Prior Months (from July 1)', value: Math.max(0, dashMonthStats.totalSalarySinceJuly - dashMonthStats.totalSalary) }
                                      ]}
                                      cx="50%"
                                      cy="50%"
                                      innerRadius={20}
                                      outerRadius={32}
                                      paddingAngle={3}
                                      dataKey="value"
                                      stroke="none"
                                    >
                                      <Cell key="cell-curr" fill="#10b981" />
                                      <Cell key="cell-prev" fill="#334155" />
                                    </Pie>
                                    <RechartsTooltip
                                      formatter={(val: any) => [`Rs. ${Number(val).toLocaleString()}`, 'Salary']}
                                      contentStyle={{ fontSize: '10px', borderRadius: '8px', padding: '4px 8px', backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', color: '#fff' }}
                                    />
                                  </PieChart>
                                </ResponsiveContainer>
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                  <span className="text-[10px] font-black text-white leading-none">
                                    {dashMonthStats.totalSalarySinceJuly > 0
                                      ? `${Math.round((dashMonthStats.totalSalary / dashMonthStats.totalSalarySinceJuly) * 100)}%`
                                      : '100%'}
                                  </span>
                                </div>
                              </div>
                            )}
                          </div>

                          <div className="text-center pt-1.5 border-t border-white/10">
                            <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider truncate">Total Since July 1</div>
                            <div className="text-[11px] font-black text-white truncate" title={`Rs. ${dashMonthStats.totalSalarySinceJuly.toLocaleString()}`}>
                              Rs. {dashMonthStats.totalSalarySinceJuly.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Records Section */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-0.5">Records</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <button
                        onClick={handleNewRecord}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-emerald-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500 group-hover:text-white transition-all mb-2">
                          <Plus className="w-5 h-5 text-emerald-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">New Record</span>
                      </button>

                      <button
                        onClick={handleUpdateBtnClick}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-amber-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-amber-500/10 group-hover:bg-amber-500 group-hover:text-white transition-all mb-2">
                          <RotateCw className="w-5 h-5 text-amber-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Update Record</span>
                      </button>

                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'bank-receipts' }, '');
                          setStage('bank-receipts');
                          setBankReceiptForm({ reference: '', receiptValue: '', comments: '' });
                          setSelectedBankTripDetails(null);
                          setBankReceiptFile(null);
                          if (user && user[0]) {
                            fetch(`/api/fleet/bank-receipts?type=pending-refs&driverId=${user[0]}`)
                              .then(safeJson)
                              .then((d) => {
                                if (d && d.pendingRefs) setPendingFleetHireRefs(d.pendingRefs);
                              });
                          }
                        }}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-teal-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-teal-500/10 group-hover:bg-teal-500 group-hover:text-white transition-all mb-2">
                          <Landmark className="w-5 h-5 text-teal-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Bank Receipts</span>
                      </button>

                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'driver-payment-list' }, '');
                          setStage('driver-payment-list');
                          setDriverPaymentPage(1);
                        }}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-blue-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-blue-500/10 group-hover:bg-blue-500 group-hover:text-white transition-all mb-2">
                          <FileText className="w-5 h-5 text-blue-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Payment List</span>
                      </button>
                    </div>
                  </div>

                  {/* Menu Section */}
                  <div className="space-y-2">
                    <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-0.5">Menu</p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'last-trip' }, '');
                          setStage('last-trip');
                        }}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-purple-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-purple-500/10 group-hover:bg-purple-500 group-hover:text-white transition-all mb-2">
                          <MapPin className="w-5 h-5 text-purple-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Last Trip</span>
                      </button>

                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'salary' }, '');
                          setStage('salary');
                        }}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-emerald-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500 group-hover:text-white transition-all mb-2">
                          <Wallet className="w-5 h-5 text-emerald-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Salary</span>
                      </button>

                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'contact-office' }, '');
                          setStage('contact-office');
                        }}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-sky-500/50 transition-all group relative cursor-pointer"
                      >
                        {(() => {
                          const unreadCount = inboxMessages.filter((m: any) => !m.isRead).length;
                          if (unreadCount > 0) {
                            return (
                              <div className="absolute top-2.5 right-2.5 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse flex items-center justify-center min-w-[20px] h-[20px] px-1 z-10">
                                <span className="text-[10px] font-black text-white">{unreadCount}</span>
                              </div>
                            );
                          }
                          return null;
                        })()}
                        <div className="p-2.5 rounded-xl bg-sky-500/10 group-hover:bg-sky-500 group-hover:text-white transition-all mb-2">
                          <MessageSquare className="w-5 h-5 text-sky-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Contact</span>
                      </button>

                      <button
                        onClick={() => setShowDevPopup(true)}
                        disabled={loading}
                        className="flex flex-col items-center justify-center p-4 glass-card hover:border-blue-500/50 transition-all group cursor-pointer"
                      >
                        <div className="p-2.5 rounded-xl bg-blue-500/10 group-hover:bg-blue-500 group-hover:text-white transition-all mb-2">
                          <Calendar className="w-5 h-5 text-blue-400 group-hover:text-white" />
                        </div>
                        <span className="font-bold text-[11px] uppercase tracking-wide text-white">Leave Request</span>
                      </button>
                    </div>
                  </div>

                  {/* Send Message to Office Card */}
                  <div className="glass-card p-3.5 border-amber-500/25 space-y-2.5">
                    <div className="flex items-center justify-between px-0.5">
                      <span className="font-bold text-xs tracking-wide text-amber-300 flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4 text-amber-400" />
                        Send Message to Office
                      </span>
                      <span className="text-[10px] font-bold bg-amber-500/15 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                        Senu Cabs
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-slate-950/60 rounded-xl p-1.5 border border-white/10">
                      <input
                        type="text"
                        placeholder="Type message to office..."
                        value={officeMessage}
                        onChange={(e) => setOfficeMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && officeMessage.trim() && !sendingMessage) {
                            handleSendMessage();
                          }
                        }}
                        className="flex-1 bg-transparent px-3 py-1.5 text-xs text-white placeholder:text-slate-400 focus:outline-none font-medium"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={sendingMessage || !officeMessage.trim()}
                        className="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 text-slate-950 flex items-center justify-center shadow-sm transition-all shrink-0 cursor-pointer"
                        title="Send Message to Office"
                      >
                        {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              )}
            </div>
          </div>
        )}

        {/* Desktop Driver Info Bar (Shown on Desktop only for non-admin or non-dashboard stages) */}
        {stage !== 'admin' && !isAdminAppView && (
          <div className="hidden md:flex items-center gap-4 mb-6">
            <div className="glass-card p-4 flex items-center justify-between gap-4 flex-1">
              <div className="flex items-center gap-4">
                <div className="flex flex-col items-center px-3 border-r border-white/10">
                  <IdCard className="w-5 h-5 text-emerald-500 mb-1" />
                  <span className="text-xs font-bold text-white">{user[0]}</span>
                </div>
                <div className="flex flex-col">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-white">{user[4]}</span>
                  </div>
                  <div className="flex items-center gap-2 text-slate-400">
                    <Phone className="w-3 h-3" />
                    <span className="text-[10px]">{user[3]}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-full transition-colors shrink-0"
                title="Logout"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>


          </div>
        )}

        {/* Driver Dashboard View */}
        <AnimatePresence mode="wait">
          {stage === 'dashboard' ? (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              {/* Desktop Dashboard View (Non-admin users) */}
              <div className={cn("hidden gap-4 mb-8", isAdminSession ? "md:hidden" : "md:grid grid-cols-2")}>
                <button
                  onClick={handleNewRecord}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-8 glass-card hover:border-emerald-500/50 transition-all group"
                >
                  <div className="p-4 rounded-2xl bg-emerald-500/10 group-hover:bg-emerald-500 group-hover:text-white transition-all mb-4">
                    <Plus className="w-8 h-8 text-emerald-500 group-hover:text-white" />
                  </div>
                  <span className="font-bold text-sm">NEW RECORD</span>
                </button>
                <button
                  onClick={handleUpdateBtnClick}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-8 glass-card hover:border-blue-500/50 transition-all group"
                >
                  <div className="p-4 rounded-2xl bg-blue-500/10 group-hover:bg-blue-500 group-hover:text-white transition-all mb-4">
                    <RefreshCw className="w-8 h-8 text-blue-500 group-hover:text-white" />
                  </div>
                  <span className="font-bold text-sm text-center">UPDATE RECORD</span>
                </button>

                <button
                  onClick={() => {
                    window.history.pushState({ stage: 'last-trip' }, '');
                    setStage('last-trip');
                  }}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-8 glass-card hover:border-purple-500/50 transition-all group"
                >
                  <div className="p-4 rounded-2xl bg-purple-500/10 group-hover:bg-purple-500 group-hover:text-white transition-all mb-4">
                    <MapPin className="w-8 h-8 text-purple-500 group-hover:text-white" />
                  </div>
                  <span className="font-bold text-sm text-center uppercase">Last Trip Details</span>
                </button>

                <button
                  onClick={() => {
                    window.history.pushState({ stage: 'salary' }, '');
                    setStage('salary');
                  }}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-8 glass-card hover:border-emerald-500/50 transition-all group"
                >
                  <div className="p-4 rounded-2xl bg-emerald-500/10 group-hover:bg-emerald-500 group-hover:text-white transition-all mb-4">
                    <IdCard className="w-8 h-8 text-emerald-500 group-hover:text-white" />
                  </div>
                  <span className="font-bold text-sm text-center uppercase">Salary Details</span>
                </button>

                <button
                  onClick={() => {
                    window.history.pushState({ stage: 'contact-office' }, '');
                    setStage('contact-office');
                  }}
                  disabled={loading}
                  className="flex flex-col items-center justify-center p-8 glass-card hover:border-blue-500/50 transition-all group relative"
                >
                  {(() => {
                    const unreadCount = inboxMessages.filter((m: any) => !m.isRead).length;
                    if (unreadCount > 0) {
                      return (
                        <div className="absolute top-4 right-4 bg-red-500 rounded-full shadow-[0_0_10px_rgba(239,68,68,0.8)] animate-pulse flex items-center justify-center min-w-[24px] h-[24px] px-1.5 z-10">
                          <span className="text-[12px] font-black text-white">{unreadCount}</span>
                        </div>
                      );
                    }
                    return null;
                  })()}
                  <div className="p-4 rounded-2xl bg-blue-500/10 group-hover:bg-blue-500 group-hover:text-white transition-all mb-4">
                    <MessageSquare className="w-8 h-8 text-blue-500 group-hover:text-white" />
                  </div>
                  <span className="font-bold text-sm text-center uppercase">Contact Office</span>
                </button>

                {user?.[2]?.toLowerCase() === 'admin' && (
                  <button
                    onClick={() => {
                      window.history.pushState({ stage: 'admin' }, '');
                      setAlert(null);
                      setStage('admin');
                    }}
                    disabled={loading}
                    className="flex flex-col items-center justify-center p-8 glass-card hover:border-rose-500/50 transition-all group"
                  >
                    <div className="p-4 rounded-2xl bg-rose-500/10 group-hover:bg-rose-500 group-hover:text-white transition-all mb-4">
                      <Lock className="w-8 h-8 text-rose-500 group-hover:text-white" />
                    </div>
                    <span className="font-bold text-sm text-center uppercase">Admin Dashboard</span>
                  </button>
                )}
              </div>

              {/* Mobile Driver Dashboard View */}
              <div className="md:hidden max-w-md mx-auto">
                <div className="bg-[#f4f7f9] text-slate-800 font-sans p-4 sm:p-6 rounded-[22px] pb-24 min-h-[calc(100vh-1rem)] flex flex-col justify-between">
                  {/* Mobile Brand Logo & Driver Header */}
                  <DriverMobileHeader title="YSM FLEET" subtitle="Management" showBack={false} />

                  {/* Admin-only Mobile Driver Account Switcher */}
                  {isAdminSession && (
                    <div className="bg-white border border-emerald-200/80 rounded-2xl px-2.5 py-2 mb-3 shadow-xs flex items-center gap-2">
                      <select
                        value={Array.isArray(user) ? String(user[0] || '') : ''}
                        onChange={(e) => {
                          const code = e.target.value;
                          if (!code) return;
                          if (adminOriginUser && String(adminOriginUser[0]) === code) {
                            handleSwitchBackToAdmin();
                            return;
                          }
                          const switcherDrivers = (allDriversList.length > 0 ? allDriversList : (adminData?.driversList || [])).filter((d: any) => String(d.status || 'Active').trim().toLowerCase() === 'active');
                          const found = switcherDrivers.find((d: any) => String(d.username) === code);
                          if (found) {
                            handleSwitchToDriverAccount(found);
                          }
                        }}
                        className="flex-1 min-w-0 bg-slate-50 border border-slate-200 text-slate-800 text-xs font-bold rounded-xl px-2.5 py-1.5 outline-none focus:border-emerald-500"
                        title="Switch Driver Account"
                      >
                        {(() => {
                          const switcherDrivers = (allDriversList.length > 0 ? allDriversList : (adminData?.driversList || [])).filter((d: any) => String(d.status || 'Active').trim().toLowerCase() === 'active');
                          return (
                            <>
                              {adminOriginUser && !switcherDrivers.some((d: any) => String(d.username) === String(adminOriginUser[0])) && (
                                <option value={String(adminOriginUser[0])}>
                                  {adminOriginUser[0]} — {adminOriginUser[4] || 'Own Admin'} (Admin)
                                </option>
                              )}
                              {!switcherDrivers.some((d: any) => String(d.username) === String(user?.[0])) && user?.[0] && (
                                <option value={String(user[0])}>
                                  {user[0]} — {user[4] || user[0]}
                                </option>
                              )}
                              {[...switcherDrivers]
                                .sort((a: any, b: any) => String(a.username || '').localeCompare(String(b.username || '')))
                                .map((d: any) => (
                                  <option key={d.username} value={d.username}>
                                    {d.username} — {d.name || d.username}
                                  </option>
                                ))}
                            </>
                          );
                        })()}
                      </select>
                      {adminOriginUser && (
                        <button
                          type="button"
                          onClick={handleSwitchBackToAdmin}
                          className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-700 text-[11px] font-extrabold flex items-center gap-1 shrink-0 cursor-pointer"
                          title={`Back to Own Account (${adminOriginUser[0]})`}
                        >
                          <RotateCw className="w-3 h-3" />
                          <span>Own</span>
                        </button>
                      )}
                    </div>
                  )}

                  {/* Top Sliding Banner Section */}
                  {(() => {
                    const bannerCount = Math.max(1, noticeBanners.length);
                    const totalSlides = bannerCount + 1;
                    const activeSlide = bannerSlide % totalSlides;
                    const isNoticeSlide = activeSlide < bannerCount;
                    const activeBanner = noticeBanners[activeSlide] || null;

                    return (
                  <div className="relative overflow-hidden bg-white rounded-3xl p-3 border border-slate-200/80 shadow-sm mb-4">
                    <div className="relative min-h-[210px]">
                      <AnimatePresence mode="wait">
                        {isNoticeSlide ? (
                          /* Notice Board Slide(s) */
                          <motion.div
                            key={`notice-slide-${activeBanner?._id || activeSlide}`}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col justify-between h-full space-y-2.5"
                          >
                            <div className="flex items-center justify-between px-1">
                              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs uppercase tracking-wider">
                                <span className="w-6 h-6 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600">
                                  <MessageSquare className="w-3.5 h-3.5" />
                                </span>
                                <span>Notice Board</span>
                              </div>
                              {inboxMessages.some((m: any) => !m.isRead) ? (
                                <span className="px-2 py-0.5 text-[9px] font-black bg-rose-500 text-white rounded-full uppercase tracking-wider animate-pulse">
                                  New Notice
                                </span>
                              ) : (
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                                </span>
                              )}
                            </div>

                            {/* Notice Banner */}
                            {activeBanner ? (
                              <div
                                onClick={() => {
                                  window.history.pushState({ stage: 'contact-office' }, '');
                                  setStage('contact-office');
                                }}
                                className="-mx-3 -mb-3 rounded-b-[22px] overflow-hidden group cursor-pointer"
                              >
                                <img
                                  src={activeBanner.imageUrl}
                                  alt={activeBanner.title || "Notice Banner"}
                                  className="w-full h-auto aspect-[2752/1536] object-fill transition-transform duration-300 group-hover:scale-105"
                                  style={{ imageRendering: '-webkit-optimize-contrast' }}
                                />
                              </div>
                            ) : (
                              <div className="h-40 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col items-center justify-center text-slate-400 gap-1.5">
                                <MessageSquare className="w-6 h-6 text-slate-300" />
                                <span className="text-xs font-bold">No active notices</span>
                              </div>
                            )}
                          </motion.div>
                        ) : (
                          /* Slide 2: Monthly Summary */
                          <motion.div
                            key="stats-slide"
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                            transition={{ duration: 0.3 }}
                            className="flex flex-col justify-between h-full space-y-3 py-1"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-slate-900 font-extrabold text-xs uppercase tracking-wider">
                                <span className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600">
                                  <TrendingUp className="w-3.5 h-3.5" />
                                </span>
                                <span>Current Month Overview</span>
                              </div>
                              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                {new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-3 py-1">
                              {/* Combined Salary Sum & Monthly Hires Card */}
                              <div className="bg-emerald-50/70 border border-emerald-200/80 p-3 sm:p-3.5 rounded-2xl flex flex-col justify-between h-34 shadow-xs space-y-2">
                                {/* Salary Sum Section (Top) */}
                                <div>
                                  <div className="text-[10px] font-extrabold text-teal-800 uppercase tracking-wider flex items-center gap-1.5">
                                    <Wallet className="w-3.5 h-3.5 text-teal-600" />
                                    Salary Sum
                                  </div>
                                  <div className="text-sm font-black text-teal-900 mt-0.5 truncate" title={`Rs. ${dashMonthStats.totalSalary.toLocaleString(undefined, { minimumFractionDigits: 2 })}`}>
                                    {dashMonthStats.loading ? (
                                      <Loader2 className="w-4 h-4 animate-spin text-teal-600 inline" />
                                    ) : (
                                      `Rs. ${dashMonthStats.totalSalary.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
                                    )}
                                  </div>
                                </div>

                                {/* Monthly Hires Section (Bottom) */}
                                <div className="pt-1.5 border-t border-emerald-200/60">
                                  <div className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-wider flex items-center gap-1.5">
                                    <Car className="w-3.5 h-3.5 text-emerald-600" />
                                    Monthly Hires
                                  </div>
                                  <div className="text-base font-black text-emerald-900 mt-0.5">
                                    {dashMonthStats.loading ? (
                                      <Loader2 className="w-4 h-4 animate-spin text-emerald-600 inline" />
                                    ) : (
                                      `${dashMonthStats.hireCount} Hires`
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Pie Chart Card (Right Side Space) */}
                              <div className="bg-slate-50/90 border border-slate-200/80 p-2.5 rounded-2xl flex flex-col justify-between h-34 shadow-xs relative overflow-hidden">
                                <div className="flex items-center justify-between">
                                  <span className="text-[9px] font-extrabold text-slate-700 uppercase tracking-wider truncate" title="Since July 1st">
                                    Since July 1st
                                  </span>
                                  <span className="text-[9px] font-black text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                                    {dashMonthStats.totalSalarySinceJuly > 0
                                      ? `${Math.round((dashMonthStats.totalSalary / dashMonthStats.totalSalarySinceJuly) * 100)}%`
                                      : '100%'}
                                  </span>
                                </div>

                                {/* Donut Pie Chart Container */}
                                <div className="relative flex-1 flex items-center justify-center my-0.5">
                                  {dashMonthStats.loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin text-emerald-600" />
                                  ) : (
                                    <div className="w-full h-16 relative flex items-center justify-center">
                                      <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                          <Pie
                                            data={[
                                              { name: 'Current Month', value: Math.max(0, dashMonthStats.totalSalary) },
                                              { name: 'Prior Months (from July 1)', value: Math.max(0, dashMonthStats.totalSalarySinceJuly - dashMonthStats.totalSalary) }
                                            ]}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={18}
                                            outerRadius={28}
                                            paddingAngle={3}
                                            dataKey="value"
                                            stroke="none"
                                          >
                                            <Cell key="cell-curr" fill="#059669" />
                                            <Cell key="cell-prev" fill="#cbd5e1" />
                                          </Pie>
                                          <RechartsTooltip
                                            formatter={(val: any) => [`Rs. ${Number(val).toLocaleString()}`, 'Salary']}
                                            contentStyle={{ fontSize: '10px', borderRadius: '8px', padding: '4px 8px' }}
                                          />
                                        </PieChart>
                                      </ResponsiveContainer>
                                      {/* Donut Inner Label */}
                                      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                        <span className="text-[10px] font-black text-slate-900 leading-none">
                                          {dashMonthStats.totalSalarySinceJuly > 0
                                            ? `${Math.round((dashMonthStats.totalSalary / dashMonthStats.totalSalarySinceJuly) * 100)}%`
                                            : '100%'}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Footer Label with Total Salary Since July 1st */}
                                <div className="text-center pt-1 border-t border-slate-200/60">
                                  <div className="text-[8px] font-bold text-slate-400 uppercase tracking-wider truncate">Total Since July 1</div>
                                  <div className="text-[10px] font-black text-slate-800 truncate" title={`Rs. ${dashMonthStats.totalSalarySinceJuly.toLocaleString()}`}>
                                    Rs. {dashMonthStats.totalSalarySinceJuly.toLocaleString(undefined, { maximumFractionDigits: 0 })}
                                  </div>
                                </div>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Pagination Indicator Dots & Arrow Controls */}
                    <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-1.5">
                        {Array.from({ length: totalSlides }).map((_, sIdx) => (
                          <button
                            key={sIdx}
                            onClick={() => setBannerSlide(sIdx)}
                            className={cn(
                              "h-2 rounded-full transition-all duration-300 cursor-pointer",
                              activeSlide === sIdx ? "w-6 bg-[#18859c]" : "w-2 bg-slate-200 hover:bg-slate-300"
                            )}
                            aria-label={`Slide ${sIdx + 1}`}
                          />
                        ))}
                      </div>
                      <div className="flex items-center gap-1">
                        {/* Small Stop / Play Toggle Button */}
                        <button
                          onClick={() => setIsBannerPaused(prev => !prev)}
                          className={cn(
                            "p-1 rounded-md transition-colors cursor-pointer mr-0.5",
                            isBannerPaused
                              ? "text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200"
                              : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                          )}
                          title={isBannerPaused ? "Resume Auto-Slide" : "Stop Auto-Slide"}
                          aria-label={isBannerPaused ? "Resume Auto-Slide" : "Stop Auto-Slide"}
                        >
                          {isBannerPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                        </button>
                        <button
                          onClick={() => setBannerSlide(prev => (prev - 1 + totalSlides) % totalSlides)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => setBannerSlide(prev => (prev + 1) % totalSlides)}
                          className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                    );
                  })()}


                  {/* Records Section */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-400 tracking-wide px-1">Records</p>
                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                      {/* New */}
                      <button
                        onClick={handleNewRecord}
                        disabled={loading}
                        className="bg-[#ebf9f1] border border-emerald-200/80 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <Plus className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600 group-hover:scale-110 transition-transform" />
                        <span className="font-bold text-emerald-700 text-[11px] sm:text-xs">New</span>
                      </button>

                      {/* Update */}
                      <button
                        onClick={handleUpdateBtnClick}
                        disabled={loading}
                        className="bg-[#fffbf0] border border-amber-200/80 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <RotateCw className="w-5 h-5 sm:w-6 sm:h-6 text-amber-600 group-hover:scale-110 transition-transform" />
                        <span className="font-bold text-amber-700 text-[11px] sm:text-xs">Update</span>
                      </button>

                      {/* Bank Receipts */}
                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'bank-receipts' }, '');
                          setStage('bank-receipts');
                          setBankReceiptForm({ reference: '', receiptValue: '', comments: '' });
                          setSelectedBankTripDetails(null);
                          setBankReceiptFile(null);
                          if (user && user[0]) {
                            fetch(`/api/fleet/bank-receipts?type=pending-refs&driverId=${user[0]}`)
                              .then(safeJson)
                              .then((d) => {
                                if (d && d.pendingRefs) setPendingFleetHireRefs(d.pendingRefs);
                              });
                          }
                        }}
                        disabled={loading}
                        className="bg-[#eef9f5] border border-teal-200/80 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <Landmark className="w-5 h-5 sm:w-6 sm:h-6 text-teal-600 group-hover:scale-110 transition-transform" />
                        <span className="font-bold text-teal-700 text-[10px] sm:text-xs text-center leading-tight">Bank<br />Receipts</span>
                      </button>

                      {/* Payment List */}
                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'driver-payment-list' }, '');
                          setStage('driver-payment-list');
                          setDriverPaymentPage(1);
                        }}
                        disabled={loading}
                        className="bg-[#f0f4ff] border border-blue-200/80 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <FileText className="w-5 h-5 sm:w-6 sm:h-6 text-blue-600 group-hover:scale-110 transition-transform" />
                        <span className="font-bold text-blue-700 text-[10px] sm:text-xs text-center leading-tight">Payment<br />List</span>
                      </button>
                    </div>
                  </div>

                  {/* Menu Section */}
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-slate-400 tracking-wide px-1">Menu</p>
                    <div className="grid grid-cols-4 gap-2 sm:gap-3">
                      {/* Last trip */}
                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'last-trip' }, '');
                          setStage('last-trip');
                        }}
                        disabled={loading}
                        className="bg-white border border-slate-100 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-full bg-purple-50 flex items-center justify-center">
                          <MapPin className="w-5 h-5 text-purple-500" />
                        </div>
                        <span className="font-bold text-slate-700 text-[11px] sm:text-xs text-center leading-tight">Last trip</span>
                      </button>

                      {/* Salary */}
                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'salary' }, '');
                          setStage('salary');
                        }}
                        disabled={loading}
                        className="bg-white border border-slate-100 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-full bg-teal-50 flex items-center justify-center">
                          <Wallet className="w-5 h-5 text-teal-600" />
                        </div>
                        <span className="font-bold text-slate-700 text-[11px] sm:text-xs text-center leading-tight">Salary</span>
                      </button>

                      {/* Contact */}
                      <button
                        onClick={() => {
                          window.history.pushState({ stage: 'contact-office' }, '');
                          setStage('contact-office');
                        }}
                        disabled={loading}
                        className="bg-white border border-slate-100 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group relative"
                      >
                        {(() => {
                          const unreadCount = inboxMessages.filter((m: any) => !m.isRead).length;
                          if (unreadCount > 0) {
                            return (
                              <div className="absolute top-2 right-2 bg-red-500 text-white text-[10px] font-extrabold rounded-full w-5 h-5 flex items-center justify-center shadow-md animate-bounce">
                                {unreadCount}
                              </div>
                            );
                          }
                          return null;
                        })()}
                        <div className="w-9 h-9 rounded-full bg-sky-50 flex items-center justify-center">
                          <MessageSquare className="w-5 h-5 text-sky-500" />
                        </div>
                        <span className="font-bold text-slate-700 text-[11px] sm:text-xs text-center leading-tight">Contact</span>
                      </button>

                      {/* Leave Request */}
                      <button
                        onClick={() => setShowDevPopup(true)}
                        disabled={loading}
                        className="bg-white border border-slate-100 rounded-2xl p-3 sm:p-4 flex flex-col items-center justify-center gap-2 shadow-sm hover:scale-[1.02] active:scale-95 transition-all cursor-pointer group"
                      >
                        <div className="w-9 h-9 rounded-full bg-blue-50 flex items-center justify-center">
                          <Calendar className="w-5 h-5 text-blue-600" />
                        </div>
                        <span className="font-bold text-slate-700 text-[10px] sm:text-xs text-center leading-tight">Leave<br />Request</span>
                      </button>
                    </div>
                  </div>

                  {/* Yellow & White Message Send Box Card */}
                  <div className="bg-gradient-to-br from-amber-50 via-white to-amber-100/60 rounded-3xl p-3.5 shadow-sm border border-amber-200/80 space-y-2.5 mt-3">
                    <div className="flex items-center justify-between px-1">
                      <span className="font-extrabold text-sm tracking-wide text-amber-900 flex items-center gap-1.5">
                        <MessageSquare className="w-4 h-4 text-amber-600" />
                        Send Message to Office
                      </span>
                      <span className="text-[10px] font-bold bg-amber-500/20 text-amber-800 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                        Senu Cabs
                      </span>
                    </div>
                    <div className="flex items-center gap-2 bg-white rounded-2xl p-1.5 border border-amber-200 shadow-inner">
                      <input
                        type="text"
                        placeholder="Type message to office..."
                        value={officeMessage}
                        onChange={(e) => setOfficeMessage(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && officeMessage.trim() && !sendingMessage) {
                            handleSendMessage();
                          }
                        }}
                        className="flex-1 bg-transparent px-3 py-1.5 text-sm text-slate-800 placeholder:text-amber-700/50 focus:outline-none font-medium"
                      />
                      <button
                        onClick={handleSendMessage}
                        disabled={sendingMessage || !officeMessage.trim()}
                        className="w-9 h-9 rounded-full bg-amber-500 hover:bg-amber-600 disabled:opacity-50 disabled:hover:bg-amber-500 text-white flex items-center justify-center shadow-sm transition-all shrink-0 cursor-pointer"
                        title="Send Message to Office"
                      >
                        {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin text-white" /> : <Send className="w-4 h-4 text-white translate-x-0.5" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Mobile Driver Footer */}
                <DriverMobileFooter />
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {stage === 'bank-receipts' && (
          <div className={cn("transition-all duration-200", isAdminAppView && (adminSidebarCollapsed ? "lg:pl-12" : "lg:pl-52"))}>
          <div className={cn("mx-auto", isAdminAppView ? "max-w-md md:max-w-4xl md:p-6" : "max-w-md")}>
            <div className={cn("bg-[#f4f7f9] text-slate-800 font-sans p-4 sm:p-6 rounded-[22px] pb-24 min-h-[calc(100vh-1rem)] space-y-5 flex flex-col justify-between", isAdminAppView && "md:bg-slate-900/60 md:border md:border-white/10 md:rounded-2xl md:p-5 md:min-h-0 md:pb-6")}>
              {/* Mobile Driver Header */}
              <DriverMobileHeader title="Bank Receipts" showBack={true} />

            {/* Desktop Back Button */}
            <div className={cn("hidden items-center justify-between", isAdminAppView ? "md:hidden" : "md:flex")}>
              <button
                type="button"
                onClick={() => {
                  window.history.pushState({ stage: 'dashboard' }, '');
                  setStage('dashboard');
                }}
                className="py-2.5 px-4 rounded-2xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 transition-all text-xs font-extrabold uppercase tracking-wider shadow-sm flex items-center gap-2 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Back to Dashboard
              </button>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
                  <div className="w-10 h-10 rounded-2xl bg-teal-50 flex items-center justify-center">
                    <Landmark className="w-5 h-5 text-teal-600" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-base text-slate-900 leading-tight">Bank Receipts</h3>
                    <p className="text-[11px] text-slate-400 font-medium">Upload bank deposit receipts for pending hire trips</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold text-teal-700 bg-teal-50 border border-teal-200/60 px-2.5 py-1 rounded-full">
                  {pendingFleetHireRefs.length} Pending
                </span>
              </div>

              {alert && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className={cn(
                    "p-4 rounded-2xl flex items-center gap-3 border shadow-lg transition-all",
                    alert.type === 'success' && "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
                    alert.type === 'warning' && "bg-amber-500/10 border-amber-500/30 text-amber-400",
                    alert.type === 'error' && "bg-rose-950/40 border-rose-800/60 text-rose-500"
                  )}
                >
                  {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />}
                  <p className="text-sm font-medium">{alert.message}</p>
                </motion.div>
              )}

              {/* Dropdown: pending status trip references */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Trip Reference</label>
                <select
                  value={bankReceiptForm.reference}
                  onChange={(e) => handleBankTripChange(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 focus:outline-none focus:border-teal-500 transition-all font-medium shadow-inner cursor-pointer"
                >
                  <option value="">Select Pending Trip Reference</option>
                  {pendingFleetHireRefs.map((item, idx) => (
                    <option key={`${item.reference}-${idx}`} value={item.reference}>
                      {item.tripRef || item.reference} {item.vehicle ? `(${item.vehicle})` : ''} {item.finalPrice ? `- Rs. ${Number(item.finalPrice).toLocaleString()}` : ''}
                    </option>
                  ))}
                </select>
                {pendingFleetHireRefs.length === 0 && (
                  <p className="text-[11px] text-amber-600 font-medium">No pending fleet hire trips found.</p>
                )}
              </div>

              {/* Trip Details Card displayed upon selection */}
              {selectedBankTripDetails && (
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/90 space-y-3 relative overflow-hidden">
                  {loadingBankTripDetails && (
                    <div className="absolute inset-0 bg-white/70 backdrop-blur-[1px] z-10 flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 text-teal-600 animate-spin" />
                      <span className="text-[10px] font-bold text-teal-700 uppercase tracking-widest">Loading Details...</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between border-b border-slate-200/70 pb-2">
                    <span className="text-[10px] font-black text-teal-700 uppercase tracking-widest flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-teal-600" /> Trip Details
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-slate-700 font-mono">
                        Ref: {selectedBankTripDetails.tripRef || selectedBankTripDetails.reference}
                      </span>
                      <span className="text-[9px] font-bold text-slate-500 bg-slate-200/60 px-1.5 py-0.5 rounded">
                        {selectedBankTripDetails.reference}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Vehicle</p>
                      <p className="font-bold text-slate-800">{selectedBankTripDetails.vehicle || '-'}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Vehicle Type</p>
                      <p className="font-semibold text-slate-700">{selectedBankTripDetails.vehicleType || '-'}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">Final Price</p>
                      <p className="font-extrabold text-emerald-600">
                        Rs. {selectedBankTripDetails.finalPrice ? Number(selectedBankTripDetails.finalPrice).toLocaleString() : '0'}
                      </p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[9px] font-bold text-slate-400 uppercase">SC Due</p>
                      <p className="font-bold text-teal-700">
                        Rs. {selectedBankTripDetails.scDue ? Number(selectedBankTripDetails.scDue).toLocaleString() : '0'}
                      </p>
                      {Number(selectedBankTripDetails.drvComms) > 0 && (
                        <p className="text-[8.5px] text-slate-400 font-medium">
                          {Number(selectedBankTripDetails.scDueAmount).toLocaleString()} + {Number(selectedBankTripDetails.drvComms).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </div>

                  {(selectedBankTripDetails.startDate || selectedBankTripDetails.pickupStreet || selectedBankTripDetails.journeyType) && (
                    <div className="space-y-2 pt-2 border-t border-slate-200/70 text-xs">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-bold text-slate-400 uppercase">Start Date / Time</p>
                          <p className="font-medium text-slate-700">
                            {[selectedBankTripDetails.startDate, selectedBankTripDetails.startTime].filter(Boolean).join(' ') || '-'}
                          </p>
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-bold text-slate-400 uppercase">Journey Type</p>
                          <p className="font-semibold text-emerald-600">{selectedBankTripDetails.journeyType || '-'}</p>
                        </div>
                      </div>

                      {(selectedBankTripDetails.pickupStreet || selectedBankTripDetails.dropoffStreet) && (
                        <div className="space-y-1 pt-1 text-xs">
                          {selectedBankTripDetails.pickupStreet && (
                            <p className="text-[11px] text-slate-600">
                              <span className="font-bold text-slate-400 text-[9px] uppercase mr-1">Pickup:</span>
                              {selectedBankTripDetails.pickupStreet}
                            </p>
                          )}
                          {selectedBankTripDetails.dropoffStreet && (
                            <p className="text-[11px] text-slate-600">
                              <span className="font-bold text-slate-400 text-[9px] uppercase mr-1">Dropoff:</span>
                              {selectedBankTripDetails.dropoffStreet}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Receipt Value */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Receipt Value (Rs.)</label>
                <input
                  type="number"
                  min="0"
                  placeholder="Enter receipt amount (Rs.)"
                  value={bankReceiptForm.receiptValue}
                  onChange={(e) => setBankReceiptForm(prev => ({ ...prev, receiptValue: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 transition-all font-medium shadow-inner"
                />
              </div>

              {/* Upload Receipt Section */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Upload Receipt</label>
                <div className="relative">
                  <Camera className="absolute right-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 pointer-events-none" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setBankReceiptFile(e.target.files[0]);
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 pr-10 text-xs text-slate-800 focus:outline-none focus:border-teal-500 transition-all font-medium shadow-inner"
                  />
                </div>
                {bankReceiptFile && (
                  <p className="text-[11px] font-bold text-teal-600 flex items-center gap-1.5 px-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Selected: {bankReceiptFile.name}
                  </p>
                )}
              </div>

              {/* Comment Section */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Comments</label>
                <textarea
                  rows={3}
                  placeholder="Enter comments / remarks..."
                  value={bankReceiptForm.comments}
                  onChange={(e) => setBankReceiptForm(prev => ({ ...prev, comments: e.target.value }))}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-teal-500 transition-all font-medium shadow-inner resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleBankReceiptSubmit}
                disabled={submittingBankReceipt}
                className={cn(
                  "w-full py-4 font-black rounded-2xl transition-all shadow-lg uppercase tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer mt-2",
                  submittingBankReceipt
                    ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                    : "bg-teal-600 hover:bg-teal-500 text-white shadow-teal-600/25 active:scale-[0.99]"
                )}
              >
                {submittingBankReceipt ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Submitting Bank Receipt...
                  </>
                ) : (
                  <>
                    <Landmark className="w-4 h-4" />
                    Submit Bank Receipt
                  </>
                )}
              </button>
            </motion.div>

              {/* Mobile Driver Footer */}
              <DriverMobileFooter />
            </div>
          </div>
          </div>
        )}

        {stage === 'driver-payment-list' && (() => {
          const ITEMS_PER_PAGE = 10;
          const totalRecords = driverPaymentList.length;
          const totalPages = Math.max(1, Math.ceil(totalRecords / ITEMS_PER_PAGE));
          const currentPage = Math.min(driverPaymentPage, totalPages);
          const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
          const paginatedReceipts = driverPaymentList.slice(startIndex, startIndex + ITEMS_PER_PAGE);

          return (
            <div className={cn("transition-all duration-200", isAdminAppView && (adminSidebarCollapsed ? "lg:pl-12" : "lg:pl-52"))}>
            <div className={cn("mx-auto", isAdminAppView ? "max-w-md md:max-w-4xl md:p-6" : "max-w-md")}>
              <div className={cn("bg-[#f4f7f9] text-slate-800 font-sans p-4 sm:p-6 rounded-[22px] pb-24 min-h-[calc(100vh-1rem)] space-y-5 flex flex-col justify-between", isAdminAppView && "md:bg-slate-900/60 md:border md:border-white/10 md:rounded-2xl md:p-5 md:min-h-0 md:pb-6")}>
                {/* Mobile Driver Header */}
                <DriverMobileHeader title="Payment List" showBack={true} />

                {/* Desktop Back Button */}
                <div className={cn("hidden items-center justify-between", isAdminAppView ? "md:hidden" : "md:flex")}>
                  <button
                    type="button"
                    onClick={() => {
                      window.history.pushState({ stage: 'dashboard' }, '');
                      setStage('dashboard');
                    }}
                    className="py-2.5 px-4 rounded-2xl bg-white border border-slate-200/80 text-slate-700 hover:bg-slate-50 transition-all text-xs font-extrabold uppercase tracking-wider shadow-sm flex items-center gap-2 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back to Dashboard
                  </button>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 sm:p-6 space-y-4"
                >
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900 leading-tight">Payment List</h3>
                        <p className="text-[11px] text-slate-400 font-medium">Submitted bank receipts</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200/60 px-2.5 py-1 rounded-full shrink-0">
                      {totalRecords} {totalRecords === 1 ? 'Record' : 'Records'}
                    </span>
                  </div>

                  {/* Submitted Date Range Filter */}
                  <div className="bg-slate-50/80 border border-slate-200/80 rounded-2xl p-2.5 flex items-end gap-2">
                    <div className="flex-1 min-w-0 space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">From Date</label>
                      <input
                        type="date"
                        value={driverPaymentFromDate}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDriverPaymentFromDate(val);
                          setDriverPaymentPage(1);
                          fetchDriverPaymentList(user?.[0], val, driverPaymentToDate);
                        }}
                        className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-[11px] font-bold text-slate-700 focus:outline-none focus:border-blue-400"
                      />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <label className="text-[9px] font-extrabold text-slate-500 uppercase tracking-wider block">To Date</label>
                      <input
                        type="date"
                        value={driverPaymentToDate}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDriverPaymentToDate(val);
                          setDriverPaymentPage(1);
                          fetchDriverPaymentList(user?.[0], driverPaymentFromDate, val);
                        }}
                        className="w-full bg-white border border-slate-200 rounded-xl px-2 py-1.5 text-[11px] font-bold text-slate-700 focus:outline-none focus:border-blue-400"
                      />
                    </div>
                  </div>

                  {loadingDriverPaymentList ? (
                    <div className="py-12 flex flex-col items-center justify-center gap-3 text-slate-400">
                      <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                      <p className="text-xs font-bold uppercase tracking-wider">Loading payment list...</p>
                    </div>
                  ) : paginatedReceipts.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center gap-2">
                      <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 mb-1">
                        <FileText className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-extrabold text-slate-700">No Receipts Found</p>
                      <p className="text-xs text-slate-400 max-w-xs">
                        No submitted bank receipts found for the selected date range.
                      </p>
                    </div>
                  ) : (
                    <div className="-mx-2.5 sm:-mx-3 overflow-hidden rounded-2xl border border-slate-200/80">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200/80">
                            <th className="py-2.5 px-2 text-[9.5px] sm:text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Ref</th>
                            <th className="py-2.5 px-2 text-[9.5px] sm:text-[10px] font-extrabold text-slate-500 uppercase tracking-wider">Receipt Value</th>
                            <th className="py-2.5 px-2 text-[9.5px] sm:text-[10px] font-extrabold text-slate-500 uppercase tracking-wider text-center">Receipt</th>
                            <th className="py-2.5 px-2 text-[9.5px] sm:text-[10px] font-extrabold text-slate-500 uppercase tracking-wider text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 bg-white">
                          {paginatedReceipts.map((p: any, idx: number) => {
                            const rawStatus = String(p.status || '').trim().toLowerCase();
                            const displayStatus =
                              rawStatus === 'approved'
                                ? 'Approved'
                                : rawStatus === 'rejected'
                                ? 'Rejected'
                                : 'Submitted';
                            const receiptValNum = Number(p.receiptValue || 0);

                            return (
                              <React.Fragment key={p._id || idx}>
                              <tr className="hover:bg-slate-50/70 transition-colors">
                                <td className="py-2.5 px-2 text-[11px] sm:text-xs font-extrabold text-slate-800 font-mono whitespace-nowrap">
                                  <div>{p.tripRef || p.reference}</div>
                                  {p.createdAt && (
                                    <div className="text-[9px] font-medium text-slate-400 mt-0.5">
                                      {new Date(p.createdAt).toLocaleString('sv-SE').replace('T', ' ')}
                                    </div>
                                  )}
                                </td>
                                <td className="py-2.5 px-2 text-[11px] sm:text-xs font-bold text-emerald-600 whitespace-nowrap">
                                  Rs. {receiptValNum.toLocaleString()}
                                </td>
                                <td className="py-2.5 px-2 text-center whitespace-nowrap">
                                  {p.imageDataUrl ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setFullscreenImage({
                                          url: p.imageDataUrl,
                                          name: p.imageName || `${p.reference} Bank Receipt`,
                                        })
                                      }
                                      className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-teal-50 hover:bg-teal-100 text-teal-700 border border-teal-200/70 font-bold text-[9.5px] transition-colors cursor-pointer"
                                    >
                                      <Camera className="w-2.5 h-2.5" />
                                      <span>View</span>
                                    </button>
                                  ) : (
                                    <span className="text-xs text-slate-400">-</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-2 text-right whitespace-nowrap">
                                  <div className="inline-flex flex-col items-end gap-1">
                                    <span
                                      className={cn(
                                        "inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[8.5px] font-extrabold uppercase tracking-wider border",
                                        displayStatus === 'Approved'
                                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                                          : displayStatus === 'Rejected'
                                          ? "bg-rose-50 text-rose-700 border-rose-200"
                                          : "bg-amber-50 text-amber-700 border-amber-200"
                                      )}
                                    >
                                      {displayStatus}
                                    </span>
                                    {displayStatus === 'Rejected' && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setEditingDriverPayment(p);
                                          setEditDriverReceiptValue(String(p.receiptValue ?? ''));
                                          setEditDriverComments(String(p.comments ?? ''));
                                          setEditDriverReceiptFile(null);
                                        }}
                                        className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200/80 font-extrabold text-[8.5px] font-sans uppercase tracking-wider transition-colors cursor-pointer"
                                        title="Edit & Submit Again"
                                      >
                                        <Edit className="w-2.5 h-2.5" />
                                        <span>Edit</span>
                                      </button>
                                    )}
                                  </div>
                                </td>
                              </tr>
                              {displayStatus === 'Rejected' && p.rejectionReason ? (
                                <tr key={`${p._id || idx}-reason`} className="bg-rose-50/70">
                                  <td colSpan={4} className="px-3 py-2 text-[11px] text-rose-700 font-semibold leading-snug">
                                    <span className="font-extrabold uppercase tracking-wider text-[9.5px] text-rose-800 mr-1.5">Issue:</span>
                                    <span>{p.rejectionReason}</span>
                                  </td>
                                </tr>
                              ) : null}
                            </React.Fragment>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Pagination Controls (10 records per page) */}
                  {totalRecords > 0 && (
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setDriverPaymentPage((prev) => Math.max(1, prev - 1))}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1 border transition-all",
                          currentPage <= 1
                            ? "bg-slate-100 text-slate-300 border-slate-200/60 cursor-not-allowed"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-xs cursor-pointer"
                        )}
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                        Prev
                      </button>

                      <div className="text-center">
                        <p className="text-[11px] font-extrabold text-slate-700">
                          Page {currentPage} of {totalPages}
                        </p>
                        <p className="text-[9.5px] font-medium text-slate-400">
                          Showing {startIndex + 1}–{Math.min(startIndex + ITEMS_PER_PAGE, totalRecords)} of {totalRecords}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() => setDriverPaymentPage((prev) => Math.min(totalPages, prev + 1))}
                        className={cn(
                          "px-3 py-1.5 rounded-xl text-xs font-extrabold uppercase tracking-wider flex items-center gap-1 border transition-all",
                          currentPage >= totalPages
                            ? "bg-slate-100 text-slate-300 border-slate-200/60 cursor-not-allowed"
                            : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 shadow-xs cursor-pointer"
                        )}
                      >
                        Next
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      window.history.pushState({ stage: 'dashboard' }, '');
                      setStage('dashboard');
                    }}
                    className="w-full py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-extrabold text-xs uppercase tracking-wider transition-all cursor-pointer mt-2"
                  >
                    Back to Dashboard
                  </button>
                </motion.div>

                {/* Mobile Driver Footer */}
                <DriverMobileFooter />
              </div>
            </div>
            </div>
          );
        })()}

        {stage === 'contact-office' && (
          <div className={cn("transition-all duration-200", isAdminAppView && (adminSidebarCollapsed ? "lg:pl-12" : "lg:pl-52"))}>
          <div className={cn("mx-auto", isAdminAppView ? "max-w-md md:max-w-4xl md:p-6" : "max-w-md")}>
            <div className={cn("bg-[#f4f7f9] text-slate-800 font-sans p-4 sm:p-6 rounded-[22px] pb-24 min-h-[calc(100vh-1rem)] space-y-5 flex flex-col justify-between", isAdminAppView && "md:bg-slate-900/60 md:border md:border-white/10 md:rounded-2xl md:p-5 md:min-h-0 md:pb-6")}>
              {/* Mobile Driver Header */}
              <DriverMobileHeader title="Contact Office" showBack={true} />

              {/* Desktop Header */}
              <div className={cn("hidden items-center justify-between pb-2 border-b border-slate-200", isAdminAppView ? "md:hidden" : "md:flex")}>
                <div className="flex items-center gap-3">
                  <img src="/logo.jpg" alt="Logo" className="h-10 w-auto object-contain rounded-md shadow-sm" />
                  <h1 className="text-lg font-black tracking-tight text-slate-900 uppercase">
                    CONTACT OFFICE
                  </h1>
                </div>
                <button
                  onClick={() => setStage('dashboard')}
                  className="py-2 px-4 rounded-xl bg-white text-slate-600 border border-slate-200 flex items-center gap-2 shadow-sm hover:bg-slate-50 transition-all cursor-pointer text-xs font-bold"
                  title="Back to Dashboard"
                >
                  <ChevronLeft className="w-4 h-4 text-slate-700" /> Back to Dashboard
                </button>
              </div>

              {/* Tab Selection */}
              <div className="flex gap-2 p-1.5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
                <button
                  onClick={() => setOfficeTab('send')}
                  className={cn(
                    "flex-1 py-2.5 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer",
                    officeTab === 'send'
                      ? "bg-[#18859c] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  )}
                >
                  Send Message
                </button>
                <button
                  onClick={() => setOfficeTab('inbox')}
                  className={cn(
                    "flex-1 py-2.5 text-xs font-extrabold uppercase tracking-wider rounded-xl transition-all cursor-pointer relative",
                    officeTab === 'inbox'
                      ? "bg-[#18859c] text-white shadow-sm"
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  )}
                >
                  Inbox
                  {inboxMessages.some((m: any) => !m.isRead) && (
                    <span className="absolute top-2 right-3 w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                  )}
                </button>
              </div>

              {officeTab === 'send' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-br from-amber-50 via-white to-amber-100/60 rounded-3xl p-5 shadow-sm border border-amber-200/80 space-y-4"
                >
                  <div className="flex items-center gap-2.5 text-amber-900 font-extrabold text-sm">
                    <MessageSquare className="w-5 h-5 text-amber-600" />
                    SEND MESSAGE TO SENU CABS OFFICE
                  </div>
                  <p className="text-xs font-bold text-amber-900/80 leading-relaxed bg-amber-500/10 p-3.5 rounded-2xl border border-amber-500/20">
                    Senu cabs කාර්යාලය වෙත පැමිණිල්ලක්, පණිවුඩයක් හා කිසියම් දැනුම් දීමක් කිරීමට අවශ්‍ය නම් පහත "Send Message" පහසුකම භාවිත කරන්න.
                  </p>
                  <textarea
                    className="w-full bg-white border border-amber-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-amber-700/50 focus:outline-none focus:border-amber-400 transition-all resize-none font-medium shadow-inner"
                    placeholder="Type your message here..."
                    rows={5}
                    value={officeMessage}
                    onChange={(e) => setOfficeMessage(e.target.value)}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={sendingMessage || !officeMessage.trim()}
                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-extrabold rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 text-sm uppercase tracking-wider cursor-pointer"
                  >
                    {sendingMessage ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Send className="w-4 h-4" /> SEND MESSAGE</>}
                  </button>

                  <div className="mt-6 pt-4 border-t border-amber-200/60 space-y-3">
                    <h4 className="text-xs font-extrabold text-amber-900/70 uppercase tracking-wider">Last 10 Sent Messages</h4>
                    {fetchingSentMessages ? (
                      <div className="py-4 text-center text-amber-700 text-xs font-bold"><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Loading...</div>
                    ) : sentMessages.length === 0 ? (
                      <div className="py-4 text-center text-slate-400 text-xs font-bold bg-white rounded-2xl border border-amber-100">No messages sent yet.</div>
                    ) : (
                      <div className="space-y-2.5">
                        {sentMessages.map((msg, i) => (
                          <div key={i} className="bg-white border border-amber-200/80 p-3.5 rounded-2xl shadow-sm">
                            <div className="text-[10px] font-extrabold text-amber-600 mb-1 uppercase tracking-wider">{msg.timestamp}</div>
                            <p className="text-xs font-medium text-slate-700 whitespace-pre-wrap">{msg.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {officeTab === 'inbox' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-3xl p-5 shadow-sm border border-slate-200/80 space-y-4"
                >
                  <div className="flex items-center gap-2.5 text-slate-800 font-extrabold text-sm mb-2">
                    <MessageSquare className="w-5 h-5 text-sky-500" />
                    INBOX
                  </div>

                  <div className="space-y-3">
                    {fetchingInboxMessages ? (
                      <div className="py-10 text-center text-slate-400 text-xs font-bold"><Loader2 className="w-4 h-4 animate-spin inline mr-2" />Loading...</div>
                    ) : inboxMessages.length === 0 ? (
                      <div className="py-10 flex flex-col items-center justify-center text-center gap-3 bg-slate-50 rounded-2xl border border-slate-100">
                        <MessageSquare className="w-8 h-8 text-slate-400" />
                        <p className="text-slate-400 text-xs font-bold uppercase tracking-wider">No messages in inbox</p>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {inboxMessages.map((msg: any, i) => (
                          <div
                            key={i}
                            onClick={async () => {
                              if (!msg.isRead) {
                                try {
                                  await fetch('/api/fleet/message', {
                                    method: 'PATCH',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ id: msg._id })
                                  });
                                  setInboxMessages(prev => prev.map(m => m._id === msg._id ? { ...m, isRead: true } : m));
                                } catch (e) { }
                              }
                            }}
                            className={cn(
                              "p-3.5 rounded-2xl transition-all border",
                              !msg.isRead
                                ? "bg-amber-50/60 border-amber-300 shadow-sm cursor-pointer"
                                : "bg-slate-50 border-slate-100"
                            )}
                          >
                            <div className="flex justify-between items-center mb-1.5">
                              <div className="text-[10px] font-extrabold text-amber-700 uppercase tracking-wider flex items-center gap-2">
                                {!msg.isRead && <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>}
                                {msg.isRead && <span className="w-2 h-2 rounded-full bg-emerald-500"></span>}
                                FROM ADMIN
                              </div>
                              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{msg.timestamp}</div>
                            </div>
                            <p className={cn("text-xs whitespace-pre-wrap transition-colors", !msg.isRead ? "text-slate-900 font-extrabold" : "text-slate-600 font-medium")}>{msg.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              <button
                onClick={() => setStage('dashboard')}
                className="w-full py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all text-xs font-extrabold uppercase tracking-wider shadow-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 text-slate-500" /> Back to Dashboard
              </button>

              {/* Mobile Driver Footer */}
              <DriverMobileFooter />
            </div>
          </div>
          </div>
        )}

        {stage === 'admin' && (
          <div className="min-h-screen">
            {/* Persistent Left Sidebar (Desktop) */}
            <aside
              className={cn(
                "hidden lg:flex fixed top-0 left-0 bottom-0 z-[90] bg-slate-900 border-r border-white/10 flex-col justify-between transition-all duration-200",
                adminSidebarCollapsed ? "w-12" : "w-52"
              )}
            >
              <div className="flex flex-col flex-1 min-h-0">
                <div className={cn("h-11 border-b border-white/10 flex items-center shrink-0", adminSidebarCollapsed ? "justify-center px-1" : "justify-between px-3")}>
                  {!adminSidebarCollapsed && <span className="text-xs font-black text-white tracking-tight">Admin Portal</span>}
                  <button
                    type="button"
                    onClick={() => setAdminSidebarCollapsed((prev) => !prev)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title={adminSidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                  >
                    {adminSidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
                  </button>
                </div>

                <div className={cn("flex-1 overflow-y-auto custom-scrollbar", adminSidebarCollapsed ? "p-1.5" : "p-2")}>
                  {renderAdminSidebarNav(false, adminSidebarCollapsed)}
                </div>
              </div>

              <div className={cn("border-t border-white/10 shrink-0", adminSidebarCollapsed ? "p-1.5" : "p-2")}>
                <button
                  type="button"
                  title={adminSidebarCollapsed ? "Logout" : undefined}
                  onClick={() => {
                    setAlert(null);
                    setStage('dashboard');
                  }}
                  className={cn(
                    "w-full py-1.5 rounded-lg text-[11px] font-bold text-slate-300 hover:bg-red-500/15 hover:text-red-400 flex items-center transition-all cursor-pointer",
                    adminSidebarCollapsed ? "justify-center px-1.5" : "gap-2 px-2.5"
                  )}
                >
                  <LogOut className="w-3.5 h-3.5 shrink-0" />
                  {!adminSidebarCollapsed && <span>Logout</span>}
                </button>
              </div>
            </aside>

            {/* Right Main Column */}
            <div className={cn("min-h-screen transition-all duration-200 flex flex-col", adminSidebarCollapsed ? "lg:pl-12" : "lg:pl-52")}>
              {/* Top Header Bar */}
              <header className="sticky top-0 z-40 h-11 px-3 bg-slate-900/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    type="button"
                    onClick={() => setShowAdminMobileMenu(true)}
                    className="lg:hidden p-1.5 rounded-lg bg-emerald-500 text-slate-950 hover:bg-emerald-400 transition-all cursor-pointer shrink-0"
                    title="Open Menu"
                  >
                    <Menu className="w-3.5 h-3.5" />
                  </button>
                  <img src="/logo.jpg" alt="Logo" className="h-6 w-auto object-contain rounded shrink-0" />
                  <h1 className="text-xs sm:text-sm font-black tracking-tight text-white uppercase truncate">
                    YSM FLEET MANAGEMENT
                  </h1>
                  <span className="hidden md:inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-bold text-slate-300 shrink-0">
                    <TrendingUp className="w-3 h-3 text-emerald-400" />
                    {adminTab === 'overview' ? 'Sales Dashboard' :
                      adminTab === 'trips' ? 'Income Summary' :
                        adminTab === 'rankings' ? 'Rankings' :
                          adminTab === 'fleet' ? 'Fleet Data' :
                            adminTab === 'messages' ? 'Messages' :
                              adminTab === 'accounts' ? 'Account Sheet' :
                                adminTab === 'vehicles' ? 'Vehicles' :
                                  adminTab === 'driver-manage' ? 'Driver Manage' :
                                    adminTab === 'commission' ? 'Vehicle & Commissions' :
                                      adminTab === 'report' ? 'Reports Dashboard' :
                                        adminTab === 'salary' ? 'Driver Salary' : adminTab === 'lak-mobile' ? 'Lak Mobile' : adminTab === 'owners' ? 'Fleet Owners' : 'Admin Control Panel'}
                  </span>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <div className="hidden sm:block text-right leading-tight">
                    <p className="text-[11px] font-bold text-white">{(Array.isArray(user) ? (user[4] || user[0]) : 'Admin')}</p>
                    <p className="text-[9px] text-slate-400">@{(Array.isArray(user) ? user[0] : 'admin')}</p>
                  </div>
                  <div className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center uppercase shadow-sm">
                    {String(Array.isArray(user) ? (user[4] || user[0] || 'A') : 'A').charAt(0)}
                  </div>
                </div>
              </header>

              {/* Main Admin Content */}
              <div className="p-2.5 md:p-3.5 space-y-2.5 flex-1 text-[11px]">
                {/* Filter Bar */}
                {(adminTab === 'fleet' || adminTab === 'accounts' || adminTab === 'salary' || adminTab === 'report') && (
                <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 p-2 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-white/10 w-full">

              {/* Filters */}
              {adminTab !== 'report' && (() => {
                  const isNotPaidHiresTab = adminTab === 'fleet' && fleetSubTab === 'not-paid-hires';
                  return (
                <div className="flex flex-col md:flex-row items-end gap-2 flex-1 w-full">
                  <div className={cn("grid gap-2 flex-1 w-full px-2 py-0.5", adminTab === 'salary' ? "grid-cols-2 md:grid-cols-3 max-w-2xl" : "grid-cols-2 md:grid-cols-6")}>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                        <Calendar className="w-2.5 h-2.5" /> From
                      </label>
                      <input
                        type="date"
                        className="w-full input-field py-0 text-[10px] text-white h-7"
                        value={adminFilters.startDate}
                        onChange={(e) => setAdminFilters({ ...adminFilters, startDate: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                        <Calendar className="w-2.5 h-2.5" /> To
                      </label>
                      <input
                        type="date"
                        className="w-full input-field py-0 text-[10px] text-white h-7"
                        value={adminFilters.endDate}
                        onChange={(e) => setAdminFilters({ ...adminFilters, endDate: e.target.value })}
                      />
                    </div>
                    {adminTab !== 'salary' && (
                      <>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Purpose</label>
                          <select
                            disabled={isNotPaidHiresTab || (adminTab === 'fleet' && fleetSubTab === 'payment-list')}
                            className={cn(
                              "w-full input-field py-0 text-[10px] text-white h-7",
                              (isNotPaidHiresTab || (adminTab === 'fleet' && fleetSubTab === 'payment-list')) && "opacity-40 cursor-not-allowed"
                            )}
                            value={adminTab === 'fleet' && fleetSubTab === 'payment-list' ? 'All' : adminFilters.purpose}
                            onChange={(e) => setAdminFilters({ ...adminFilters, purpose: e.target.value })}
                            title={isNotPaidHiresTab ? "Filters disabled in Not Paid Hires" : adminTab === 'fleet' && fleetSubTab === 'payment-list' ? "Purpose filter disabled in Payment List" : "Filter by Purpose"}
                          >
                            {adminData?.filterOptions.purposes.map((p: string) => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Status</label>
                          <select
                            disabled={isNotPaidHiresTab}
                            className={cn(
                              "w-full input-field py-0 text-[10px] text-white h-7",
                              isNotPaidHiresTab && "opacity-40 cursor-not-allowed"
                            )}
                            value={adminTab === 'fleet' && fleetSubTab === 'payment-list' ? paymentStatusFilter : adminFilters.status}
                            onChange={(e) => {
                              if (adminTab === 'fleet' && fleetSubTab === 'payment-list') {
                                setPaymentStatusFilter(e.target.value);
                              } else {
                                setAdminFilters({ ...adminFilters, status: e.target.value });
                              }
                            }}
                          >
                            {adminTab === 'fleet' && fleetSubTab === 'payment-list' ? (
                              ['All', 'Submitted', 'Approved', 'Rejected'].map((s: string) => (
                                <option key={s} value={s}>{s}</option>
                              ))
                            ) : (
                              (adminData?.filterOptions?.statuses || ["All", "Approved", "Pending", "Cancelled"]).map((s: string) => (
                                <option key={s} value={s}>{s}</option>
                              ))
                            )}
                          </select>
                        </div>
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Vehicle</label>
                          <select
                            disabled={isNotPaidHiresTab}
                            className={cn(
                              "w-full input-field py-0 text-[10px] text-white h-7",
                              isNotPaidHiresTab && "opacity-40 cursor-not-allowed"
                            )}
                            value={adminFilters.vehicle}
                            onChange={(e) => setAdminFilters({ ...adminFilters, vehicle: e.target.value })}
                          >
                            <option value="All">All Vehicles</option>
                            {adminData?.filterOptions.vehicles.map((v: string) => <option key={v} value={v}>{v}</option>)}
                          </select>
                        </div>
                      </>
                    )}
                    <div className="space-y-1">
                      <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Driver</label>
                      <select
                        className="w-full input-field py-0 text-[10px] text-white h-7"
                        value={adminFilters.driver}
                        onChange={(e) => setAdminFilters({ ...adminFilters, driver: e.target.value })}
                      >
                        <option value="All">All Drivers</option>
                        {(adminData?.tables?.driversList || [])
                          .filter((driver: any) => driver.status === 'Active' && driver.username)
                          .map((driver: any) => (
                            <option key={driver.username} value={driver.username}>
                              {driver.username}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>
                  <button
                    onClick={resetAdminFilters}
                    className="h-7 px-4 mb-0.5 mr-0.5 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-500 hover:bg-rose-500 hover:text-white transition-all text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 shrink-0 w-full md:w-auto cursor-pointer"
                    title="Clear Filters"
                  >
                    <X className="w-3 h-3" /> CLEAR
                  </button>
                </div>
                  );
                })()}

              {adminTab === 'report' && (
                <div className="flex flex-col md:flex-row md:items-end md:justify-end gap-3 flex-1 w-full px-1">
                    <div className="flex items-center gap-3 md:mr-2 mb-2 md:mb-0">
                      <div className="p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 hidden md:block">
                        <ClipboardCheck className="w-4 h-4 text-emerald-500" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-widest whitespace-nowrap">
                          {reportCategory === 'Credit' ? 'Credit Report' : reportCategory === 'Invoice' ? 'Invoice Report' : reportCategory}
                        </h3>
                        <p className="text-[10px] text-slate-400">Settings</p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-end gap-3">

                      <div className="space-y-1">
                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Date Range</label>
                        <div className="flex items-center gap-2 h-9 w-fit">
                          <select
                            className="bg-slate-800 text-white text-[11px] font-bold px-2 h-full rounded shadow-sm border border-slate-700 outline-none cursor-pointer"
                            value={(() => {
                              const today = new Date();
                              const y = today.getFullYear();
                              const m = String(today.getMonth() + 1).padStart(2, '0');
                              const d = String(today.getDate()).padStart(2, '0');
                              const todayStr = `${y}-${m}-${d}`;

                              const lastWeek = new Date(today);
                              lastWeek.setDate(today.getDate() - 7);
                              const wy = lastWeek.getFullYear();
                              const wm = String(lastWeek.getMonth() + 1).padStart(2, '0');
                              const wd = String(lastWeek.getDate()).padStart(2, '0');
                              const lastWeekStr = `${wy}-${wm}-${wd}`;

                              const yest = new Date(today);
                              yest.setDate(today.getDate() - 1);
                              const yestStr = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;
                              if (reportStartDate === yestStr && reportEndDate === yestStr) return 'Yesterday';
                              if (reportEndDate === todayStr) {
                                if (reportStartDate === todayStr) return 'Daily';
                                if (reportStartDate === lastWeekStr) return 'Weekly';
                                if (reportStartDate === `${y}-${m}-01`) return 'Monthly';
                                if (reportStartDate === `${y}-01-01`) return 'Yearly';
                              }
                              return 'Custom';
                            })()}
                            onChange={(e) => {
                              const preset = e.target.value;
                              const today = new Date();
                              const y = today.getFullYear();
                              const m = String(today.getMonth() + 1).padStart(2, '0');
                              const d = String(today.getDate()).padStart(2, '0');
                              const todayStr = `${y}-${m}-${d}`;

                              if (preset === 'Daily') {
                                setReportStartDate(todayStr);
                                setReportEndDate(todayStr);
                              } else if (preset === 'Yesterday') {
                                const yest = new Date(today);
                                yest.setDate(today.getDate() - 1);
                                const yestStr = `${yest.getFullYear()}-${String(yest.getMonth() + 1).padStart(2, '0')}-${String(yest.getDate()).padStart(2, '0')}`;
                                setReportStartDate(yestStr);
                                setReportEndDate(yestStr);
                              } else if (preset === 'Weekly') {
                                const lastWeek = new Date(today);
                                lastWeek.setDate(today.getDate() - 7);
                                const wy = lastWeek.getFullYear();
                                const wm = String(lastWeek.getMonth() + 1).padStart(2, '0');
                                const wd = String(lastWeek.getDate()).padStart(2, '0');
                                setReportStartDate(`${wy}-${wm}-${wd}`);
                                setReportEndDate(todayStr);
                              } else if (preset === 'Monthly') {
                                setReportStartDate(`${y}-${m}-01`);
                                setReportEndDate(todayStr);
                              } else if (preset === 'Yearly') {
                                setReportStartDate(`${y}-01-01`);
                                setReportEndDate(todayStr);
                              }
                            }}
                          >
                            <option value="Daily">Daily</option>
                            <option value="Yesterday">Yesterday</option>
                            <option value="Weekly">Weekly</option>
                            <option value="Monthly">Monthly</option>
                            <option value="Yearly">Yearly</option>
                            <option value="Custom" hidden>Custom</option>
                          </select>

                          <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 h-full rounded shadow-sm border border-slate-700">
                            <Calendar className="w-3.5 h-3.5 text-white shrink-0" />
                            <input
                              type="date"
                              className="bg-transparent text-[11px] font-bold text-white outline-none border-none w-[90px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                              value={reportStartDate}
                              onChange={(e) => setReportStartDate(e.target.value)}
                            />
                            <span className="text-slate-400 text-[10px] font-bold shrink-0">—</span>
                            <input
                              type="date"
                              className="bg-transparent text-[11px] font-bold text-white outline-none border-none w-[90px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                              value={reportEndDate}
                              onChange={(e) => setReportEndDate(e.target.value)}
                            />
                          </div>
                        </div>
                      </div>
                      {reportCategory === 'Daily Report' && (
                        <div className="space-y-1 w-36">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Cash / Credit</label>
                          <select
                            className="w-full input-field py-0 px-3 text-xs text-white h-9"
                            value={dailyReportPaymentFilter}
                            onChange={(e) => setDailyReportPaymentFilter(e.target.value as 'All' | 'Cash' | 'Credit')}
                          >
                            <option value="All">All</option>
                            <option value="Cash">Cash</option>
                            <option value="Credit">Credit</option>
                          </select>
                        </div>
                      )}
                      {reportCategory === 'Tank wise fuel analyzing' && (
                        <div className="space-y-1">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Vehicle</label>
                          <select
                            className="w-full input-field py-0 px-3 text-xs text-white h-9"
                            value={reportVehicleFilter}
                            onChange={(e) => setReportVehicleFilter(e.target.value)}
                          >
                            <option value="All">All Vehicles</option>
                            {options.vehicles.map(v => (
                              <option key={v} value={v}>{v}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <div className="flex gap-2 mt-4 md:mt-0">
                      <button
                        onClick={() => {
                          if (reportCategory === 'Credit') {
                            generateCreditReportCSV();
                          } else if (reportCategory === 'Invoice') {
                            generateInvoiceReportCSV();
                          } else if (reportCategory === 'Recent Trips') {
                            generateRecentTripsCSV();
                          } else if (reportCategory === 'Daily Report') {
                            generateDailyReportCSV();
                          } else {
                            setAlert({ type: 'warning', message: `Generating ${reportCategory} Report... Please wait.` });
                            setTimeout(() => setAlert(null), 3000);
                          }
                        }}
                        className="px-4 h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-black uppercase tracking-widest text-[10px] transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1.5 whitespace-nowrap"
                      >
                        <Download className="w-3 h-3" />
                        Generate
                      </button>

                    </div>
                </div>
              )}
                </div>
                )}
            {fetchingAdmin && !adminData ? (
              <div className="flex flex-col items-center justify-center min-h-[60vh] space-y-6">
                <div className="relative">
                  <div className="w-24 h-24 border-4 border-emerald-500/10 rounded-full"></div>
                  <div className="w-24 h-24 border-4 border-emerald-500 rounded-full animate-spin border-t-transparent absolute inset-0"></div>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <TrendingUp className="w-10 h-10 text-emerald-500 animate-pulse" />
                  </div>
                </div>
                <div className="text-center space-y-2">
                  <h3 className="text-xl font-black text-white tracking-widest uppercase shadow-emerald-500/50 drop-shadow-md">Admin Dashboard</h3>
                  <p className="text-emerald-500 font-black tracking-[0.25em] text-[10px] uppercase animate-pulse">Synchronizing Data...</p>
                </div>
              </div>
            ) : adminData ? (
              <div className="space-y-8">


                {adminTab === 'overview' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card p-4 md:p-6 space-y-4 text-slate-200"
                    style={{ minHeight: 'calc(100vh - 12rem)' }}
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-700">
                      <h2 className="text-lg font-bold text-white">Fleet KPI Dashboard</h2>
                      <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                        <select
                          className="bg-slate-800 text-white text-[11px] font-bold px-2 py-1.5 rounded shadow-sm border border-slate-700 outline-none cursor-pointer shrink-0"
                          value={(() => {
                            const today = new Date();
                            const y = today.getFullYear();
                            const m = String(today.getMonth() + 1).padStart(2, '0');
                            const d = String(today.getDate()).padStart(2, '0');
                            const todayStr = `${y}-${m}-${d}`;

                            const lastWeek = new Date(today);
                            lastWeek.setDate(today.getDate() - 7);
                            const wy = lastWeek.getFullYear();
                            const wm = String(lastWeek.getMonth() + 1).padStart(2, '0');
                            const wd = String(lastWeek.getDate()).padStart(2, '0');
                            const lastWeekStr = `${wy}-${wm}-${wd}`;

                            if (adminFilters.endDate === todayStr) {
                              if (adminFilters.startDate === todayStr) return 'Daily';
                              if (adminFilters.startDate === lastWeekStr) return 'Weekly';
                              if (adminFilters.startDate === `${y}-${m}-01`) return 'Monthly';
                              if (adminFilters.startDate === `${y}-01-01`) return 'Yearly';
                            }
                            return 'Custom';
                          })()}
                          onChange={(e) => {
                            const preset = e.target.value;
                            const today = new Date();
                            const y = today.getFullYear();
                            const m = String(today.getMonth() + 1).padStart(2, '0');
                            const d = String(today.getDate()).padStart(2, '0');
                            const todayStr = `${y}-${m}-${d}`;

                            if (preset === 'Daily') {
                              setAdminFilters({ ...adminFilters, startDate: todayStr, endDate: todayStr });
                            } else if (preset === 'Weekly') {
                              const lastWeek = new Date(today);
                              lastWeek.setDate(today.getDate() - 7);
                              const wy = lastWeek.getFullYear();
                              const wm = String(lastWeek.getMonth() + 1).padStart(2, '0');
                              const wd = String(lastWeek.getDate()).padStart(2, '0');
                              setAdminFilters({ ...adminFilters, startDate: `${wy}-${wm}-${wd}`, endDate: todayStr });
                            } else if (preset === 'Monthly') {
                              setAdminFilters({ ...adminFilters, startDate: `${y}-${m}-01`, endDate: todayStr });
                            } else if (preset === 'Yearly') {
                              setAdminFilters({ ...adminFilters, startDate: `${y}-01-01`, endDate: todayStr });
                            }
                          }}
                        >
                          <option value="Daily">Daily</option>
                          <option value="Weekly">Weekly</option>
                          <option value="Monthly">Monthly</option>
                          <option value="Yearly">Yearly</option>
                          <option value="Custom" hidden>Custom</option>
                        </select>

                        <div className="flex items-center gap-1.5 bg-slate-800 px-2 py-1 rounded shadow-sm border border-slate-700 shrink-0 max-w-full overflow-x-auto">
                          <Calendar className="w-3.5 h-3.5 text-white shrink-0" />
                          <input
                            type="date"
                            className="bg-transparent text-[11px] font-bold text-white outline-none border-none w-[84px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                            value={adminFilters.startDate}
                            onChange={(e) => setAdminFilters({ ...adminFilters, startDate: e.target.value })}
                          />
                          <span className="text-slate-400 text-[10px] font-bold shrink-0">—</span>
                          <input
                            type="date"
                            className="bg-transparent text-[11px] font-bold text-white outline-none border-none w-[84px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                            value={adminFilters.endDate}
                            onChange={(e) => setAdminFilters({ ...adminFilters, endDate: e.target.value })}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                      {/* Left Column (Main content) */}
                      <div className="lg:col-span-7 xl:col-span-7 space-y-4">
                        {/* Top KPI Cards */}
                        <div className="flex flex-row w-full gap-2 overflow-x-auto custom-scrollbar pb-1">
                          {[
                            { title: 'HIRE COUNT', value: adminData.kpis.hireCount, color: 'text-emerald-400', trend: '+4%', isUp: true },
                            { title: 'TOTAL REVENUE', value: `Rs. ${adminData.kpis.totalSales.toLocaleString()}`, color: 'text-emerald-400', trend: '+8%', isUp: true },
                            { title: 'FUEL COST', value: `Rs. ${adminData.kpis.totalFuel.toLocaleString()}`, color: 'text-rose-400', trend: '-10%', isUp: false },
                            { title: 'REPAIR COST', value: `Rs. ${adminData.kpis.totalRepairCost.toLocaleString()}`, color: 'text-rose-400', trend: '+49%', isUp: true },
                            { title: 'FUEL LITERS', value: `${(adminData.kpis.totalFuelLiters || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })} L`, color: 'text-white', trend: 'N/A', isUp: true },
                            { title: 'TOTAL MILEAGE', value: `${(adminData.kpis.totalMileage || 0).toLocaleString()} KM`, color: 'text-slate-200', trend: 'N/A', isUp: true },
                            { title: 'DRIVER COMMISSION', value: `Rs. ${(adminData.kpis.totalCommission || 0).toLocaleString()}`, color: 'text-rose-400', trend: 'N/A', isUp: true },
                          ].map((kpi, idx) => (
                            <div key={idx} className="flex-1 min-w-[120px] bg-[#0f172a] p-2 rounded-lg shadow-sm border border-slate-800 flex flex-col justify-between h-20">
                              <h3 className="text-[9px] font-bold text-slate-400 uppercase tracking-wide truncate">{kpi.title}</h3>
                              <div className={`text-[11px] font-bold tracking-tight leading-none truncate ${kpi.color}`}>
                                {kpi.value}
                              </div>
                              <div className="flex items-center gap-1 mt-auto truncate">
                                <div className="w-3.5 h-3.5 rounded-full bg-slate-900 flex items-center justify-center shrink-0">
                                  <TrendingUp className="w-2 h-2 text-slate-500" />
                                </div>
                                <span className={`text-[8px] font-semibold truncate ${kpi.isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                                  {kpi.isUp ? '▲' : '▼'} {kpi.trend}
                                </span>
                                <div className="ml-auto w-3.5 h-3.5 rounded flex items-center justify-center bg-slate-900 shrink-0">
                                  <Calendar className="w-2 h-2 text-slate-500" />
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Right Column Wrapper */}
                      <div className="lg:col-span-5 xl:col-span-5 flex flex-col gap-4">
                        {/* Right Sidebar (Fleet Summary) */}
                        <div className="bg-[#0f172a] rounded-lg shadow-sm border border-slate-800 overflow-hidden flex flex-col min-h-[480px] max-h-[600px] xl:max-h-full">
                          <div className="p-3 border-b border-slate-800 bg-slate-900 flex items-center justify-between shrink-0">
                            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wide flex-shrink-0">Fleet summary</h3>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => {
                                  const headers = ["Vehicle", "Hire Income", "KM", "Fuel Cost", "Fuel (L)", "KM/L", "Fuel %"];
                                  const rows = (adminData.tables.topVehicles || []).map((v: any) => {
                                    const kmpl = v.fuelLiters ? (v.mileage / v.fuelLiters) : 0;
                                    return [
                                      v.vehicle,
                                      Math.round(v.hireIncome).toLocaleString(),
                                      Math.round(v.mileage).toLocaleString(),
                                      `Rs.${Math.round(v.fuelCost).toLocaleString()}`,
                                      `${(v.fuelLiters || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })} L`,
                                      kmpl.toFixed(2),
                                      `${v.fuelPercentage.toFixed(2)}%`
                                    ];
                                  });
                                  const csvContent = [headers.join("\t"), ...rows.map((r: any) => r.join("\t"))].join("\n");
                                  navigator.clipboard.writeText(csvContent);
                                  setAlert({ type: 'success', message: 'Copied to clipboard!' });
                                }}
                                className="p-1 hover:bg-slate-800 rounded transition-colors"
                                title="Copy Table"
                              >
                                <Copy className="w-3.5 h-3.5 text-slate-400" />
                              </button>
                              <Car className="w-3.5 h-3.5 text-slate-400" />
                            </div>
                          </div>
                          <div className="flex-1 overflow-x-auto overflow-y-auto custom-scrollbar bg-slate-950 text-white p-2">
                            <table className="w-full text-left text-[11px] font-sans border-collapse">
                              <thead>
                                <tr className="border-b border-white/10 text-slate-400 bg-slate-950">
                                  <th className="py-3 px-2 font-bold whitespace-nowrap min-w-[100px] sticky left-0 z-10 bg-slate-950 shadow-[4px_0_10px_-2px_rgba(0,0,0,0.5)]">Vehicle</th>
                                  <th className="py-3 px-2 font-bold text-right whitespace-nowrap">Hire Income</th>
                                  <th className="py-3 px-2 font-bold text-right whitespace-nowrap">KM</th>
                                  <th className="py-3 px-2 font-bold text-right whitespace-nowrap">Fuel Cost</th>
                                  <th className="py-3 px-2 font-bold text-right whitespace-nowrap">Fuel (L)</th>
                                  <th className="py-3 px-2 font-bold text-right whitespace-nowrap">KM/L</th>
                                  <th className="py-3 px-2 font-bold text-right whitespace-nowrap">Fuel %</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {(adminData.tables.topVehicles || []).map((v: any, i: number) => {
                                  const kmpl = v.fuelLiters ? (v.mileage / v.fuelLiters) : 0;
                                  return (
                                    <tr key={i} className="hover:bg-white/5 transition-colors group">
                                      <td className="py-3 px-2 font-bold text-slate-300 whitespace-nowrap min-w-[100px] sticky left-0 z-10 bg-slate-950 group-hover:bg-[#1a2332] shadow-[4px_0_10px_-2px_rgba(0,0,0,0.5)]">{v.vehicle}</td>
                                      <td className="py-3 px-2 text-right text-white font-mono whitespace-nowrap">{Math.round(v.hireIncome).toLocaleString()}</td>
                                      <td className="py-3 px-2 text-right text-slate-300 font-mono whitespace-nowrap">{Math.round(v.mileage).toLocaleString()}</td>
                                      <td className="py-3 px-2 text-right text-rose-400 font-mono whitespace-nowrap">Rs.{Math.round(v.fuelCost).toLocaleString()}</td>
                                      <td className="py-3 px-2 text-right text-amber-400 font-mono whitespace-nowrap" title={v.fuelCost && v.fuelLiters > 0 ? `Rs. ${(v.fuelCost / v.fuelLiters).toFixed(2)} / L` : undefined}>{(v.fuelLiters || 0).toLocaleString(undefined, { maximumFractionDigits: 1 })} L</td>
                                      <td className="py-3 px-2 text-right text-blue-400 font-mono whitespace-nowrap">{kmpl.toFixed(2)}</td>
                                      <td className="py-3 px-2 text-right text-rose-400 font-mono whitespace-nowrap">{v.fuelPercentage.toFixed(2)}%</td>
                                    </tr>
                                  );
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        {/* Profit Calculation Card */}
                        <div className="bg-[#0f172a] border border-slate-800 rounded-lg p-4 text-white flex flex-col justify-between shadow-sm">
                          <div className="border-b border-slate-800 pb-2 mb-3 flex items-center justify-between">
                            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">Profit equation</h3>
                            <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider font-mono">Formula: Rev - Cost</span>
                          </div>

                          <div className="space-y-2 text-[11px] font-sans">
                            <div className="flex justify-between items-center">
                              <span className="text-slate-400">Total Revenue</span>
                              <span className="font-bold text-emerald-400">Rs. {adminData.kpis.totalSales.toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between items-center text-rose-400">
                              <span className="text-slate-400">(-) Fuel Cost</span>
                              <span className="font-semibold">- Rs. {adminData.kpis.totalFuel.toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between items-center text-rose-400">
                              <span className="text-slate-400">(-) Repair Cost</span>
                              <span className="font-semibold">- Rs. {adminData.kpis.totalRepairCost.toLocaleString()}</span>
                            </div>

                            <div className="flex justify-between items-center text-rose-400">
                              <span className="text-slate-400">(-) Driver Commission</span>
                              <span className="font-semibold">- Rs. {adminData.kpis.totalCommission.toLocaleString()}</span>
                            </div>

                            <div className="border-t border-slate-800 my-2 pt-2 flex justify-between items-center">
                              <span className="text-[11px] font-black tracking-wider text-slate-400 uppercase">Profit</span>
                              <span className={cn(
                                "text-base font-black font-mono",
                                adminData.kpis.netIncome >= 0 ? "text-emerald-400" : "text-rose-500"
                              )}>
                                Rs. {adminData.kpis.netIncome.toLocaleString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {adminTab === 'rankings' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="grid grid-cols-1 lg:grid-cols-2 gap-6"
                  >
                    <div className="glass-card overflow-hidden">
                      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top 10 Vehicles by Sales</h3>
                        <Car className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div className="divide-y divide-white/5">
                        {[...(adminData.tables.topVehicles || [])].sort((a: any, b: any) => (b.sales || 0) - (a.sales || 0)).slice(0, 10).map((v: any, i: number) => (
                          <div key={i} className="px-4 py-2 flex items-center justify-between hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-black text-slate-500">#{i + 1}</span>
                              <span className="text-[11px] font-bold text-white">{v.vehicle}</span>
                            </div>
                            <span className="text-[11px] font-black text-emerald-500">Rs. {v.sales.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="glass-card overflow-hidden">
                      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Top 10 Drivers by Sales</h3>
                        <Users className="w-3.5 h-3.5 text-blue-500" />
                      </div>
                      <div className="divide-y divide-white/5">
                        {adminData.tables.topDrivers.map((d: any, i: number) => (
                          <div key={i} className="px-4 py-2 flex items-center justify-between hover:bg-white/5 transition-colors">
                            <div className="flex items-center gap-3">
                              <span className="text-[10px] font-black text-slate-500">#{i + 1}</span>
                              <span className="text-[11px] font-bold text-white">{adminData.driverNames?.[d.driver] || d.driver}</span>
                            </div>
                            <span className="text-[11px] font-black text-blue-500">Rs. {d.sales.toLocaleString()}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {adminTab === 'trips' && (
                  <>
                    <div className="flex justify-end mb-4 w-full">
                      <div className="glass-card p-2 px-3 flex flex-wrap items-center gap-2 max-w-full overflow-x-auto">
                        <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1.5 shrink-0"><Calendar className="w-3 h-3" /> Filter Range</span>
                        <div className="flex items-center gap-2 shrink-0">
                          <input
                            type="date"
                            className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm border border-slate-700 outline-none w-24 uppercase tracking-wider cursor-pointer"
                            value={adminFilters.startDate}
                            onChange={(e) => setAdminFilters({ ...adminFilters, startDate: e.target.value })}
                          />
                          <span className="text-slate-500 text-[10px]">-</span>
                          <input
                            type="date"
                            className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm border border-slate-700 outline-none w-24 uppercase tracking-wider cursor-pointer"
                            value={adminFilters.endDate}
                            onChange={(e) => setAdminFilters({ ...adminFilters, endDate: e.target.value })}
                          />
                          <History className="w-3.5 h-3.5 text-emerald-500 ml-1 shrink-0" />
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col xl:flex-row gap-6 items-start w-full">
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card overflow-hidden w-full lg:w-max max-w-full"
                      >
                        <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fuel Summary</h3>
                          <Activity className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                          <table className="w-full text-left">
                            <thead>
                              <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">Vehicle</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Hire Income</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">KM</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Personal</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Fuel Cost</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Fuel (L)</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">KM/L</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Fuel %</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {(adminData.tables.topVehicles || []).map((v: any, i: number) => (
                                <tr key={i} className="hover:bg-white/5 transition-colors group">
                                  <td className="px-4 py-3 text-[10px] font-bold text-white whitespace-nowrap">{v.vehicle}</td>
                                  <td className="px-4 py-3 text-[10px] font-bold text-emerald-500 whitespace-nowrap text-right">{v.hireIncome?.toLocaleString() || '0'}</td>
                                  <td className="px-4 py-3 text-[10px] font-bold text-emerald-500 whitespace-nowrap text-right">{v.mileage?.toLocaleString() || '0'}</td>
                                  <td className="px-4 py-3 text-[10px] font-bold text-amber-500 whitespace-nowrap text-right">{v.personalMileage?.toLocaleString() || '0'}</td>
                                  <td className="px-4 py-3 text-[10px] text-rose-400 whitespace-nowrap text-right">Rs. {Math.round(v.fuelCost || 0).toLocaleString()}</td>
                                  <td className="px-4 py-3 text-[10px] text-amber-400 whitespace-nowrap text-right" title={v.fuelCost && v.fuelLiters > 0 ? `Rs. ${(v.fuelCost / v.fuelLiters).toFixed(2)} / L` : undefined}>{v.fuelLiters > 0 ? (Math.round(v.fuelLiters * 10) / 10) : '0'} L</td>
                                  <td className="px-4 py-3 text-[10px] text-blue-400 whitespace-nowrap text-right">{v.fuelLiters > 0 ? (v.mileage / v.fuelLiters).toFixed(2) : '0.00'}</td>
                                  <td className="px-4 py-3 text-[10px] text-rose-400 whitespace-nowrap text-right">{v.fuelPercentage > 0 ? v.fuelPercentage.toFixed(2) + '%' : '0.00%'}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="glass-card overflow-hidden w-full lg:w-max max-w-full"
                      >
                        <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Fleet Summaries</h3>
                          <History className="w-3.5 h-3.5 text-emerald-500" />
                        </div>
                        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                          <table className="w-full text-left">
                            <thead>
                              <tr className="border-b border-white/5 bg-white/[0.02]">
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">Vehicle</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Hire Count</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Credit Count</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Cash Count</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Credit Income</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Cash Income</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Credit SC Due</th>
                                <th className="px-4 py-3 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap text-right">Cash SC Due</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {(() => {
                                const vehicles = adminData.tables.topVehicles || [];

                                let totalHireCount = 0;
                                let totalCreditCount = 0;
                                let totalCashCount = 0;
                                let totalCreditIncome = 0;
                                let totalCashIncome = 0;
                                let totalCreditScDue = 0;
                                let totalCashScDue = 0;

                                const rows = vehicles.map((v: any, i: number) => {
                                  totalHireCount += v.hireCount || 0;
                                  totalCreditCount += v.creditHireCount || 0;
                                  totalCashCount += v.cashHireCount || 0;
                                  totalCreditIncome += v.creditIncome || 0;
                                  totalCashIncome += v.cashIncome || 0;
                                  totalCreditScDue += v.creditScDue || 0;
                                  totalCashScDue += v.cashScDue || 0;

                                  return (
                                    <tr key={i} className="hover:bg-white/5 transition-colors group">
                                      <td className="px-4 py-3 text-[10px] font-bold text-white whitespace-nowrap">{v.vehicle}</td>
                                      <td className="px-4 py-3 text-[10px] font-bold text-emerald-500 whitespace-nowrap text-right">{v.hireCount || 0}</td>
                                      <td className="px-4 py-3 text-[10px] font-bold text-emerald-500 whitespace-nowrap text-right">{v.creditHireCount || 0}</td>
                                      <td className="px-4 py-3 text-[10px] font-bold text-emerald-500 whitespace-nowrap text-right">{v.cashHireCount || 0}</td>
                                      <td className="px-4 py-3 text-[10px] text-blue-400 whitespace-nowrap text-right">Rs. {Math.round(v.creditIncome || 0).toLocaleString()}</td>
                                      <td className="px-4 py-3 text-[10px] text-rose-400 whitespace-nowrap text-right">Rs. {Math.round(v.cashIncome || 0).toLocaleString()}</td>
                                      <td className="px-4 py-3 text-[10px] text-blue-400 whitespace-nowrap text-right">Rs. {Math.round(v.creditScDue || 0).toLocaleString()}</td>
                                      <td className="px-4 py-3 text-[10px] text-rose-400 whitespace-nowrap text-right">Rs. {Math.round(v.cashScDue || 0).toLocaleString()}</td>
                                    </tr>
                                  );
                                });

                                return (
                                  <>
                                    {rows}
                                    {vehicles.length > 0 && (
                                      <tr className="bg-emerald-500/10 border-t-2 border-emerald-500/30">
                                        <td className="px-4 py-4 text-[11px] font-black text-white whitespace-nowrap uppercase tracking-widest drop-shadow-md">Total</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-emerald-400 whitespace-nowrap text-right drop-shadow-md">{totalHireCount}</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-emerald-400 whitespace-nowrap text-right drop-shadow-md">{totalCreditCount}</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-emerald-400 whitespace-nowrap text-right drop-shadow-md">{totalCashCount}</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-blue-400 whitespace-nowrap text-right drop-shadow-md">Rs. {Math.round(totalCreditIncome).toLocaleString()}</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-rose-400 whitespace-nowrap text-right drop-shadow-md">Rs. {Math.round(totalCashIncome).toLocaleString()}</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-blue-400 whitespace-nowrap text-right drop-shadow-md">Rs. {Math.round(totalCreditScDue).toLocaleString()}</td>
                                        <td className="px-4 py-4 text-[11px] font-black text-rose-400 whitespace-nowrap text-right drop-shadow-md">Rs. {Math.round(totalCashScDue).toLocaleString()}</td>
                                      </tr>
                                    )}
                                  </>
                                );
                              })()}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    </div>
                  </>
                )}

                {adminTab === 'fleet' && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="glass-card overflow-hidden"
                  >
                    <div className="p-2.5 border-b border-white/5 bg-white/5 flex flex-col 2xl:flex-row items-start 2xl:items-center justify-between gap-2.5">
                      <div className="flex flex-col md:flex-row items-start md:items-center gap-3 md:gap-4 w-full 2xl:w-auto justify-between 2xl:justify-start">
                        <div className="flex items-center gap-1.5 bg-slate-900/60 p-0.5 rounded-xl border border-white/5">
                          <button
                            type="button"
                            onClick={() => setFleetSubTab('fleet')}
                            className={cn(
                              "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer",
                              fleetSubTab === 'fleet' ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                          >
                            Fleet Data
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFleetSubTab('payment-list');
                              fetchPaymentList();
                            }}
                            className={cn(
                              "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer",
                              fleetSubTab === 'payment-list' ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                          >
                            Payment List
                            <span className={cn(
                              "px-1.5 py-0.2 rounded-full text-[8.5px] font-bold",
                              fleetSubTab === 'payment-list' ? "bg-slate-950 text-white" : "bg-emerald-500/20 text-emerald-400"
                            )}>
                              {paymentList.filter((p: any) => String(p.status || 'Submitted').trim().toLowerCase() === 'submitted').length}
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setFleetSubTab('not-paid-hires')}
                            className={cn(
                              "px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap",
                              fleetSubTab === 'not-paid-hires' ? "bg-emerald-500 text-slate-950 shadow" : "text-slate-400 hover:text-white hover:bg-white/5"
                            )}
                          >
                            Not Paid Hires
                            <span className={cn(
                              "px-1.5 py-0.2 rounded-full text-[9px] font-bold",
                              fleetSubTab === 'not-paid-hires' ? "bg-slate-950 text-white" : "bg-rose-500/20 text-rose-400"
                            )}>
                              {(adminData?.tables?.notPaidHires || []).filter((r: any) => {
                                const k1 = String(r.rf || '').trim().toUpperCase();
                                const k2 = String(r.tripRef || '').trim().toUpperCase();
                                return !(k1 && paymentMap.has(k1)) && !(k2 && paymentMap.has(k2));
                              }).length}
                            </span>
                          </button>
                        </div>

                        {/* Pagination Controls */}
                        {fleetSubTab === 'fleet' && adminData.pagination && adminData.pagination.totalPages > 1 && (
                          <div className="flex items-center gap-3">
                            <p className="text-[9px] text-slate-500 font-medium whitespace-nowrap">
                              Showing <span className="text-white font-bold">{((adminData.pagination.page - 1) * 50) + 1}</span> to <span className="text-white font-bold">{Math.min(adminData.pagination.page * 50, adminData.pagination.totalItems)}</span> of <span className="text-white font-bold">{adminData.pagination.totalItems}</span>
                            </p>
                            <div className="flex items-center gap-1">
                              <button onClick={() => setAdminPage(prev => Math.max(1, prev - 1))} disabled={adminData.pagination.page === 1} className="p-1 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"><ChevronLeft className="w-3.5 h-3.5" /></button>
                              {Array.from({ length: Math.min(5, adminData.pagination.totalPages) }).map((_, i) => {
                                let pageNum = 1;
                                if (adminData.pagination.totalPages <= 5) pageNum = i + 1;
                                else if (adminData.pagination.page <= 3) pageNum = i + 1;
                                else if (adminData.pagination.page >= adminData.pagination.totalPages - 2) pageNum = adminData.pagination.totalPages - 4 + i;
                                else pageNum = adminData.pagination.page - 2 + i;
                                return (
                                  <button key={i} onClick={() => setAdminPage(pageNum)} className={cn("w-6 h-6 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center", adminData.pagination.page === pageNum ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-white hover:bg-white/5")}>{pageNum}</button>
                                );
                              })}
                              <button onClick={() => setAdminPage(prev => Math.min(adminData.pagination.totalPages, prev + 1))} disabled={adminData.pagination.page === adminData.pagination.totalPages} className="p-1 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all"><ChevronRight className="w-3.5 h-3.5" /></button>
                            </div>
                          </div>
                        )}

                        {fleetSubTab === 'payment-list' && (() => {
                          const PAYMENT_PAGE_SIZE = 20;
                          const totalPaymentItems = filteredPaymentList.length;
                          const totalPaymentPages = Math.max(1, Math.ceil(totalPaymentItems / PAYMENT_PAGE_SIZE));
                          const currentPaymentPage = Math.min(paymentPage, totalPaymentPages);
                          if (totalPaymentPages <= 1) return null;
                          return (
                            <div className="flex items-center gap-3">
                              <p className="text-[9px] text-slate-500 font-medium whitespace-nowrap">
                                Showing <span className="text-white font-bold">{((currentPaymentPage - 1) * PAYMENT_PAGE_SIZE) + 1}</span> to <span className="text-white font-bold">{Math.min(currentPaymentPage * PAYMENT_PAGE_SIZE, totalPaymentItems)}</span> of <span className="text-white font-bold">{totalPaymentItems}</span>
                              </p>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => setPaymentPage(prev => Math.max(1, prev - 1))}
                                  disabled={currentPaymentPage === 1}
                                  className="p-1 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all cursor-pointer"
                                >
                                  <ChevronLeft className="w-3.5 h-3.5" />
                                </button>
                                {Array.from({ length: Math.min(5, totalPaymentPages) }).map((_, i) => {
                                  let pageNum = 1;
                                  if (totalPaymentPages <= 5) pageNum = i + 1;
                                  else if (currentPaymentPage <= 3) pageNum = i + 1;
                                  else if (currentPaymentPage >= totalPaymentPages - 2) pageNum = totalPaymentPages - 4 + i;
                                  else pageNum = currentPaymentPage - 2 + i;
                                  return (
                                    <button
                                      key={i}
                                      type="button"
                                      onClick={() => setPaymentPage(pageNum)}
                                      className={cn("w-6 h-6 rounded-lg text-[10px] font-bold transition-all flex items-center justify-center cursor-pointer", currentPaymentPage === pageNum ? "bg-emerald-500 text-black" : "text-slate-400 hover:text-white hover:bg-white/5")}
                                    >
                                      {pageNum}
                                    </button>
                                  );
                                })}
                                <button
                                  type="button"
                                  onClick={() => setPaymentPage(prev => Math.min(totalPaymentPages, prev + 1))}
                                  disabled={currentPaymentPage === totalPaymentPages}
                                  className="p-1 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 transition-all cursor-pointer"
                                >
                                  <ChevronRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        {fleetSubTab === 'fleet' && (
                          <button
                            type="button"
                            onClick={() => {
                              setNotEnteredGarageEndOnly((prev) => !prev);
                              setAdminPage(1);
                            }}
                            className={cn(
                              "px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer border",
                              notEnteredGarageEndOnly
                                ? "bg-amber-500 text-slate-950 border-amber-400 shadow"
                                : "bg-slate-900/60 text-slate-300 hover:text-white border-white/10 hover:bg-white/5"
                            )}
                            title="Filter trips where Garage End is not entered (Hire trips only shown if Lak End Time is exceeded)"
                          >
                            Not Entered Garage End
                          </button>
                        )}
                        <div className="flex items-center gap-1.5 mr-2 w-80 hidden sm:flex">
                          <div className="relative flex-1">
                            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                            <input
                              type="text"
                              placeholder={fleetSubTab === 'payment-list' ? "Search payment list..." : "Search fleet data..."}
                              className="w-full bg-slate-900/50 border border-white/10 rounded-lg py-1.5 pl-8 pr-3 text-[10px] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                              value={fleetSubTab === 'payment-list' ? paymentSearch : fleetSearch}
                              onChange={(e) => {
                                if (fleetSubTab === 'payment-list') {
                                  setPaymentSearch(e.target.value);
                                  setPaymentPage(1);
                                } else {
                                  setFleetSearch(e.target.value);
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  if (fleetSubTab !== 'payment-list') {
                                    handleExecuteFleetSearch();
                                  }
                                }
                              }}
                            />
                            {fleetSubTab === 'payment-list' && paymentSearch && (
                              <button
                                type="button"
                                onClick={() => { setPaymentSearch(''); setPaymentPage(1); }}
                                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
                                title="Clear search"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              if (fleetSubTab !== 'payment-list') {
                                handleExecuteFleetSearch();
                              }
                            }}
                            className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] rounded-lg transition-all flex items-center gap-1 shadow-sm uppercase tracking-wider whitespace-nowrap cursor-pointer"
                            title={fleetSubTab === 'payment-list' ? "Search Payment List" : "Search Fleet Data"}
                          >
                            <Search className="w-3 h-3" />
                            Search
                          </button>
                        </div>
                        <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full hidden sm:inline-block">
                          {fleetSubTab === 'not-paid-hires' ? `${(adminData?.tables?.notPaidHires || []).filter((r: any) => { const k1 = String(r.rf || '').trim().toUpperCase(); const k2 = String(r.tripRef || '').trim().toUpperCase(); return !(k1 && paymentMap.has(k1)) && !(k2 && paymentMap.has(k2)); }).length} Records` : fleetSubTab === 'payment-list' ? `${filteredPaymentList.length} Records` : `${adminData.tables.fleetData.length} Records`}
                        </span>
                        <button
                          onClick={() => {
                            if (fleetSubTab === 'payment-list') {
                              fetchPaymentList();
                            } else {
                              fetchAdminSales();
                            }
                          }}
                          className="p-1.5 rounded-lg hover:bg-white/5 transition-all text-slate-400 hover:text-white cursor-pointer"
                          title="Refresh Data"
                        >
                          <RefreshCw className={cn("w-3.5 h-3.5", (fetchingAdmin || loadingPaymentList) && "animate-spin")} />
                        </button>
                        {fleetSubTab === 'fleet' && (
                          <>
                            <label className="px-3 py-1 bg-blue-500/10 text-blue-500 hover:bg-blue-500 hover:text-white rounded text-[10px] font-bold transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer">
                              {importingCsv ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
                              <span className="hidden sm:inline">{importingCsv ? 'Importing...' : 'Import CSV'}</span>
                              <input type="file" accept=".csv" className="hidden" onChange={handleCsvUpload} disabled={importingCsv} />
                            </label>
                            <button
                              onClick={handleExportCSV}
                              className="px-3 py-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-black rounded text-[10px] font-bold transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                              title="Export to CSV"
                            >
                              <Download className="w-3 h-3" />
                              Export CSV
                            </button>
                          </>
                        )}
                        {fleetSubTab === 'payment-list' && (
                          <button
                            onClick={handleExportPaymentCSV}
                            className="px-3 py-1 bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500 hover:text-black rounded text-[10px] font-bold transition-colors uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                            title="Export Payment List to CSV"
                          >
                            <Download className="w-3 h-3" />
                            Export CSV
                          </button>
                        )}
                      </div>
                    </div>
                    {fleetSubTab === 'not-paid-hires' ? (() => {
                      const notPaidRows = (adminData?.tables?.notPaidHires || []).filter((r: any) => {
                        const k1 = String(r.rf || '').trim().toUpperCase();
                        const k2 = String(r.tripRef || '').trim().toUpperCase();
                        if ((k1 && paymentMap.has(k1)) || (k2 && paymentMap.has(k2))) return false;
                        if (adminFilters.driver && adminFilters.driver !== 'All') {
                          if (String(r.driverId || '').trim().toUpperCase() !== String(adminFilters.driver).trim().toUpperCase()) return false;
                        }
                        const lakDatePart = String(r.lakEndTime || '').trim().split(' ')[0];
                        if (adminFilters.startDate && lakDatePart && lakDatePart < adminFilters.startDate) return false;
                        if (adminFilters.endDate && lakDatePart && lakDatePart > adminFilters.endDate) return false;
                        if (fleetSearch.trim()) {
                          const q = fleetSearch.trim().toLowerCase();
                          return (
                            String(r.rf || '').toLowerCase().includes(q) ||
                            String(r.tripRef || '').toLowerCase().includes(q) ||
                            String(r.driverName || '').toLowerCase().includes(q) ||
                            String(r.driverId || '').toLowerCase().includes(q) ||
                            String(r.vehicle || '').toLowerCase().includes(q) ||
                            String(r.lakEndTime || '').toLowerCase().includes(q)
                          );
                        }
                        return true;
                      });

                      return (
                        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)', height: 'calc(100vh - 200px)' }}>
                          <table className="w-full text-left relative">
                            <thead className="sticky top-0 z-20 bg-slate-900 shadow-md">
                              <tr className="border-b border-white/5 bg-white/[0.02]">
                                {['FR Ref', 'Trip Ref', 'Lak End Date', 'Driver Code', 'Driver Name', 'Vehicle', 'Final Price'].map((h) => (
                                  <th key={h} className="py-2 px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">
                                    {h}
                                  </th>
                                ))}
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {notPaidRows.length === 0 ? (
                                <tr>
                                  <td colSpan={7} className="py-12 text-center text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                                    {fetchingAdmin ? 'Loading Not Paid Hires...' : 'No Lak End Time exceeded unpaid hires found'}
                                  </td>
                                </tr>
                              ) : (
                                notPaidRows.map((r: any, idx: number) => {
                                  const rawPrice = String(r.finalPrice ?? '').trim();
                                  const numPrice = Number(rawPrice.replace(/[^\d.-]/g, ''));
                                  const hasPrice = rawPrice !== '' && !isNaN(numPrice);
                                  return (
                                    <tr key={r.rf || idx} className="transition-colors hover:bg-white/5">
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-bold text-white">
                                        {r.rf || '-'}
                                      </td>
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-mono text-slate-300">
                                        {r.tripRef || '-'}
                                      </td>
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-medium text-rose-400">
                                        {r.lakEndTime || '-'}
                                      </td>
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-mono font-bold text-emerald-400">
                                        {r.driverId || '-'}
                                      </td>
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-white font-medium">
                                        {r.driverName || r.driverId || '-'}
                                      </td>
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-slate-300 font-medium">
                                        {r.vehicle || '-'}
                                      </td>
                                      <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-bold text-emerald-400">
                                        {hasPrice ? `Rs. ${numPrice.toLocaleString()}` : '-'}
                                      </td>
                                    </tr>
                                  );
                                })
                              )}
                            </tbody>
                          </table>
                        </div>
                      );
                    })() : fleetSubTab === 'payment-list' ? (
                      <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)', height: 'calc(100vh - 200px)' }}>
                        <table className="w-full text-left relative">
                          <thead className="sticky top-0 z-20 bg-slate-900 shadow-md">
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                              {['Ref', 'Trip Ref', 'Driver', 'Vehicle', 'Final Price', 'Receipt Value', 'Balance', 'Receipt Image', 'Comments', 'Submitted Date', 'Status', 'Approved / Rejected By', 'Actions'].map((h) => (
                                <th key={h} className="py-2 px-4 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {filteredPaymentList.length === 0 ? (
                              <tr>
                                <td colSpan={13} className="py-12 text-center text-slate-500 text-[11px] font-bold uppercase tracking-wider">
                                  {loadingPaymentList ? 'Loading Payment List...' : (paymentSearch || paymentStatusFilter !== 'All') ? 'No matching bank receipts found' : 'No bank receipts found'}
                                </td>
                              </tr>
                            ) : (
                              (() => {
                                const PAYMENT_PAGE_SIZE = 20;
                                const totalPaymentPages = Math.max(1, Math.ceil(filteredPaymentList.length / PAYMENT_PAGE_SIZE));
                                const currentPaymentPage = Math.min(paymentPage, totalPaymentPages);
                                return filteredPaymentList.slice((currentPaymentPage - 1) * PAYMENT_PAGE_SIZE, currentPaymentPage * PAYMENT_PAGE_SIZE);
                              })().map((p: any, idx: number) => {
                                const fleetMatch = adminData?.tables?.fleetData?.find(
                                  (t: any) => (t.rf && t.rf === p.reference) || 
                                              (t.values?.[1] && t.values[1] === p.reference) ||
                                              (t.values?.[12] && p.tripRef && t.values[12] === p.tripRef)
                                );
                                const finalPriceRaw = (fleetMatch?.values?.[23] !== undefined && fleetMatch?.values?.[23] !== null && String(fleetMatch?.values?.[23]).trim() !== '')
                                  ? fleetMatch.values[23]
                                  : (p.finalPrice !== undefined && p.finalPrice !== null && String(p.finalPrice).trim() !== '' ? p.finalPrice : '');
                                const cleanPriceNum = Number(String(finalPriceRaw).replace(/[^\d.-]/g, ''));
                                const hasPrice = !isNaN(cleanPriceNum) && String(finalPriceRaw).trim() !== '';

                                return (
                                <tr key={p._id || idx} className="transition-colors group hover:bg-white/5">
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-bold text-white">
                                    {p.reference}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-slate-400 font-mono">
                                    {p.tripRef || '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-white font-medium">
                                    {p.driverId || '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-slate-300 font-medium">
                                    {p.vehicle || '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-bold text-sky-400">
                                    {hasPrice ? `Rs. ${cleanPriceNum.toLocaleString()}` : (finalPriceRaw || '-')}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap font-bold text-emerald-400">
                                    Rs. {Number(p.receiptValue || 0).toLocaleString()}
                                  </td>
                                  <td className={cn(
                                    "py-1.5 px-4 text-[11px] whitespace-nowrap font-bold",
                                    hasPrice ? (
                                      (Number(p.receiptValue || 0) - cleanPriceNum) === 0 ? "text-emerald-400" :
                                      (Number(p.receiptValue || 0) - cleanPriceNum) > 0 ? "text-amber-400" : "text-purple-400"
                                    ) : "text-slate-400"
                                  )}>
                                    {hasPrice ? (
                                      `Rs. ${(Math.round((Number(p.receiptValue || 0) - cleanPriceNum) * 100) / 100).toLocaleString()}`
                                    ) : '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap">
                                    {p.imageDataUrl ? (
                                      <button
                                        type="button"
                                        onClick={() => setFullscreenImage({ url: p.imageDataUrl, name: p.imageName || `${p.reference} Bank Receipt` })}
                                        className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 transition-colors text-[10px] font-bold cursor-pointer"
                                      >
                                        <Camera className="w-3 h-3" />
                                        <span>View Receipt</span>
                                      </button>
                                    ) : (
                                      <span className="text-slate-500">-</span>
                                    )}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] text-slate-300 max-w-xs truncate" title={p.comments}>
                                    {p.comments || '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-slate-400 font-mono">
                                    {p.createdAt ? new Date(p.createdAt).toLocaleString('sv-SE').replace('T', ' ') : '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap">
                                    <div className="flex flex-col items-start gap-0.5">
                                      <span
                                        title={p.status === 'Rejected' && p.rejectionReason ? `Reason: ${p.rejectionReason}` : undefined}
                                        className={cn(
                                          "px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider border",
                                          p.status === 'Approved' ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30" :
                                            p.status === 'Rejected' ? "bg-rose-500/15 text-rose-400 border-rose-500/30" :
                                              "bg-amber-500/15 text-amber-400 border-amber-500/30"
                                        )}
                                      >
                                        {p.status || 'Submitted'}
                                      </span>
                                      {p.status === 'Rejected' && p.rejectionReason && (
                                        <span className="text-[10px] text-rose-400/90 max-w-[160px] truncate" title={p.rejectionReason}>
                                          {p.rejectionReason}
                                        </span>
                                      )}
                                    </div>
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap text-slate-300 font-medium">
                                    {p.reviewedBy || '-'}
                                  </td>
                                  <td className="py-1.5 px-4 text-[11px] whitespace-nowrap">
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        disabled={updatingPaymentId === p._id || p.status === 'Approved' || p.status === 'Rejected'}
                                        onClick={() => handleUpdatePaymentStatus(p._id, 'Approved', p.reference)}
                                        className={cn(
                                          "px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all",
                                          p.status === 'Approved' || p.status === 'Rejected'
                                            ? "bg-emerald-500/10 text-emerald-400/40 border border-emerald-500/10 cursor-not-allowed opacity-50"
                                            : "bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-slate-950 shadow-sm border border-emerald-500/30 cursor-pointer"
                                        )}
                                        title={p.status === 'Approved' || p.status === 'Rejected' ? `Already ${p.status}${p.reviewedBy ? ` by ${p.reviewedBy}` : ''}` : "Approve Payment"}
                                      >
                                        {updatingPaymentId === p._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                                        <span>Approve</span>
                                      </button>
                                      <button
                                        type="button"
                                        disabled={updatingPaymentId === p._id || p.status === 'Approved' || p.status === 'Rejected'}
                                        onClick={() => {
                                          setRejectPaymentTarget({ id: p._id, reference: p.reference });
                                          setRejectReasonText('');
                                        }}
                                        className={cn(
                                          "px-2 py-0.5 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all",
                                          p.status === 'Approved' || p.status === 'Rejected'
                                            ? "bg-rose-500/10 text-rose-400/40 border border-rose-500/10 cursor-not-allowed opacity-50"
                                            : "bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white shadow-sm border border-rose-500/30 cursor-pointer"
                                        )}
                                        title={p.status === 'Approved' || p.status === 'Rejected' ? `Already ${p.status}${p.reviewedBy ? ` by ${p.reviewedBy}` : ''}` : "Reject Payment"}
                                      >
                                        <X className="w-3 h-3" />
                                        <span>Reject</span>
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                              })
                            )}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)', height: 'calc(100vh - 200px)' }}>
                        <table className="w-full text-left relative">
                        <thead className="sticky top-0 z-20 bg-slate-900 shadow-md">
                          <tr className="border-b border-white/5 bg-white/[0.02]">
                            {[
                              'Status', 'STAFF COMMENT', 'FR Ref', 'Purpose', 'Start TS', 'Driver', 'Vehicle Num',
                              'Garage Start', 'Garage End', 'End TS', 'Lak End Time',
                              'Fuel Cost', 'Fuel Meter', 'Fuel Liters', '2nd Fuel Cost', '2nd Fuel Meter', '2nd Fuel Liters', 'Comments', 'Repair Cost', 'Repair Meter', 'Trip Ref',
                              'SC Due Amount', 'Drv Comms', 'Trip Start Meter',
                              'Trip End Meter', 'Pkg Balance Mileage', 'Loss (Start)',
                              'Loss (End)', 'Total Mileage', 'Final Price', 'Fuel Update TS', 'Payment Type',
                              'Actions'
                            ].map(h => (
                              <th key={h} className={cn(
                                "py-1.5 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap",
                                (h === 'Status' || h === 'STAFF COMMENT') ? "px-2 sm:px-4" : "px-4",
                                h === 'Actions' ? "sticky right-0 z-10 bg-slate-900 shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.5)] border-l border-white/5" : ""
                              )}>
                                {h === 'STAFF COMMENT' ? (
                                  <>
                                    <span className="sm:hidden">STF CMM</span>
                                    <span className="hidden sm:inline">STAFF COMMENT</span>
                                  </>
                                ) : h === 'FR Ref' ? (
                                  <>
                                    <span className="sm:hidden">FR REF</span>
                                    <span className="hidden sm:inline">FR Ref</span>
                                  </>
                                ) : (
                                  h
                                )}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {adminData.tables.fleetData.map((t: any, i: number) => {
                            const vehicleNum = t.values[4];
                            const rawGarageStart = t.values[6];

                            const currentStatusStr = String(t.values[0] || '').toLowerCase();
                            const isCurrentIgnoredForAlerts = currentStatusStr.includes('cancel') || currentStatusStr.includes('approved');
                            const isPurposeFiltered = adminFilters.purpose !== 'All';
                            const prevTrip = vehicleNum ? prevTripMap.get(t) : null;
                            const rawPrevGarageEnd = prevTrip ? prevTrip.values[8] : null;

                            let mismatch = 0;
                            let hasMismatch = false;

                            if (
                              !isCurrentIgnoredForAlerts && !isPurposeFiltered &&
                              rawGarageStart !== undefined && rawGarageStart !== null && String(rawGarageStart).trim() !== '' &&
                              rawPrevGarageEnd !== undefined && rawPrevGarageEnd !== null && String(rawPrevGarageEnd).trim() !== ''
                            ) {
                              const garageStart = Number(String(rawGarageStart).replace(/[^\d.-]/g, ''));
                              const prevGarageEnd = Number(String(rawPrevGarageEnd).replace(/[^\d.-]/g, ''));
                              if (!isNaN(garageStart) && !isNaN(prevGarageEnd) && garageStart !== prevGarageEnd) {
                                mismatch = Math.abs(garageStart - prevGarageEnd);
                                hasMismatch = mismatch > 0;
                              }
                            }

                            const getFuelLiterTooltip = (idx: string | number) => {
                              if (idx === 'fuel_liters') {
                                const rawCost = t.values[9];
                                const cost = Number(String(rawCost || '').replace(/[^\d.-]/g, ''));

                                const rawComments = t.values[10] || '';
                                const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                let litersStr = '';
                                if (fuelMatches.length > 0) {
                                  const fuelStr = fuelMatches[fuelMatches.length - 1][1];
                                  const m = fuelStr.match(/Liters:\s*([\d.]+)/i);
                                  if (m) litersStr = m[1];
                                }
                                const liters = Number(litersStr);
                                if (!isNaN(cost) && cost > 0 && !isNaN(liters) && liters > 0) {
                                  return `Rs. ${(cost / liters).toFixed(2)} / L`;
                                }
                              } else if (idx === 26) {
                                const rawCost = t.values[24];
                                const cost = Number(String(rawCost || '').replace(/[^\d.-]/g, ''));
                                const rawLiters = t.values[26];
                                const liters = Number(String(rawLiters || '').replace(/[^\d.-]/g, ''));
                                if (!isNaN(cost) && cost > 0 && !isNaN(liters) && liters > 0) {
                                  return `Rs. ${(cost / liters).toFixed(2)} / L`;
                                }
                              }
                              return undefined;
                            };

                            return (
                              <tr
                                key={i}
                                className="transition-colors group hover:bg-white/5"
                              >
                                {[0, 'staff_comment', 1, 5, 2, 3, 4, 6, 8, 7, 'lak_end_time', 9, 'fuel_meter', 'fuel_liters', 24, 25, 26, 10, 11, 'repair_meter', 12, 13, 14, 15, 16, 17, 18, 19, 22, 23, 28, 32].map((idx) => {
                                  const cellTooltip = (hasMismatch && idx === 6)
                                    ? `${mismatch} km mismatch with the last trip for this vehicle`
                                    : idx === 'staff_comment'
                                      ? (t.values[27] ? String(t.values[27]) : undefined)
                                      : getFuelLiterTooltip(idx);

                                  return (
                                    <td
                                      key={idx}
                                      className={cn(
                                        "py-1.5 text-[11px] whitespace-nowrap",
                                        (idx === 0 || idx === 'staff_comment') ? "px-2 sm:px-4" : "px-4",
                                        hasMismatch && idx === 6 ? "font-bold" : ""
                                      )}
                                      title={cellTooltip}
                                    >
                                      {idx === 'staff_comment' ? (
                                        <div
                                          onClick={() => {
                                            const rawComment = t.values[27] || '';
                                            const isDate = /^\d{1,2}\/\d{1,2}\/\d{4}/.test(String(rawComment).trim()) && (!t.values[28] || String(t.values[28]).trim() === '');
                                            const currentComment = isDate ? '' : rawComment;
                                            setCommentTarget({ rf: t.rf, comment: currentComment });
                                            setCommentText(currentComment);
                                            setShowCommentModal(true);
                                          }}
                                          title={(() => {
                                            const rawComment = t.values[27] || '';
                                            const isDate = /^\d{1,2}\/\d{1,2}\/\d{4}/.test(String(rawComment).trim()) && (!t.values[28] || String(t.values[28]).trim() === '');
                                            return isDate ? undefined : (rawComment ? String(rawComment) : undefined);
                                          })()}
                                          className="flex items-center gap-1 sm:gap-2 cursor-pointer hover:bg-white/10 p-1 rounded transition-colors group min-w-[40px] sm:min-w-[80px]"
                                        >
                                          {(() => {
                                            const rawComment = t.values[27] || '';
                                            const isDate = /^\d{1,2}\/\d{1,2}\/\d{4}/.test(String(rawComment).trim()) && (!t.values[28] || String(t.values[28]).trim() === '');
                                            const commentVal = isDate ? '' : rawComment;
                                            if (commentVal) {
                                              const commentStr = String(commentVal).trim();
                                              const words = commentStr ? commentStr.split(/\s+/) : [];
                                              const preview = words.length > 4 ? words.slice(0, 4).join(' ') + '...' : commentStr;
                                              return (
                                                <span className="text-white text-[11px]" title={String(commentVal)}>
                                                  {preview}
                                                </span>
                                              );
                                            }
                                            return (
                                              <span className="text-slate-500 italic text-[10px] flex items-center gap-1">
                                                <Plus className="w-3 h-3" /> Add
                                              </span>
                                            );
                                          })()}
                                          {!/^\d{1,2}\/\d{1,2}\/\d{4}/.test(String(t.values[27] || "").trim()) && t.values[27] && <Edit className="w-3 h-3 text-emerald-500 opacity-0 group-hover:opacity-100 transition-opacity" />}
                                        </div>
                                      ) : idx === 'lak_end_time' ? (
                                        <span className="text-slate-200 font-medium">
                                          {(() => {
                                            if (t.lakEndTime) return t.lakEndTime;
                                            const tripBookingRef = String(t.values?.[12] || '').trim().toUpperCase();
                                            const lakMatch = tripBookingRef && Array.isArray(reportLakMobileData)
                                              ? reportLakMobileData.find((b: any) => String(b?.id ?? '').trim().toUpperCase() === tripBookingRef)
                                              : null;
                                            const rawDt = lakMatch?.estimatedCompletedAt || lakMatch?.completedAt;
                                            if (!rawDt) return '-';
                                            const parts = String(rawDt).trim().split('T');
                                            return parts.length === 2 ? `${parts[0]} ${parts[1].substring(0, 5)}` : String(rawDt);
                                          })()}
                                        </span>
                                      ) : idx === 'repair_meter' ? (
                                        <span className="text-white">
                                          {t.repairMeter || t.values[35] || (t.values[5] === 'Repair' ? (t.values[6] || t.values[8] || '-') : '-')}
                                        </span>
                                      ) : idx === 'fuel_meter' || idx === 'fuel_liters' ? (
                                        <span className="text-white" title={getFuelLiterTooltip(idx)}>
                                          {(() => {
                                            const rawComments = t.values[10] || '';
                                            const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                            if (fuelMatches.length > 0) {
                                              const fuelStr = fuelMatches[fuelMatches.length - 1][1];
                                              if (idx === 'fuel_meter') {
                                                const m = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
                                                return m ? m[1] : '-';
                                              } else {
                                                const m = fuelStr.match(/Liters:\s*([\d.]+)/i);
                                                return m ? m[1] : '-';
                                              }
                                            } else {
                                              const oldFuelRegex = /\(Fuel Meter:\s*([\d.]+)\s*KM\)/i;
                                              const oldFuelMatch = rawComments.match(oldFuelRegex);
                                              if (oldFuelMatch && idx === 'fuel_meter') return oldFuelMatch[1];
                                              return '-';
                                            }
                                          })()}
                                        </span>
                                      ) : idx === 0 ? (
                                        <div className="flex items-center gap-1.5">
                                          <div className="relative inline-flex items-center justify-center">
                                          <select
                                            value={t.values[idx as number] || 'Pending'}
                                            onChange={async (e) => {
                                              const newStatus = e.target.value;
                                              const newValues = [...t.values];
                                              newValues[0] = newStatus;
                                              setAlert({ type: 'warning', message: 'Updating status...' });
                                              try {
                                                const res = await fetch('/api/admin/edit-trip', {
                                                  method: 'PUT',
                                                  headers: { 'Content-Type': 'application/json' },
                                                  body: JSON.stringify({ reference: t.rf, rawValues: newValues })
                                                });
                                                const data = await safeJson(res);
                                                if (data.error) throw new Error(data.error);
                                                setAlert({ type: 'success', message: 'Status updated!' });

                                                // Update local state optimistically
                                                const newFleetData = [...adminData.tables.fleetData];
                                                const rowIdx = newFleetData.findIndex((r: any) => r.rf === t.rf);
                                                if (rowIdx > -1) {
                                                  newFleetData[rowIdx].values[0] = newStatus;
                                                  newFleetData[rowIdx].status = newStatus;
                                                  setAdminData({
                                                    ...adminData,
                                                    tables: {
                                                      ...adminData.tables,
                                                      fleetData: newFleetData
                                                    }
                                                  });
                                                }
                                              } catch (err: any) {
                                                setAlert({ type: 'error', message: err.message || 'Failed to update status' });
                                              }
                                            }}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                                          >
                                            <option value="Pending" className="bg-slate-800 text-white font-bold">Pending</option>
                                            <option value="Approved" className="bg-slate-800 text-white font-bold">Approved</option>
                                            <option value="Cancelled" className="bg-slate-800 text-white font-bold">Cancelled</option>
                                          </select>
                                          <div
                                            className={cn(
                                              "pointer-events-none flex items-center justify-center font-black leading-none text-center",
                                              "w-3.5 h-3.5 rounded-full text-[10px] sm:w-auto sm:h-auto sm:px-2 sm:py-1 sm:text-[8px] sm:uppercase sm:tracking-widest",
                                              (t.values[idx as number] || 'Pending') === 'Approved' ? "bg-green-300 text-green-900" :
                                                (t.values[idx as number] || 'Pending') === 'Cancelled' ? "bg-red-500 text-white" :
                                                  "bg-yellow-200 text-yellow-900"
                                            )}
                                          >
                                            <span className="sm:hidden">
                                              {(() => {
                                                const st = String(t.values[idx as number] || 'Pending').toLowerCase();
                                                if (st.includes('approved')) return 'A';
                                                if (st.includes('cancel')) return 'C';
                                                return 'P';
                                              })()}
                                            </span>
                                            <span className="hidden sm:inline">
                                              {t.values[idx as number] || 'Pending'}
                                            </span>
                                          </div>
                                        </div>

                                        {/* Payment Approved / Rejected Symbol */}
                                        {(() => {
                                          const tripRefKey = String(t.rf || t.values?.[1] || '').trim().toUpperCase();
                                          const tripBookingKey = String(t.values?.[12] || '').trim().toUpperCase();
                                          const matchedPayment = (tripRefKey && paymentMap.get(tripRefKey)) || (tripBookingKey && paymentMap.get(tripBookingKey));
                                          const effectiveStatus = matchedPayment?.status || t.paymentStatus;
                                          if (!effectiveStatus) return null;

                                          const receiptImg = matchedPayment?.imageDataUrl || t.paymentReceiptImage;
                                          const receiptVal = matchedPayment?.receiptValue || t.paymentValue;

                                          if (effectiveStatus === 'Approved') {
                                            return (
                                              <button
                                                type="button"
                                                title={`Payment Approved${receiptVal ? ` (Rs. ${Number(receiptVal).toLocaleString()})` : ''}${receiptImg ? ' - Click to view receipt' : ''}`}
                                                onClick={(e) => {
                                                  if (receiptImg) {
                                                    e.stopPropagation();
                                                    setFullscreenImage({ url: receiptImg, name: `${t.rf || 'Fleet'} Bank Receipt` });
                                                  }
                                                }}
                                                className={cn(
                                                  "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm",
                                                  receiptImg ? "cursor-pointer hover:bg-emerald-500/30 active:scale-95 transition-all" : "cursor-default"
                                                )}
                                              >
                                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                                                <span className="hidden sm:inline">Paid</span>
                                              </button>
                                            );
                                          }

                                          if (effectiveStatus === 'Rejected') {
                                            return (
                                              <button
                                                type="button"
                                                title={`Payment Rejected${receiptVal ? ` (Rs. ${Number(receiptVal).toLocaleString()})` : ''}${receiptImg ? ' - Click to view receipt' : ''}`}
                                                onClick={(e) => {
                                                  if (receiptImg) {
                                                    e.stopPropagation();
                                                    setFullscreenImage({ url: receiptImg, name: `${t.rf || 'Fleet'} Bank Receipt` });
                                                  }
                                                }}
                                                className={cn(
                                                  "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm",
                                                  receiptImg ? "cursor-pointer hover:bg-rose-500/30 active:scale-95 transition-all" : "cursor-default"
                                                )}
                                              >
                                                <XCircle className="w-3 h-3 text-rose-400" />
                                                <span className="hidden sm:inline">Pay Rej</span>
                                              </button>
                                            );
                                          }

                                          return (
                                            <button
                                              type="button"
                                              title={`Payment Submitted (Pending Review)${receiptVal ? ` - Rs. ${Number(receiptVal).toLocaleString()}` : ''}${receiptImg ? ' - Click to view receipt' : ''}`}
                                              onClick={(e) => {
                                                if (receiptImg) {
                                                  e.stopPropagation();
                                                  setFullscreenImage({ url: receiptImg, name: `${t.rf || 'Fleet'} Bank Receipt` });
                                                }
                                              }}
                                              className={cn(
                                                "inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm",
                                                receiptImg ? "cursor-pointer hover:bg-amber-500/30 active:scale-95 transition-all" : "cursor-default"
                                              )}
                                            >
                                              <Clock className="w-3 h-3 text-amber-400" />
                                              <span className="hidden sm:inline">Pay Sub</span>
                                            </button>
                                          );
                                        })()}

                                        {/* Credit Hire Badge (from Lak Mobile) */}
                                        {(() => {
                                          const isHire = String(t.purpose || t.values?.[5] || '').trim() === 'Hire';
                                          if (!isHire) return null;
                                          const tripBookingRef = String(t.values?.[12] || '').trim().toUpperCase();
                                          const lakBookingMatch = tripBookingRef && Array.isArray(reportLakMobileData)
                                            ? reportLakMobileData.find((b: any) => String(b?.id ?? '').trim().toUpperCase() === tripBookingRef)
                                            : null;
                                          const isLakCredit = lakBookingMatch
                                            ? (
                                                String(lakBookingMatch.paymentType || '').trim().toUpperCase() === 'CP' ||
                                                String(lakBookingMatch.paymentType || '').trim().toUpperCase() === 'CREDIT' ||
                                                String(lakBookingMatch.settlementType || '').trim().toUpperCase() === 'CREDIT' ||
                                                Boolean(lakBookingMatch.isCorporate)
                                              )
                                            : Boolean(t.isCreditHire);
                                          if (!isLakCredit) return null;
                                          return (
                                            <span
                                              title={`Credit Hire (Lak Mobile Ref: ${tripBookingRef})`}
                                              className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-black uppercase tracking-wider bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm whitespace-nowrap"
                                            >
                                              Credit Hire
                                            </span>
                                          );
                                        })()}
                                      </div>
                                      ) : idx === 5 ? (
                                        <span className={cn(
                                          "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                          t.values[idx as number] === 'Hire' ? "bg-emerald-500/10 text-emerald-500" : "bg-blue-500/10 text-blue-500"
                                        )}>
                                          {t.values[idx as number]}
                                        </span>
                                      ) : idx === 10 ? (
                                        <span className="font-sans font-normal text-white">
                                          {(() => {
                                            let val = (t.values[10] || '').toString();
                                            val = val.replace(/\(Fuel - (.*?)\)/g, '').replace(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/ig, '').trim();
                                            return val || '-';
                                          })()}
                                        </span>
                                      ) : idx === 1 ? (
                                        <div className="flex items-center gap-2">
                                          {(() => {
                                            const sLossRaw = t.values[18];
                                            const eLossRaw = t.values[19];
                                            if (sLossRaw !== undefined && sLossRaw !== null && String(sLossRaw).trim() !== '' &&
                                              eLossRaw !== undefined && eLossRaw !== null && String(eLossRaw).trim() !== '') {
                                              const sLoss = Number(String(sLossRaw).replace(/[^\d.-]/g, ''));
                                              const eLoss = Number(String(eLossRaw).replace(/[^\d.-]/g, ''));
                                              if (!isNaN(sLoss) && !isNaN(eLoss) && sLoss !== eLoss) {
                                                const currentStatusStr = String(t.values[0] || '').toLowerCase();
                                                if (!currentStatusStr.includes('cancel') && !currentStatusStr.includes('approved')) {
                                                  return <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse shrink-0" title="Start and End Loss mismatch"></span>;
                                                }
                                              }
                                            }
                                            return null;
                                          })()}
                                          <span className="text-white">{t.values[idx as number] !== undefined && t.values[idx as number] !== null ? t.values[idx as number].toString() : '-'}</span>
                                        </div>
                                      ) : idx === 32 ? (
                                        <span className="font-sans font-normal text-white">
                                          {(() => {
                                            const hasFuel = Boolean(
                                              (t.values[9] !== undefined && t.values[9] !== null && String(t.values[9]).trim() !== '' && t.values[9] !== '0' && t.values[9] !== 0) ||
                                              (t.values[24] !== undefined && t.values[24] !== null && String(t.values[24]).trim() !== '' && t.values[24] !== '0' && t.values[24] !== 0) ||
                                              (t.values[25] !== undefined && t.values[25] !== null && String(t.values[25]).trim() !== '') ||
                                              (t.values[26] !== undefined && t.values[26] !== null && String(t.values[26]).trim() !== '') ||
                                              (t.values[28] !== undefined && t.values[28] !== null && String(t.values[28]).trim() !== '') ||
                                              (t.values[10] && String(t.values[10]).includes('(Fuel'))
                                            );
                                            if (!hasFuel) return '-';
                                            return t.values[32] || 'Office card';
                                          })()}
                                        </span>
                                      ) : (idx === 15 || idx === 16) ? (
                                        <div className="flex items-center gap-2">
                                          <span className="font-sans font-normal text-white">
                                            {(t.values[idx] !== undefined && t.values[idx] !== null && String(t.values[idx]).trim() !== '')
                                              ? `${t.values[idx]} KM`
                                              : '-'}
                                          </span>
                                          {(() => {
                                            const targetPattern = idx === 15 ? 'TripStartMeter' : 'TripEndMeter';
                                            const hasImg = (t.images || []).some((img: any) => img.name && img.name.includes(targetPattern));
                                            if (!hasImg) return null;
                                            return (
                                              <button
                                                type="button"
                                                onClick={async (e) => {
                                                  e.stopPropagation();
                                                  setViewingImages({ rf: t.rf, images: null, loading: true });
                                                  try {
                                                    const res = await fetch(`/api/admin/trip-images?ref=${t.rf}`);
                                                    const data = await safeJson(res);
                                                    const allImgs = data.images || [];
                                                    setViewingImages({ rf: t.rf, images: allImgs, loading: false });
                                                    const matched = allImgs.find((img: any) => img.name && img.name.includes(targetPattern));
                                                    if (matched) {
                                                      setFullscreenImage({ url: matched.dataUrl, name: matched.name });
                                                    }
                                                  } catch (err) {
                                                    setViewingImages({ rf: t.rf, images: [], loading: false });
                                                  }
                                                }}
                                                className={`p-1 rounded transition-colors cursor-pointer ${idx === 15 ? 'bg-blue-500/10 hover:bg-blue-500/20 text-blue-400' : 'bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400'}`}
                                                title={`View ${idx === 15 ? 'Trip Start' : 'Trip End'} Meter Image`}
                                              >
                                                <Camera className="w-3.5 h-3.5" />
                                              </button>
                                            );
                                          })()}
                                        </div>
                                      ) : (
                                        <span className={cn(
                                          "font-sans font-normal flex items-center gap-1.5",
                                          (idx === 13 || idx === 14 || idx === 23) ? "text-emerald-500" :
                                            (idx === 9 || idx === 11 || idx === 24) ? "text-rose-400" : "text-white"
                                        )} title={getFuelLiterTooltip(idx)}>
                                          {hasMismatch && idx === 6 && (
                                            <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse shrink-0"></span>
                                          )}
                                          {(() => {
                                            const isFinished = t.values[8] !== undefined && t.values[8] !== null && String(t.values[8]).trim() !== '';
                                            if (!isFinished && (idx === 18 || idx === 19 || idx === 22)) {
                                              return '0';
                                            }
                                            if (idx === 18 && (t.values[idx as number] === undefined || t.values[idx as number] === null || String(t.values[idx as number]).trim() === '')) {
                                              return '0';
                                            }
                                            return (t.values[idx as number] !== undefined && t.values[idx as number] !== null) ? t.values[idx as number].toString() : '-';
                                          })()}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                                <td className={cn(
                                  "px-6 py-2 text-[11px] whitespace-nowrap sticky right-0 bg-slate-900 group-hover:bg-slate-800 shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.5)] border-l border-white/5 transition-colors",
                                  activeActionRowRef === t.rf ? "z-50" : "z-10"
                                )}>
                                  <div className="relative group/action">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setActiveActionRowRef(activeActionRowRef === t.rf ? null : t.rf);
                                      }}
                                      className="p-2 hover:bg-white/10 rounded-full transition-colors cursor-pointer outline-none active:scale-95"
                                      title="Actions"
                                    >
                                      <MoreVertical className="w-3.5 h-3.5 text-slate-400 hover:text-white transition-colors" />
                                    </button>

                                    {activeActionRowRef === t.rf && (
                                      <div
                                        className="fixed inset-0 z-[40]"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setActiveActionRowRef(null);
                                        }}
                                      />
                                    )}

                                    <div
                                      className={cn(
                                        "absolute right-full top-0 mr-2 w-36 bg-slate-800 border border-slate-700/80 rounded-xl shadow-2xl transition-all flex flex-col gap-1 p-1.5 z-[60]",
                                        activeActionRowRef === t.rf ? "opacity-100 visible" : "opacity-0 invisible group-hover/action:opacity-100 group-hover/action:visible"
                                      )}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveActionRowRef(null);
                                          setViewingTrip(t);
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-sky-400 rounded-lg w-full text-left text-[11px] font-bold transition-colors cursor-pointer"
                                      >
                                        <Eye className="w-3.5 h-3.5" /> View Trip
                                      </button>
                                      <button
                                        type="button"
                                        onClick={async () => {
                                          setActiveActionRowRef(null);
                                          setViewingImages({ rf: t.rf, images: null, loading: true });
                                          try {
                                            const res = await fetch(`/api/admin/trip-images?ref=${t.rf}`);
                                            const data = await safeJson(res);
                                            setViewingImages({ rf: t.rf, images: data.images || [], loading: false });
                                          } catch (err) {
                                            setViewingImages({ rf: t.rf, images: [], loading: false });
                                          }
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-emerald-400 rounded-lg w-full text-left text-[11px] font-bold transition-colors cursor-pointer"
                                      >
                                        <ImageIcon className="w-3.5 h-3.5" /> Proofs {t.imageCount !== undefined ? `(${t.imageCount})` : ''}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveActionRowRef(null);
                                          let fMeter = '';
                                          let fLiters = '';
                                          let cleanComments = t.values[10] || '';
                                          const fuelMatches: any[] = Array.from(cleanComments.toString().matchAll(/\(Fuel - (.*?)\)/g));
                                          if (fuelMatches.length > 0) {
                                            const fuelStr = fuelMatches[fuelMatches.length - 1][1];
                                            const m1 = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
                                            if (m1) fMeter = m1[1];
                                            const m2 = fuelStr.match(/Liters:\s*([\d.]+)/i);
                                            if (m2) fLiters = m2[1];
                                          } else {
                                            const oldMatch = cleanComments.toString().match(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/i);
                                            if (oldMatch) fMeter = oldMatch[1];
                                          }
                                          cleanComments = cleanComments.toString().replace(/\(Fuel - (.*?)\)/g, '').replace(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/ig, '').trim();
                                          setEditingTrip({ ...t, fMeter, fLiters, cleanComments });
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-emerald-400 rounded-lg w-full text-left text-[11px] font-bold transition-colors cursor-pointer"
                                      >
                                        <Edit className="w-3.5 h-3.5" /> Edit Trip
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setActiveActionRowRef(null);
                                          handleDeleteFleetRow(t.rf);
                                        }}
                                        className="flex items-center gap-2 px-3 py-2 hover:bg-white/5 text-red-400 rounded-lg w-full text-left text-[11px] font-bold transition-colors cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" /> Delete Trip
                                      </button>
                                    </div>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    )}

                    {/* Pagination Controls moved to top */}
                  </motion.div>
                )}
              </div>
            ) : null}



            {adminTab === 'driver-manage' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="glass-card p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <Users className="w-3.5 h-3.5 text-emerald-500" />
                      <h3 className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Driver Management</h3>
                    </div>
                    <button
                      onClick={() => setAddingDriver({ username: '', password: '', name: '', phone: '', role: 'driver', status: 'Active', vehicle: 'Unassigned', driverLevel: '' })}
                      className="flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl text-[11px] font-black transition-colors uppercase tracking-wider shadow-lg shadow-emerald-500/20"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Driver
                    </button>
                  </div>

                  <div className="flex flex-col md:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search drivers..."
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                        value={driverManageFilters.search}
                        onChange={(e) => setDriverManageFilters({ ...driverManageFilters, search: e.target.value })}
                      />
                    </div>
                    <div className="flex flex-wrap gap-4">
                      <select
                        className="bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-500"
                        value={driverManageFilters.driver}
                        onChange={(e) => setDriverManageFilters({ ...driverManageFilters, driver: e.target.value })}
                      >
                        <option value="All">All Drivers</option>
                        {adminData?.filterOptions?.drivers?.map((d: string) => (
                          <option key={d} value={d}>{adminData.driverNames?.[d] || d}</option>
                        ))}
                      </select>
                      <select
                        className="bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-500"
                        value={driverManageFilters.status}
                        onChange={(e) => setDriverManageFilters({ ...driverManageFilters, status: e.target.value })}
                      >
                        <option value="All">All Statuses</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                      </select>
                      <select
                        className="bg-slate-900/50 border border-white/10 rounded-xl px-4 py-2 text-[11px] text-white focus:outline-none focus:border-emerald-500"
                        value={driverManageFilters.vehicle}
                        onChange={(e) => setDriverManageFilters({ ...driverManageFilters, vehicle: e.target.value })}
                      >
                        <option value="All">All Vehicles</option>
                        <option value="Unassigned">Unassigned</option>
                        {adminData?.filterOptions?.vehicles?.map((v: string) => (
                          <option key={v} value={v}>{v}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {adminData?.tables?.driversList?.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-white/5 bg-white/[0.02]">
                            {['User Name', 'Password', 'Role', 'Level', 'Name', 'Phone Number', 'Assigned Vehicle', 'Status', 'Actions'].map(h => (
                              <th key={h} className={cn(
                                "px-4 py-1.5 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap",
                                h === 'Actions' ? "sticky right-0 z-10 bg-slate-900 shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.5)] border-l border-white/5 w-[1%]" : "",
                                h === 'Name' ? "w-full" : ""
                              )}>
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {adminData.tables.driversList.filter((driver: any) => {
                            const searchTerm = driverManageFilters.search.toLowerCase();
                            if (searchTerm && !driver.username.toLowerCase().includes(searchTerm) && !(driver.name || '').toLowerCase().includes(searchTerm)) {
                              return false;
                            }
                            if (driverManageFilters.driver !== 'All' && driver.username !== driverManageFilters.driver) {
                              return false;
                            }
                            if (driverManageFilters.status !== 'All' && driver.status !== driverManageFilters.status) {
                              return false;
                            }
                            let assignedVehicle = "Unassigned";
                            Object.keys(vehicleDrivers).forEach(v => {
                              if (vehicleDrivers[v] === driver.username) assignedVehicle = v;
                            });
                            if (driverManageFilters.vehicle !== 'All' && driverManageFilters.vehicle !== assignedVehicle) {
                              return false;
                            }
                            return true;
                          }).map((driver: any, i: number) => {
                            // Find assigned vehicle
                            let assignedVehicle = "Unassigned";
                            Object.keys(vehicleDrivers).forEach(v => {
                              if (vehicleDrivers[v] === driver.username) {
                                assignedVehicle = v;
                              }
                            });

                            return (
                              <tr key={i} className="hover:bg-white/5 transition-colors group">
                                <td className="px-4 py-1.5 text-[11px] font-bold text-emerald-500 whitespace-nowrap">{driver.username}</td>
                                <td className="px-4 py-1.5 text-[11px] font-mono text-slate-400 whitespace-nowrap">{driver.password}</td>
                                <td className="px-4 py-1.5 text-[11px] font-bold text-indigo-400 whitespace-nowrap">{driver.role}</td>
                                <td className="px-4 py-1.5 text-[11px] whitespace-nowrap">
                                  {driver.driverLevel ? (
                                    <span className="px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                      {driver.driverLevel}
                                    </span>
                                  ) : (
                                    <span className="text-slate-500">-</span>
                                  )}
                                </td>
                                <td className="px-4 py-1.5 text-[11px] font-bold text-white whitespace-nowrap">{driver.name || '-'}</td>
                                <td className="px-4 py-1.5 text-[11px] text-slate-400 whitespace-nowrap">{driver.phone || '-'}</td>
                                <td className="px-4 py-1.5 text-[11px] whitespace-nowrap">
                                  <span className={cn(
                                    "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                                    assignedVehicle === 'Unassigned' ? "bg-white/5 text-slate-500" : "bg-sky-500/10 text-sky-500 border border-sky-500/20"
                                  )}>
                                    {assignedVehicle}
                                  </span>
                                </td>
                                <td className="px-4 py-1.5 text-[11px] whitespace-nowrap">
                                  <span className={cn(
                                    "px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider",
                                    driver.status === 'Active' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                                  )}>
                                    {driver.status}
                                  </span>
                                </td>
                                <td className="px-4 py-1.5 text-[11px] w-[1%] whitespace-nowrap flex items-center gap-2 sticky right-0 z-10 bg-slate-900 group-hover:bg-slate-800 shadow-[-10px_0_20px_-5px_rgba(0,0,0,0.5)] border-l border-white/5 transition-colors">
                                  <button
                                    onClick={() => setViewingDriver(driver)}
                                    className="flex items-center gap-1 px-2.5 py-1 bg-sky-500/10 hover:bg-sky-500 text-sky-500 hover:text-black border border-sky-500/20 rounded-lg text-[10px] font-black transition-colors uppercase tracking-wider"
                                  >
                                    <Eye className="w-3 h-3" />
                                    View
                                  </button>
                                  <button
                                    onClick={() => setEditingDriver({ ...driver, originalUsername: driver.username, vehicle: assignedVehicle, driverLevel: driver.driverLevel || '' })}
                                    className="flex items-center gap-1 px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-black rounded-lg text-[10px] font-black transition-colors uppercase tracking-wider"
                                  >
                                    <Edit className="w-3 h-3" />
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => handleDeleteDriver(driver.username)}
                                    className="flex items-center gap-1 px-2.5 py-1 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white border border-red-500/20 rounded-lg text-[10px] font-black transition-colors uppercase tracking-wider"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                    Delete
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <p className="text-slate-400 text-[11px]">No driver data available. Please refresh the dashboard.</p>
                  )}
                </div>
              </motion.div>
            )}

            {adminTab === 'accounts' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="glass-card overflow-hidden">
                  <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center gap-3">
                      <IdCard className="w-3.5 h-3.5 text-emerald-500" />
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Account Sheet Data</h3>
                    </div>
                    <div className="flex items-center gap-2 flex-1 max-w-md ml-auto">
                      <div className="relative w-full">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                        <input
                          type="text"
                          placeholder="Search records..."
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
                          value={accountSearch}
                          onChange={(e) => setAccountSearch(e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={handleSyncAccountSheet}
                        disabled={isSyncingAccounts}
                        className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                      >
                        {isSyncingAccounts ? <Loader2 className="w-3 h-3 animate-spin" /> : <RefreshCw className="w-3 h-3" />}
                        SYNC NOW
                      </button>
                      <button
                        onClick={() => fetchAccountSheetData()}
                        className="p-2 rounded-lg hover:bg-white/5 transition-all text-slate-400 hover:text-white"
                        title="Refresh Data"
                      >
                        <RefreshCw className={cn("w-3.5 h-3.5", fetchingAccountData && "animate-spin")} />
                      </button>
                    </div>
                  </div>

                  {fetchingAccountData ? (
                    <div className="p-20 flex flex-col items-center justify-center space-y-4">
                      <Loader2 className="w-12 h-12 text-emerald-500 animate-spin" />
                      <p className="text-slate-400 font-black tracking-widest text-[11px] uppercase">Loading Account Data...</p>
                    </div>
                  ) : accountSheetData?.data?.length > 0 ? (
                    <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)', height: 'calc(100vh - 200px)' }}>
                      <table className="w-full text-left relative">
                        <thead className="sticky top-0 z-20 bg-slate-900 shadow-md">
                          <tr className="border-b border-white/5 bg-white/[0.02]">
                            {(accountSheetData?.headers || [
                              'Booking Ref', 'Start Date', 'end date', 'end date', 'End Time',
                              'Vehicle Type', 'No of pax', 'Pick up Street', 'Drop off Str / Pick up City',
                              'Journey Type', 'Start Meter', 'End Meter', 'No. of KMs', 'Distance', 'Final Price',
                              'Trip Status', 'Driver Code'
                            ]).map((h: string, idx: number) => (
                              <th key={`${h}-${idx}`} className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">{h}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {accountSheetData.data
                            .map((row: any, i: number) => (
                              <tr key={i} className="hover:bg-white/5 transition-colors group">
                                {(row.rawValues || []).map((val: any, idx: number) => {
                                  const headerName = accountSheetData?.headers?.[idx];
                                  const isStatus = headerName === 'Status' || headerName === 'Trip Status';
                                  return (
                                    <td key={idx} className="px-4 py-2 text-[10px] whitespace-nowrap">
                                      {isStatus ? (
                                        <span className={cn(
                                          "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                          (val || 'Pending') === 'Approved' || (val || '').toLowerCase().includes('complete') ? "bg-green-300 text-green-900" :
                                            (val || 'Pending') === 'Cancelled' || (val || '').toLowerCase().includes('cancel') ? "bg-red-500 text-white" :
                                              "bg-yellow-200 text-yellow-900"
                                        )}>
                                          {val || 'Pending'}
                                        </span>
                                      ) : (
                                        <span className={cn(
                                          "font-sans font-normal",
                                          idx === 0 ? "text-emerald-400 font-mono font-bold" : "text-white"
                                        )}>
                                          {val !== undefined && val !== null && val !== '' ? val.toString() : '-'}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-20 text-center">
                      <p className="text-slate-500 font-bold">No account data found.</p>
                    </div>
                  )}

                  {/* Pagination for account sheet */}
                  {accountSheetData?.pagination && accountSheetData.pagination.totalPages > 1 && (
                    <div className="p-4 border-t border-white/5 bg-white/[0.02] flex items-center justify-between">
                      <p className="text-[10px] text-slate-500 font-medium">
                        Showing <span className="text-white font-bold">{((accountSheetData.pagination.page - 1) * 50) + 1}</span> to <span className="text-white font-bold">{Math.min(accountSheetData.pagination.page * 50, accountSheetData.pagination.totalItems)}</span> of <span className="text-white font-bold">{accountSheetData.pagination.totalItems}</span> records
                      </p>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setAdminPage(prev => Math.max(1, prev - 1))}
                          disabled={accountSheetData.pagination.page === 1}
                          className="p-2 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                          <ChevronLeft className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setAdminPage(prev => Math.min(accountSheetData.pagination.totalPages, prev + 1))}
                          disabled={accountSheetData.pagination.page === accountSheetData.pagination.totalPages}
                          className="p-2 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                        >
                          <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {adminTab === 'lak-mobile' && (
              <LakMobileTable />
            )}

            {adminTab === 'messages' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex gap-2 p-1 bg-slate-900 border border-white/5 rounded-xl w-full max-w-md mb-6">
                  <button
                    onClick={() => setAdminMessageTab('sent')}
                    className={cn("flex-1 py-3 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all", adminMessageTab === 'sent' ? "bg-emerald-600 text-white shadow-lg" : "text-slate-400 hover:text-white")}
                  >
                    Sent Box
                  </button>
                  <button
                    onClick={() => setAdminMessageTab('inbox')}
                    className={cn("flex-1 py-3 text-[11px] font-black uppercase tracking-widest rounded-lg transition-all", adminMessageTab === 'inbox' ? "bg-emerald-600 text-white shadow-lg" : "text-slate-400 hover:text-white")}
                  >
                    Inbox
                  </button>
                </div>

                {adminMessageTab === 'sent' && (
                  <div className="glass-card overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sent Messages</h3>
                      <button
                        onClick={() => setShowAdminMessageModal(true)}
                        className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                      >
                        <Plus className="w-3 h-3" />
                        NEW MESSAGE
                      </button>
                    </div>
                    {fetchingMessages ? (
                      <div className="p-20 flex flex-col items-center justify-center space-y-4">
                        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                        <p className="text-slate-400 font-black tracking-widest text-[11px] uppercase">Loading Messages...</p>
                      </div>
                    ) : (() => {
                      const isAdminMsg = (m: any) => m.sender === 'Admin' || (!m.sender && !m.driverName && !m.phoneNumber);
                      const adminSent = (messagesData?.messages || []).filter(isAdminMsg);
                      if (adminSent.length === 0) {
                        return (
                          <div className="p-10 flex flex-col items-center justify-center text-center gap-3">
                            <MessageSquare className="w-8 h-8 text-slate-600" />
                            <p className="text-slate-500 text-[11px] font-bold uppercase tracking-widest">No sent messages</p>
                          </div>
                        );
                      }

                      const groupedAdminSent = Object.values(adminSent.reduce((acc: any, curr: any) => {
                        const key = `${curr.message}_${curr.timestamp}`;
                        if (!acc[key]) {
                          acc[key] = { ...curr, recipients: [curr.driverId] };
                        } else {
                          if (!acc[key].recipients.includes(curr.driverId)) {
                            acc[key].recipients.push(curr.driverId);
                          }
                        }
                        return acc;
                      }, {})) as any[];

                      return (
                        <div className="space-y-3 p-4">
                          {groupedAdminSent.map((msg: any, i: number) => (
                            <div key={i} className="bg-slate-900/50 border border-white/5 p-4 rounded-xl flex flex-col md:flex-row justify-between gap-4 group hover:bg-white/5 transition-colors">
                              <div className="space-y-2">
                                <p className="text-[11px] font-medium text-slate-200 whitespace-pre-wrap">"{msg.message}"</p>
                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className="text-[10px] font-bold text-emerald-400 mb-2 uppercase tracking-widest">{msg.timestamp}</span>
                                  <span className="text-slate-600 text-[10px]">â€¢</span>
                                  <span className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Sent to {msg.recipients.length} driver(s)</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {adminMessageTab === 'inbox' && (
                  <div className="glass-card overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Messages</h3>
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                    </div>

                    {fetchingMessages ? (
                      <div className="p-20 flex flex-col items-center justify-center space-y-4">
                        <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                        <p className="text-slate-400 font-black tracking-widest text-[11px] uppercase">Loading Messages...</p>
                      </div>
                    ) : (messagesData?.messages || []).filter((m: any) => !(m.sender === 'Admin' || (!m.sender && !m.driverName && !m.phoneNumber))).length > 0 ? (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left">
                          <thead>
                            <tr className="border-b border-white/5 bg-white/[0.02]">
                              {['Status', 'Driver ID', 'Driver Name', 'Message Preview', 'Actions'].map(h => (
                                <th key={h} className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {(messagesData?.messages || []).filter((m: any) => !(m.sender === 'Admin' || (!m.sender && !m.driverName && !m.phoneNumber))).map((msg: any, i: number) => (
                              <tr key={i} className={cn("hover:bg-white/5 transition-colors group", !msg.isRead && "bg-blue-500/[0.02]")}>
                                <td className="px-4 py-2">
                                  <span className={cn(
                                    "px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-widest",
                                    msg.isRead ? "bg-slate-500/10 text-slate-500" : "bg-blue-500 text-white shadow-lg shadow-blue-500/20"
                                  )}>
                                    {msg.isRead ? 'READ' : 'NEW'}
                                  </span>
                                </td>
                                <td className="px-4 py-2 text-[10px] font-bold text-white">{msg.driverId}</td>
                                <td className="px-4 py-2 text-[10px] font-bold text-slate-300">{msg.driverName || '-'}</td>
                                <td className="px-4 py-2 text-[10px] text-slate-500 max-w-[200px] truncate italic">"{msg.message}"</td>
                                <td className="px-4 py-2">
                                  <button
                                    onClick={async () => {
                                      setSelectedMessage(msg);
                                      if (!msg.isRead) {
                                        await fetch('/api/admin/messages', {
                                          method: 'PATCH',
                                          headers: { 'Content-Type': 'application/json' },
                                          body: JSON.stringify({ id: msg._id }),
                                        });
                                        fetchAdminMessages(); // Refresh status
                                      }
                                    }}
                                    className="px-4 py-1.5 rounded-lg bg-blue-600/10 hover:bg-blue-600 text-blue-400 hover:text-white text-[10px] font-black uppercase tracking-widest transition-all border border-blue-500/20"
                                  >
                                    VIEW
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ) : (
                      <div className="p-20 text-center">
                        <p className="text-slate-500 font-bold">No messages found.</p>
                      </div>
                    )}
                  </div>
                )}

                {/* New Message Popup */}
                <AnimatePresence>
                  {showAdminMessageModal && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                      <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="bg-slate-900 border border-white/10 rounded-2xl p-6 w-full max-w-lg shadow-2xl relative"
                      >
                        <button
                          onClick={() => setShowAdminMessageModal(false)}
                          className="absolute top-4 right-4 text-slate-500 hover:text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <h3 className="text-lg font-black text-white uppercase tracking-widest flex items-center gap-2 mb-6">
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-500" />
                          Send Message to Drivers
                        </h3>
                        <div className="space-y-4">
                          <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Select Driver(s)</label>
                            <div className="relative" ref={driverDropdownRef}>
                              <div
                                onClick={() => setShowDriverDropdown(!showDriverDropdown)}
                                className="w-full bg-slate-950 border border-emerald-500/20 rounded-xl p-3 text-[11px] text-white focus:outline-none focus:border-emerald-500 transition-all cursor-pointer flex justify-between items-center hover:border-emerald-500/50"
                              >
                                <span className="truncate text-slate-200">
                                  {adminMessageDriver.includes('All')
                                    ? 'All Drivers'
                                    : adminMessageDriver.length > 0
                                      ? `${adminMessageDriver.length} Driver(s) Selected`
                                      : 'Select Drivers'}
                                </span>
                                <div className="text-emerald-500/50 text-[10px]">â–¼</div>
                              </div>

                              <AnimatePresence>
                                {showDriverDropdown && (
                                  <motion.div
                                    initial={{ opacity: 0, y: -5 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -5 }}
                                    className="absolute top-full mt-2 w-full bg-slate-950 border border-emerald-500/30 rounded-xl overflow-hidden z-[110] shadow-[0_10px_40px_-10px_rgba(16,185,129,0.2)] max-h-[220px] overflow-y-auto custom-scrollbar"
                                  >
                                    <div
                                      onClick={() => setAdminMessageDriver(['All'])}
                                      className="p-3 border-b border-white/5 cursor-pointer hover:bg-emerald-500/10 flex items-center gap-3 transition-colors"
                                    >
                                      <div className={cn("w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center transition-all", adminMessageDriver.includes('All') ? "bg-emerald-500 border-emerald-500" : "border-slate-600 bg-slate-900")}>
                                        {adminMessageDriver.includes('All') && <CheckCircle2 className="w-3 h-3 text-black" />}
                                      </div>
                                      <span className={cn("text-[11px] font-bold", adminMessageDriver.includes('All') ? "text-emerald-400" : "text-white")}>All Drivers</span>
                                    </div>

                                    {(adminData?.tables?.driversList || [])
                                      .filter((driver: any) => driver.status === 'Active' && driver.username)
                                      .map((driver: any, idx: number) => {
                                        const d = driver.username;
                                        const isSelected = adminMessageDriver.includes(d);
                                        return (
                                          <div
                                            key={d || `driver-${idx}`}
                                            onClick={() => {
                                              if (adminMessageDriver.includes('All')) {
                                                setAdminMessageDriver([d]);
                                              } else {
                                                if (isSelected) {
                                                  const newSelection = adminMessageDriver.filter(val => val !== d);
                                                  setAdminMessageDriver(newSelection.length === 0 ? ['All'] : newSelection);
                                                } else {
                                                  setAdminMessageDriver([...adminMessageDriver, d]);
                                                }
                                              }
                                            }}
                                            className={cn("p-3 border-b border-white/5 cursor-pointer hover:bg-white/5 flex items-center gap-3 transition-colors", isSelected && "bg-emerald-500/5")}
                                          >
                                            <div className={cn("w-3.5 h-3.5 rounded-[4px] border flex items-center justify-center transition-all", isSelected ? "bg-emerald-500 border-emerald-500" : "border-slate-600 bg-slate-900")}>
                                              {isSelected && <CheckCircle2 className="w-3 h-3 text-black" />}
                                            </div>
                                            <span className={cn("text-[11px]", isSelected ? "font-medium text-emerald-400" : "font-normal text-slate-400")}>
                                              {driver.name || d} ({d})
                                            </span>
                                          </div>
                                        );
                                      })}
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </div>
                          </div>
                          <div>
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest block mb-2">Message</label>
                            <textarea
                              className="w-full bg-slate-950 border border-white/5 rounded-xl p-4 text-[11px] text-white focus:outline-none focus:border-emerald-500 transition-all resize-none"
                              rows={5}
                              placeholder="Type your message here..."
                              value={adminMessageText}
                              onChange={(e) => setAdminMessageText(e.target.value)}
                            />
                          </div>
                          <button
                            onClick={async () => {
                              try {
                                let driverIds = adminMessageDriver;
                                if (driverIds.includes('All')) {
                                  driverIds = (adminData?.tables?.driversList || [])
                                    .filter((d: any) => d.status === 'Active' && d.username)
                                    .map((d: any) => d.username);
                                }

                                driverIds = driverIds.filter(Boolean);

                                if (driverIds.length === 0) {
                                  window.alert("No drivers selected or available.");
                                  return;
                                }

                                const res = await fetch('/api/admin/send-message', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    driverIds,
                                    message: adminMessageText
                                  }),
                                });

                                const data = await res.json();
                                if (data.error) throw new Error(data.error);

                                setAlert({ type: 'success', message: `Message sent to ${data.count} driver(s)!` });
                                setShowAdminMessageModal(false);
                                setAdminMessageText('');
                                setAdminMessageDriver(['All']);
                                fetchAdminMessages();
                              } catch (err: any) {
                                setAlert({ type: 'error', message: err.message || 'Failed to send message' });
                              }
                            }}
                            disabled={!adminMessageText.trim() || adminMessageDriver.length === 0}
                            className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-[11px] font-black uppercase tracking-widest rounded-xl transition-all"
                          >
                            SEND MESSAGE
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* Message View Modal */}
                <AnimatePresence>
                  {selectedMessage && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="w-full max-w-lg glass-card p-8 space-y-6 relative border-blue-500/30 bg-slate-900/90 shadow-2xl shadow-blue-500/10"
                      >
                        <button
                          onClick={() => setSelectedMessage(null)}
                          className="absolute top-6 right-6 text-slate-500 hover:text-white transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-4 mb-2">
                          <div className="w-12 h-12 rounded-2xl bg-blue-500/10 flex items-center justify-center border border-blue-500/20">
                            <MessageSquare className="w-6 h-6 text-blue-500" />
                          </div>
                          <div>
                            <h3 className="text-lg font-black text-white uppercase tracking-tight">Driver Message</h3>
                            <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{selectedMessage.timestamp}</p>
                          </div>
                        </div>

                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <div className="space-y-1">
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Driver</p>
                            <p className="text-[11px] font-bold text-white">{selectedMessage.driverName} ({selectedMessage.driverId})</p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Message Content</p>
                          <div className="bg-white/5 p-6 rounded-2xl border border-white/5 min-h-[150px]">
                            <p className="text-slate-200 text-[11px] leading-relaxed italic">
                              "{selectedMessage.message}"
                            </p>
                          </div>
                        </div>

                        <button
                          onClick={() => setSelectedMessage(null)}
                          className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-xl transition-all shadow-lg shadow-blue-600/20 uppercase tracking-widest text-[11px]"
                        >
                          CLOSE MESSAGE
                        </button>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>

                {/* Pagination for messages */}
                {messagesData?.pagination && messagesData.pagination.totalPages > 1 && (
                  <div className="p-4 border-t border-white/5 bg-white/[0.02] flex items-center justify-between">
                    <p className="text-[10px] text-slate-500 font-medium">
                      Showing <span className="text-white font-bold">{((messagesData.pagination.page - 1) * 50) + 1}</span> to <span className="text-white font-bold">{Math.min(messagesData.pagination.page * 50, messagesData.pagination.totalItems)}</span> of <span className="text-white font-bold">{messagesData.pagination.totalItems}</span> messages
                    </p>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setAdminPage(prev => Math.max(1, prev - 1))}
                        disabled={messagesData.pagination.page === 1}
                        className="p-2 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setAdminPage(prev => Math.min(messagesData.pagination.totalPages, prev + 1))}
                        disabled={messagesData.pagination.page === messagesData.pagination.totalPages}
                        className="p-2 rounded-lg border border-white/5 text-slate-400 hover:text-white hover:bg-white/5 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}
              </motion.div>
            )}

            {/* FLEET OWNERS TAB (VD0001 Super Admin Only) */}
            {adminTab === 'owners' && isVD0001User && (
                <div className="space-y-6">
                  <div className="glass-card p-5 border border-emerald-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                        <ShieldCheck className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black text-white uppercase tracking-wide">Fleet Owners Management</h3>
                        <p className="text-[11px] text-slate-400">
                          Super Admin (<span className="text-emerald-400 font-bold">VD0001</span>) owns all current Senu Cabs vehicles &amp; drivers. Add new fleet owners below.
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 uppercase tracking-wider self-start sm:self-center">
                      {ownersList.length} {ownersList.length === 1 ? 'Owner' : 'Owners'}
                    </span>
                  </div>

                  {/* Add New Owner Form */}
                  <form onSubmit={handleCreateOwner} className="glass-card p-5 space-y-4 border border-white/10">
                    <h4 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Plus className="w-4 h-4 text-emerald-400" />
                      Add New Fleet Owner
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Owner Code *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. OWN001"
                          value={newOwnerForm.ownerCode}
                          onChange={(e) => setNewOwnerForm((p) => ({ ...p, ownerCode: e.target.value.toUpperCase(), username: p.username || e.target.value.toUpperCase() }))}
                          className="w-full input-field text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Company Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. ABC Cabs"
                          value={newOwnerForm.companyName}
                          onChange={(e) => setNewOwnerForm((p) => ({ ...p, companyName: e.target.value }))}
                          className="w-full input-field text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Owner Name *</label>
                        <input
                          type="text"
                          required
                          placeholder="Full Name"
                          value={newOwnerForm.ownerName}
                          onChange={(e) => setNewOwnerForm((p) => ({ ...p, ownerName: e.target.value }))}
                          className="w-full input-field text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Login Username *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. OWN001"
                          value={newOwnerForm.username}
                          onChange={(e) => setNewOwnerForm((p) => ({ ...p, username: e.target.value }))}
                          className="w-full input-field text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Password *</label>
                        <input
                          type="text"
                          required
                          placeholder="Login password"
                          value={newOwnerForm.password}
                          onChange={(e) => setNewOwnerForm((p) => ({ ...p, password: e.target.value }))}
                          className="w-full input-field text-xs text-white"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-slate-400 uppercase">Phone</label>
                        <input
                          type="text"
                          placeholder="07XXXXXXXX"
                          value={newOwnerForm.phone}
                          onChange={(e) => setNewOwnerForm((p) => ({ ...p, phone: e.target.value }))}
                          className="w-full input-field text-xs text-white"
                        />
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={savingOwner}
                        className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {savingOwner ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>{savingOwner ? 'Adding...' : 'Add Fleet Owner'}</span>
                      </button>
                    </div>
                  </form>

                  {/* Owners Table */}
                  <div className="glass-card overflow-hidden border border-white/10">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 bg-white/[0.02]">
                            {['Owner Code', 'Company', 'Owner Name', 'Username', 'Phone', 'Role', 'Status', 'Actions'].map((h) => (
                              <th key={h} className="py-2.5 px-4 text-[9px] font-black text-slate-400 uppercase tracking-widest whitespace-nowrap">
                                {h}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {loadingOwners ? (
                            <tr>
                              <td colSpan={8} className="py-10 text-center text-slate-400 text-xs">
                                <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-emerald-400" />
                                Loading owners...
                              </td>
                            </tr>
                          ) : ownersList.length === 0 ? (
                            <tr>
                              <td colSpan={8} className="py-10 text-center text-slate-500 text-xs">
                                No fleet owners found.
                              </td>
                            </tr>
                          ) : (
                            ownersList.map((o: any) => (
                              <tr key={o.ownerCode} className="hover:bg-white/[0.02] transition-colors">
                                <td className="py-2.5 px-4 text-[11px] font-black text-emerald-400 font-mono whitespace-nowrap">{o.ownerCode}</td>
                                <td className="py-2.5 px-4 text-[11px] font-bold text-white whitespace-nowrap">{o.companyName}</td>
                                <td className="py-2.5 px-4 text-[11px] text-slate-200 whitespace-nowrap">{o.ownerName}</td>
                                <td className="py-2.5 px-4 text-[11px] font-mono text-slate-300 whitespace-nowrap">{o.username}</td>
                                <td className="py-2.5 px-4 text-[11px] text-slate-400 whitespace-nowrap">{o.phone || '-'}</td>
                                <td className="py-2.5 px-4 text-[10px] font-bold whitespace-nowrap">
                                  {o.isSuperAdmin ? (
                                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 uppercase">Super Admin</span>
                                  ) : (
                                    <span className="px-2 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-500/30 uppercase">Fleet Owner</span>
                                  )}
                                </td>
                                <td className="py-2.5 px-4 text-[10px] font-bold whitespace-nowrap">
                                  <span className={cn(
                                    "px-2 py-0.5 rounded uppercase border",
                                    o.status === 'Active'
                                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                      : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                                  )}>
                                    {o.status || 'Active'}
                                  </span>
                                </td>
                                <td className="py-2.5 px-4 text-[10px] whitespace-nowrap">
                                  {o.isSuperAdmin ? (
                                    <span className="text-slate-500 italic text-[10px]">Protected</span>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => handleToggleOwnerStatus(o.ownerCode, o.status || 'Active')}
                                        className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-bold cursor-pointer"
                                      >
                                        {o.status === 'Active' ? 'Deactivate' : 'Activate'}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => handleDeleteOwner(o.ownerCode)}
                                        className="px-2 py-1 rounded bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 font-bold cursor-pointer"
                                      >
                                        Delete
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

            {/* DRIVER COMMISSION TAB */}
            {adminTab === 'commission' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Add Vehicle Section */}
                <div className="glass-card p-4 border border-white/5 bg-white/5 mb-6 flex flex-col sm:flex-row items-center gap-4">
                  <div className="flex-1 space-y-1 w-full text-left">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Plus className="w-3 h-3 text-emerald-500" />
                      Add New Vehicle
                    </h3>
                    <p className="text-[9px] text-slate-500">Add a vehicle number to make it available system-wide</p>
                  </div>
                  <div className="flex w-full sm:w-auto items-center gap-2">
                    <input
                      type="text"
                      placeholder="e.g. CBK-0647"
                      className="w-full sm:w-48 input-field h-9 text-[11px]"
                      value={newVehicleNumber}
                      onChange={(e) => setNewVehicleNumber(e.target.value.toUpperCase())}
                    />
                    <button
                      onClick={async () => {
                        if (!newVehicleNumber.trim()) return;
                        setAddingVehicle(true);
                        try {
                          const res = await fetch('/api/admin/add-vehicle', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ vehicleNumber: newVehicleNumber.trim() })
                          });
                          const data = await safeJson(res);
                          if (!res.ok) throw new Error(data.error || 'Failed to add vehicle');
                          setAlert({ type: 'success', message: `${newVehicleNumber} added successfully!` });
                          setNewVehicleNumber('');
                          fetchAdminSales(true);
                        } catch (err: any) {
                          setAlert({ type: 'error', message: err.message });
                        } finally {
                          setAddingVehicle(false);
                        }
                      }}
                      disabled={addingVehicle || !newVehicleNumber.trim()}
                      className="h-9 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-black text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap shadow-lg shadow-emerald-500/20"
                    >
                      {addingVehicle ? 'ADDING...' : 'ADD VEHICLE'}
                    </button>
                  </div>
                </div>

                <div className="glass-card overflow-hidden">
                  <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Commission Rates</h3>
                    <button
                      onClick={async () => {
                        try {
                          const res = await fetch('/api/admin/commissions', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ commissions: vehicleCommissions, level2Commissions: vehicleLevel2Commissions })
                          });
                          if (!res.ok) throw new Error('Failed to save');
                          setAlert({ type: 'success', message: 'Commission rates saved to database successfully!' });
                        } catch (err) {
                          setAlert({ type: 'error', message: 'Error saving commission rates' });
                        }
                      }}
                      className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/20"
                    >
                      SAVE ALL
                    </button>
                  </div>

                  {adminData?.filterOptions?.vehicles && adminData.filterOptions.vehicles.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="border-b border-white/5 bg-white/[0.02]">
                            <th className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest w-1/3">Vehicle Number</th>
                            <th className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest w-1/4">Level 1 Commission (%)</th>
                            <th className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest w-1/4">Level 2 Commission (%)</th>
                            <th className="px-4 py-2 text-[9px] font-black text-slate-500 uppercase tracking-widest w-1/6">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {adminData.filterOptions.vehicles.map((vehicle: string) => (
                            <tr key={vehicle} className="hover:bg-white/5 transition-colors group">
                              <td className="px-4 py-2 text-[11px] font-bold text-white">
                                {vehicle}
                              </td>
                              <td className="px-4 py-2">
                                <div className="relative w-32">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    placeholder="e.g. 10"
                                    value={vehicleCommissions[vehicle] !== undefined ? vehicleCommissions[vehicle] : ''}
                                    onChange={(e) => setVehicleCommissions(prev => ({ ...prev, [vehicle]: parseFloat(e.target.value) || 0 }))}
                                    className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-2 px-4 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors pr-8"
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[11px] font-bold">%</span>
                                </div>
                              </td>
                              <td className="px-4 py-2">
                                <div className="relative w-32">
                                  <input
                                    type="number"
                                    min="0"
                                    max="100"
                                    placeholder="e.g. 12"
                                    value={vehicleLevel2Commissions[vehicle] !== undefined ? vehicleLevel2Commissions[vehicle] : ''}
                                    onChange={(e) => setVehicleLevel2Commissions(prev => ({ ...prev, [vehicle]: parseFloat(e.target.value) || 0 }))}
                                    className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-2 px-4 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors pr-8"
                                  />
                                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-[11px] font-bold">%</span>
                                </div>
                              </td>
                              <td className="px-4 py-2">
                                <button
                                  onClick={async () => {
                                    try {
                                      const res = await fetch('/api/admin/commissions', {
                                        method: 'POST',
                                        headers: { 'Content-Type': 'application/json' },
                                        body: JSON.stringify({ commissions: vehicleCommissions, level2Commissions: vehicleLevel2Commissions })
                                      });
                                      if (!res.ok) throw new Error('Failed to save');
                                      setAlert({ type: 'success', message: `Commission rate for ${vehicle} updated to ${vehicleCommissions[vehicle] || 0}% in database` });
                                    } catch (err) {
                                      setAlert({ type: 'error', message: 'Error updating commission rate' });
                                    }
                                  }}
                                  className="px-4 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500 text-emerald-500 hover:text-black text-[10px] font-black uppercase tracking-widest transition-all border border-emerald-500/20"
                                >
                                  Update
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-20 text-center">
                      <p className="text-slate-500 font-bold">No vehicles found. Please refresh the dashboard.</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* REPORT TAB */}
            {adminTab === 'report' && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Daily Report */}
                {reportCategory === 'Daily Report' && (() => {
                  const dailyRows = getDailyReportRows();
                  return fetchingReportData ? (
                    <div className="flex flex-col items-center justify-center p-12">
                      <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-4" />
                      <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Loading Daily Report...</p>
                    </div>
                  ) : (
                    <div className="glass-card overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-max">
                          <thead>
                            <tr className="border-b border-white/10 text-[11px] font-bold text-white uppercase bg-white/5">
                              <th className="py-3 px-5 border-r border-white/10">Trip Reference</th>
                              <th className="py-3 px-5 border-r border-white/10">Vehicle</th>
                              <th className="py-3 px-5 border-r border-white/10">Driver Name</th>
                              <th className="py-3 px-5 border-r border-white/10">Lak End Time</th>
                              <th className="py-3 px-5 border-r border-white/10">Payment</th>
                              <th className="py-3 px-5 border-r border-white/10 text-right">Final Price</th>
                              <th className="py-3 px-5 text-right">Receipt Value</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {dailyRows.length === 0 ? (
                              <tr>
                                <td colSpan={7} className="py-12 text-center text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                                  No hires found for the selected date range
                                </td>
                              </tr>
                            ) : (
                              dailyRows.map((r: any, idx: number) => (
                                <tr key={r.rf || r.tripRef || idx} className="hover:bg-white/5 transition-colors text-[11px]">
                                  <td className="py-2.5 px-5 border-r border-white/5 font-mono font-bold text-white whitespace-nowrap">
                                    {r.tripRef}
                                  </td>
                                  <td className="py-2.5 px-5 border-r border-white/5 text-white font-medium whitespace-nowrap">
                                    {r.vehicle}
                                  </td>
                                  <td className="py-2.5 px-5 border-r border-white/5 text-white font-medium whitespace-nowrap">
                                    {r.driverName}
                                  </td>
                                  <td className="py-2.5 px-5 border-r border-white/5 text-white font-medium whitespace-nowrap">
                                    {r.lakEndTime}
                                  </td>
                                  <td className="py-2.5 px-5 border-r border-white/5 whitespace-nowrap">
                                    <span
                                      className={cn(
                                        "px-2.5 py-0.5 rounded-full text-[9.5px] font-black uppercase tracking-wider border",
                                        r.paymentStatus === 'Paid'
                                          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                          : r.paymentStatus === 'Rejected'
                                          ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                                          : r.paymentStatus === 'Submitted'
                                          ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                                          : r.paymentStatus === 'Credit Hire'
                                          ? "bg-sky-500/15 text-sky-400 border-sky-500/30"
                                          : "bg-slate-500/15 text-slate-400 border-slate-500/30"
                                      )}
                                    >
                                      {r.paymentStatus}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-5 border-r border-white/5 text-right font-bold text-white whitespace-nowrap">
                                    {r.finalPrice !== null ? `Rs. ${Number(r.finalPrice).toLocaleString()}` : '-'}
                                  </td>
                                  <td className="py-2.5 px-5 text-right font-bold text-white whitespace-nowrap">
                                    {r.receiptValue !== null ? `Rs. ${Number(r.receiptValue).toLocaleString()}` : '-'}
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  );
                })()}

                {/* Credit Report Table */}
                {reportCategory === 'Credit' && (
                  fetchingLakReportData ? (
                    <div className="flex flex-col items-center justify-center p-12">
                      <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-4" />
                      <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Loading Report Data...</p>
                    </div>
                  ) : (
                    <div className="glass-card overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-max">
                          <thead>
                            <tr className="border-b border-white/10 text-[11px] font-bold text-white uppercase bg-white/5">
                              <th className="p-2 border-r border-white/10"></th>
                              <th className="p-2 border-r border-white/10">*CreditMemoNo</th>
                              <th className="p-2 border-r border-white/10">*Customer</th>
                              <th className="p-2 border-r border-white/10">*CreditMemoDate</th>
                              <th className="p-2 border-r border-white/10">Location</th>
                              <th className="p-2 border-r border-white/10">Memo</th>
                              <th className="p-2 border-r border-white/10">Item(Product/Service)</th>
                              <th className="p-2 border-r border-white/10 min-w-[300px]">ItemDescription</th>
                              <th className="p-2 border-r border-white/10">ItemQuantity</th>
                              <th className="p-2 border-r border-white/10">ItemRate</th>
                              <th className="p-2 border-r border-white/10">*ItemAmount</th>
                              <th className="p-2">Service Date</th>
                            </tr>
                          </thead>
                          <tbody className="text-[12px] text-slate-300">
                            {(reportLakMobileData || [])
                              .filter((b: any) => {
                                const s = String(b.status || '').toUpperCase();
                                if (s !== 'PAYMENT_COMPLETE' && s !== 'COMPLETED') return false;
                                const endTimeVal = b.estimatedCompletedAt || b.completedAt;
                                if (!endTimeVal) return false;
                                const endDateStr = String(endTimeVal).split('T')[0].split(' ')[0].trim();
                                if (reportStartDate && endDateStr < reportStartDate) return false;
                                if (reportEndDate && endDateStr > reportEndDate) return false;
                                return true;
                              })
                              .map((b: any, i: number) => {
                                const tripRef = b.id ?? '';
                                let endTimestamp = '';
                                const endTimeVal = b.estimatedCompletedAt || b.completedAt;
                                if (endTimeVal) {
                                  const parts = String(endTimeVal).split('T');
                                  endTimestamp = parts.length === 2 ? `${parts[0]} ${parts[1].substring(0, 5)}` : String(endTimeVal);
                                }

                                const description = b.pickDropBrief || '';
                                const shortDescription = description.split(' ').length > 6 ? description.split(' ').slice(0, 6).join(' ') + '...' : description;

                                let fleetFinalPrice: number | null =
                                  b.fleetFinalPrice !== undefined && b.fleetFinalPrice !== null && !isNaN(Number(b.fleetFinalPrice))
                                    ? Number(b.fleetFinalPrice)
                                    : null;
                                if (fleetFinalPrice === null) {
                                  const fleetList = reportFleetData?.tables?.fleetData || adminData?.tables?.fleetData || [];
                                  const fleetMatch = fleetList.find(
                                    (t: any) =>
                                      !String(t.values?.[0] || t.status || '').toLowerCase().includes('cancel') &&
                                      String(t.values?.[12] || '').trim() === String(tripRef).trim()
                                  );
                                  if (fleetMatch) {
                                    const rawPrice = String(fleetMatch.values?.[23] ?? fleetMatch.finalPrice ?? '').replace(/[^\d.-]/g, '').trim();
                                    const parsed = parseFloat(rawPrice);
                                    if (rawPrice !== '' && !isNaN(parsed)) {
                                      fleetFinalPrice = parsed;
                                    }
                                  }
                                }

                                let incVal = 0;
                                if (b.increment !== null && b.increment !== undefined && String(b.increment).trim() !== '' && String(b.increment).trim() !== '—') {
                                  const parsedInc = Number(b.increment);
                                  if (!isNaN(parsedInc)) {
                                    incVal = Math.abs(parsedInc) > 0 && Math.abs(parsedInc) < 1 ? parsedInc * 100 : parsedInc;
                                  }
                                }
                                const cabCommPercent = 10 + incVal;
                                let itemAmount = '';
                                if (fleetFinalPrice !== null) {
                                  const calc = fleetFinalPrice * (cabCommPercent / 100);
                                  itemAmount = Number.isInteger(calc) ? String(calc) : String(Math.round(calc * 100) / 100);
                                }

                                return (
                                  <tr key={b.id || i} className="hover:bg-white/5 transition-colors border-b border-white/5">
                                    <td className="p-2 border-r border-white/5 text-slate-400">{tripRef}</td>
                                    <td className="p-2 border-r border-white/5 text-white">{tripRef ? `C${tripRef}` : ''}</td>
                                    <td className="p-2 border-r border-white/5 text-white">Senu Cabs and Tours</td>
                                    <td className="p-2 border-r border-white/5 text-center text-white">{endTimestamp}</td>
                                    <td className="p-2 border-r border-white/5"></td>
                                    <td className="p-2 border-r border-white/5"></td>
                                    <td className="p-2 border-r border-white/5 text-emerald-400">CAB COMMISSION</td>
                                    <td className="p-2 border-r border-white/5 whitespace-normal text-[11px] text-white" title={description}>{shortDescription}</td>
                                    <td className="p-2 border-r border-white/5"></td>
                                    <td className="p-2 border-r border-white/5"></td>
                                    <td className="p-2 border-r border-white/5 text-right font-bold text-white">{itemAmount}</td>
                                    <td className="p-2"></td>
                                  </tr>
                                );
                              })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                )}

                {/* Invoice Report Table */}
                {reportCategory === 'Invoice' && (
                  fetchingLakReportData ? (
                    <div className="flex flex-col items-center justify-center p-12">
                      <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-4" />
                      <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Loading Report Data...</p>
                    </div>
                  ) : (
                    <div className="glass-card overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse min-w-max">
                          <thead>
                            <tr className="border-b border-white/10 text-[11px] font-bold text-white uppercase bg-white/5">
                              <th className="p-2 border-r border-white/10">*InvoiceNo</th>
                              <th className="p-2 border-r border-white/10">*Customer</th>
                              <th className="p-2 border-r border-white/10">*InvoiceDate</th>
                              <th className="p-2 border-r border-white/10">*DueDate</th>
                              <th className="p-2 border-r border-white/10">Terms</th>
                              <th className="p-2 border-r border-white/10">Location</th>
                              <th className="p-2 border-r border-white/10">Memo</th>
                              <th className="p-2 border-r border-white/10">Item(Product/Service)</th>
                              <th className="p-2 border-r border-white/10">ItemDescription</th>
                              <th className="p-2 border-r border-white/10">ItemQuantity</th>
                              <th className="p-2 border-r border-white/10">ItemRate</th>
                              <th className="p-2 border-r border-white/10">*ItemAmount</th>
                              <th className="p-2">DRIVER COMM</th>
                            </tr>
                          </thead>
                          <tbody className="text-[12px] text-slate-300">
                            {(reportLakMobileData || [])
                              .filter((b: any) => {
                                const s = String(b.status || '').toUpperCase();
                                if (s !== 'PAYMENT_COMPLETE' && s !== 'COMPLETED') return false;
                                const endTimeVal = b.estimatedCompletedAt || b.completedAt;
                                if (!endTimeVal) return false;
                                const endDateStr = String(endTimeVal).split('T')[0].split(' ')[0].trim();
                                if (reportStartDate && endDateStr < reportStartDate) return false;
                                if (reportEndDate && endDateStr > reportEndDate) return false;
                                return true;
                              })
                              .map((b: any, i: number) => {
                              const invoiceNo = b.id ?? '';
                              const driverCode = String(b.driverId || b.driver?.userId || '').trim();
                              const driverName =
                                b.fleetDriverName ||
                                reportFleetData?.driverNames?.[driverCode] ||
                                reportFleetData?.driverNames?.[driverCode.toUpperCase()] ||
                                adminData?.driverNames?.[driverCode] ||
                                adminData?.driverNames?.[driverCode.toUpperCase()] ||
                                b.driver?.name ||
                                driverCode;

                              const isCredit =
                                String(b.paymentType || '').toUpperCase() === 'CP' ||
                                String(b.settlementType || '').toUpperCase() === 'CREDIT' ||
                                Boolean(b.isCorporate);

                              const customerName = isCredit
                                ? 'Senu Cabs and Tours'
                                : (driverName ? `${driverName} - Cash` : '- Cash');

                              let endTimestamp = '';
                              const endTimeVal = b.estimatedCompletedAt || b.completedAt;
                              if (endTimeVal) {
                                const parts = String(endTimeVal).split('T');
                                endTimestamp = parts.length === 2 ? `${parts[0]} ${parts[1].substring(0, 5)}` : String(endTimeVal);
                              }

                              const vehicleNum = b.vehiclePlate || b.vehicle?.plateNo || '';
                              let itemAmount =
                                b.fleetFinalPrice !== undefined && b.fleetFinalPrice !== null
                                  ? String(b.fleetFinalPrice)
                                  : '';

                              let driverComm = b.fleetDrvComm || '';
                              if (!itemAmount || !driverComm) {
                                const fleetList = reportFleetData?.tables?.fleetData || adminData?.tables?.fleetData || [];
                                const fleetMatch = fleetList.find(
                                  (t: any) =>
                                    !String(t.values?.[0] || t.status || '').toLowerCase().includes('cancel') &&
                                    String(t.values?.[12] || '').trim() === String(invoiceNo).trim()
                                );
                                if (fleetMatch) {
                                  if (!itemAmount) {
                                    const rawPrice = String(fleetMatch.values?.[23] ?? fleetMatch.finalPrice ?? '').replace(/Rs\.?\s*/gi, '').trim();
                                    if (rawPrice) itemAmount = rawPrice;
                                  }
                                  if (!driverComm) {
                                    driverComm = String(fleetMatch.values?.[14] || '').replace(/Rs\.?\s*/gi, '').trim();
                                  }
                                }
                              }

                              return (
                                <tr key={b.id || i} className="hover:bg-white/5 transition-colors border-b border-white/5">
                                  <td className="p-2 border-r border-white/5 text-slate-400">{invoiceNo}</td>
                                  <td className="p-2 border-r border-white/5 text-emerald-400">{customerName}</td>
                                  <td className="p-2 border-r border-white/5 text-center text-white">{endTimestamp}</td>
                                  <td className="p-2 border-r border-white/5 text-center text-white">{endTimestamp}</td>
                                  <td className="p-2 border-r border-white/5"></td>
                                  <td className="p-2 border-r border-white/5"></td>
                                  <td className="p-2 border-r border-white/5"></td>
                                  <td className="p-2 border-r border-white/5 text-white">{vehicleNum}</td>
                                  <td className="p-2 border-r border-white/5"></td>
                                  <td className="p-2 border-r border-white/5"></td>
                                  <td className="p-2 border-r border-white/5"></td>
                                  <td className="p-2 border-r border-white/5 text-right font-bold text-white">{itemAmount}</td>
                                  <td className="p-2 text-right font-bold text-rose-400">{driverComm}</td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                )}

                {reportCategory === 'Recent Trips' && (
                  <div className="glass-card overflow-hidden">
                    <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Recent Trips</h3>
                        <select
                          className="bg-slate-800 text-white text-[10px] font-bold px-2 py-1 rounded shadow-sm border border-slate-700 outline-none cursor-pointer uppercase tracking-wider"
                          value={recentTripsFilter}
                          onChange={(e) => setRecentTripsFilter(e.target.value)}
                        >
                          <option value="All">All Payments</option>
                          <option value="cash">Cash Trips</option>
                          <option value="credit">Credit Trips</option>
                        </select>
                      </div>
                      <History className="w-3.5 h-3.5 text-emerald-500" />
                    </div>
                    <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 300px)' }}>
                      <table className="w-full text-left border-collapse min-w-max">
                        <thead className="sticky top-0 bg-slate-900 shadow-md z-10">
                          <tr className="border-b border-white/10 text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-white/5">
                            <th className="p-2 border-r border-white/10">FR</th>
                            <th className="p-2 border-r border-white/10">Date</th>
                            <th className="p-2 border-r border-white/10">Vehicle</th>
                            <th className="p-2 border-r border-white/10">Driver Code</th>
                            <th className="p-2 border-r border-white/10">Trip Ref</th>
                            <th className="p-2 border-r border-white/10">Payment Type</th>
                            <th className="p-2 border-r border-white/10 text-right">SC Due Amount</th>
                            <th className="p-2 text-right">Hire Income</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                          {(() => {
                            const parseDateToLocalMs = (dateStr: string | undefined): number => {
                              if (!dateStr) return 0;
                              const raw = String(dateStr).split(' ')[0].trim();
                              if (!raw) return 0;
                              if (raw.includes('-')) {
                                const parts = raw.split('-');
                                if (parts.length === 3) {
                                  if (parts[0].length === 4) return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
                                  if (parts[2].length === 4) return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
                                }
                              }
                              if (raw.includes('/')) {
                                const parts = raw.split('/');
                                if (parts.length === 3) {
                                  if (parts[0].length === 4) return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
                                  if (parts[2].length === 4) return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
                                }
                              }
                              const d = new Date(raw);
                              if (!isNaN(d.getTime())) return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
                              return 0;
                            };

                            const startMs = reportStartDate ? parseDateToLocalMs(reportStartDate) : 0;
                            const endMs = reportEndDate ? parseDateToLocalMs(reportEndDate) + 86399999 : Infinity;

                            const filteredRecords = (reportFleetData?.tables?.fleetData || adminData?.tables?.fleetData || []).filter((t: any) => {
                              const statusStr = String(t.values[0] || '').toLowerCase();
                              if (statusStr.includes('cancel')) return false; // Hide cancelled trips

                              const purposeStr = String(t.purpose || t.values[5] || '');
                              if (purposeStr !== 'Hire') return false; // Only Hire purposes

                              const paymentTypeStr = String(t.paymentType || 'cash').toLowerCase();
                              if (recentTripsFilter !== 'All' && paymentTypeStr !== recentTripsFilter.toLowerCase()) return false; // Filter by payment

                              if (startMs || endMs !== Infinity) {
                                const recordMs = t.date ? parseDateToLocalMs(t.date) : 0;
                                if (!recordMs || recordMs < startMs || recordMs > endMs) return false;
                              }

                              return true;
                            });

                            let totalScDue = 0;
                            let totalHireIncome = 0;

                            const rows = filteredRecords.map((t: any, i: number) => {
                              const scDueStr = String(t.values[13] || '0').replace(/[^\d.-]/g, '');
                              const scDue = Number(scDueStr) || 0;
                              totalScDue += scDue;

                              const hireIncomeStr = String(t.values[23] || t.finalPrice || '0').replace(/[^\d.-]/g, '');
                              const hireIncome = Number(hireIncomeStr) || 0;
                              totalHireIncome += hireIncome;

                              return (
                                <tr key={i} className="hover:bg-white/5 transition-colors group">
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium text-white whitespace-nowrap">{t.values[1]}</td>
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium text-slate-300 whitespace-nowrap">{t.date ? String(t.date).split(',')[0] : 'N/A'}</td>
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium text-emerald-500 whitespace-nowrap">{t.values[4]}</td>
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium text-blue-400 whitespace-nowrap">{t.values[3]}</td>
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium text-amber-400 whitespace-nowrap">{t.values[12]}</td>
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium whitespace-nowrap capitalize">
                                    <span className={t.paymentType === 'credit' ? 'text-blue-400' : 'text-emerald-400'}>
                                      {t.paymentType || 'Cash'}
                                    </span>
                                  </td>
                                  <td className="p-2 border-r border-white/5 text-[10px] font-medium text-purple-400 whitespace-nowrap text-right">Rs. {scDue.toLocaleString()}</td>
                                  <td className="p-2 text-[10px] font-medium text-emerald-400 whitespace-nowrap text-right">Rs. {hireIncome.toLocaleString()}</td>
                                </tr>
                              );
                            });

                            return (
                              <>
                                {rows}
                                {rows.length > 0 && (
                                  <tr className="bg-white/10 border-t border-white/20">
                                    <td colSpan={6} className="p-2 border-r border-white/5 text-[11px] font-black text-white text-right tracking-widest uppercase">
                                      Total
                                    </td>
                                    <td className="p-2 border-r border-white/5 text-[11px] font-black text-amber-400 whitespace-nowrap text-right">
                                      Rs. {totalScDue.toLocaleString()}
                                    </td>
                                    <td className="p-2 text-[11px] font-black text-emerald-400 whitespace-nowrap text-right">
                                      Rs. {totalHireIncome.toLocaleString()}
                                    </td>
                                  </tr>
                                )}
                              </>
                            );
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {/* Tank wise fuel analyzing Report Table */}
                {reportCategory === 'Tank wise fuel analyzing' && reportFleetData?.tables?.fleetData && (
                  fetchingReportData ? (
                    <div className="flex flex-col items-center justify-center p-12">
                      <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-4" />
                      <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Loading Report Data...</p>
                    </div>
                  ) : (
                    <div className="glass-card overflow-hidden">
                      <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Tank wise fuel analyzing</h3>
                        </div>
                        <Fuel className="w-3.5 h-3.5 text-emerald-500" />
                      </div>
                      <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 300px)' }}>
                        <table className="w-full text-left border-collapse min-w-max">
                          <thead className="sticky top-0 bg-slate-900 shadow-md z-10">
                            <tr className="border-b border-white/10 text-[9px] font-bold text-slate-400 uppercase tracking-widest bg-white/5">
                              <th className="p-2 border-r border-white/10">FR</th>
                              <th className="p-2 border-r border-white/10">Date</th>
                              <th className="p-2 border-r border-white/10">Vehicle</th>
                              <th className="p-2 border-r border-white/10 text-right">Fuel Meter</th>
                              <th className="p-2 border-r border-white/10 text-right">Last Fuel Meter</th>
                              <th className="p-2 border-r border-white/10 text-right">Fuel Liters</th>
                              <th className="p-2 border-r border-white/10 text-right">km count</th>
                              <th className="p-2 text-right">KM/L</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5">
                            {(() => {
                              const parseDateToLocalMs = (dateStr: string | undefined): number => {
                                if (!dateStr) return 0;
                                const raw = String(dateStr).split(' ')[0].trim();
                                if (!raw) return 0;
                                if (raw.includes('-')) {
                                  const parts = raw.split('-');
                                  if (parts.length === 3) {
                                    if (parts[0].length === 4) return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
                                    if (parts[2].length === 4) return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
                                  }
                                }
                                if (raw.includes('/')) {
                                  const parts = raw.split('/');
                                  if (parts.length === 3) {
                                    if (parts[0].length === 4) return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2])).getTime();
                                    if (parts[2].length === 4) return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
                                  }
                                }
                                const d = new Date(raw);
                                if (!isNaN(d.getTime())) return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
                                return 0;
                              };

                              const startMs = reportStartDate ? parseDateToLocalMs(reportStartDate) : 0;
                              const endMs = reportEndDate ? parseDateToLocalMs(reportEndDate) + 86399999 : Infinity;

                              const filteredRecords = reportFleetData.tables.fleetData.filter((t: any) => {
                                const statusStr = String(t.values[0] || '').toLowerCase();
                                if (statusStr.includes('cancel')) return false;

                                if (reportVehicleFilter !== 'All' && t.values[4] !== reportVehicleFilter) return false;

                                if (startMs || endMs !== Infinity) {
                                  const endDateVal = t.values?.[7] || t.tripEndDate || t.date;
                                  const recordMs = endDateVal ? parseDateToLocalMs(endDateVal) : 0;
                                  if (!recordMs || recordMs < startMs || recordMs > endMs) return false;
                                }

                                const rawComments = String(t.values[10] || '');
                                let tempMeter = 0;
                                const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                if (fuelMatches.length > 0) {
                                  const meterMatch = fuelMatches[fuelMatches.length - 1][1].match(/Meter:\s*([\d.]+)\s*KM/i);
                                  if (meterMatch) tempMeter = Number(meterMatch[1]);
                                } else {
                                  const oldFuelMatch = rawComments.match(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/i);
                                  if (oldFuelMatch) tempMeter = Number(oldFuelMatch[1]);
                                }

                                if (tempMeter <= 0) return false;

                                return true;
                              });

                              return filteredRecords.map((t: any, i: number) => {
                                const fr = t.values[1] || 'N/A';
                                const date = t.date ? String(t.date).split(',')[0] : 'N/A';
                                const vehicle = t.values[4] || 'N/A';

                                let rawComments = String(t.values[10] || '');
                                let firstFuelMeter = '';
                                let firstFuelLiters = 0;

                                const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                if (fuelMatches.length > 0) {
                                  const fuelStr = fuelMatches[fuelMatches.length - 1][1];
                                  const meterMatch = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
                                  if (meterMatch) firstFuelMeter = meterMatch[1];
                                  const literMatch = fuelStr.match(/Liters:\s*([\d.]+)/i);
                                  if (literMatch) firstFuelLiters = Number(literMatch[1]);
                                } else {
                                  const oldFuelRegex = /\(Fuel Meter:\s*([\d.]+)\s*KM\)/i;
                                  const oldFuelMatch = rawComments.match(oldFuelRegex);
                                  if (oldFuelMatch) {
                                    firstFuelMeter = oldFuelMatch[1];
                                  }
                                }

                                const secondFuelLiters = Number(String(t.values[26] || '0').replace(/[^\d.-]/g, '')) || 0;
                                const totalFuelLiters = firstFuelLiters + secondFuelLiters;

                                const displayFuelMeter = firstFuelMeter || '0';
                                const currentMeter = Number(String(displayFuelMeter).replace(/[^\d.-]/g, '')) || 0;

                                let prevFuelMeter = 0;
                                const fullData = reportFleetData.tables.fleetData;
                                const currentOriginalIndex = fullData.indexOf(t);

                                if (currentOriginalIndex !== -1) {
                                  for (let j = currentOriginalIndex + 1; j < fullData.length; j++) {
                                    const prevRecord = fullData[j];
                                    const prevStatus = String(prevRecord.values[0] || '').toLowerCase();
                                    if (prevStatus.includes('cancel')) continue;

                                    const prevVehicle = prevRecord.values[4] || 'N/A';
                                    if (prevVehicle === vehicle) {
                                      let pRawComments = String(prevRecord.values[10] || '');
                                      let pMeter = 0;

                                      const pFuelMatches: any[] = Array.from(pRawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                      if (pFuelMatches.length > 0) {
                                        const pMeterMatch = pFuelMatches[pFuelMatches.length - 1][1].match(/Meter:\s*([\d.]+)\s*KM/i);
                                        if (pMeterMatch) pMeter = Number(pMeterMatch[1]);
                                      } else {
                                        const pOldFuelMatch = pRawComments.match(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/i);
                                        if (pOldFuelMatch) pMeter = Number(pOldFuelMatch[1]);
                                      }

                                      if (pMeter > 0) {
                                        prevFuelMeter = pMeter;
                                        break;
                                      }
                                    }
                                  }
                                }

                                let kmCount = 0;
                                let kmPerLiter = 0;

                                if (currentMeter > 0 && prevFuelMeter > 0 && currentMeter >= prevFuelMeter) {
                                  kmCount = currentMeter - prevFuelMeter;
                                }

                                if (kmCount > 0 && totalFuelLiters > 0) {
                                  kmPerLiter = kmCount / totalFuelLiters;
                                }

                                const displayKmCount = kmCount > 0 ? kmCount.toString() : 'N/A';
                                const displayKmPerLiter = kmPerLiter > 0 ? kmPerLiter.toFixed(2) : 'N/A';
                                const displayPrevFuelMeter = prevFuelMeter > 0 ? prevFuelMeter.toString() : 'N/A';

                                return (
                                  <tr key={i} className="hover:bg-white/5 transition-colors">
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-white whitespace-nowrap">{fr}</td>
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-slate-300 whitespace-nowrap">{date}</td>
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-emerald-500 whitespace-nowrap">{vehicle}</td>
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-amber-400 whitespace-nowrap text-right">{displayFuelMeter}</td>
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-amber-400/70 whitespace-nowrap text-right">{displayPrevFuelMeter}</td>
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-blue-400 whitespace-nowrap text-right">{totalFuelLiters > 0 ? totalFuelLiters.toFixed(2) : '0'}</td>
                                    <td className="p-2 border-r border-white/5 text-[10px] font-medium text-blue-400 whitespace-nowrap text-right">{displayKmCount}</td>
                                    <td className="p-2 text-[10px] font-medium text-emerald-400 whitespace-nowrap text-right">{displayKmPerLiter}</td>
                                  </tr>
                                );
                              });
                            })()}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )
                )}
              </motion.div>
            )}

            {adminTab === 'salary' && (
              <>
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-4"
                >
                  {(() => {
                    const salaryList = adminData?.tables?.salaryData || [];

                    return (
                      <div className="bg-slate-900/50 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden">
                        <div className="p-4 border-b border-white/10 flex justify-between items-center bg-slate-800/50">
                          <h3 className="text-white font-semibold flex items-center gap-2">
                            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
                            Driver Salary
                          </h3>
                          <span className="text-[10px] font-bold text-emerald-500 bg-emerald-500/10 px-2 py-0.5 rounded-full">{salaryList.length} Records</span>
                        </div>
                        <div className="overflow-x-auto overflow-y-auto custom-scrollbar" style={{ maxHeight: 'calc(100vh - 200px)' }}>
                          <table className="w-full text-left border-collapse">
                            <thead>
                              <tr className="bg-slate-800/50 text-slate-400 text-[10px] uppercase tracking-wider">
                                <th className="p-3 border-r border-white/5 font-medium">Driver Code</th>
                                <th className="p-3 border-r border-white/5 font-medium">Driver Name</th>
                                <th className="p-3 border-r border-white/5 font-medium">Month</th>
                                <th className="p-3 border-r border-white/5 font-medium text-right">Salary Advance</th>
                                <th className="p-3 border-r border-white/5 font-medium text-right">Shorts</th>
                                <th className="p-3 border-r border-white/5 font-medium text-right">Excess</th>
                                <th className="p-3 border-r border-white/5 font-medium text-right">Inclusions</th>
                                <th className="p-3 border-r border-white/5 font-medium text-right">Exclusions</th>
                                <th className="p-3 border-r border-white/5 font-medium text-right">Total Driver Comm</th>
                                <th className="p-3 font-medium text-center w-24">Action</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                              {salaryList.length === 0 ? (
                                <tr>
                                  <td colSpan={10} className="p-8 text-center text-slate-500 text-[11px]">
                                    No salary data available
                                  </td>
                                </tr>
                              ) : (
                                salaryList.map((item: any, idx: number) => (
                                  <React.Fragment key={idx}>
                                    <tr className="hover:bg-white/5 transition-colors">
                                      <td className="p-3 border-r border-white/5 text-[11px] font-mono text-slate-400">{item.driverCode}</td>
                                      <td className="p-3 border-r border-white/5 text-[11px] text-white font-medium">{item.driverName}</td>
                                      <td className="p-3 border-r border-white/5 text-[11px] text-slate-300">{item.month}</td>
                                      <td className="p-3 border-r border-white/5 text-[11px] font-medium text-amber-400 text-right">
                                        {(item.salaryAdvance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                      <td className="p-3 border-r border-white/5 text-[11px] font-medium text-rose-400 text-right">
                                        {(item.shorts || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                      <td className="p-3 border-r border-white/5 text-[11px] font-medium text-teal-400 text-right">
                                        {(item.excess || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                      <td className="p-3 border-r border-white/5 text-[11px] font-medium text-blue-400 text-right">
                                        {(item.inclusions || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                      <td className="p-3 border-r border-white/5 text-[11px] font-medium text-purple-400 text-right">
                                        {(item.exclusions || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                      </td>
                                      <td className="p-3 border-r border-white/5 text-[11px] font-bold text-emerald-400 text-right">{item.totalComm.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</td>
                                      <td className="p-3 text-center">
                                        <div className="flex items-center justify-center gap-2">
                                          <button
                                            onClick={() => handleOpenAdjustmentModal(item)}
                                            className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500 text-amber-400 hover:text-slate-950 rounded text-[11px] font-medium transition-colors border border-amber-500/20 flex items-center gap-1"
                                            title="Edit Advance & Shorts"
                                          >
                                            <Edit className="w-3 h-3" />
                                            Edit
                                          </button>
                                          <button
                                            onClick={() => setExpandedSalaryGroup(expandedSalaryGroup === item.key ? null : item.key)}
                                            className="px-3 py-1 bg-white/5 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded text-[11px] font-medium transition-colors border border-white/10 hover:border-emerald-500/30"
                                          >
                                            View
                                          </button>
                                        </div>
                                      </td>
                                    </tr>
                                  </React.Fragment>
                                ))
                              )}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    );
                  })()}
                </motion.div>

                <AnimatePresence>
                  {expandedSalaryGroup && (
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
                    >
                      <motion.div
                        initial={{ scale: 0.95, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.95, opacity: 0 }}
                        className="bg-slate-900/90 backdrop-blur-2xl border border-white/10 rounded-2xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[85vh] ring-1 ring-emerald-500/20"
                      >
                        <div className="p-6 border-b border-white/10 flex justify-between items-center bg-gradient-to-r from-slate-800/80 to-slate-900/80 relative overflow-hidden">
                          <div className="absolute inset-0 bg-emerald-500/5 blur-3xl rounded-full translate-x-[-20%] translate-y-[-50%] w-full h-full opacity-50"></div>
                          <div className="relative z-10 flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
                              <Wallet className="w-6 h-6 text-emerald-400" />
                            </div>
                            <div>
                              <h3 className="text-white font-black text-xl tracking-wide flex items-center gap-3">
                                <span className="text-emerald-400 font-mono bg-emerald-500/10 px-2 py-0.5 rounded-lg text-[11px]">
                                  {(adminData?.tables?.salaryData || []).find((i: any) => i.key === expandedSalaryGroup)?.driverCode}
                                </span>
                                {(adminData?.tables?.salaryData || []).find((i: any) => i.key === expandedSalaryGroup)?.driverName}
                              </h3>
                              <p className="text-slate-400 text-[11px] font-medium mt-1 flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                                Salary Month: <span className="text-white font-bold">
                                  {(adminData?.tables?.salaryData || []).find((i: any) => i.key === expandedSalaryGroup)?.month}
                                </span>
                              </p>
                            </div>
                          </div>
                          <div className="relative z-10 flex items-center gap-3">
                            <button
                              onClick={() => {
                                const currentItem = (adminData?.tables?.salaryData || []).find((i: any) => i.key === expandedSalaryGroup);
                                if (currentItem) handleExportPaysheetPDF(currentItem);
                              }}
                              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
                              title="Download Driver Paysheet A4 PDF"
                            >
                              <Download className="w-3.5 h-3.5" />
                              DOWNLOAD PDF
                            </button>
                            <button
                              onClick={() => setExpandedSalaryGroup(null)}
                              className="p-2.5 rounded-xl bg-white/5 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-all border border-white/5 hover:border-rose-500/30"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <div className="overflow-y-auto p-6 flex-1 bg-slate-900/40">
                          <div className="border border-white/10 rounded-xl overflow-hidden bg-slate-800/20 shadow-inner">
                            <table className="w-full text-left border-collapse">
                              <thead>
                                <tr className="bg-slate-800/50 text-[11px] text-slate-400 uppercase tracking-widest border-b border-white/10">
                                  <th className="p-4 border-r border-white/5 font-black">Hire Ref</th>
                                  <th className="p-4 border-r border-white/5 font-black">Trip End Date</th>
                                  <th className="p-4 text-right font-black text-emerald-500">Driver Comm</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5 text-[11px]">
                                {(adminData?.tables?.salaryData || []).find((i: any) => i.key === expandedSalaryGroup)?.trips.map((trip: any, tIdx: number) => (
                                  <tr key={tIdx} className="hover:bg-white/5 transition-colors group">
                                    <td className="p-4 border-r border-white/5 font-mono text-emerald-400/80 group-hover:text-emerald-300 transition-colors">{trip.tripRef || '-'}</td>
                                    <td className="p-4 border-r border-white/5 text-slate-300 font-medium">{trip.tripEndDate || '-'}</td>
                                    <td className="p-4 text-right font-bold text-emerald-400 bg-emerald-500/5">{trip.comm || '0'}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>

                          {/* Salary Calculation Breakdown */}
                          {(() => {
                            const currentItem = (adminData?.tables?.salaryData || []).find((i: any) => i.key === expandedSalaryGroup);
                            if (!currentItem) return null;

                            const baseComm = currentItem.baseComm !== undefined ? currentItem.baseComm : (currentItem.trips || []).reduce((sum: number, t: any) => sum + (parseFloat(String(t.comm).replace(/[^\d.-]/g, '')) || 0), 0);
                            const salaryAdvance = currentItem.salaryAdvance || 0;
                            const shorts = currentItem.shorts || 0;
                            const excess = currentItem.excess || 0;
                            const inclusions = currentItem.inclusions || 0;
                            const exclusions = currentItem.exclusions || 0;
                            const totalComm = currentItem.totalComm !== undefined ? currentItem.totalComm : (baseComm - salaryAdvance - shorts + excess + inclusions - exclusions);

                            return (
                              <div className="mt-6 p-4 rounded-xl bg-slate-800/40 border border-white/10 space-y-3">
                                <h4 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest border-b border-white/5 pb-2">
                                  Salary Calculation Breakdown
                                </h4>
                                <div className="space-y-2 text-[11px] font-sans">
                                  <div className="flex justify-between items-center text-slate-300">
                                    <span>Sum of Trip Commissions</span>
                                    <span className="font-mono font-bold text-emerald-400">Rs. {baseComm.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-slate-300">
                                    <span className="text-slate-400 font-medium">(-) Salary Advance</span>
                                    <span className="font-mono font-bold text-amber-400">- Rs. {salaryAdvance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-slate-300">
                                    <span className="text-slate-400 font-medium">(-) Shorts</span>
                                    <span className="font-mono font-bold text-rose-400">- Rs. {shorts.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-slate-300">
                                    <span className="text-slate-400 font-medium">(+) Excess</span>
                                    <span className="font-mono font-bold text-teal-400">+ Rs. {excess.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-slate-300">
                                    <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                      (+) Inclusions
                                      {currentItem.comment && (
                                        <span className="text-[11px] text-blue-300/80 italic font-normal">({currentItem.comment})</span>
                                      )}
                                    </span>
                                    <span className="font-mono font-bold text-blue-400">+ Rs. {inclusions.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="flex justify-between items-center text-slate-300">
                                    <span className="text-slate-400 font-medium flex items-center gap-1.5">
                                      (-) Exclusions
                                      {currentItem.exclusionsComment && (
                                        <span className="text-[11px] text-purple-300/80 italic font-normal">({currentItem.exclusionsComment})</span>
                                      )}
                                    </span>
                                    <span className="font-mono font-bold text-purple-400">- Rs. {exclusions.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                  <div className="pt-2 border-t border-white/10 flex justify-between items-center text-base font-black">
                                    <span className="text-white uppercase tracking-wider">Total Driver Commission</span>
                                    <span className="font-mono font-bold text-emerald-400 text-lg">Rs. {totalComm.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}
                        </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Driver Salary Advance & Shorts Edit Modal */}
                <AnimatePresence>
                  {showAdjustmentModal && selectedAdjustmentItem && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="glass-card p-6 w-full max-w-md space-y-6 border-amber-500/20 bg-slate-900/95 shadow-2xl rounded-2xl relative overflow-hidden"
                      >
                        <div className="flex justify-between items-center border-b border-white/10 pb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20">
                              <Wallet className="w-3.5 h-3.5 text-amber-400" />
                            </div>
                            <div>
                              <h3 className="text-base font-black text-white flex items-center gap-2">
                                Update Salary Adjustments
                              </h3>
                              <p className="text-[11px] text-slate-400 font-medium mt-0.5">
                                {selectedAdjustmentItem.driverName} ({selectedAdjustmentItem.driverCode}) • {selectedAdjustmentItem.month}
                              </p>
                            </div>
                          </div>
                          <button
                            onClick={() => setShowAdjustmentModal(false)}
                            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-all border border-white/5"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="space-y-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-amber-400 uppercase tracking-widest flex items-center gap-2">
                              Salary Advance (Rs.)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-amber-500 focus:outline-none rounded-xl font-mono"
                              placeholder="Enter advance amount..."
                              value={adjAdvance}
                              onChange={(e) => setAdjAdvance(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-rose-400 uppercase tracking-widest flex items-center gap-2">
                              Shorts (Rs.)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-rose-500 focus:outline-none rounded-xl font-mono"
                              placeholder="Enter shorts amount..."
                              value={adjShorts}
                              onChange={(e) => setAdjShorts(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-teal-400 uppercase tracking-widest flex items-center gap-2">
                              Excess (Rs.)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-teal-500 focus:outline-none rounded-xl font-mono"
                              placeholder="Enter excess amount..."
                              value={adjExcess}
                              onChange={(e) => setAdjExcess(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-blue-400 uppercase tracking-widest flex items-center gap-2">
                              Inclusions (Rs.)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-blue-500 focus:outline-none rounded-xl font-mono"
                              placeholder="Enter inclusions amount..."
                              value={adjInclusions}
                              onChange={(e) => setAdjInclusions(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              Inclusions Comment / Reason
                            </label>
                            <input
                              type="text"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-emerald-500 focus:outline-none rounded-xl"
                              placeholder="e.g. Festival Bonus, Special Allowance..."
                              value={adjComment}
                              onChange={(e) => setAdjComment(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-purple-400 uppercase tracking-widest flex items-center gap-2">
                              Exclusions (Rs.)
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="any"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-purple-500 focus:outline-none rounded-xl font-mono"
                              placeholder="Enter exclusions amount..."
                              value={adjExclusions}
                              onChange={(e) => setAdjExclusions(e.target.value)}
                            />
                          </div>

                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                              Exclusions Comment / Reason
                            </label>
                            <input
                              type="text"
                              className="w-full input-field py-3 px-4 text-[11px] text-white bg-slate-950/60 border border-white/10 focus:border-purple-500 focus:outline-none rounded-xl"
                              placeholder="e.g. Damage Penalty, Loan Deduction..."
                              value={adjExclusionsComment}
                              onChange={(e) => setAdjExclusionsComment(e.target.value)}
                            />
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setShowAdjustmentModal(false)}
                            disabled={savingAdjustment}
                            className="flex-1 py-3 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all font-bold text-[11px] uppercase tracking-wider"
                          >
                            CANCEL
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveAdjustment}
                            disabled={savingAdjustment}
                            className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all font-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20"
                          >
                            {savingAdjustment ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                SAVING...
                              </>
                            ) : (
                              'SAVE ADJUSTMENTS'
                            )}
                          </button>
                        </div>
                      </motion.div>
                    </div>
                  )}
                </AnimatePresence>
              </>
            )}
              </div>
            </div>
          </div>
        )}

        {/* Form Content */}
        <AnimatePresence>
          {['new', 'update', 'last-trip', 'salary'].includes(stage) && (
            <div className={cn("transition-all duration-200", isAdminAppView && (adminSidebarCollapsed ? "lg:pl-12" : "lg:pl-52"))}>
            <div className={cn("mx-auto", isAdminAppView ? cn("max-w-md md:p-6", stage === 'update' && currentRef ? "md:max-w-6xl" : "md:max-w-4xl") : "max-w-md")}>
              <div className={cn("bg-[#f4f7f9] text-slate-800 font-sans p-4 sm:p-6 rounded-[22px] pb-24 min-h-[calc(100vh-1rem)] space-y-5 flex flex-col justify-between", isAdminAppView && "md:bg-slate-900/60 md:border md:border-white/10 md:rounded-2xl md:p-5 md:min-h-0 md:pb-6")}>
                {/* Mobile Driver Header */}
                <DriverMobileHeader
                  title={
                    stage === 'new'
                      ? 'New Record'
                      : stage === 'update'
                      ? 'Update Record'
                      : stage === 'last-trip'
                      ? 'Last Trip'
                      : 'Driver Salary'
                  }
                  showBack={true}
                />

                {/* Desktop Header */}
                <div className={cn("hidden items-center justify-between pb-2 border-b border-slate-200", isAdminAppView ? "md:hidden" : "md:flex")}>
                  <h2 className="text-base font-extrabold text-slate-900 uppercase">
                    {stage === 'new'
                      ? 'New Record'
                      : stage === 'update'
                      ? 'Update Record'
                      : stage === 'last-trip'
                      ? 'Last Trip'
                      : 'Driver Salary'}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      window.history.pushState({ stage: 'dashboard' }, '');
                      setStage('dashboard');
                    }}
                    className="py-1.5 px-3 rounded-xl bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-all text-xs font-bold flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back to Dashboard
                  </button>
                </div>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-6"
                >
                  {stage === 'last-trip' && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-4">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest text-center block">Select FR Number (Last 10)</label>
                      <select
                        className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                        value={currentRef || ''}
                        onChange={(e) => handleFrRefChange(e.target.value)}
                      >
                        <option value="" disabled>Select FR Reference</option>
                        {historyFrRefs?.map((ref, idx) => (
                          <option key={`${ref}-${idx}`} value={ref}>{ref}</option>
                        ))}
                      </select>
                    </div>
                  )}

                  {stage === 'salary' && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-4">
                        <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-2">
                          <IdCard className="w-5 h-5 text-emerald-500" />
                          Salary Period
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Year</label>
                            <select
                              className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 rounded-xl px-4 text-sm"
                              value={salaryYear}
                              onChange={(e) => setSalaryYear(e.target.value)}
                            >
                              {[2024, 2025, 2026, 2027].map(y => (
                                <option key={y} value={y}>{y}</option>
                              ))}
                            </select>
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Month</label>
                            <select
                              className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 rounded-xl px-4 text-sm"
                              value={salaryMonth}
                              onChange={(e) => setSalaryMonth(e.target.value)}
                            >
                              {Array.from({ length: 12 }, (_, i) => i + 1).map(m => (
                                <option key={m} value={m}>{new Date(2000, m - 1).toLocaleString('default', { month: 'long' })}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Summary Card */}
                      {salaryData.length > 0 && (
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 bg-emerald-500/10 border-emerald-500/20">
                          <div className="flex justify-between items-center">
                            <div className="flex items-center gap-8">
                              <div className="space-y-1">
                                <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest block">Salary</span>
                                <span className="text-3xl font-black text-slate-900">Rs. {totalSalary.toLocaleString()}</span>
                              </div>
                              <div className="w-px h-10 bg-slate-200" />
                              <div className="space-y-1">
                                <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest block">Hire Count</span>
                                <span className="text-2xl font-bold text-slate-900">{salaryData.length} <span className="text-xs font-normal text-slate-500">Trips</span></span>
                              </div>
                            </div>
                            <div className="text-right hidden sm:block">
                              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-tighter italic">
                                {new Date(2000, parseInt(salaryMonth) - 1).toLocaleString('default', { month: 'short' })} {salaryYear}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Trip Table */}
                      {salaryData.length > 0 && (
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 overflow-hidden">
                          <div className="p-4 border-b border-slate-200 bg-white">
                            <div className="grid grid-cols-3 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                              <span>Trip Reference</span>
                              <span>Date</span>
                              <span className="text-right">Salary (Rs)</span>
                            </div>
                          </div>
                          <div className="divide-y divide-white/5 max-h-[400px] overflow-y-auto">
                            {salaryData.map((item, idx) => (
                              <div key={idx} className="p-4 grid grid-cols-3 items-center border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all font-extrabold shadow-sm rounded-3xl cursor-pointer">
                                <span className="text-xs font-bold text-slate-900">{item.tripRef}</span>
                                <span className="text-[10px] text-slate-500">{item.date?.split(' ')[0]}</span>
                                <span className="text-xs font-bold text-emerald-400 text-right">{item.salary.toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {salaryData.length === 0 && !fetchingSalary && (
                        <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-12 text-center border-dashed border-slate-200">
                          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center mx-auto mb-4">
                            <IdCard className="w-8 h-8 text-emerald-500/50" />
                          </div>
                          <p className="text-slate-500 text-sm font-medium">
                            No hire commissions found for this period.
                          </p>
                        </div>
                      )}

                      <button
                        onClick={() => {
                          setStage('dashboard');
                          setSalaryData([]);
                          setTotalSalary(0);
                        }}
                        className="w-full py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all text-xs font-extrabold uppercase tracking-wider shadow-sm cursor-pointer"
                      >
                        Back to Dashboard
                      </button>
                    </div>
                  )}

                  {stage === 'last-trip' && !currentRef && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-12 flex flex-col items-center justify-center text-center space-y-4">
                      <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center border border-slate-200">
                        <MapPin className="w-10 h-10 text-purple-500" />
                      </div>
                      <h2 className="text-xl font-bold text-slate-900 uppercase tracking-wider">
                        Last Trip Details
                      </h2>
                      <p className="text-slate-500 text-sm max-w-xs">
                        Please select a reference number above to view trip details.
                      </p>
                      <button
                        onClick={() => window.history.back()}
                        className="mt-6 px-8 py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all text-sm font-extrabold shadow-sm cursor-pointer"
                      >
                        GO BACK
                      </button>
                    </div>
                  )}
                  {stage === 'last-trip' && currentRef && (
                    <div className="space-y-6">
                      <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 border-purple-500/30 bg-purple-500/5">
                        <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-6">
                          <ClipboardCheck className="w-6 h-6 text-purple-500" />
                          Detailed Trip Report: {currentRef}
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                          {[
                            { label: 'Start Timestamp', value: formData.startTs },
                            { label: 'End Timestamp', value: formData.endTs },
                            { label: 'Vehicle Number', value: formData.vehicle },
                            { label: 'Purpose', value: formData.purpose },
                            { label: 'Trip Reference', value: formData.tripRef },
                            { label: 'Garage Start', value: `${formData.garageStartMeter} KM` },
                            { label: 'Garage End', value: `${formData.garageEndMeter} KM` },
                            { label: 'Trip Start', value: `${formData.tripStartMeter} KM` },
                            { label: 'Trip End', value: `${formData.tripEndMeter} KM` },
                            { label: 'Pkg Balance', value: `${formData.pkgBalanceMileage} KM` },
                            { label: 'Loss (Start)', value: `${formData.startLossMileage} KM` },
                            { label: 'Loss (End)', value: `${formData.endLossMileage} KM` },
                            { label: 'Total Mileage', value: `${formData.totalMileage} KM` },
                            { label: 'Fuel Cost', value: `Rs. ${formData.fuelCost}` },
                            { label: '2nd Fuel Cost', value: `Rs. ${formData.secondFuelCost}` },
                            { label: 'Repair Cost', value: `Rs. ${formData.repairCost}` },
                            { label: 'SC Due', value: `Rs. ${formData.scDueAmount}`, highlight: true },
                            { label: 'Driver Comms', value: `Rs. ${formData.drvComms}`, highlight: true },
                            { label: 'Final Price', value: `Rs. ${formData.finalPrice}`, highlight: true },
                          ].map((item, idx) => (
                            <div key={idx} className="space-y-1">
                              <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider">{item.label}</p>
                              <p className={cn("text-sm font-bold", item.highlight ? "text-purple-400" : "text-slate-900")}>
                                {item.value || 'N/A'}
                              </p>
                            </div>
                          ))}
                        </div>

                        {formData.comments && (
                          <div className="mt-8 pt-6 border-t border-slate-100">
                            <p className="text-[10px] text-slate-500 uppercase font-bold tracking-wider mb-2">Comments / Remarks</p>
                            <p className="text-sm text-slate-600 italic leading-relaxed">"{formData.comments}"</p>
                          </div>
                        )}

                        <div className="mt-8">
                          <button
                            onClick={() => {
                              setCurrentRef(null);
                              setFormData({
                                vehicle: '', purpose: '', garageStartMeter: '', garageEndMeter: '',
                                tripRef: '', tripStartMeter: '', tripEndMeter: '', fuelCost: '', secondFuelCost: '',
                                repairCost: '', comments: '', scDueAmount: '', drvComms: '',
                                startLossMileage: '', endLossMileage: '', pkgBalanceMileage: '',
                                tripPrice: '', totalMileage: '', finalPrice: '', startTs: '', endTs: ''
                              });
                            }}
                            className="w-full py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all text-xs font-extrabold uppercase tracking-wider shadow-sm cursor-pointer"
                          >
                            Close Report
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* FR Reference Selection (Update Stage) */}
                  {stage === 'update' && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-4">
                      <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Select Reference</label>
                      <select
                        className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                        value={currentRef || ''}
                        onChange={(e) => handleFrRefChange(e.target.value)}
                      >
                        <option value="" disabled>Select FR Reference</option>
                        {frRefs?.map((ref, idx) => (
                          <option key={`${ref}-${idx}`} value={ref}>{ref}</option>
                        ))}
                      </select>
                      {!currentRef && (
                        <button
                          onClick={() => setStage('dashboard')}
                          className="w-full py-3.5 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all text-xs font-extrabold uppercase tracking-wider shadow-sm cursor-pointer"
                        >
                          Back to Dashboard
                        </button>
                      )}
                    </div>
                  )}

                  <div className={cn("space-y-6", isAdminAppView && stage === 'update' && currentRef && "md:grid md:grid-cols-2 md:gap-6 md:space-y-0 md:items-start")}>
                  <div className="space-y-6">
                  {/* Core Details Card */}
                  {(currentRef || stage === 'new') && stage !== 'last-trip' && stage !== 'salary' && stage !== 'contact-office' && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-6">
                      <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-2">
                        <Car className="w-5 h-5 text-emerald-500" />
                        Vehicle & Purpose
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Vehicle</label>
                          <select
                            id="vehicle"
                            disabled={stage === 'update'}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                            value={formData.vehicle}
                            onChange={handleInputChange}
                          >
                            <option value="">Select</option>
                            {options?.vehicles?.map((v, idx) => <option key={`${v}-${idx}`} value={v}>{v}</option>)}
                          </select>
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Purpose</label>
                          <select
                            id="purpose"
                            disabled={stage === 'update'}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                            value={formData.purpose}
                            onChange={handleInputChange}
                          >
                            <option value="">Select</option>
                            {options?.purposes?.map((p, idx) => <option key={`${p}-${idx}`} value={p}>{p}</option>)}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Garage Start (KM)</label>
                          <input
                            id="garageStartMeter"
                            type="number"
                            min="0"
                            disabled={stage === 'update'}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                            value={formData.garageStartMeter}
                            onChange={handleInputChange}
                          />
                        </div>
                        {stage === 'new' && (
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Start Image</label>
                            <div className="relative">
                              <Camera className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                              <input
                                id="garageStartImage"
                                type="file"
                                accept="image/*"
                                className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 pr-10 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner"
                                onChange={handleFileChange}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Stage Specific Cards */}
                  {formData.purpose === 'Hire' && (stage === 'new' || stage === 'update') && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-6 relative overflow-hidden">
                      {fetchingDetails && (
                        <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-md z-20 flex flex-col items-center justify-center">
                          <Loader2 className="w-10 h-10 text-blue-500 animate-spin mb-2" />
                          <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Loading Trip Data...</span>
                        </div>
                      )}
                      <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-2">
                        <MapPin className="w-5 h-5 text-blue-500" />
                        Hire Details
                      </div>
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Trip Reference</label>
                        <select
                          id="tripRef"
                          disabled={stage === 'update'}
                          className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                          value={formData.tripRef}
                          onChange={(e) => handleTripRefChange(e.target.value)}
                        >
                          <option value="">Select</option>
                          {(() => {
                            // Filter by vehicle if selected
                            let filtered = (tripRefs || []).map(t => t.ref);
                            // Ensure the current value is in the list (especially for the Update stage)
                            if (formData.tripRef && !filtered.includes(formData.tripRef)) {
                              filtered = [formData.tripRef, ...filtered];
                            }
                            return filtered.map((t, idx) => <option key={`${t}-${idx}`} value={t}>{t}</option>);
                          })()}
                        </select>
                      </div>

                      {formData.tripRef && (formData.accStartDate || formData.accVehicleType || formData.accPickupStreet || fetchingDetails) && (
                        <div className="mt-4 p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <span className="text-[10px] font-black text-blue-400 uppercase tracking-widest flex items-center gap-1.5">
                              <FileText className="w-3.5 h-3.5" /> Account Sheet Trip Details
                            </span>
                            <span className="text-[10px] font-bold text-slate-500 font-mono">Ref: {formData.tripRef}</span>
                          </div>

                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">Start Date</p>
                              <p className="font-semibold text-slate-900">{formData.accStartDate || '-'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">Start Time</p>
                              <p className="font-semibold text-slate-900">{formData.accStartTime || '-'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">End Date</p>
                              <p className="font-semibold text-slate-900">{formData.accEndDate || '-'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">End Time</p>
                              <p className="font-semibold text-slate-900">{formData.accEndTime || '-'}</p>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-3 text-xs pt-2 border-t border-slate-100">
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">Vehicle Type</p>
                              <p className="font-semibold text-slate-900">{formData.accVehicleType || '-'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">No of pax</p>
                              <p className="font-semibold text-slate-900">{formData.accNoOfPax || '-'}</p>
                            </div>
                          </div>

                          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">Pick up Street</p>
                              <p className="font-semibold text-slate-900 leading-tight">{formData.accPickupStreet || '-'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">Drop off Str</p>
                              <p className="font-semibold text-slate-900 leading-tight">{formData.accDropoffStreet || '-'}</p>
                            </div>
                            <div className="space-y-0.5">
                              <p className="text-[9px] font-bold text-slate-500 uppercase">Journey Type</p>
                              <p className="font-bold text-emerald-400 leading-tight">{formData.accJourneyType || '-'}</p>
                            </div>
                          </div>
                        </div>
                      )}

                      {stage === 'update' ? (
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <p className="text-[10px] text-slate-500 uppercase">Trip Start</p>
                            <p className="font-bold">{formData.tripStartMeter} KM</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] text-slate-500 uppercase">Trip End</p>
                            <p className="font-bold">{formData.tripEndMeter} KM</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] text-slate-500 uppercase">Driver Salary</p>
                            <p className="font-bold text-emerald-400">Rs. {formData.drvComms ? Number(formData.drvComms).toLocaleString() : ''}</p>
                          </div>
                          <div className="space-y-1">
                            <p className="text-[10px] text-slate-500 uppercase">Pkg Balance</p>
                            <p className="font-bold text-amber-400">{formData.pkgBalanceMileage !== undefined && formData.pkgBalanceMileage !== '' && formData.pkgBalanceMileage !== null ? `${Number(formData.pkgBalanceMileage).toLocaleString(undefined, { maximumFractionDigits: 2 })} KM` : '0 KM'}</p>
                          </div>
                          <div className="space-y-1 col-span-2 border-t border-slate-100 pt-3 mt-1">
                            <p className="text-[10px] text-blue-400 font-bold uppercase tracking-wider">Final Price</p>
                            <p className="text-xl font-black text-slate-900">Rs. {formData.tripPrice ? Number(formData.tripPrice).toLocaleString() : '0'}</p>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  )}

                  {stage === 'update' && currentRef && formData.purpose === 'Hire' && formData.tripRef && formData.isShortHire && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-6 border-indigo-500/20 bg-indigo-500/5">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-3 text-slate-900 font-bold text-lg">
                          <ClipboardCheck className="w-5 h-5 text-indigo-500" />
                          Short Hire Meter Details
                        </div>
                        <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-indigo-500/15 text-indigo-600 border border-indigo-500/30">
                          Short Hire
                        </span>
                      </div>

                      {/* TRIP START SECTION */}
                      <div className="space-y-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            Trip Start Meter
                          </p>
                          {isTripStartSubmitted && (
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Submitted
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Trip Start Meter (KM)</label>
                            <input
                              id="tripStartMeter"
                              type="number"
                              min="0"
                              disabled={isTripStartSubmitted}
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-60"
                              value={formData.tripStartMeter}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Start Meter Image</label>
                            <div className="relative">
                              <Camera className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                              <input
                                id="tripStartMeterImage"
                                type="file"
                                accept="image/*"
                                disabled={isTripStartSubmitted}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 pr-10 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner disabled:opacity-60"
                                onChange={handleFileChange}
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleTripStartMeterSubmit}
                          disabled={isTripStartSubmitted || loading}
                          className={cn(
                            "w-full py-3 font-black rounded-xl transition-all shadow-md uppercase tracking-widest text-xs flex items-center justify-center gap-2",
                            isTripStartSubmitted
                              ? "bg-emerald-500/15 text-emerald-600 border border-emerald-500/30 cursor-default"
                              : loading
                                ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                                : "bg-blue-600 hover:bg-blue-500 text-white shadow-blue-600/20 cursor-pointer"
                          )}
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Submitting...
                            </>
                          ) : isTripStartSubmitted ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              Start Meter Submitted
                            </>
                          ) : (
                            'Submit Start Meter'
                          )}
                        </button>
                      </div>

                      {/* TRIP END SECTION */}
                      <div className="space-y-4 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
                            Trip End Meter
                          </p>
                          {isTripEndSubmitted && (
                            <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Submitted
                            </span>
                          )}
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Trip End Meter (KM)</label>
                            <input
                              id="tripEndMeter"
                              type="number"
                              min="0"
                              disabled={isTripEndSubmitted}
                              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-60"
                              value={formData.tripEndMeter}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">End Meter Image</label>
                            <div className="relative">
                              <Camera className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500 pointer-events-none" />
                              <input
                                id="tripEndMeterImage"
                                type="file"
                                accept="image/*"
                                disabled={isTripEndSubmitted}
                                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 pr-10 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner disabled:opacity-60"
                                onChange={handleFileChange}
                              />
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleTripEndMeterSubmit}
                          disabled={isTripEndSubmitted || loading}
                          className={cn(
                            "w-full py-3 font-black rounded-xl transition-all shadow-md uppercase tracking-widest text-xs flex items-center justify-center gap-2",
                            isTripEndSubmitted
                              ? "bg-emerald-500/15 text-emerald-600 border border-emerald-500/30 cursor-default"
                              : loading
                                ? "bg-slate-300 text-slate-500 cursor-not-allowed"
                                : "bg-indigo-600 hover:bg-indigo-500 text-white shadow-indigo-600/20 cursor-pointer"
                          )}
                        >
                          {loading ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              Submitting...
                            </>
                          ) : isTripEndSubmitted ? (
                            <>
                              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                              End Meter Submitted
                            </>
                          ) : (
                            'Submit End Meter'
                          )}
                        </button>
                      </div>
                    </div>
                  )}



                  {stage === 'update' && currentRef && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-6 border-sky-500/20 bg-sky-500/5">
                      <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-2">
                        <Fuel className="w-5 h-5 text-sky-500" />
                        Details in the Fuel Station
                      </div>

                      {alert && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className={cn(
                            "p-4 rounded-2xl flex items-center gap-3 border shadow-lg transition-all",
                            alert.type === 'success' && "bg-emerald-500/10 border-emerald-500/30 text-emerald-400",
                            alert.type === 'warning' && "bg-amber-500/10 border-amber-500/30 text-amber-400",
                            alert.type === 'error' && "bg-rose-950/40 border-rose-800/60 text-rose-500"
                          )}
                        >
                          {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5 shrink-0" /> : <AlertCircle className="w-5 h-5 shrink-0 text-rose-500" />}
                          <p className="text-sm font-medium">{alert.message}</p>
                        </motion.div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Meter in the Fuel Station</label>
                          <input
                            id="fuelStationMeter"
                            type="number"
                            min="0"
                            disabled={isFuelSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-50"
                            value={formData.fuelStationMeter || ''}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Meter Image Upload</label>
                          <input
                            id="fuelStationMeterImage"
                            type="file"
                            accept="image/*"
                            disabled={isFuelSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner disabled:opacity-50"
                            onChange={handleFileChange}
                          />
                        </div>
                        <div className="space-y-2 col-span-2 md:col-span-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Fuel Liter Count</label>
                          <input
                            id="fuelLiterCount"
                            type="number"
                            min="0"
                            step="0.01"
                            disabled={isFuelSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-50"
                            value={formData.fuelLiterCount || ''}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2 col-span-2 md:col-span-1">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Payment Type</label>
                          <select
                            id="paymentType"
                            disabled={isFuelSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-50"
                            value={formData.paymentType || 'Office card'}
                            onChange={handleInputChange}
                          >
                            <option value="Office card">Office card</option>
                            <option value="Dialog card">Dialog card</option>
                            <option value="Bank transfer">Bank transfer</option>
                            <option value="Hire cash">Hire cash</option>
                            <option value="Driver cash">Driver cash</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Fuel Cost (Rs.)</label>
                          <input
                            id="fuelCost"
                            type="number"
                            min="0"
                            disabled={isFuelSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-50"
                            value={formData.fuelCost}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Fuel Receipt</label>
                          <input
                            id="fuelReceipt"
                            type="file"
                            accept="image/*"
                            disabled={isFuelSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner disabled:opacity-50"
                            onChange={handleFileChange}
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleFuelDetailsSubmit}
                        disabled={isFuelSubmitted || loading}
                        className={cn(
                          "w-full py-4 font-black rounded-xl transition-all shadow-lg uppercase tracking-widest text-xs flex items-center justify-center gap-2",
                          (isFuelSubmitted || loading)
                            ? "bg-slate-500/50 text-slate-500 cursor-not-allowed"
                            : "bg-sky-500 hover:bg-sky-400 text-black shadow-sky-500/20"
                        )}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Submitting...
                          </>
                        ) : isFuelSubmitted ? (
                          'Details Submitted'
                        ) : (
                          'Submit Fuel Details'
                        )}
                      </button>
                      {isFuelSubmitted && (
                        <p className="text-center text-[10px] text-emerald-400 font-bold uppercase mt-2">
                          Submitted details displayed above.
                        </p>
                      )}
                      {isFuelSubmitted && fuelSubmitCount === 1 && formData.purpose === 'Hire' && (
                        <button
                          onClick={handleAddMoreFuel}
                          className="w-full py-3 mt-4 font-black rounded-xl border border-sky-500/50 text-sky-400 hover:bg-sky-500 hover:text-black transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                        >
                          + Add More Details
                        </button>
                      )}
                    </div>
                  )}

                  </div>
                  <div className="space-y-6">
                  {!showRepairDetails && stage === 'update' && currentRef && (
                    <button
                      onClick={() => setShowRepairDetails(true)}
                      className="w-full py-3 font-black rounded-xl border border-rose-500/50 text-rose-400 hover:bg-rose-500 hover:text-black transition-all uppercase tracking-widest text-xs flex items-center justify-center gap-2"
                    >
                      <Wrench className="w-4 h-4" />
                      Add Repair Details
                    </button>
                  )}

                  {showRepairDetails && stage === 'update' && currentRef && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-6 border-rose-500/20 bg-rose-500/5 mt-4 mb-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-2">
                          <Wrench className="w-5 h-5 text-rose-500" />
                          Details in the Repair Station
                        </div>
                        <button onClick={() => setShowRepairDetails(false)} className="text-slate-500 hover:text-slate-900">
                          <X className="w-5 h-5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Meter in the Repair Station</label>
                          <input
                            id="repairStationMeter"
                            type="number"
                            min="0"
                            disabled={isRepairSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-50"
                            value={formData.repairStationMeter || ''}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Meter Image Upload</label>
                          <input
                            id="repairStationMeterImage"
                            type="file"
                            accept="image/*"
                            disabled={isRepairSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner disabled:opacity-50"
                            onChange={handleFileChange}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Repair Cost (Rs.)</label>
                          <input
                            id="repairCost"
                            type="number"
                            min="0"
                            disabled={isRepairSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3 disabled:opacity-50"
                            value={formData.repairCost || ''}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Repair Receipt</label>
                          <input
                            id="repairReceipt"
                            type="file"
                            accept="image/*"
                            disabled={isRepairSubmitted}
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner disabled:opacity-50"
                            onChange={handleFileChange}
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleRepairDetailsSubmit}
                        disabled={isRepairSubmitted || loading}
                        className={cn(
                          "w-full py-4 font-black rounded-xl transition-all shadow-lg uppercase tracking-widest text-xs flex items-center justify-center gap-2",
                          (isRepairSubmitted || loading)
                            ? "bg-slate-500/50 text-slate-500 cursor-not-allowed"
                            : "bg-rose-500 hover:bg-rose-400 text-black shadow-rose-500/20"
                        )}
                      >
                        {loading ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Submitting...
                          </>
                        ) : isRepairSubmitted ? (
                          'Details Submitted'
                        ) : (
                          'Submit Repair Details'
                        )}
                      </button>
                      {isRepairSubmitted && (
                        <p className="text-center text-[10px] text-emerald-400 font-bold uppercase mt-2">
                          Submitted details displayed above.
                        </p>
                      )}
                    </div>
                  )}

                  {stage === 'update' && currentRef && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 space-y-6">
                      <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-2">
                        <ClipboardCheck className="w-5 h-5 text-emerald-500" />
                        End Trip Details
                      </div>

                      {formData.purpose === 'Pick Me' && (
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">PickMe Income (Rs.)</label>
                            <input
                              id="pickMeIncome"
                              type="number"
                              min="0"
                              className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                              value={formData.pickMeIncome || ''}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">PickMe Screenshot</label>
                            <input
                              id="pickMeScreenshot"
                              type="file"
                              accept="image/*"
                              className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner"
                              onChange={handleFileChange}
                            />
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">Garage End (KM)</label>
                          <input
                            id="garageEndMeter"
                            type="number"
                            min="0"
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                            value={formData.garageEndMeter}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-[10px] font-bold text-slate-500 uppercase">End Image</label>
                          <input
                            id="garageEndImage"
                            type="file"
                            className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner"
                            onChange={handleFileChange}
                          />
                        </div>
                      </div>

                      {formData.purpose === 'Repair' && (
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Repair Cost (Rs.)</label>
                            <input
                              id="repairCost"
                              type="number"
                              min="0"
                              className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                              value={formData.repairCost}
                              onChange={handleInputChange}
                            />
                          </div>
                          <div className="space-y-2">
                            <label className="text-[10px] font-bold text-slate-500 uppercase">Repair Receipt</label>
                            <input
                              id="repairReceipt"
                              type="file"
                              multiple
                              className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-2 text-[10px] text-slate-800 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner"
                              onChange={handleFileChange}
                            />
                            {files.repairReceipt && Array.isArray(files.repairReceipt) && files.repairReceipt.length > 0 && (
                              <div className="mt-2 space-y-1 max-h-32 overflow-y-auto">
                                {files.repairReceipt.map((f, i) => (
                                  <div key={i} className="flex items-center justify-between text-[10px] text-slate-500 bg-white p-2 rounded-lg border border-slate-100">
                                    <span className="truncate flex-1 mr-2">{f.name}</span>
                                    <button
                                      onClick={(e) => {
                                        e.preventDefault();
                                        removeFile('repairReceipt', i);
                                      }}
                                      className="text-rose-500 hover:text-rose-400 font-bold px-1"
                                    >
                                      âœ•
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-slate-500 uppercase">Comments</label>
                        <textarea
                          id="comments"
                          rows={3}
                          className="w-full w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm text-slate-800 placeholder:text-slate-500 focus:outline-none focus:border-[#18859c] transition-all font-medium shadow-inner py-3"
                          value={formData.comments}
                          onChange={handleInputChange}
                        />
                      </div>


                    </div>
                  )}

                  {formData.purpose === 'Hire' && stage === 'update' && currentRef && (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-200/80 p-6 border-rose-500/30 bg-rose-500/5">
                      <div className="flex items-center gap-3 text-slate-900 font-bold text-lg mb-4">
                        <AlertCircle className="w-5 h-5 text-rose-500" />
                        Mileage Loss Summary
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase">Start Loss</p>
                          <p className="font-bold text-slate-900">
                            {(Number(formData.tripStartMeter) - Number(formData.garageStartMeter))} KM
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-[10px] text-slate-500 uppercase">End Loss</p>
                          <p className="font-bold text-slate-900">
                            {formData.garageEndMeter ? (Number(formData.garageEndMeter) - Number(formData.tripEndMeter)) : 0} KM
                          </p>
                        </div>
                        <div className="space-y-1 border-l border-slate-200 pl-4">
                          <p className="text-[10px] text-emerald-400 font-bold uppercase">SC Due Amount</p>
                          <p className="text-2xl font-black text-emerald-500">
                            Rs. {formData.scDueAmount}
                          </p>
                        </div>
                        <div className="space-y-1 border-l border-slate-200 pl-4">
                          <p className="text-[10px] text-rose-400 font-bold uppercase">Total Loss</p>
                          <p className="text-2xl font-black text-rose-500">
                            {formData.garageEndMeter ? ((Number(formData.tripStartMeter) - Number(formData.garageStartMeter)) + (Number(formData.garageEndMeter) - Number(formData.tripEndMeter))) : 0} KM
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Footer Buttons */}
                  {(stage === 'new' || (stage === 'update' && currentRef)) && (
                    <div className="flex flex-col gap-4">
                      <AnimatePresence>
                        {alert && (
                          <motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className={cn(
                              "p-4 rounded-2xl flex items-center gap-3 border shadow-lg",
                              alert.type === 'success' && "bg-emerald-500/10 border-emerald-500/20 text-emerald-400",
                              alert.type === 'warning' && "bg-amber-500/10 border-amber-500/20 text-amber-400",
                              alert.type === 'error' && "bg-rose-500/10 border-rose-500/20 text-rose-400"
                            )}
                          >
                            {alert.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                            <p className="text-sm font-medium">{alert.message}</p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                      <div className="flex gap-4">
                        <button
                          onClick={() => window.history.back()}
                          className="flex-1 py-4 bg-white rounded-3xl shadow-sm border border-slate-200/80 font-bold border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-all font-extrabold shadow-sm rounded-3xl cursor-pointer"
                        >
                          CANCEL
                        </button>
                        <button
                          onClick={handleSubmit}
                          disabled={loading || isSubmittingRef.current || !formData.purpose || (stage === 'update' && !formData.garageEndMeter) || (formData.purpose === 'Hire' && !formData.tripRef) || (formData.purpose === 'Fuel' && stage === 'update' && !isFuelSubmitted)}
                          className="flex-[2] py-4 bg-[#18859c] hover:bg-[#157489] text-slate-900 font-extrabold rounded-3xl shadow-sm flex items-center justify-center gap-2 disabled:opacity-50"
                        >
                          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ClipboardCheck className="w-5 h-5" />}
                          SUBMIT RECORD
                        </button>
                      </div>
                    </div>
                  )}
                  </div>
                  </div>
                </motion.div>

                {/* Mobile Driver Footer */}
                <DriverMobileFooter />
              </div>
            </div>
            </div>
          )}
        </AnimatePresence>
        {/* Unpaid Current-Month Hires Warning Popup (Driver Side) */}
        <AnimatePresence>
          {showUnpaidHiresWarning && stage !== 'admin' && (() => {
            const currYm = new Date().toLocaleString('sv-SE').slice(0, 7);
            const currMonthUnpaid = (pendingFleetHireRefs || []).filter(
              (r: any) => r.isEndTimeExceeded === true && String(r.startTs || '').trim().slice(0, 7) === currYm
            );
            if (currMonthUnpaid.length === 0) return null;
            const currMonthLabel = new Date().toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
            return (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[120] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4"
              >
                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95, y: 10 }}
                  className="w-full max-w-md bg-white border border-amber-200 rounded-3xl shadow-2xl overflow-hidden text-slate-800"
                >
                  <div className="bg-gradient-to-r from-amber-500 to-rose-500 px-5 py-4 flex items-center justify-between text-white">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                        <AlertCircle className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-sm font-black uppercase tracking-wide leading-tight">Not Paid Hires Warning</h3>
                        <p className="text-[11px] font-semibold text-white/90">{currMonthLabel} • {currMonthUnpaid.length} Pending {currMonthUnpaid.length === 1 ? 'Hire' : 'Hires'}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowUnpaidHiresWarning(false)}
                      className="p-1.5 rounded-full hover:bg-white/20 transition-colors cursor-pointer"
                      aria-label="Close"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3">
                    <p className="text-xs font-semibold text-slate-600 leading-relaxed">
                      Please submit bank deposit receipts for the following unpaid cash hires from this month:
                    </p>

                    <div className="max-h-64 overflow-y-auto space-y-2 pr-1">
                      {currMonthUnpaid.map((r: any, idx: number) => {
                        const finalPriceVal = Number(String(r.finalPrice ?? 0).replace(/[^\d.-]/g, '')) || 0;
                        const scDueVal = Number(String(r.scDue ?? 0).replace(/[^\d.-]/g, '')) || 0;
                        const displayAmount = finalPriceVal > 0 ? finalPriceVal : scDueVal;
                        return (
                          <div
                            key={`${r.reference}-${r.tripRef}-${idx}`}
                            className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-amber-50/70 border border-amber-200/80"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-xs font-black text-slate-900 font-mono">
                                  {r.tripRef || r.reference}
                                </span>
                                {r.tripRef && r.reference && (
                                  <span className="text-[9.5px] font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                                    {r.reference}
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] font-medium text-slate-500 mt-0.5">
                                {r.vehicle ? `${r.vehicle} • ` : ''}{String(r.startTs || '').split(' ')[0] || ''}
                              </p>
                            </div>
                            <div className="text-right shrink-0">
                              <div className="text-xs font-black text-rose-600">
                                Rs. {displayAmount.toLocaleString()}
                              </div>
                              {scDueVal > 0 && finalPriceVal > 0 && scDueVal !== finalPriceVal && (
                                <div className="text-[9.5px] font-bold text-slate-500">
                                  SC Due: Rs. {scDueVal.toLocaleString()}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowUnpaidHiresWarning(false)}
                        className="flex-1 py-2.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-extrabold uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        Close
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUnpaidHiresWarning(false);
                          window.history.pushState({ stage: 'bank-receipts' }, '');
                          setStage('bank-receipts');
                          setBankReceiptForm({ reference: '', receiptValue: '', comments: '' });
                          setSelectedBankTripDetails(null);
                          setBankReceiptFile(null);
                        }}
                        className="flex-[1.5] py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold uppercase tracking-wider shadow-sm transition-colors cursor-pointer"
                      >
                        Submit Receipt
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            );
          })()}
        </AnimatePresence>

        {/* PWA Install Popup */}
        <AnimatePresence>
          {showInstallPopup && (
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="fixed bottom-6 left-6 right-6 z-[100] md:max-w-md md:mx-auto"
            >
              <div className="glass-card p-5 border-blue-500/30 bg-slate-900/90 backdrop-blur-xl shadow-2xl shadow-blue-500/20 relative">
                <button
                  onClick={() => setShowInstallPopup(false)}
                  className="absolute top-3 right-3 text-slate-500 hover:text-white transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30">
                    <Download className="w-6 h-6 text-blue-400" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-white font-bold text-base leading-tight">Install Fleet App</h3>
                    <p className="text-slate-400 text-xs mt-1">Add to your home screen for quick access and better experience.</p>
                  </div>
                </div>

                <div className="mt-5 flex gap-3">
                  <button
                    onClick={handleInstall}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-xl transition-all active:scale-95 flex items-center justify-center gap-2 text-sm shadow-lg shadow-blue-600/20"
                  >
                    <Download className="w-4 h-4" />
                    Install Now
                  </button>
                  <button
                    onClick={() => setShowInstallPopup(false)}
                    className="px-4 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white hover:bg-white/5 transition-all text-sm font-medium"
                  >
                    Later
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Edit Trip Modal */}
        <AnimatePresence>
          {editingTrip && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Edit className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Edit Fleet Record ({editingTrip.rf})</h3>
                  </div>
                  <button
                    onClick={() => setEditingTrip(null)}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6 flex-1">
                  {[
                    {
                      title: 'Start Details',
                      fields: [
                        { label: 'Status', idx: 0, type: 'select', options: ['Pending', 'Approved', 'Cancelled'] },
                        { label: 'Staff Comment', idx: 27, type: 'text' },
                        { label: 'FR Ref', idx: 1, type: 'text', readOnly: true },
                        { label: 'Start TS', idx: 2, type: 'text', readOnly: true },
                        { label: 'Start Loc', idx: 29, type: 'text', readOnly: true },
                        { label: 'Driver', idx: 3, type: 'text' },
                        { label: 'Vehicle Num', idx: 4, type: 'select', options: adminData?.filterOptions?.vehicles || [] },
                        { label: 'Purpose', idx: 5, type: 'select', options: ['Hire', 'Repair', 'Personal', 'Fuel', 'Office Use', 'Pick Me'] },
                        { label: 'Garage Start', idx: 6, type: 'number' },
                      ]
                    },
                    {
                      title: 'Fuel / Repair Details',
                      fields: [
                        { label: 'Fuel Update TS', idx: 28, type: 'text', readOnly: true },
                        { label: 'Fuel Loc', idx: 31, type: 'text', readOnly: true },
                        { label: 'Fuel Cost', idx: 9, type: 'number' },
                        { label: 'Fuel Meter', idx: 'fuel_meter', type: 'number' },
                        { label: 'Fuel Liters', idx: 'fuel_liters', type: 'number' },
                        { label: 'Payment Type', idx: 32, type: 'select', options: ['Office card', 'Dialog card', 'Bank transfer', 'Hire cash', 'Driver cash'] },
                        { label: '2nd Fuel Cost', idx: 24, type: 'number' },
                        { label: '2nd Fuel Meter', idx: 25, type: 'number' },
                        { label: '2nd Fuel Liters', idx: 26, type: 'number' },
                        { label: '2nd Fuel Loc', idx: 33, type: 'text', readOnly: true },
                        { label: '2nd Payment Type', idx: 34, type: 'select', options: ['Office card', 'Dialog card', 'Bank transfer', 'Hire cash', 'Driver cash'] },
                        { label: 'Comments', idx: 10, type: 'text' },
                        { label: 'Repair Cost', idx: 11, type: 'number' },
                        { label: 'Folder URL', idx: 20, type: 'text' },
                        { label: 'Folder ID', idx: 21, type: 'text' },
                      ]
                    },
                    {
                      title: 'End Details',
                      fields: [
                        { label: 'Garage End', idx: 8, type: 'number' },
                        { label: 'End TS', idx: 7, type: 'text', readOnly: true },
                        { label: 'End Loc', idx: 30, type: 'text', readOnly: true },
                        { label: 'Trip Ref', idx: 12, type: 'text' },
                        { label: 'SC Due Amount', idx: 13, type: 'number', readOnly: true },
                        { label: 'Drv Comms', idx: 14, type: 'number' },
                        { label: 'Trip Start Meter', idx: 15, type: 'number' },
                        { label: 'Trip End Meter', idx: 16, type: 'number' },
                        { label: 'Pkg Balance Mileage', idx: 17, type: 'number' },
                        { label: 'Loss (Start)', idx: 18, type: 'number', readOnly: true },
                        { label: 'Loss (End)', idx: 19, type: 'number', readOnly: true },
                        { label: 'Total Mileage', idx: 22, type: 'number', readOnly: true },
                        { label: 'Final Price', idx: 23, type: 'number' },
                      ]
                    }
                  ].map((section, sIdx) => (
                    <div key={sIdx} className="bg-white/5 p-5 rounded-2xl border border-white/5">
                      <h4 className="text-[10px] font-black text-sky-400 uppercase tracking-widest mb-4 border-b border-white/10 pb-2">{section.title}</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                        {section.fields.map((field: any, i) => (
                          <div key={i} className="space-y-1">
                            <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest block">{field.label}</label>
                            {field.type === 'select' ? (
                              <select
                                disabled={field.readOnly}
                                value={editingTrip.values[field.idx as number] || (field.idx === 32 ? 'Office card' : '')}
                                onChange={(e) => {
                                  const newValues = [...editingTrip.values];
                                  newValues[field.idx as number] = e.target.value;
                                  setEditingTrip({ ...editingTrip, values: newValues });
                                }}
                                className="w-full bg-slate-800 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              >
                                <option value="">Select...</option>
                                {field.options?.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
                              </select>
                            ) : field.idx === 'fuel_meter' ? (
                              <input
                                type="number"
                                disabled={field.readOnly}
                                value={editingTrip.fMeter || ''}
                                onChange={(e) => setEditingTrip({ ...editingTrip, fMeter: e.target.value })}
                                className="w-full bg-slate-800 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              />
                            ) : field.idx === 'fuel_liters' ? (
                              <input
                                type="number"
                                disabled={field.readOnly}
                                value={editingTrip.fLiters || ''}
                                onChange={(e) => setEditingTrip({ ...editingTrip, fLiters: e.target.value })}
                                className="w-full bg-slate-800 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              />
                            ) : field.idx === 10 ? (
                              <input
                                type="text"
                                disabled={field.readOnly}
                                value={editingTrip.cleanComments || ''}
                                onChange={(e) => setEditingTrip({ ...editingTrip, cleanComments: e.target.value })}
                                className="w-full bg-slate-800 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              />
                            ) : (
                              <input
                                type={field.type}
                                disabled={field.readOnly}
                                value={editingTrip.values[field.idx as number] || ''}
                                onChange={(e) => {
                                  const newValues = [...editingTrip.values];
                                  newValues[field.idx as number] = e.target.value;
                                  setEditingTrip({ ...editingTrip, values: newValues });
                                }}
                                className="w-full bg-slate-800 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
                              />
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-white/5 bg-white/5 flex items-center justify-end gap-2">
                  <button
                    onClick={() => setEditingTrip(null)}
                    className="px-4 py-2 rounded-xl border border-white/10 hover:bg-white/5 text-xs text-slate-400 hover:text-white transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveEditedTrip}
                    disabled={savingEdit}
                    className="flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                  >
                    {savingEdit && <Loader2 className="w-3 h-3 animate-spin" />}
                    Save Changes
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* View Images Modal */}
        <AnimatePresence>
          {viewingImages && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Camera className="w-5 h-5 text-emerald-500" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Uploaded Images ({viewingImages.rf})</h3>
                  </div>
                  <div className="flex items-center gap-3">
                    {user && user?.[2]?.toLowerCase() === 'admin' && (
                      <label className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-[10px] uppercase tracking-wider cursor-pointer transition-all flex items-center gap-1.5 shadow-sm disabled:opacity-50">
                        {addingImage ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
                        <span>Add Image</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          disabled={addingImage}
                          onChange={handleAddImageFileSelect}
                        />
                      </label>
                    )}
                    <button
                      onClick={() => setViewingImages(null)}
                      className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="p-6 overflow-y-auto space-y-6 flex-1 bg-slate-950/40">
                  {viewingImages.loading ? (
                    <div className="p-20 flex flex-col items-center justify-center text-center space-y-3">
                      <Loader2 className="w-8 h-8 text-emerald-500 animate-spin" />
                      <p className="text-slate-400 font-black tracking-widest text-xs uppercase">Fetching Images...</p>
                    </div>
                  ) : viewingImages.images && viewingImages.images.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {viewingImages.images.map((img: any, idx: number) => (
                        <div key={idx} className="glass-card overflow-hidden border border-white/5 flex flex-col">
                          <div className="p-3 bg-white/5 border-b border-white/5 flex items-center justify-between">
                            <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{img.name}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-[9px] text-slate-500 font-bold">{idx + 1} of {viewingImages.images.length}</span>
                              {user && user?.[2]?.toLowerCase() === 'admin' && (
                                <button
                                  onClick={() => handlePromptDeleteImage(idx, img.name)}
                                  disabled={deletingImageIdx === idx}
                                  className="p-1 rounded-md text-rose-400 hover:text-rose-300 hover:bg-rose-500/20 transition-colors cursor-pointer"
                                  title="Delete Image"
                                >
                                  {deletingImageIdx === idx ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                                </button>
                              )}
                            </div>
                          </div>
                          <div
                            className="relative flex-1 bg-black flex items-center justify-center min-h-[300px] p-2 cursor-pointer group select-none overflow-hidden rounded-b-xl"
                            onClick={() => setFullscreenImage({ url: img.dataUrl, name: img.name })}
                            title="Click to view full screen"
                          >
                            <img
                              src={img.dataUrl}
                              alt={img.name}
                              className="max-h-[400px] w-auto object-contain rounded-lg shadow-lg group-hover:scale-105 transition-transform duration-300"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 pointer-events-none">
                              <span className="bg-slate-900/90 text-white border border-white/20 text-xs font-bold px-3 py-1.5 rounded-xl shadow-xl flex items-center gap-1.5 backdrop-blur-sm">
                                <Maximize2 className="w-3.5 h-3.5 text-emerald-400" />
                                <span>View Full Screen</span>
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-20 flex flex-col items-center justify-center text-center space-y-3">
                      <Camera className="w-12 h-12 text-slate-600 animate-pulse" />
                      <p className="text-slate-400 font-black tracking-widest text-xs uppercase">No images found in database</p>
                      {user && user?.[2]?.toLowerCase() === 'admin' ? (
                        <label className="mt-2 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20">
                          {addingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                          <span>Upload First Image</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            disabled={addingImage}
                            onChange={handleAddImageFileSelect}
                          />
                        </label>
                      ) : (
                        <p className="text-slate-500 text-[10px]">Images are stored in MongoDB when new records are submitted or updated.</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="p-4 border-t border-white/5 bg-white/5 flex items-center justify-end">
                  <button
                    onClick={() => setViewingImages(null)}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20"
                  >
                    Close Viewer
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>



        {/* Fullscreen Image Modal */}
        <AnimatePresence>
          {fullscreenImage && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[200] flex flex-col items-center justify-center bg-black/95 backdrop-blur-md p-4 select-none"
              onClick={() => setFullscreenImage(null)}
            >
              {/* Top Bar with Title and Close Button */}
              <div
                className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 pointer-events-auto max-w-7xl mx-auto w-[calc(100%-2rem)]"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="bg-slate-900/90 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-sm shadow-xl flex items-center gap-2">
                  <Camera className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-black uppercase text-slate-200 tracking-wider">
                    {fullscreenImage.name || 'Full Screen View'}
                  </span>
                </div>
                <button
                  onClick={() => setFullscreenImage(null)}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 hover:text-white font-extrabold text-xs uppercase tracking-wider transition-all shadow-xl hover:scale-105 active:scale-95 cursor-pointer"
                  title="Close Full Screen"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>

              {/* Fullscreen Image Display */}
              <div
                className="relative max-w-[95vw] max-h-[85vh] flex items-center justify-center p-2 mt-8"
                onClick={(e) => e.stopPropagation()}
              >
                <motion.img
                  initial={{ scale: 0.95, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.95, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  src={fullscreenImage.url}
                  alt={fullscreenImage.name || 'Full Screen Image'}
                  className="max-h-[85vh] max-w-[95vw] w-auto h-auto object-contain rounded-xl shadow-2xl border border-white/10"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* System Popup: Add Image Label Prompt */}
        <AnimatePresence>
          {imageLabelPrompt && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.9, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 15 }}
                className="bg-slate-900 border border-emerald-500/30 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Camera className="w-5 h-5 text-emerald-400" />
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Add Image Proof</h3>
                  </div>
                  <button
                    onClick={() => setImageLabelPrompt(null)}
                    className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Image Thumbnail Preview */}
                <div className="relative rounded-xl overflow-hidden bg-black/60 border border-white/10 h-36 flex items-center justify-center p-2">
                  <img
                    src={imageLabelPrompt.dataUrl}
                    alt="Preview"
                    className="max-h-full max-w-full object-contain rounded-lg shadow-md"
                  />
                </div>

                {/* Image Name Input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">
                    Image Label / Category
                  </label>
                  <input
                    type="text"
                    value={imageLabelPrompt.nameInput}
                    onChange={(e) => setImageLabelPrompt({ ...imageLabelPrompt, nameInput: e.target.value })}
                    placeholder="e.g. GARAGE_START, FUEL_RECEIPT"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-white/10 text-white font-bold text-xs focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setImageLabelPrompt(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmAddImage}
                    disabled={addingImage}
                    className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 flex items-center gap-2"
                  >
                    {addingImage ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                    <span>Confirm & Upload</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* System Popup: Delete Image Confirmation */}
        <AnimatePresence>
          {deleteImageConfirm && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[150] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            >
              <motion.div
                initial={{ scale: 0.9, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.9, y: 15 }}
                className="bg-slate-900 border border-rose-500/30 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl p-6 space-y-4"
              >
                <div className="flex items-center gap-3 border-b border-white/10 pb-3">
                  <div className="w-10 h-10 rounded-full bg-rose-500/20 border border-rose-500/30 flex items-center justify-center text-rose-400">
                    <Trash2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Confirm Delete</h3>
                    <p className="text-[10px] text-slate-400 font-medium">Remove Image Proof</p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 font-medium leading-relaxed">
                  Are you sure you want to delete <span className="font-extrabold text-rose-400">"{deleteImageConfirm.name}"</span>? This action will permanently remove this image from the database.
                </p>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setDeleteImageConfirm(null)}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs uppercase tracking-wider transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDeleteImage}
                    disabled={deletingImageIdx !== null}
                    className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-rose-600/20 flex items-center gap-2"
                  >
                    {deletingImageIdx !== null ? <Loader2 className="w-4 h-4 animate-spin" /> : <Trash2 className="w-4 h-4" />}
                    <span>Yes, Delete</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
        {/* View Trip Modal */}
        <AnimatePresence>
          {viewingTrip && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-4 border-b border-white/5 bg-white/5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Eye className="w-5 h-5 text-sky-500" />
                    <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">View Fleet Record ({viewingTrip.rf})</h3>
                  </div>
                  <button
                    onClick={() => setViewingTrip(null)}
                    className="p-1 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6 flex-1">
                  {[
                    {
                      title: 'Start Details',
                      fields: [
                        { label: 'Status', idx: 0 },
                        { label: 'Staff Comment', idx: 27 },
                        { label: 'FR Ref', idx: 1 },
                        { label: 'Start TS', idx: 2 },
                        { label: 'Start Loc', idx: 29 },
                        { label: 'Driver', idx: 3 },
                        { label: 'Vehicle Num', idx: 4 },
                        { label: 'Purpose', idx: 5 },
                        { label: 'Garage Start', idx: 6 },
                      ]
                    },
                    {
                      title: 'Fuel / Repair Details',
                      fields: [
                        { label: 'Fuel Update TS', idx: 28 },
                        { label: '1st Fuel Loc', idx: 31 },
                        { label: 'Fuel Cost', idx: 9 },
                        { label: 'Fuel Meter', idx: 'fuel_meter' },
                        { label: 'Fuel Liters', idx: 'fuel_liters' },
                        { label: 'Payment Type', idx: 32 },
                        { label: '2nd Fuel Cost', idx: 24 },
                        { label: '2nd Fuel Meter', idx: 25 },
                        { label: '2nd Fuel Liters', idx: 26 },
                        { label: '2nd Fuel Loc', idx: 33 },
                        { label: '2nd Payment Type', idx: 34 },
                        { label: 'Comments', idx: 10 },
                        { label: 'Repair Cost', idx: 11 },
                        { label: 'Repair Meter', idx: 35 },
                        { label: 'Folder URL', idx: 20 },
                        { label: 'Folder ID', idx: 21 },
                      ]
                    },
                    {
                      title: 'End Details',
                      fields: [
                        { label: 'Garage End', idx: 8 },
                        { label: 'End TS', idx: 7 },
                        { label: 'End Loc', idx: 30 },
                        { label: 'Trip Ref', idx: 12 },
                        { label: 'SC Due Amount', idx: 13 },
                        { label: 'Drv Comms', idx: 14 },
                        { label: 'Trip Start Meter', idx: 15 },
                        { label: 'Trip End Meter', idx: 16 },
                        { label: 'Pkg Balance Mileage', idx: 17 },
                        { label: 'Loss (Start)', idx: 18 },
                        { label: 'Loss (End)', idx: 19 },
                        { label: 'Total Mileage', idx: 22 },
                        { label: 'Final Price', idx: 23 },
                      ]
                    }
                  ].map((section, sIdx) => (
                    <div key={sIdx} className="bg-white/5 p-5 rounded-2xl border border-white/5">
                      <h4 className="text-[10px] font-black text-sky-400 uppercase tracking-widest mb-4 border-b border-white/10 pb-2">{section.title}</h4>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-y-4 gap-x-6">
                        {section.fields.map((field, i) => (
                          <div key={i} className="space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">{field.label}</p>
                            <p className="text-xs font-medium text-white truncate" title={String(field.idx === 'fuel_meter' || field.idx === 'fuel_liters' ? (
                              (() => {
                                const rawComments = viewingTrip.values[10] || '';
                                const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                if (fuelMatches.length > 0) {
                                  const fuelStr = fuelMatches[fuelMatches.length - 1][1];
                                  if (field.idx === 'fuel_meter') {
                                    const m = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
                                    return m ? m[1] : '-';
                                  } else {
                                    const m = fuelStr.match(/Liters:\s*([\d.]+)/i);
                                    return m ? m[1] : '-';
                                  }
                                } else {
                                  const oldFuelRegex = /\(Fuel Meter:\s*([\d.]+)\s*KM\)/i;
                                  const oldFuelMatch = rawComments.match(oldFuelRegex);
                                  if (oldFuelMatch && field.idx === 'fuel_meter') return oldFuelMatch[1];
                                  return '-';
                                }
                              })()
                            ) : (
                              viewingTrip.values[field.idx as number] !== undefined && viewingTrip.values[field.idx as number] !== null && viewingTrip.values[field.idx as number] !== ''
                                ? (field.idx === 10 ? viewingTrip.values[10].toString().replace(/\(Fuel - (.*?)\)/g, '').replace(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/ig, '').trim() : viewingTrip.values[field.idx as number])
                                : (field.idx === 18 ? '0' : '-')
                            ))}>
                              {field.idx === 'fuel_meter' || field.idx === 'fuel_liters' ? (
                                (() => {
                                  const rawComments = viewingTrip.values[10] || '';
                                  const fuelMatches: any[] = Array.from(rawComments.matchAll(/\(Fuel - (.*?)\)/g));
                                  if (fuelMatches.length > 0) {
                                    const fuelStr = fuelMatches[fuelMatches.length - 1][1];
                                    if (field.idx === 'fuel_meter') {
                                      const m = fuelStr.match(/Meter:\s*([\d.]+)\s*KM/i);
                                      return m ? m[1] : '-';
                                    } else {
                                      const m = fuelStr.match(/Liters:\s*([\d.]+)/i);
                                      return m ? m[1] : '-';
                                    }
                                  } else {
                                    const oldFuelRegex = /\(Fuel Meter:\s*([\d.]+)\s*KM\)/i;
                                    const oldFuelMatch = rawComments.match(oldFuelRegex);
                                    if (oldFuelMatch && field.idx === 'fuel_meter') return oldFuelMatch[1];
                                    return '-';
                                  }
                                })()
                              ) : field.idx === 32 ? (
                                (() => {
                                  const hasFuel = Boolean(
                                    (viewingTrip.values[9] !== undefined && viewingTrip.values[9] !== null && String(viewingTrip.values[9]).trim() !== '' && viewingTrip.values[9] !== '0' && viewingTrip.values[9] !== 0) ||
                                    (viewingTrip.values[24] !== undefined && viewingTrip.values[24] !== null && String(viewingTrip.values[24]).trim() !== '' && viewingTrip.values[24] !== '0' && viewingTrip.values[24] !== 0) ||
                                    (viewingTrip.values[25] !== undefined && viewingTrip.values[25] !== null && String(viewingTrip.values[25]).trim() !== '') ||
                                    (viewingTrip.values[26] !== undefined && viewingTrip.values[26] !== null && String(viewingTrip.values[26]).trim() !== '') ||
                                    (viewingTrip.values[28] !== undefined && viewingTrip.values[28] !== null && String(viewingTrip.values[28]).trim() !== '') ||
                                    (viewingTrip.values[10] && String(viewingTrip.values[10]).includes('(Fuel'))
                                  );
                                  if (!hasFuel) return '-';
                                  return viewingTrip.values[32] || 'Office card';
                                })()
                              ) : field.idx === 34 ? (
                                (() => {
                                  const hasSecondFuel = Boolean(
                                    (viewingTrip.values[24] !== undefined && viewingTrip.values[24] !== null && String(viewingTrip.values[24]).trim() !== '' && viewingTrip.values[24] !== '0' && viewingTrip.values[24] !== 0) ||
                                    (viewingTrip.values[25] !== undefined && viewingTrip.values[25] !== null && String(viewingTrip.values[25]).trim() !== '') ||
                                    (viewingTrip.values[26] !== undefined && viewingTrip.values[26] !== null && String(viewingTrip.values[26]).trim() !== '')
                                  );
                                  if (!hasSecondFuel) return '-';
                                  return viewingTrip.values[34] || 'Office card';
                                })()
                              ) : (
                                viewingTrip.values[field.idx as number] !== undefined && viewingTrip.values[field.idx as number] !== null && viewingTrip.values[field.idx as number] !== ''
                                  ? (
                                    (field.idx === 29 || field.idx === 30 || field.idx === 31 || field.idx === 33) && viewingTrip.values[field.idx as number].startsWith('http')
                                      ? <a href={viewingTrip.values[field.idx as number]} target="_blank" rel="noreferrer" className="text-sky-400 hover:underline">View Map</a>
                                      : field.idx === 10 ? viewingTrip.values[10].toString().replace(/\(Fuel - (.*?)\)/g, '').replace(/\(Fuel Meter:\s*([\d.]+)\s*KM\)/ig, '').trim() || '-' : viewingTrip.values[field.idx as number]
                                  )
                                  : (field.idx === 18 ? '0' : '-')
                              )}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 border-t border-white/5 bg-white/5 flex items-center justify-end">
                  <button
                    onClick={() => setViewingTrip(null)}
                    className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-black text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-sky-500/20"
                  >
                    Close Viewer
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {viewingDriver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-sky-500/10 text-sky-500">
                      <Eye className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider">Driver Details</h3>
                      <p className="text-[10px] text-slate-400 font-medium">{viewingDriver.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setViewingDriver(null)}
                    className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="p-5 overflow-y-auto space-y-4 flex-1 custom-scrollbar">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Username</p>
                      <p className="text-xs font-bold text-emerald-500">{viewingDriver.username}</p>
                    </div>
                    <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Password</p>
                      <p className="text-xs font-mono text-slate-300">{viewingDriver.password}</p>
                    </div>
                    <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Name</p>
                      <p className="text-xs font-bold text-white">{viewingDriver.name || '-'}</p>
                    </div>
                    <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Phone</p>
                      <p className="text-xs font-medium text-slate-300">{viewingDriver.phone || '-'}</p>
                    </div>
                    <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Role</p>
                      <p className="text-xs font-bold text-indigo-400">{viewingDriver.role}</p>
                    </div>
                    <div className="space-y-1 bg-white/5 p-3 rounded-xl border border-white/5">
                      <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Status</p>
                      <span className={cn(
                        "inline-flex px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider",
                        viewingDriver.status === 'Active' ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                      )}>
                        {viewingDriver.status}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 border-t border-white/5 bg-white/5 flex justify-end">
                  <button
                    onClick={() => setViewingDriver(null)}
                    className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-black text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-sky-500/20"
                  >
                    Close Viewer
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {editingDriver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                      <Edit className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider">Edit Driver</h3>
                      <p className="text-[10px] text-slate-400 font-medium">{editingDriver.username}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setEditingDriver(null)}
                    className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleEditDriverSubmit} className="flex flex-col flex-1 overflow-hidden">
                  <div className="p-5 overflow-y-auto space-y-4 flex-1 custom-scrollbar">

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Username</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-emerald-500 focus:border-emerald-500 focus:outline-none transition-colors"
                        value={editingDriver.username}
                        onChange={(e) => setEditingDriver({ ...editingDriver, username: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={editingDriver.password}
                        onChange={(e) => setEditingDriver({ ...editingDriver, password: e.target.value })}
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Name</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={editingDriver.name || ''}
                        onChange={(e) => setEditingDriver({ ...editingDriver, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={editingDriver.phone || ''}
                        onChange={(e) => setEditingDriver({ ...editingDriver, phone: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Level</label>
                      <select
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={editingDriver.driverLevel || ''}
                        onChange={(e) => setEditingDriver({ ...editingDriver, driverLevel: e.target.value })}
                      >
                        <option value="">Select Level</option>
                        <option value="Level 1">Level 1</option>
                        <option value="Level 2">Level 2</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</label>
                        <select
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                          value={editingDriver.role}
                          onChange={(e) => setEditingDriver({ ...editingDriver, role: e.target.value })}
                        >
                          <option value="driver">Driver</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</label>
                        <select
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                          value={editingDriver.status}
                          onChange={(e) => setEditingDriver({ ...editingDriver, status: e.target.value })}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle</label>
                        <select
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                          value={editingDriver.vehicle || "Unassigned"}
                          onChange={(e) => setEditingDriver({ ...editingDriver, vehicle: e.target.value })}
                        >
                          <option value="Unassigned">Unassigned</option>
                          {adminData?.filterOptions?.vehicles?.map((v: string) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border-t border-white/5 bg-white/5 flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => setEditingDriver(null)}
                      className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white text-xs font-black uppercase tracking-wider transition-all"
                      disabled={savingDriver}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                      disabled={savingDriver}
                    >
                      {savingDriver && <Loader2 className="w-4 h-4 animate-spin" />}
                      {savingDriver ? 'Saving...' : 'Save Changes'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}

          {addingDriver && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-slate-900 border border-white/10 rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
              >
                <div className="p-5 border-b border-white/5 bg-white/[0.02] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-500">
                      <Plus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider">Add New Driver</h3>
                      <p className="text-[10px] text-slate-400 font-medium">Create a new system user</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setAddingDriver(null)}
                    className="p-2 rounded-xl hover:bg-white/5 text-slate-400 hover:text-white transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleAddDriverSubmit} className="flex flex-col flex-1 overflow-hidden">
                  <div className="p-5 overflow-y-auto space-y-4 flex-1 custom-scrollbar">

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Username</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs font-bold text-emerald-500 focus:border-emerald-500 focus:outline-none transition-colors"
                        value={addingDriver.username}
                        onChange={(e) => setAddingDriver({ ...addingDriver, username: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Password</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={addingDriver.password}
                        onChange={(e) => setAddingDriver({ ...addingDriver, password: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Name</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={addingDriver.name || ''}
                        onChange={(e) => setAddingDriver({ ...addingDriver, name: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Phone</label>
                      <input
                        type="text"
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={addingDriver.phone || ''}
                        onChange={(e) => setAddingDriver({ ...addingDriver, phone: e.target.value })}
                      />
                    </div>

                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Driver Level</label>
                      <select
                        className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                        value={addingDriver.driverLevel || ''}
                        onChange={(e) => setAddingDriver({ ...addingDriver, driverLevel: e.target.value })}
                      >
                        <option value="">Select Level</option>
                        <option value="Level 1">Level 1</option>
                        <option value="Level 2">Level 2</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Role</label>
                        <select
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                          value={addingDriver.role}
                          onChange={(e) => setAddingDriver({ ...addingDriver, role: e.target.value })}
                        >
                          <option value="driver">Driver</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</label>
                        <select
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                          value={addingDriver.status}
                          onChange={(e) => setAddingDriver({ ...addingDriver, status: e.target.value })}
                        >
                          <option value="Active">Active</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>

                      <div className="space-y-2">
                        <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Vehicle</label>
                        <select
                          className="w-full bg-slate-900/50 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:border-emerald-500 focus:outline-none transition-colors"
                          value={addingDriver.vehicle || "Unassigned"}
                          onChange={(e) => setAddingDriver({ ...addingDriver, vehicle: e.target.value })}
                        >
                          <option value="Unassigned">Unassigned</option>
                          {adminData?.filterOptions?.vehicles?.map((v: string) => (
                            <option key={v} value={v}>{v}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="p-4 border-t border-white/5 bg-white/5 flex gap-3 justify-end">
                    <button
                      type="button"
                      onClick={() => setAddingDriver(null)}
                      className="px-5 py-2.5 rounded-xl border border-white/10 text-slate-400 hover:text-white text-xs font-black uppercase tracking-wider transition-all"
                      disabled={savingDriver}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-black uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                      disabled={savingDriver}
                    >
                      {savingDriver && <Loader2 className="w-4 h-4 animate-spin" />}
                      {savingDriver ? 'Saving...' : 'Create Driver'}
                    </button>
                  </div>
                </form>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Admin Reject Payment Reason Modal */}
        <AnimatePresence>
          {rejectPaymentTarget && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4 text-white"
              >
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-wider text-rose-400">Reject Payment</h3>
                    {rejectPaymentTarget.reference && (
                      <p className="text-[11px] text-slate-400 font-mono mt-0.5">Ref: {rejectPaymentTarget.reference}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setRejectPaymentTarget(null);
                      setRejectReasonText('');
                    }}
                    className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                    Rejection Reason <span className="text-rose-400">*</span>
                  </label>
                  <textarea
                    rows={3}
                    value={rejectReasonText}
                    onChange={(e) => setRejectReasonText(e.target.value)}
                    placeholder="Enter reason for rejecting this payment..."
                    className="w-full bg-slate-950/70 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-rose-500 transition-colors resize-none"
                    autoFocus
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={Boolean(updatingPaymentId)}
                    onClick={() => {
                      setRejectPaymentTarget(null);
                      setRejectReasonText('');
                    }}
                    className="px-4 py-2 rounded-xl border border-white/10 text-slate-300 hover:text-white hover:bg-white/5 text-xs font-bold transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={!rejectReasonText.trim() || Boolean(updatingPaymentId)}
                    onClick={async () => {
                      if (!rejectPaymentTarget || !rejectReasonText.trim()) return;
                      const target = rejectPaymentTarget;
                      const reason = rejectReasonText.trim();
                      await handleUpdatePaymentStatus(target.id, 'Rejected', target.reference, reason);
                      setRejectPaymentTarget(null);
                      setRejectReasonText('');
                    }}
                    className="px-4 py-2 rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-black uppercase tracking-wider flex items-center gap-1.5 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {updatingPaymentId === rejectPaymentTarget.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <X className="w-3.5 h-3.5" />
                    )}
                    <span>Confirm Reject</span>
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Driver Edit & Resubmit Rejected Payment Modal */}
        <AnimatePresence>
          {editingDriverPayment && (
            <div className="fixed inset-0 z-[120] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 12 }}
                className="bg-white border border-slate-100 rounded-3xl w-full max-w-md p-5 sm:p-6 shadow-2xl space-y-4 text-slate-800"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-black uppercase tracking-tight text-slate-900">Edit & Resubmit Payment</h3>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      Ref: {editingDriverPayment.tripRef || editingDriverPayment.reference}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingDriverPayment(null);
                      setEditDriverReceiptFile(null);
                    }}
                    className="p-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-500 transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {editingDriverPayment.rejectionReason && (
                  <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200/80 text-rose-700 text-xs leading-snug">
                    <span className="font-extrabold uppercase tracking-wider text-[10px] text-rose-800 block mb-0.5">
                      Rejection Issue
                    </span>
                    <span className="font-semibold">{editingDriverPayment.rejectionReason}</span>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                      Receipt Value (Rs.) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="1"
                      step="any"
                      value={editDriverReceiptValue}
                      onChange={(e) => setEditDriverReceiptValue(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:border-teal-600"
                      placeholder="Enter receipt value"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                      Comments
                    </label>
                    <textarea
                      rows={2}
                      value={editDriverComments}
                      onChange={(e) => setEditDriverComments(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-800 focus:outline-none focus:border-teal-600 resize-none"
                      placeholder="Optional comments..."
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-extrabold text-slate-500 uppercase tracking-wider block">
                      Update Bank Receipt Image (Optional)
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (e.target.files && e.target.files[0]) {
                          setEditDriverReceiptFile(e.target.files[0]);
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2 text-xs text-slate-700 file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-[10px] file:font-extrabold file:uppercase file:bg-teal-600 file:text-white hover:file:bg-teal-500 cursor-pointer"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={resubmittingDriverPayment}
                    onClick={() => {
                      setEditingDriverPayment(null);
                      setEditDriverReceiptFile(null);
                    }}
                    className="flex-1 py-2.5 rounded-2xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-extrabold text-xs uppercase tracking-wider cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={resubmittingDriverPayment}
                    onClick={handleResubmitDriverPayment}
                    className="flex-1 py-2.5 rounded-2xl bg-teal-600 hover:bg-teal-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50 cursor-pointer"
                  >
                    {resubmittingDriverPayment ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Submitting...</span>
                      </>
                    ) : (
                      <span>Submit Again</span>
                    )}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
