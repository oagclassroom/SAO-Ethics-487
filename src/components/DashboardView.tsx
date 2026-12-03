import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, Lock, RefreshCw, Search, Send } from 'lucide-react';
import { ParticipantRecord, PlayerState, ViewId } from '../types/game';
import { ETHICS_DATA, MISSIONS_DATA } from '../data/ethicsData';
import { getRankInfo } from '../data/gameContent';
import {
  FALLBACK_DEPARTMENTS,
  FALLBACK_LEVELS,
  FALLBACK_POSITIONS,
  SAMPLE_DASHBOARD_RECORDS,
  WEB_APP_URL,
} from '../data/saoOrgData';
import { soundFX } from '../utils/sound';
import { PixelSprite } from './PixelSprite';
import { SatisfactionWidget } from './SatisfactionWidget';

const LOCAL_RECORDS_KEY = 'sao_ethics_local_records_v1';

interface DashboardViewProps {
  state: PlayerState;
  onUpdateDraft: (patch: Partial<Pick<PlayerState, 'participantName' | 'participantDept' | 'participantPos' | 'participantLevel'>>) => void;
  onSubmitted: (department: string) => void;
  onNavigate: (view: ViewId) => void;
  onNotify: (msg: string, tone?: 'gold' | 'green' | 'red' | 'blue' | 'neutral') => void;
}

function getLocalRecords(): ParticipantRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_RECORDS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalRecord(record: ParticipantRecord) {
  try {
    const list = getLocalRecords();
    list.unshift(record);
    localStorage.setItem(LOCAL_RECORDS_KEY, JSON.stringify(list.slice(0, 50)));
  } catch {
    // ignore storage limits
  }
}

