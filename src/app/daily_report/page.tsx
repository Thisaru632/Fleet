'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, ClipboardCheck, Download, Loader2, LogOut, RefreshCw, ShieldAlert } from 'lucide-react';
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
  const [user, setUser] = useState<any>(null);
  const [authChecked, setAuthChecked] = useState(false);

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
    <div className="min-h-screen bg-[#020617] text-slate-100 p-2.5 sm:p-4 md:p-6 space-y-3 sm:space-y-6">
      {/* Top Branding Bar */}
      <div className="flex items-center justify-between gap-2">
        <Link href="/" className="flex items-center gap-2 sm:gap-3 hover:opacity-90 transition-opacity min-w-0">
          <img src="/logo.jpg" alt="Logo" className="h-7 sm:h-9 w-auto rounded-lg object-contain shrink-0" />
          <span className="text-xs sm:text-base md:text-lg font-black tracking-tight text-white uppercase truncate">
            YSM FLEET MANAGEMENT
          </span>
        </Link>
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <Link
            href="/"
            className="px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-[10px] sm:text-[11px] font-bold border border-white/10 transition-colors"
          >
            Dashboard
          </Link>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('fleetUser');
              setUser(null);
            }}
            className="p-1.5 sm:p-2 rounded-xl bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white border border-rose-500/20 transition-all cursor-pointer"
            title="Logout"
          >
            <LogOut className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>
      </div>

      {/* Header Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-2.5 sm:gap-3 p-2.5 sm:p-3 bg-slate-900/90 backdrop-blur-md rounded-2xl border border-white/10">
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="p-1 sm:p-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
            <ClipboardCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-emerald-500" />
          </div>
          <div>
            <h1 className="text-xs sm:text-sm font-black text-white uppercase tracking-widest">Daily Report</h1>
            <p className="text-[9px] sm:text-[10px] text-slate-400">Lak End Time Exceeded Hires</p>
          </div>
        </div>

        <div className="flex flex-wrap items-end gap-2 sm:gap-3">
          <div className="space-y-1">
            <label className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-widest">Date Range</label>
            <div className="flex items-center gap-1.5 sm:gap-2 h-7 sm:h-9 w-fit">
              <select
                className="bg-slate-800 text-white text-[10px] sm:text-[11px] font-bold px-1.5 sm:px-2 h-full rounded shadow-sm border border-slate-700 outline-none cursor-pointer"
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

              <div className="flex items-center gap-1 sm:gap-1.5 bg-slate-800 px-1.5 sm:px-2.5 h-full rounded shadow-sm border border-slate-700">
                <Calendar className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
                <input
                  type="date"
                  className="bg-transparent text-[9.5px] sm:text-[11px] font-bold text-white outline-none border-none w-[78px] sm:w-[90px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                />
                <span className="text-slate-400 text-[9px] sm:text-[10px] font-bold shrink-0">—</span>
                <input
                  type="date"
                  className="bg-transparent text-[9.5px] sm:text-[11px] font-bold text-white outline-none border-none w-[78px] sm:w-[90px] cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:invert"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="space-y-1 w-24 sm:w-36">
            <label className="text-[8px] sm:text-[9px] font-bold text-slate-400 uppercase tracking-widest">Cash / Credit</label>
            <select
              className="w-full input-field py-0 px-2 sm:px-3 text-[10px] sm:text-xs text-white h-7 sm:h-9"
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
            className="h-7 sm:h-9 px-2 sm:px-3 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 flex items-center justify-center cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-3 h-3 sm:w-3.5 sm:h-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>

          <button
            type="button"
            onClick={handleGenerateCSV}
            disabled={dailyRows.length === 0}
            className="px-2.5 sm:px-4 h-7 sm:h-9 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-black font-black uppercase tracking-widest text-[9px] sm:text-[10px] transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-1 sm:gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Download className="w-2.5 h-2.5 sm:w-3 sm:h-3" />
            Generate
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-bold">
          {errorMsg}
        </div>
      )}

      {/* Daily Report Table */}
      {loading ? (
        <div className="flex flex-col items-center justify-center p-16">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-500 mb-3" />
          <p className="text-emerald-500 text-[10px] font-bold uppercase tracking-widest">Loading Daily Report...</p>
        </div>
      ) : (
                        <div className="-mx-2.5 sm:mx-0 sm:glass-card overflow-hidden">
                          <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse min-w-max">
                              <thead>
                                <tr className="border-b border-white/10 text-[9px] sm:text-[11px] font-bold text-white uppercase bg-white/5">
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 border-r border-white/10">
                                    <span className="sm:hidden">Ref</span>
                                    <span className="hidden sm:inline">Trip Reference</span>
                                  </th>
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 border-r border-white/10">
                                    <span className="sm:hidden">Veh</span>
                                    <span className="hidden sm:inline">Vehicle</span>
                                  </th>
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 border-r border-white/10">
                                    <span className="sm:hidden">Driver</span>
                                    <span className="hidden sm:inline">Driver Name</span>
                                  </th>
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 border-r border-white/10">
                                    <span className="sm:hidden">Lak End</span>
                                    <span className="hidden sm:inline">Lak End Time</span>
                                  </th>
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 border-r border-white/10">
                                    <span className="sm:hidden">Pay</span>
                                    <span className="hidden sm:inline">Payment</span>
                                  </th>
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 border-r border-white/10 text-right">
                                    <span className="sm:hidden">Final</span>
                                    <span className="hidden sm:inline">Final Price</span>
                                  </th>
                                  <th className="py-2 sm:py-3 px-2 sm:px-5 text-right">
                                    <span className="sm:hidden">Receipt</span>
                                    <span className="hidden sm:inline">Receipt Value</span>
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {dailyRows.length === 0 ? (
                                  <tr>
                                    <td colSpan={7} className="py-10 sm:py-12 text-center text-slate-400 text-[10px] sm:text-xs font-bold uppercase tracking-wider">
                                      No Lak End Time exceeded hires found for the selected date range
                                    </td>
                                  </tr>
                                ) : (
                                  dailyRows.map((r: any, idx: number) => (
                    <tr key={r.rf || r.tripRef || idx} className="hover:bg-white/5 transition-colors text-[10px] sm:text-xs">
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 border-r border-white/5 font-mono font-bold text-white whitespace-nowrap">
                        {r.tripRef}
                      </td>
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 border-r border-white/5 text-slate-300 font-medium whitespace-nowrap">
                        {r.vehicle}
                      </td>
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 border-r border-white/5 text-white font-medium whitespace-nowrap">
                        {r.driverName}
                      </td>
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 border-r border-white/5 text-rose-400 font-medium whitespace-nowrap">
                        {r.lakEndTime}
                      </td>
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 border-r border-white/5 whitespace-nowrap">
                        <span
                          className={`px-1.5 sm:px-2.5 py-0.5 rounded-full text-[8px] sm:text-[9.5px] font-black uppercase tracking-wider border ${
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
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 border-r border-white/5 text-right font-bold text-sky-400 whitespace-nowrap">
                        {r.finalPrice !== null ? `Rs. ${Number(r.finalPrice).toLocaleString()}` : '-'}
                      </td>
                      <td className="py-1.5 sm:py-2.5 px-2 sm:px-5 text-right font-bold text-emerald-400 whitespace-nowrap">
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
      );
}
