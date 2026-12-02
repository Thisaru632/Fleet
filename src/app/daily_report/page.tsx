'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Activity,
  Calendar,
  Car,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Database,
  Download,
  History,
  IdCard,
  Loader2,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import LoginModal from '@/components/LoginModal';

function getYesterdayDateStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function getTodayDateStr(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export default function DailyReportPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showReportCategories, setShowReportCategories] = useState(true);

  const [startDate, setStartDate] = useState<string>(() => getYesterdayDateStr());
  const [endDate, setEndDate] = useState<string>(() => getYesterdayDateStr());
  const [paymentFilter, setPaymentFilter] = useState<'All' | 'Cash' | 'Credit'>('All');

  const [fleetDataRes, setFleetDataRes] = useState<any>(null);
  const [paymentList, setPaymentList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('fleetUser');
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      // ignore invalid storage
    } finally {
      setAuthChecked(true);
    }
  }, []);

  const isAdmin = useMemo(() => {
    if (!user) return false;
    const role = Array.isArray(user) ? user[2] : user?.role;
    return String(role || '').trim().toLowerCase() === 'admin';
  }, [user]);

  const fetchReportData = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const [salesRes, paymentsRes] = await Promise.all([
        fetch('/api/admin/sales?page=1&limit=5000'),
        fetch('/api/fleet/bank-receipts'),
      ]);
      const salesJson = await salesRes.json();
      if (salesJson?.error) throw new Error(salesJson.error);
      setFleetDataRes(salesJson);

      const paymentsJson = await paymentsRes.json().catch(() => null);
      if (paymentsJson && Array.isArray(paymentsJson.receipts)) {
        setPaymentList(paymentsJson.receipts);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to load Daily Report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authChecked && user && isAdmin) {
      fetchReportData();
    }
  }, [authChecked, user, isAdmin]);

  const paymentMap = useMemo(() => {
    const map = new Map<string, any>();
    paymentList.forEach((p: any) => {
      if (p.reference) map.set(String(p.reference).trim().toUpperCase(), p);
      if (p.tripRef) map.set(String(p.tripRef).trim().toUpperCase(), p);
    });
    return map;
  }, [paymentList]);

  const dailyRows = useMemo(() => {
    const nowMs = Date.now();
    const fleetRows = fleetDataRes?.tables?.fleetData || [];
    const drvNamesMap = fleetDataRes?.driverNames || {};

    return fleetRows
      .reduce((acc: any[], t: any) => {
        const purposeStr = String(t.purpose || t.values?.[5] || '').trim();
        if (purposeStr !== 'Hire') return acc;

        const statusStr = String(t.values?.[0] || t.status || '').toLowerCase();
        if (statusStr.includes('cancel')) return acc;

        if (paymentFilter === 'Credit' && !t.isCreditHire) return acc;
        if (paymentFilter === 'Cash' && t.isCreditHire) return acc;

        const lakEndTime = String(t.lakEndTime || '').trim();
        const lakEndNorm = lakEndTime.slice(0, 16);
        if (!/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}$/.test(lakEndNorm)) return acc;

        const [lakDate, lakTime] = lakEndNorm.split(/\s+/);
        const lakEndMs = new Date(`${lakDate}T${lakTime}:00+05:30`).getTime();
        if (isNaN(lakEndMs) || lakEndMs >= nowMs) return acc;

        if (startDate && lakDate < startDate) return acc;
        if (endDate && lakDate > endDate) return acc;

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
  }, [fleetDataRes, paymentMap, paymentFilter, startDate, endDate]);

  const handleGenerateCSV = () => {
    if (dailyRows.length === 0) return;
    const headers = ['Trip Reference', 'Vehicle', 'Driver Name', 'Lak End Time', 'Payment Status', 'Final Price', 'Receipt Value'];
    const csvRows = [
      headers.join(','),
      ...dailyRows.map((r: any) =>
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
    link.download = `Daily_Report_${startDate || 'all'}_to_${endDate || 'all'}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const presetValue = useMemo(() => {
    const todayStr = getTodayDateStr();
    const yestStr = getYesterdayDateStr();
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    const lastWeek = new Date(now);
    lastWeek.setDate(now.getDate() - 7);
    const lastWeekStr = `${lastWeek.getFullYear()}-${String(lastWeek.getMonth() + 1).padStart(2, '0')}-${String(lastWeek.getDate()).padStart(2, '0')}`;

    if (startDate === yestStr && endDate === yestStr) return 'Yesterday';
    if (endDate === todayStr) {
      if (startDate === todayStr) return 'Daily';
      if (startDate === lastWeekStr) return 'Weekly';
      if (startDate === `${y}-${m}-01`) return 'Monthly';
      if (startDate === `${y}-01-01`) return 'Yearly';
    }
    return 'Custom';
  }, [startDate, endDate]);

  const handlePresetChange = (preset: string) => {
    const todayStr = getTodayDateStr();
    const yestStr = getYesterdayDateStr();
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, '0');
    if (preset === 'Yesterday') {
      setStartDate(yestStr);
      setEndDate(yestStr);
    } else if (preset === 'Daily') {
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === 'Weekly') {
      const lastWeek = new Date(now);
      lastWeek.setDate(now.getDate() - 7);
      setStartDate(`${lastWeek.getFullYear()}-${String(lastWeek.getMonth() + 1).padStart(2, '0')}-${String(lastWeek.getDate()).padStart(2, '0')}`);
      setEndDate(todayStr);
    } else if (preset === 'Monthly') {
      setStartDate(`${y}-${m}-01`);
      setEndDate(todayStr);
    } else if (preset === 'Yearly') {
      setStartDate(`${y}-01-01`);
      setEndDate(todayStr);
    }
  };

  const renderSidebarNav = (closeOnSelect: boolean, isCollapsed = false) => {
    const navItems = [
      { id: 'overview', label: 'Overview', icon: Activity },
      { id: 'trips', label: 'Income Summary', icon: History },
      { id: 'rankings', label: 'Rankings', icon: Users },
      { id: 'fleet', label: 'Fleet Data', icon: Database },
      { id: 'messages', label: 'Messages', icon: MessageSquare },
      { id: 'accounts', label: 'Account Sheet', icon: IdCard },
      { id: 'lak-mobile', label: 'Lak Mobile', icon: Car },
      { id: 'driver-manage', label: 'Driver Manage', icon: Users },
      { id: 'commission', label: 'Vehicle & Commissions', icon: Activity },
      { id: 'report', label: 'Reports', icon: ClipboardCheck },
      { id: 'salary', label: 'Salary', icon: Wallet },
    ];

    const reportCategories = [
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
          const isActive = item.id === 'report';
          if (item.id === 'report') {
            const isExpanded = !isCollapsed && showReportCategories;
            return (
              <div key={item.id} className="space-y-0.5">
                <button
                  type="button"
                  title={isCollapsed ? item.label : undefined}
                  onClick={() => {
                    if (isCollapsed) {
                      setSidebarCollapsed(false);
                      setShowReportCategories(true);
                    } else {
                      setShowReportCategories((prev) => !prev);
                    }
                  }}
                  className={`w-full flex items-center rounded-lg text-[11px] font-bold tracking-wide transition-all border cursor-pointer ${
                    isCollapsed ? 'justify-center p-1.5' : 'justify-between px-2.5 py-1.5'
                  } bg-emerald-500/15 text-emerald-400 border-emerald-500/30`}
                >
                  <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2'}`}>
                    <ItemIcon className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                    {!isCollapsed && <span>{item.label}</span>}
                  </div>
                  {!isCollapsed && (
                    <ChevronDown className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
                  )}
                </button>
                {isExpanded && (
                  <div className="pl-4 space-y-0.5">
                    {reportCategories.map((cat) => {
                      const isCatActive = cat.value === 'Daily Report';
                      return (
                        <button
                          key={cat.value}
                          type="button"
                          onClick={() => {
                            if (closeOnSelect) setShowMobileMenu(false);
                            if (cat.value === 'Daily Report') return;
                            router.push(`/?tab=report&category=${encodeURIComponent(cat.value)}`);
                          }}
                          className={`w-full flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[10px] font-semibold tracking-wide transition-all border text-left cursor-pointer ${
                            isCatActive
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : 'bg-transparent text-slate-400 hover:text-white hover:bg-white/5 border-transparent'
                          }`}
                        >
                          <span
                            className={`w-1 h-1 rounded-full shrink-0 ${
                              isCatActive ? 'bg-emerald-400' : 'bg-slate-600'
                            }`}
                          />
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
                if (closeOnSelect) setShowMobileMenu(false);
                router.push(`/?tab=${encodeURIComponent(item.id)}`);
              }}
              className={`relative w-full flex items-center rounded-lg text-[11px] font-bold tracking-wide transition-all border cursor-pointer ${
                isCollapsed ? 'justify-center p-1.5' : 'justify-between px-2.5 py-1.5'
              } ${
                isActive
                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                  : 'bg-transparent text-slate-300 hover:bg-white/5 hover:text-white border-transparent'
              }`}
            >
              <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'gap-2'}`}>
                <ItemIcon className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                {!isCollapsed && <span>{item.label}</span>}
              </div>
            </button>
          );
        })}
      </div>
    );
  };

  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-emerald-500">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950">
        <LoginModal onLogin={(u) => setUser(u)} />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4 text-white">
        <div className="glass-card max-w-md w-full p-8 text-center space-y-4 border border-rose-500/20">
          <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <h2 className="text-base font-black uppercase tracking-wider">Admin Access Required</h2>
          <p className="text-xs text-slate-400">Only Admin accounts can view the Daily Report.</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-bold text-slate-300 border border-white/10"
            >
              Go Home
            </Link>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('fleetUser');
                setUser(null);
              }}
              className="px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500 text-rose-300 hover:text-white text-xs font-bold border border-rose-500/30 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020617] text-slate-100">
      {/* Mobile Drawer */}
      {showMobileMenu && (
        <>
          <div
            onClick={() => setShowMobileMenu(false)}
            className="fixed inset-0 z-[120] bg-slate-950/80 backdrop-blur-sm cursor-pointer lg:hidden"
          />
          <div className="fixed top-0 left-0 bottom-0 z-[130] w-[85%] max-w-xs bg-slate-900 border-r border-emerald-500/20 p-5 shadow-2xl flex flex-col justify-between overflow-y-auto lg:hidden">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-sm font-black text-white uppercase tracking-wider">Admin Portal</span>
                <button
                  type="button"
                  onClick={() => setShowMobileMenu(false)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              {renderSidebarNav(true, false)}
            </div>
            <div className="pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => router.push('/')}
                className="w-full py-2 px-3 rounded-lg text-[11px] font-bold text-slate-300 hover:bg-red-500/15 hover:text-red-400 flex items-center gap-2 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* Persistent Left Sidebar (Desktop) */}
      <aside
        className={`hidden lg:flex fixed top-0 left-0 bottom-0 z-[90] bg-slate-900 border-r border-white/10 flex-col justify-between transition-all duration-200 ${
          sidebarCollapsed ? 'w-12' : 'w-52'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          <div
            className={`h-11 border-b border-white/10 flex items-center shrink-0 ${
              sidebarCollapsed ? 'justify-center px-1' : 'justify-between px-3'
            }`}
          >
            {!sidebarCollapsed && <span className="text-xs font-black text-white tracking-tight">Admin Portal</span>}
            <button
              type="button"
              onClick={() => setSidebarCollapsed((prev) => !prev)}
              className="p-1 rounded-lg hover:bg-white/10 text-slate-400 hover:text-white transition-colors cursor-pointer"
              title={sidebarCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
            >
              {sidebarCollapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
            </button>
          </div>

          <div className={`flex-1 overflow-y-auto custom-scrollbar ${sidebarCollapsed ? 'p-1.5' : 'p-2'}`}>
            {renderSidebarNav(false, sidebarCollapsed)}
          </div>
        </div>

        <div className={`border-t border-white/10 shrink-0 ${sidebarCollapsed ? 'p-1.5' : 'p-2'}`}>
          <button
            type="button"
            title={sidebarCollapsed ? 'Logout' : undefined}
            onClick={() => router.push('/')}
            className={`w-full py-1.5 rounded-lg text-[11px] font-bold text-slate-300 hover:bg-red-500/15 hover:text-red-400 flex items-center transition-all cursor-pointer ${
              sidebarCollapsed ? 'justify-center px-1.5' : 'gap-2 px-2.5'
            }`}
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" />
            {!sidebarCollapsed && <span>Logout</span>}
          </button>
        </div>
      </aside>

      {/* Right Main Column */}
      <div className={`min-h-screen transition-all duration-200 flex flex-col ${sidebarCollapsed ? 'lg:pl-12' : 'lg:pl-52'}`}>
        {/* Top Header Bar */}
        <header className="sticky top-0 z-40 h-11 px-3 bg-slate-900/95 backdrop-blur-md border-b border-white/10 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setShowMobileMenu(true)}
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
              Daily Report
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:block text-right leading-tight">
              <p className="text-[11px] font-bold text-white">{Array.isArray(user) ? user[4] || user[0] : 'Admin'}</p>
              <p className="text-[9px] text-slate-400">@{Array.isArray(user) ? user[0] : 'admin'}</p>
            </div>
            <div className="w-7 h-7 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center uppercase shadow-sm">
              {String(Array.isArray(user) ? user[4] || user[0] || 'A' : 'A').charAt(0)}
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div className="p-2.5 md:p-3.5 space-y-2.5 flex-1 text-[11px]">
          {/* Header Controls Bar */}
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2.5 p-2.5 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-white/10">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                <ClipboardCheck className="w-3.5 h-3.5 text-emerald-500" />
              </div>
              <div>
                <h2 className="text-xs font-black text-white uppercase tracking-widest">Daily Report</h2>
                <p className="text-[9px] text-slate-400">Lak End Time Exceeded Hires</p>
              </div>
            </div>

            <div className="flex flex-wrap items-end gap-2">
              <div className="space-y-1">
                <label className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-widest">Date Range</label>
                <div className="flex items-center gap-1.5 h-7 w-fit">
                  <select
                    className="bg-slate-800 text-white text-[10px] font-bold px-1.5 h-full rounded shadow-sm border border-slate-700 outline-none cursor-pointer"
                    value={presetValue}
                    onChange={(e) => handlePresetChange(e.target.value)}
                  >
                    <option value="Yesterday">Yesterday</option>
                    <option value="Daily">Daily</option>
                    <option value="Weekly">Weekly</option>
                    <option value="Monthly">Monthly</option>
                    <option value="Yearly">Yearly</option>
                    <option value="Custom" hidden>Custom</option>
                  </select>

                  <div className="flex items-center gap-1 bg-slate-800 px-2 h-full rounded shadow-sm border border-slate-700">
                    <Calendar className="w-3 h-3 text-white shrink-0" />
                    <input
                      type="date"
                      className="bg-transparent text-[10px] font-bold text-white outline-none border-none w-[82px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                    />
                    <span className="text-slate-400 text-[9px] font-bold shrink-0">—</span>
                    <input
                      type="date"
                      className="bg-transparent text-[10px] font-bold text-white outline-none border-none w-[82px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-1 w-24 sm:w-32">
                <label className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-widest">Cash / Credit</label>
                <select
                  className="w-full input-field py-0 px-2 text-[10px] text-white h-7"
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value as 'All' | 'Cash' | 'Credit')}
                >
                  <option value="All">All</option>
                  <option value="Cash">Cash</option>
                  <option value="Credit">Credit</option>
                </select>
              </div>

              <button
                type="button"
                onClick={fetchReportData}
                disabled={loading}
                className="h-7 px-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center justify-center cursor-pointer"
                title="Refresh"
              >
                <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              </button>

              <button
                type="button"
                onClick={handleGenerateCSV}
                disabled={dailyRows.length === 0}
                className="px-3 h-7 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-black uppercase tracking-widest text-[9.5px] transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3 h-3" />
                Generate
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[11px] font-bold">
              {errorMsg}
            </div>
          )}

          {/* Daily Report Table */}
          {loading ? (
            <div className="flex flex-col items-center justify-center p-16">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-500 mb-3" />
              <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Loading Daily Report...</p>
            </div>
          ) : (
            <div className="-mx-2.5 sm:mx-0 sm:glass-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-max">
                  <thead>
                    <tr className="border-b border-white/10 text-[9px] font-bold text-white uppercase bg-white/5">
                      <th className="py-2 px-2 sm:px-4 border-r border-white/10">
                        <span className="sm:hidden">Ref</span>
                        <span className="hidden sm:inline">Trip Reference</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 border-r border-white/10">
                        <span className="sm:hidden">Veh</span>
                        <span className="hidden sm:inline">Vehicle</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 border-r border-white/10">
                        <span className="sm:hidden">Driver</span>
                        <span className="hidden sm:inline">Driver Name</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 border-r border-white/10">
                        <span className="sm:hidden">Lak End</span>
                        <span className="hidden sm:inline">Lak End Time</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 border-r border-white/10">
                        <span className="sm:hidden">Pay</span>
                        <span className="hidden sm:inline">Payment</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 border-r border-white/10 text-right">
                        <span className="sm:hidden">Final</span>
                        <span className="hidden sm:inline">Final Price</span>
                      </th>
                      <th className="py-2 px-2 sm:px-4 text-right">
                        <span className="sm:hidden">Receipt</span>
                        <span className="hidden sm:inline">Receipt Value</span>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {dailyRows.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 text-center text-slate-400 text-[11px] font-bold uppercase tracking-wider">
                          No Lak End Time exceeded hires found for the selected date range
                        </td>
                      </tr>
                    ) : (
                      dailyRows.map((r: any, idx: number) => (
                        <tr key={r.rf || r.tripRef || idx} className="hover:bg-white/5 transition-colors text-[10px] sm:text-[11px]">
                          <td className="py-1.5 px-2 sm:px-4 border-r border-white/5 font-mono font-bold text-white whitespace-nowrap">
                            {r.tripRef}
                          </td>
                          <td className="py-1.5 px-2 sm:px-4 border-r border-white/5 text-slate-300 font-medium whitespace-nowrap">
                            {r.vehicle}
                          </td>
                          <td className="py-1.5 px-2 sm:px-4 border-r border-white/5 text-white font-medium whitespace-nowrap">
                            {r.driverName}
                          </td>
                          <td className="py-1.5 px-2 sm:px-4 border-r border-white/5 text-rose-400 font-medium whitespace-nowrap">
                            {r.lakEndTime}
                          </td>
                          <td className="py-1.5 px-2 sm:px-4 border-r border-white/5 whitespace-nowrap">
                            <span
                              className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[8px] sm:text-[9px] font-black uppercase tracking-wider border ${
                                r.paymentStatus === 'Paid'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                                  : r.paymentStatus === 'Rejected'
                                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                                  : r.paymentStatus === 'Submitted'
                                  ? 'bg-amber-500/15 text-amber-400 border-amber-500/30'
                                  : r.paymentStatus === 'Credit Hire'
                                  ? 'bg-sky-500/15 text-sky-400 border-sky-500/30'
                                  : 'bg-slate-500/15 text-slate-400 border-slate-500/30'
                              }`}
                            >
                              {r.paymentStatus}
                            </span>
                          </td>
                          <td className="py-1.5 px-2 sm:px-4 border-r border-white/5 text-right font-bold text-sky-400 whitespace-nowrap">
                            {r.finalPrice !== null ? `Rs. ${Number(r.finalPrice).toLocaleString()}` : '-'}
                          </td>
                          <td className="py-1.5 px-2 sm:px-4 text-right font-bold text-emerald-400 whitespace-nowrap">
                            {r.receiptValue !== null ? `Rs. ${Number(r.receiptValue).toLocaleString()}` : '-'}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