function formatNowTimestamp() {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  state,
  onUpdateDraft,
  onSubmitted,
  onNavigate,
  onNotify,
}) => {
  const [subTab, setSubTab] = useState<'form' | 'board'>('form');
  const [departments, setDepartments] = useState<string[]>(FALLBACK_DEPARTMENTS);
  const [positions, setPositions] = useState<string[]>(FALLBACK_POSITIONS);
  const [levels, setLevels] = useState<string[]>(FALLBACK_LEVELS);
  const [records, setRecords] = useState<ParticipantRecord[]>([]);
  const [loadingBoard, setLoadingBoard] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [celebrationDept, setCelebrationDept] = useState<string | null>(null);
  const [tableSearch, setTableSearch] = useState('');
  const [onlyActiveDepts, setOnlyActiveDepts] = useState(false);

  const deckDone = state.learnedIds.length >= ETHICS_DATA.length;
  const arcadeDone = state.arcadeCompleted || state.arcadeBest > 0;
  const missionsDone = state.completedMissions.length >= MISSIONS_DATA.length;
  const allDone = deckDone && arcadeDone && missionsDone;
  const rankInfo = getRankInfo(state.exp);

  // Fetch dynamic dropdown options from Google Apps Script (graceful fallback)
  useEffect(() => {
    if (!WEB_APP_URL) return;
    let cancelled = false;
    fetch(`${WEB_APP_URL}?action=options`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (cancelled || !data) return;
        if (Array.isArray(data.departments) && data.departments.length > 0) setDepartments(data.departments);
        if (Array.isArray(data.positions) && data.positions.length > 0) setPositions(data.positions);
        if (Array.isArray(data.levels) && data.levels.length > 0) setLevels(data.levels);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const refreshDashboard = useCallback(async () => {
    setLoadingBoard(true);
    const localList = getLocalRecords();
    let remoteList: ParticipantRecord[] | null = null;

    if (WEB_APP_URL) {
      try {
        const res = await fetch(`${WEB_APP_URL}?action=dashboard`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.records)) {
            remoteList = data.records;
          }
        }
      } catch {
        // graceful fallback
      }
    }

    if (remoteList !== null) {
      setRecords(remoteList);
    } else {
      setRecords([...localList, ...SAMPLE_DASHBOARD_RECORDS]);
    }
    setLoadingBoard(false);
  }, []);

  useEffect(() => {
    if (subTab === 'board') {
      refreshDashboard();
    }
  }, [subTab, refreshDashboard]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allDone) {
      soundFX.wrong();
      onNotify('กรุณาทำกิจกรรมให้ครบทั้ง 3 ส่วนก่อนบันทึกข้อมูลนะครับ', 'gold');
      return;
    }

    const fullName = state.participantName.trim();
    const department = state.participantDept.trim();
    const position = state.participantPos.trim();
    const level = state.participantLevel.trim();

    if (!fullName || !department || !position || !level) {
      soundFX.wrong();
      onNotify('กรุณากรอก ชื่อ-นามสกุล, สังกัด, ตำแหน่ง และระดับ ให้ครบถ้วนครับ', 'gold');
      return;
    }

    setSubmitting(true);
    const record: ParticipantRecord = {
      timestamp: formatNowTimestamp(),
      fullName,
      department,
      position,
      level,
      quizScore: Number(state.arcadeBest) || 0,
      totalScore: 10,
      exp: state.exp,
      rpgLevel: rankInfo.current.level,
      rank: rankInfo.current.name,
      learnedCount: `${state.learnedIds.length}/${ETHICS_DATA.length}`,
      missionsPassed: `${state.completedMissions.length}/${MISSIONS_DATA.length}`,
    };

    saveLocalRecord(record);

    if (WEB_APP_URL) {
      try {
        await fetch(WEB_APP_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify(record),
        });
      } catch {
        // Saved locally already
      }
    }

    setSubmitting(false);
    soundFX.levelUp();
    setCelebrationDept(department);
    onSubmitted(department);
    setSubTab('board');
  };

  // Dashboard aggregations
  const metrics = useMemo(() => {
    const total = records.length;
    const avgScore =
      total > 0 ? (records.reduce((s, r) => s + (Number(r.quizScore) || 0), 0) / total).toFixed(1) : '0.0';
    const avgExp =
      total > 0 ? Math.round(records.reduce((s, r) => s + (Number(r.exp) || 0), 0) / total) : 0;

    const deptCounts: Record<string, number> = {};
    const posCounts: Record<string, number> = {};
    const lvlCounts: Record<string, number> = {};

    records.forEach((r) => {
      const d = (r.department || 'ไม่ระบุ').trim();
      const p = (r.position || 'ไม่ระบุ').trim();
      const l = (r.level || 'ไม่ระบุ').trim();
      deptCounts[d] = (deptCounts[d] || 0) + 1;
      posCounts[p] = (posCounts[p] || 0) + 1;
      lvlCounts[l] = (lvlCounts[l] || 0) + 1;
    });

    return {
      total,
      avgScore,
      avgExp,
      activeDeptCount: Object.keys(deptCounts).length,
      deptTop: Object.entries(deptCounts).sort((a, b) => b[1] - a[1]).slice(0, 10),
      posTop: Object.entries(posCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
      lvlTop: Object.entries(lvlCounts).sort((a, b) => b[1] - a[1]).slice(0, 8),
    };
  }, [records]);

  const deptRows = useMemo(() => {
    const map: Record<string, { department: string; count: number; totalScore: number; totalExp: number }> = {};
    departments.forEach((d) => {
      map[d] = { department: d, count: 0, totalScore: 0, totalExp: 0 };
    });
    records.forEach((r) => {
      const d = (r.department || 'ไม่ระบุสังกัด').trim();
      if (!map[d]) map[d] = { department: d, count: 0, totalScore: 0, totalExp: 0 };
      map[d].count += 1;
      map[d].totalScore += Number(r.quizScore) || 0;
      map[d].totalExp += Number(r.exp) || 0;
    });

    let list = Object.values(map).sort((a, b) => {
      if (b.count !== a.count) return b.count - a.count;
      return a.department.localeCompare(b.department, 'th');
    });

    if (onlyActiveDepts) list = list.filter((r) => r.count > 0);
    const q = tableSearch.trim().toLowerCase();
    if (q) list = list.filter((r) => r.department.toLowerCase().includes(q));
    return list;
  }, [departments, records, onlyActiveDepts, tableSearch]);

  const renderBarChart = (entries: Array<[string, number]>, barCls: string) => {
    if (entries.length === 0) {
      return <div className="text-slate-400 text-center py-6 text-xs">ยังไม่มีข้อมูล</div>;
    }
    const maxVal = entries[0][1] || 1;
    return (
      <div className="space-y-3">
        {entries.map(([label, count]) => {
          const pct = Math.max(8, Math.round((count / maxVal) * 100));
          return (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs font-bold">
                <span className="truncate text-slate-700" title={label}>
                  {label}
                </span>
                <span className="shrink-0 text-slate-900 tabular-nums">{count.toLocaleString()} คน</span>
              </div>
              <div className="w-full h-2.5 bg-slate-100 border border-slate-300 rounded-full overflow-hidden">
                <div className={`h-full ${barCls} rounded-full transition-all duration-500`} style={{ width: `${pct}%` }} />
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Sub-tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              soundFX.click();
              setSubTab('form');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              subTab === 'form' ? 'bg-[#C81E2B] text-white' : 'bg-white text-slate-900'
            }`}
          >
            บันทึกข้อมูลผู้เข้าร่วม
          </button>
          <button
            onClick={() => {
              soundFX.click();
              setSubTab('board');
            }}
            className={`toy-btn px-4 py-2 text-xs sm:text-sm font-bold whitespace-nowrap ${
              subTab === 'board' ? 'bg-[#C81E2B] text-white' : 'bg-white text-slate-900'
            }`}
          >
            แดชบอร์ดผู้เข้าร่วมกิจกรรม
          </button>
        </div>

        {subTab === 'board' && (
          <button
            onClick={() => {
              soundFX.click();
              refreshDashboard();
            }}
            disabled={loadingBoard}
            className="toy-btn bg-[#FACC15] text-slate-900 px-4 py-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RefreshCw className={`w-4 h-4 ${loadingBoard ? 'animate-spin' : ''}`} />
            <span>{loadingBoard ? 'กำลังอัปเดต...' : 'อัปเดตข้อมูลล่าสุด'}</span>
          </button>
        )}
      </div>

      {/* ===================== SECTION A: RECORD SUBMISSION FORM ===================== */}
      {subTab === 'form' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Checklist Card */}
          <div className="lg:col-span-5 toy-card p-6 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-16 h-16 bg-[#EAF4FF] border-2 border-slate-900 rounded-xl flex items-center justify-center shrink-0">
                <PixelSprite name="girlMascot" pixelSize={1.7} accessory={state.equippedAccessory} />
              </div>
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">เช็กลิสต์ก่อนบันทึกผล</h2>
                <p className="text-xs text-slate-600 font-body">
                  ทำกิจกรรมให้ครบทั้ง 3 ส่วน เพื่อปลดล็อกการบันทึกผลการเข้าร่วมกิจกรรมครับ
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-200 border-t border-b border-slate-200 text-xs sm:text-sm">
              {[
                {
                  done: deckDone,
                  label: 'อ่านคลังจริยธรรม 4-8-7',
                  detail: `${state.learnedIds.length}/${ETHICS_DATA.length}`,
                  target: 'deck' as ViewId,
                },
                {
                  done: arcadeDone,
                  label: 'เล่นเกม ใช่ หรือ ไม่? จบ 1 รอบ',
                  detail: arcadeDone ? 'ผ่านแล้ว' : 'ยังไม่เล่น',
                  target: 'arcade' as ViewId,
                },
                {
                  done: missionsDone,
                  label: 'ผ่านภารกิจจำลอง 5 เคสจริง',
                  detail: `${state.completedMissions.length}/${MISSIONS_DATA.length}`,
                  target: 'missions' as ViewId,
                },
              ].map((row) => (
                <div key={row.label} className="py-3 flex items-center justify-between gap-2">
                  <div className={`flex items-center gap-2 ${row.done ? 'text-emerald-700 font-bold' : 'text-slate-700 font-semibold'}`}>
                    <CheckCircle2 className={`w-4 h-4 shrink-0 ${row.done ? 'text-emerald-600' : 'text-slate-300'}`} />
                    <span>
                      {row.label} ({row.detail})
                    </span>
                  </div>
                  {row.done ? (
                    <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">ครบแล้ว</span>
                  ) : (
                    <button
                      onClick={() => onNavigate(row.target)}
                      className="text-xs font-bold text-[#C81E2B] underline hover:text-slate-900 whitespace-nowrap cursor-pointer"
                    >
                      ไปทำ →
                    </button>
                  )}
                </div>
              ))}
            </div>

            <div className="space-y-1.5 text-xs sm:text-sm">
              <div className="font-extrabold text-slate-900">คะแนนของคุณที่จะถูกบันทึก</div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-700 font-bold tabular-nums">
                <span>คะแนนเกม: {state.arcadeBest}/10</span>
                <span className="text-slate-300">·</span>
                <span>EXP: {state.exp.toLocaleString()}</span>
                <span className="text-slate-300">·</span>
                <span className="text-[#C81E2B]">แรงก์: {rankInfo.current.shortTitle}</span>
              </div>
            </div>
          </div>

          {/* Right Form Card */}
          <form onSubmit={handleSubmit} className="lg:col-span-7 toy-card p-6 space-y-5">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">บันทึกข้อมูลผู้เข้าร่วมกิจกรรม</h2>
              <p className="text-xs sm:text-sm text-slate-600 font-body mt-0.5">
                กรอกข้อมูลให้ครบถ้วนและกดบันทึก เพื่ออัปเดตสถิติสังกัดของคุณบนแดชบอร์ดทันที (ระบบไม่เปิดเผยชื่อรายบุคคลบนตารางสาธารณะ)
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label htmlFor="input-fullname" className="block text-xs font-bold text-slate-800 mb-1.5">
                  ชื่อ - นามสกุล *
                </label>
                <input
                  id="input-fullname"
                  type="text"
                  value={state.participantName}
                  onChange={(e) => onUpdateDraft({ participantName: e.target.value })}
                  placeholder="เช่น นายสมชาย รักเที่ยงธรรม"
                  className="w-full bg-[#F8FAFC] border-2 border-slate-900 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="input-department" className="block text-xs font-bold text-slate-800">
                    สังกัด *
                  </label>
                  <span className="text-[11px] font-semibold text-slate-500 tabular-nums">
                    ทั้งหมด {departments.length} สังกัด
                  </span>
                </div>
                <select
                  id="input-department"
                  value={state.participantDept}
                  onChange={(e) => onUpdateDraft({ participantDept: e.target.value })}
                  className="w-full bg-[#F8FAFC] border-2 border-slate-900 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                >
                  <option value="">-- เลือกสังกัด --</option>
                  {departments.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="input-position" className="block text-xs font-bold text-slate-800 mb-1.5">
                    ตำแหน่ง *
                  </label>
                  <select
                    id="input-position"
                    value={state.participantPos}
                    onChange={(e) => onUpdateDraft({ participantPos: e.target.value })}
                    className="w-full bg-[#F8FAFC] border-2 border-slate-900 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  >
                    <option value="">-- เลือกตำแหน่ง --</option>
                    {positions.map((p) => (
                      <option key={p} value={p}>
                        {p}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="input-level" className="block text-xs font-bold text-slate-800 mb-1.5">
                    ระดับ *
                  </label>
                  <select
                    id="input-level"
                    value={state.participantLevel}
                    onChange={(e) => onUpdateDraft({ participantLevel: e.target.value })}
                    className="w-full bg-[#F8FAFC] border-2 border-slate-900 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  >
                    <option value="">-- เลือกระดับ --</option>
                    {levels.map((l) => (
                      <option key={l} value={l}>
                        {l}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!allDone || submitting}
              className={`w-full toy-btn py-3.5 px-4 text-sm sm:text-base font-extrabold flex items-center justify-center gap-2 ${
                allDone ? 'bg-[#C81E2B] hover:bg-[#A61722] text-white' : 'bg-slate-200 text-slate-500'
              }`}
            >
              {allDone ? <Send className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              <span>
                {submitting
                  ? 'กำลังบันทึกข้อมูล...'
                  : allDone
                    ? 'บันทึกข้อมูล & แสดงแดชบอร์ด'
                    : 'ทำกิจกรรมให้ครบทั้ง 3 ส่วนเพื่อปลดล็อกปุ่มบันทึก'}
              </span>
            </button>
          </form>
        </div>
      )}

      {/* ===================== SECTION B: LIVE PARTICIPANT DASHBOARD ===================== */}
      {subTab === 'board' && (
        <div className="space-y-6">
          {celebrationDept && (
            <div className="toy-card p-5 bg-gradient-to-r from-emerald-50 via-amber-50/60 to-white flex flex-col sm:flex-row items-center gap-4">
              <div className="flex items-center gap-2 shrink-0">
                <PixelSprite name="boyCheer" pixelSize={2} accessory={state.equippedAccessory} />
                <PixelSprite name="girlCheer" pixelSize={2} accessory={state.equippedAccessory} />
              </div>
              <div className="space-y-1 text-center sm:text-left">
                <div className="text-xs font-extrabold text-emerald-700">บันทึกข้อมูลเข้าร่วมกิจกรรมสำเร็จแล้ว</div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  ขอบคุณผู้เข้าร่วมจาก {celebrationDept}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 font-body">
                  คะแนนและสถิติของคุณถูกอัปเดตลงบนแดชบอร์ดเรียบร้อยแล้วครับ
                </p>
              </div>
            </div>
          )}

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="toy-card p-5">
              <div className="text-xs font-bold text-slate-500">ผู้เข้าร่วมทั้งหมด</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#C81E2B] mt-1 tabular-nums">
                {metrics.total.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500">คน</div>
            </div>
            <div className="toy-card p-5">
              <div className="text-xs font-bold text-slate-500">คะแนนเกมเฉลี่ย</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#2563EB] mt-1 tabular-nums">
                {metrics.avgScore}
              </div>
              <div className="text-xs text-slate-500">เต็ม 10 คะแนน</div>
            </div>
            <div className="toy-card p-5">
              <div className="text-xs font-bold text-slate-500">สังกัดที่เข้าร่วม</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#0D9488] mt-1 tabular-nums">
                {metrics.activeDeptCount.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500">แห่ง</div>
            </div>
            <div className="toy-card p-5">
              <div className="text-xs font-bold text-slate-500">ค่าเฉลี่ย EXP</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-[#D97706] mt-1 tabular-nums">
                {metrics.avgExp.toLocaleString()}
              </div>
              <div className="text-xs text-slate-500">คะแนนประสบการณ์</div>
            </div>
          </div>

          {/* 3 Horizontal Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="toy-card p-5 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">Top 10 สังกัดที่เข้าร่วมมากที่สุด</h3>
              {renderBarChart(metrics.deptTop, 'bg-[#C81E2B]')}
            </div>
            <div className="toy-card p-5 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">ผู้เข้าร่วมแยกตามตำแหน่ง</h3>
              {renderBarChart(metrics.posTop, 'bg-[#2563EB]')}
            </div>
            <div className="toy-card p-5 space-y-4">
              <h3 className="text-base font-extrabold text-slate-900">ผู้เข้าร่วมแยกตามระดับ</h3>
              {renderBarChart(metrics.lvlTop, 'bg-[#0D9488]')}
            </div>
          </div>

          {/* Privacy-Safe Department Summary Table */}
          <div className="toy-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
                  จำนวนผู้เข้าร่วมกิจกรรมแยกตามสำนักทั้งหมด
                </h3>
                <p className="text-xs text-slate-500 font-body">
                  แสดงสรุปจำนวนผู้เข้าร่วมและคะแนนเฉลี่ยรายสังกัด (ไม่เปิดเผยชื่อรายบุคคล)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 bg-slate-50 border-2 border-slate-300 rounded-xl px-3 py-2 cursor-pointer select-none whitespace-nowrap">
                  <input
                    type="checkbox"
                    checked={onlyActiveDepts}
                    onChange={(e) => setOnlyActiveDepts(e.target.checked)}
                    className="accent-[#C81E2B] w-3.5 h-3.5 cursor-pointer"
                  />
                  <span>เฉพาะสำนักที่มีผู้เข้าร่วม</span>
                </label>

                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="ค้นหาชื่อสำนัก / จังหวัด..."
                    className="w-full bg-[#F8FAFC] border-2 border-slate-900 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#F59E0B]"
                  />
                </div>
              </div>
            </div>

            <div className="overflow-x-auto border-2 border-slate-900 rounded-xl max-h-[440px] overflow-y-auto touch-scroll">
              <table className="w-full text-left border-collapse text-xs sm:text-sm">
                <thead className="sticky top-0 z-10 bg-slate-900 text-white">
                  <tr>
                    <th className="py-3 px-3 font-bold text-center w-16 whitespace-nowrap">ลำดับ</th>
                    <th className="py-3 px-3 font-bold">สังกัด / สำนัก</th>
                    <th className="py-3 px-3 font-bold text-center whitespace-nowrap">ผู้เข้าร่วม (คน)</th>
                    <th className="py-3 px-3 font-bold text-center whitespace-nowrap">คะแนนเกมเฉลี่ย</th>
                    <th className="py-3 px-3 font-bold text-center whitespace-nowrap">ค่าเฉลี่ย EXP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {deptRows.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-400">
                        ไม่พบสำนักที่ตรงกับเงื่อนไขการค้นหา
                      </td>
                    </tr>
                  ) : (
                    deptRows.map((row, idx) => (
                      <tr
                        key={row.department}
                        className={`hover:bg-amber-50/50 transition-colors ${row.count === 0 ? 'opacity-65' : ''}`}
                      >
                        <td className="py-2.5 px-3 text-center font-bold text-slate-500 tabular-nums">{idx + 1}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{row.department}</td>
                        <td className="py-2.5 px-3 text-center font-extrabold tabular-nums">
                          <span className={row.count > 0 ? 'text-emerald-700' : 'text-slate-400'}>
                            {row.count.toLocaleString()} คน
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-[#2563EB] tabular-nums">
                          {row.count > 0 ? `${(row.totalScore / row.count).toFixed(1)} / 10` : '-'}
                        </td>
                        <td className="py-2.5 px-3 text-center font-bold text-[#D97706] tabular-nums">
                          {row.count > 0 ? Math.round(row.totalExp / row.count).toLocaleString() : '-'}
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

      {/* Satisfaction Rating Widget (Private to Organizer) */}
      <SatisfactionWidget
        department={state.participantDept}
        rankName={rankInfo.current.name}
      />

      {/* Whistleblowing / Ethics Complaint Box */}
      <section className="toy-card p-6 bg-gradient-to-r from-red-50/70 via-white to-amber-50/50">
        <div className="flex flex-col md:flex-row items-center gap-5">
          <div className="shrink-0 bg-white border-2 border-slate-900 rounded-2xl p-3">
            <PixelSprite name="megaphone" pixelSize={4} />
          </div>
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-lg font-extrabold text-[#C81E2B]">
              ช่องทางร้องเรียน / แจ้งเบาะแสการฝ่าฝืนมาตรฐานทางจริยธรรม
            </h3>
            <p className="text-xs sm:text-sm text-slate-700 font-body leading-relaxed">
              ผู้ที่ประสงค์จะร้องเรียนหรือแจ้งเบาะแส หรือพบเห็นว่าเจ้าหน้าที่หรือบุคลากรอื่นของสำนักงานการตรวจเงินแผ่นดิน
              กระทำการฝ่าฝืนหรือไม่ปฏิบัติตามข้อกำหนดทางจริยธรรม สามารถยื่นเรื่องได้ที่{' '}
              <strong>กลุ่มงานวินัยและคุ้มครองจริยธรรม สำนักบริหารทรัพยากรบุคคล (สบท.)</strong>
            </p>
            <div className="flex flex-wrap justify-center md:justify-start gap-x-5 gap-y-1 pt-1 text-xs sm:text-sm font-bold text-slate-800">
              <span>โทร. 02-271-8000 # 1205</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>hrm@oag.go.th</span>
              <span className="text-slate-300" aria-hidden="true">·</span>
              <span>www.hr-sao.audit.go.th</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
