/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Calendar as CalendarIcon, ClipboardCheck, ArrowUpDown, Plus, 
  Trash2, ThumbsUp, HelpCircle, Check, X, ShieldAlert, ChevronLeft, ChevronRight
} from 'lucide-react';
import { CourseRound, ScheduleEvent, Holiday, Student, Tutor } from '../types';

interface ScheduleCalendarProps {
  students: Student[];
  onUpdateStudentAttendance: (studentId: string, roundId: string, periodIndex: number, status: 'เข้า' | 'สาย' | 'ขาด' | null, day?: 'เสาร์' | 'อาทิตย์') => void;
  onReorderStudents: (students: Student[]) => void;
  allRounds: CourseRound[];
  onAddRound: (round: Omit<CourseRound, 'id'>) => void;
  allEvents: ScheduleEvent[];
  onAddEvent: (event: Omit<ScheduleEvent, 'id' | 'attendees'>) => void;
  onToggleEventAttendance: (eventId: string, email: string, status: 'join' | 'leave') => void;
  allHolidays: Holiday[];
  onAddHoliday: (holiday: Omit<Holiday, 'id'>) => void;
  currentUser: Tutor | null;
  activeView: 'dashboard' | 'calendar' | 'attendance' | 'portfolio' | 'reg' | null;
  setActiveView: (view: 'dashboard' | 'calendar' | 'attendance' | 'portfolio' | 'reg' | null) => void;
}

export default function ScheduleCalendar({
  students,
  onUpdateStudentAttendance,
  onReorderStudents,
  allRounds,
  onAddRound,
  allEvents,
  onAddEvent,
  onToggleEventAttendance,
  allHolidays,
  onAddHoliday,
  currentUser,
  activeView,
  setActiveView
}: ScheduleCalendarProps) {

  const [currentYear, setCurrentYear] = useState(() => new Date().getFullYear());
  // Default calendar focal month (0 = Jan, 11 = Dec)
  const [focalMonth, setFocalMonth] = useState(() => new Date().getMonth()); 
  const [calendarStartDate, setCalendarStartDate] = useState<Date>(() => {
    const todayDate = new Date();
    return new Date(todayDate.getFullYear(), todayDate.getMonth(), 1);
  });

  const todayStr = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();
  
  // Dialog Open states
  const [isAddingRound, setIsAddingRound] = useState(false);
  const [isAddingEvent, setIsAddingEvent] = useState(false);
  const [isAddingHoliday, setIsAddingHoliday] = useState(false);
  const [selectedCalendarItem, setSelectedCalendarItem] = useState<{ type: 'event' | 'holiday' | 'round'; item: any } | null>(null);
  const [selectedHighlightRoundId, setSelectedHighlightRoundId] = useState<string | null>(null);

  // Form states
  const [roundNameInput, setRoundNameInput] = useState('');
  const [roundDatesInput, setRoundDatesInput] = useState<string[]>([]);
  const [eventTitleInput, setEventTitleInput] = useState('');
  const [eventDetailsInput, setEventDetailsInput] = useState('');
  const [eventDatesInput, setEventDatesInput] = useState<string[]>([]);
  const [holidayTitleInput, setHolidayTitleInput] = useState('');
  const [holidayDetailsInput, setHolidayDetailsInput] = useState('');
  const [holidayDatesInput, setHolidayDatesInput] = useState<string[]>([]);

  // Attendance interface state
  const [activeAttendanceRoundId, setActiveAttendanceRoundId] = useState<string | null>(null);
  const [activeClassroom, setActiveClassroom] = useState<'ห้องสถาปัตย์' | 'ห้องมัณฑนศิลป์'>('ห้องสถาปัตย์');
  const [attendanceDay, setAttendanceDay] = useState<'เสาร์' | 'อาทิตย์'>('เสาร์');
  const [sortAscending, setSortAscending] = useState(true);

  // Simple multi-date input tracker
  const [tempDateInput, setTempDateInput] = useState('');

  // States/temporary selections for the interactive multi-date picker in "Add Round" dialog
  const [pickerMonth, setPickerMonth] = useState(5); // Default to June (index 5)
  const [pickerYear, setPickerYear] = useState(2026);
  const [selectedDraftDates, setSelectedDraftDates] = useState<string[]>([]);

  const getDaysInMonth = (year: number, month: number) => {
    const dayVal = new Date(year, month, 1).getDay(); // 0 is Sunday, 1 is Monday ... 6 is Saturday
    const firstDayIndex = dayVal === 0 ? 6 : dayVal - 1; // Convert so Monday = 0, Sunday = 6
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days: (number | null)[] = [];
    // empty initial slots
    for (let i = 0; i < firstDayIndex; i++) {
      days.push(null);
    }
    // actual days
    for (let d = 1; d <= daysInMonth; d++) {
      days.push(d);
    }
    return days;
  };

  const selectAllSaturdaysInPickerMonth = () => {
    const totalDays = new Date(pickerYear, pickerMonth + 1, 0).getDate();
    const srvDates: string[] = [];
    for (let d = 1; d <= totalDays; d++) {
      const activeDate = new Date(pickerYear, pickerMonth, d);
      if (activeDate.getDay() === 6) { // 6 = Saturday
        const y = activeDate.getFullYear();
        const m = String(activeDate.getMonth() + 1).padStart(2, '0');
        const dayStr = String(activeDate.getDate()).padStart(2, '0');
        srvDates.push(`${y}-${m}-${dayStr}`);
      }
    }
    const updated = Array.from(new Set([...selectedDraftDates, ...srvDates]));
    setSelectedDraftDates(updated);
  };

  const selectAllSundaysInPickerMonth = () => {
    const totalDays = new Date(pickerYear, pickerMonth + 1, 0).getDate();
    const srvDates: string[] = [];
    for (let d = 1; d <= totalDays; d++) {
      const activeDate = new Date(pickerYear, pickerMonth, d);
      if (activeDate.getDay() === 0) { // 0 = Sunday
        const y = activeDate.getFullYear();
        const m = String(activeDate.getMonth() + 1).padStart(2, '0');
        const dayStr = String(activeDate.getDate()).padStart(2, '0');
        srvDates.push(`${y}-${m}-${dayStr}`);
      }
    }
    const updated = Array.from(new Set([...selectedDraftDates, ...srvDates]));
    setSelectedDraftDates(updated);
  };

  const clearAllDrafts = () => {
    setSelectedDraftDates([]);
  };

  // Thai Date Formatting helper
  const MONTHS_TH = [
    'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
    'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
  ];

  const DAYS_TH_SHORT = ['จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส', 'อา'];

  // Current session calculations
  const [currentSessionLabel, setCurrentSessionLabel] = useState('รอบเรียนปัจจุบัน');
  const [activeSessionRound, setActiveSessionRound] = useState<CourseRound | null>(null);

  // Perform date calculation on mount or updates
  useEffect(() => {
    const today = new Date(todayStr);

    // Find if today is inside any round dates
    let foundRound: CourseRound | null = null;
    let isCurrent = true;

    // Filter rounds in 2026
    const sortedRounds = [...allRounds].sort((a,b) => a.dates[0].localeCompare(b.dates[0]));
    
    // Find active round
    for (const r of sortedRounds) {
      const start = new Date(r.dates[0]);
      const end = new Date(r.dates[r.dates.length - 1]);
      if (today >= start && today <= end) {
        foundRound = r;
        isCurrent = true;
        break;
      }
    }

    // If no active round, find the NEXT round
    if (!foundRound) {
      for (const r of sortedRounds) {
        const start = new Date(r.dates[0]);
        if (start > today) {
          foundRound = r;
          isCurrent = false;
          break;
        }
      }
    }

    // Default to round-02 as active today
    if (!foundRound && allRounds.length > 0) {
      foundRound = allRounds[1] || allRounds[0];
      isCurrent = true;
    }

    setActiveSessionRound(foundRound);
    setCurrentSessionLabel(isCurrent ? 'รอบเรียนปัจจุบัน' : 'รอบเรียนถัดไป');
    if (foundRound) {
      setSelectedHighlightRoundId(prev => prev || foundRound.id);
    }
  }, [allRounds]);

  // Adjust calendar start date whenever focal month changes
  useEffect(() => {
    // Standard Monthly View starts from Monday of the week containing start of month
    const firstOfMonth = new Date(currentYear, focalMonth, 1);
    const dayOfWeek = firstOfMonth.getDay(); // 0 = Sun, 1 = Mon...
    const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // move back to previous Monday
    const start = new Date(firstOfMonth);
    start.setDate(firstOfMonth.getDate() + diff);
    setCalendarStartDate(start);
  }, [focalMonth, currentYear]);

  // Navigate calendar to a specific round's month
  // "โดยให้วันเริ่มเรียนวันแรกอยู่ที่สัปดาห์ที่สองของหน้าปฏิทินนั้นๆ"
  const handleRoundCalFocus = (round: CourseRound) => {
    if (!round.dates || round.dates.length === 0) return;

    // Toggle highlight if already selected, otherwise set it
    setSelectedHighlightRoundId((prev) => (prev === round.id ? null : round.id));

    const firstDay = new Date(round.dates[0]);
    
    // Calculate week of the first day
    // We want this firstDay to fall exactly in the 2nd week of the displayed 6-week calendar
    // Grid starts on Monday. Week 1 is Monday to Sunday. Week 2 contains firstDay.
    // So calendar start date (Monday of Week 1) is exactly: 
    // FirstDay's week's Monday MINUS 7 days!
    const dayOfWeek = firstDay.getDay(); // 0 = Sun, 1 = Mon...
    const diffToMon = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
    const firstDayMonday = new Date(firstDay);
    firstDayMonday.setDate(firstDay.getDate() + diffToMon);
    
    // Subtract exactly 1 week (7 days)
    const calendarStart = new Date(firstDayMonday);
    calendarStart.setDate(firstDayMonday.getDate() - 7);
    
    setCalendarStartDate(calendarStart);
    // Synced month to first day month
    setFocalMonth(firstDay.getMonth());
    setCurrentYear(firstDay.getFullYear());
    setActiveView('calendar');
  };

  // Generate 42 calendar grid days (6 weeks) starting from calendarStartDate
  const calendarDays: Date[] = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(calendarStartDate);
    d.setDate(calendarStartDate.getDate() + i);
    calendarDays.push(d);
  }

  // Parse ISO local date strings from Date Object (ignores offset issues)
  const toLocalDateString = (d: Date): string => {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  };

  const handleAddRoundSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!roundNameInput || roundDatesInput.length === 0) return;
    onAddRound({
      name: roundNameInput,
      dates: [...roundDatesInput].sort(),
    });
    setRoundNameInput('');
    setRoundDatesInput([]);
    setSelectedDraftDates([]);
    setIsAddingRound(false);
  };

  const handleAddEventSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitleInput || eventDatesInput.length === 0) return;
    onAddEvent({
      title: eventTitleInput,
      details: eventDetailsInput,
      dates: [...eventDatesInput].sort(),
    });
    setEventTitleInput('');
    setEventDetailsInput('');
    setEventDatesInput([]);
    setSelectedDraftDates([]);
    setIsAddingEvent(false);
  };

  const handleAddHolidaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!holidayTitleInput || holidayDatesInput.length === 0) return;
    onAddHoliday({
      title: holidayTitleInput,
      details: holidayDetailsInput,
      dates: [...holidayDatesInput].sort(),
    });
    setHolidayTitleInput('');
    setHolidayDetailsInput('');
    setHolidayDatesInput([]);
    setSelectedDraftDates([]);
    setIsAddingHoliday(false);
  };

  // Manage date addition lists in creation forms
  const handleAddTempDate = (type: 'round' | 'event' | 'holiday') => {
    if (!tempDateInput) return;
    if (type === 'round') {
      if (!roundDatesInput.includes(tempDateInput)) setRoundDatesInput([...roundDatesInput, tempDateInput]);
    } else if (type === 'event') {
      if (!eventDatesInput.includes(tempDateInput)) setEventDatesInput([...eventDatesInput, tempDateInput]);
    } else {
      if (!holidayDatesInput.includes(tempDateInput)) setHolidayDatesInput([...holidayDatesInput, tempDateInput]);
    }
    setTempDateInput('');
  };

  // Student Attendance filters
  const attendanceStudents = students.filter(student => {
    // Find enrollment for selected round
    const enrollment = student.coursesEnrolled.find(e => e.roundId === activeAttendanceRoundId);
    if (!enrollment) return false;
    
    // Match classroom and registered day
    const matchesClass = enrollment.classroom === activeClassroom;
    const matchesDay = enrollment.registrationDays.includes(attendanceDay);
    return matchesClass && matchesDay;
  });

  // Re-ordering students alphabetically or customs
  const handleStudentsSort = () => {
    const sorted = [...students].sort((a, b) => {
      return sortAscending 
        ? a.nickname.localeCompare(b.nickname, 'th')
        : b.nickname.localeCompare(a.nickname, 'th');
    });
    onReorderStudents(sorted);
    setSortAscending(!sortAscending);
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    const updated = [...attendanceStudents];
    const temp = updated[index];
    updated[index] = updated[index - 1];
    updated[index - 1] = temp;

    // Build the master students list keeping custom order
    const remainingStudents = students.filter(s => !attendanceStudents.includes(s));
    onReorderStudents([...updated, ...remainingStudents]);
  };

  const handleMoveDown = (index: number) => {
    if (index === attendanceStudents.length - 1) return;
    const updated = [...attendanceStudents];
    const temp = updated[index];
    updated[index] = updated[index + 1];
    updated[index + 1] = temp;

    const remainingStudents = students.filter(s => !attendanceStudents.includes(s));
    onReorderStudents([...updated, ...remainingStudents]);
  };

  // Period label translator (Day index 1-4, Period 1-2)
  const getPeriodLabel = (periodIdx: number): { dayNo: number; timeSlot: 'เช้า' | 'บ่าย' } => {
    const dayNo = Math.floor(periodIdx / 2) + 1;
    const timeSlot = periodIdx % 2 === 0 ? 'เช้า' : 'บ่าย';
    return { dayNo, timeSlot };
  };

  return (
    <div className="space-y-6" id="schedule-calendar-root">
      
      {/* ================= CARD 2: COMPRESSED DASHBOARD BANNER ================= */}
      {activeView === 'dashboard' && activeSessionRound && (
        <div 
          onClick={() => handleRoundCalFocus(activeSessionRound)}
          className="bg-white border border-brand-border rounded-none p-5 hover:bg-brand-sand/50 cursor-pointer transition-sleek shadow-xs flex items-center justify-between"
          id="summary-card-round"
        >
          <div className="space-y-1 pt-1">
            <span className="text-[9px] font-extrabold tracking-widest font-mono px-2.5 py-0.5 bg-brand-dark text-white uppercase">
              {currentSessionLabel}
            </span>
            <div className="text-xl font-bold text-brand-dark font-display tracking-tight uppercase">
              {activeSessionRound.name}
            </div>
            <p className="text-xs text-zinc-500 font-sans">
              ช่วงวันที่ {new Date(activeSessionRound.dates[0]).toLocaleDateString('th-TH', {day: 'numeric', month: 'short', year: 'numeric'})} ถึง {new Date(activeSessionRound.dates[activeSessionRound.dates.length - 1]).toLocaleDateString('th-TH', {day: 'numeric', month: 'short', year: 'numeric'})}
            </p>
          </div>
          <CalendarIcon className="w-7 h-7 text-brand-gold mr-1" />
        </div>
      )}

      {/* ================= MAIN CALENDAR LAYOUT VIEW ================= */}
      {activeView === 'calendar' && (
        <div className="bg-white border border-brand-border rounded-none p-6 space-y-6 shadow-xs">
          
          {/* Header Panel */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-brand-border">
            <div>
              <h2 className="text-lg font-bold text-brand-dark font-display tracking-tight uppercase flex items-center gap-2">
                <CalendarIcon className="w-4.5 h-4.5 text-brand-gold" id="cal-heading-icon" />
                ปฏิทินแสดงรอบเรียนสถาบัน ประจำปี {currentYear}
              </h2>
              <p className="text-xs text-zinc-500 font-sans mt-0.5">
                เลือกข้ามดูรอบเรียน หรือสร้างกำหนดการกิจกรรม วันหยุดยาว และสิทธิลงชื่อเข้าห้องเช็คชื่อได้โดยสะดวกรวดเร็ว
              </p>
            </div>

            {/* Admin Add buttons */}
            {currentUser?.role === 'admin' && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setIsAddingRound(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-brand-dark text-white hover:bg-brand-gold text-xs font-bold uppercase tracking-wider font-display rounded-none transition-sleek"
                  id="btn-add-round"
                >
                  <Plus className="w-3.5 h-3.5" />
                  เพิ่มรอบเรียน
                </button>
                <button
                  onClick={() => setIsAddingEvent(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white border border-brand-border text-brand-dark hover:bg-brand-sand text-xs font-bold uppercase tracking-wider font-display rounded-none transition-sleek"
                  id="btn-add-event"
                >
                  <Plus className="w-3.5 h-3.5" />
                  เพิ่มกำหนดการ
                </button>
                <button
                  onClick={() => setIsAddingHoliday(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-red-50 border border-brand-border text-red-800 hover:bg-red-100 text-xs font-bold uppercase tracking-wider font-display rounded-none transition-sleek"
                  id="btn-add-holiday"
                >
                  <Plus className="w-3.5 h-3.5" />
                  เพิ่มวันหยุด
                </button>
              </div>
            )}
          </div>

          {/* Quick round jump selectors */}
          <div className="space-y-2">
            <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest font-display">
              คลิกเพื่อข้ามนำทาง (Focus & Align) หาวันเริ่มเรียนรอบปีการศึกษาติวสด:
            </span>
            <div className="flex flex-wrap gap-2">
              {allRounds.map(round => {
                const isActive = selectedHighlightRoundId === round.id;
                return (
                  <button
                    key={round.id}
                    onClick={() => handleRoundCalFocus(round)}
                    className={`px-3 py-1.5 rounded-none border text-xs font-display shadow-xs focus:outline-none flex items-center gap-2 cursor-pointer transition-colors ${
                      isActive 
                        ? 'border-brand-gold bg-brand-lightbg text-brand-gold font-bold ring-1 ring-brand-gold/30' 
                        : 'border-brand-border bg-white hover:bg-brand-sand text-brand-dark font-semibold'
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-none transition-transform ${
                      isActive ? 'bg-brand-gold scale-125 rotate-45' : 'bg-brand-gold/50'
                    }`} />
                    {round.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cal navigation bar */}
          <div className="flex justify-between items-center bg-brand-beige p-3 rounded-none border border-brand-border">
            <div className="flex items-center gap-2">
              <button 
                onClick={() => {
                  setFocalMonth(m => {
                    if (m === 0) {
                      setCurrentYear(y => y - 1);
                      return 11;
                    }
                    return m - 1;
                  });
                }}
                className="p-1 hover:bg-brand-sand text-brand-dark focus:outline-none transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-bold text-brand-dark text-xs uppercase tracking-wider font-display min-w-[120px] text-center">
                เดือน {MONTHS_TH[focalMonth]} {currentYear}
              </span>
              <button 
                onClick={() => {
                  setFocalMonth(m => {
                    if (m === 11) {
                      setCurrentYear(y => y + 1);
                      return 0;
                    }
                    return m + 1;
                  });
                }}
                className="p-1 hover:bg-brand-sand text-brand-dark focus:outline-none transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            

          </div>

          {/* Continuous Calendar Grid Layout with Right Side Month label */}
          <div className="flex gap-4">
            
            {/* 42-day Calendar Grid Table */}
            <div className="flex-1 overflow-x-auto">
              <div className="min-w-[600px] border border-brand-border rounded-none overflow-hidden shadow-xs">
                
                {/* Week Header */}
                <div className="grid grid-cols-7 bg-brand-lightbg border-b border-brand-border text-center font-bold text-brand-gold uppercase text-[10px] tracking-widest py-2.5">
                  {DAYS_TH_SHORT.map((day, idx) => (
                    <div key={idx}>{day}</div>
                  ))}
                </div>

                {/* Days Cells */}
                <div className="grid grid-cols-7 divide-x divide-y divide-brand-border bg-brand-beige/5">
                  {calendarDays.map((date, idx) => {
                    const localStr = toLocalDateString(date);
                    const isFocalMonth = date.getMonth() === focalMonth;
                    
                    // Match items relative to this date
                    const matchedRounds = allRounds.filter(r => r.dates.includes(localStr));
                    const matchedEvents = allEvents.filter(e => e.dates.includes(localStr));
                    const matchedHolidays = allHolidays.filter(h => h.dates.includes(localStr));

                    // Check if date belongs to the active highlighted course round
                    const isHighlightedDate = selectedHighlightRoundId
                      ? allRounds.find(r => r.id === selectedHighlightRoundId)?.dates.includes(localStr)
                      : false;

                    return (
                      <div 
                        key={idx} 
                        className={`min-h-[90px] p-2 flex flex-col justify-between relative hover:bg-stone-50/40 transition-colors ${
                          isHighlightedDate 
                            ? (isFocalMonth ? 'bg-[#E3DCCE]' : 'bg-[#EBE6DC]/80') 
                            : 'bg-white'
                        } ${
                          isFocalMonth ? 'text-stone-900' : 'text-stone-300'
                        }`}
                        id={`cal-cell-${localStr}`}
                      >
                        {/* Day Number */}
                        <div className="flex justify-between items-center">
                          <span className={`${
                            localStr === todayStr 
                              ? 'bg-amber-700 text-white px-1.5 py-0.5 rounded font-bold' 
                              : ''
                          } text-xs font-mono font-bold`}>
                            {date.getDate()}
                          </span>
                          {localStr === todayStr && (
                            <span className="text-[8px] font-bold text-amber-800 bg-amber-50 border border-amber-200 rounded px-1 scale-90">
                              วันนี้
                            </span>
                          )}
                        </div>

                        {/* Event/Round Highlighters inside cell */}
                        <div className="space-y-1 mt-1.5">
                          {matchedHolidays.map(hol => (
                            <div 
                              key={hol.id}
                              onClick={() => setSelectedCalendarItem({ type: 'holiday', item: hol })}
                              className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-850 px-1 py-0.5 text-[9px] font-bold rounded truncate cursor-pointer leading-tight"
                            >
                              🛑 {hol.title}
                            </div>
                          ))}

                          {matchedRounds.map(rnd => (
                            <div 
                              key={rnd.id}
                              onClick={() => {
                                setActiveAttendanceRoundId(rnd.id);
                                setActiveView('attendance');
                              }}
                              className="bg-stone-900 hover:bg-stone-800 text-white border border-stone-950 px-1 py-0.5 text-[9px] font-bold rounded truncate cursor-pointer leading-tight flex justify-between items-center"
                              title="คลิกเพื่อเข้าหน้าห้องเช็คชื่อเรียน"
                            >
                              <span>🎓 {rnd.name}</span>
                              <ClipboardCheck className="w-2.5 h-2.5 text-stone-300" />
                            </div>
                          ))}

                          {matchedEvents.map(evt => (
                            <div 
                              key={evt.id}
                              onClick={() => setSelectedCalendarItem({ type: 'event', item: evt })}
                              className="bg-[#FCFBF8] hover:bg-[#FAF9F5] border border-stone-350 text-stone-900 px-1 py-0.5 text-[9px] font-bold rounded truncate cursor-pointer leading-tight"
                            >
                              📣 {evt.title}
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>
            </div>

            {/* Right Side Month Display label (as requested by prompt) */}
            <div className="w-[80px] flex-shrink-0 flex flex-col justify-around items-center border border-stone-250 bg-stone-50 rounded-xl p-2 select-none font-bold text-xs font-sans text-stone-500 py-6">
              <div className="rotate-90 origin-center whitespace-nowrap text-stone-800 font-extrabold uppercase tracking-widest text-sm mb-4">
                {MONTHS_TH[focalMonth]}
              </div>
              <div className="font-mono text-stone-400">
                {currentYear}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* ================= DETAILED CALENDAR ITEM POPUP OVERLAY ================= */}
      {selectedCalendarItem && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF9F5] border border-stone-250 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
            <div className="p-4 bg-white border-b border-stone-200 flex justify-between items-center">
              <h3 className="font-bold text-stone-900 text-sm font-sans flex items-center gap-1.5">
                {selectedCalendarItem.type === 'holiday' ? '🛑 ข้อมูลวันหยุดสถาบัน' : '📣 กิจกรรม/กำหนดการสถาบัน'}
              </h3>
              <button onClick={() => setSelectedCalendarItem(null)} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs font-sans">
              <div>
                <h4 className="text-base font-bold text-stone-950 font-sans">{selectedCalendarItem.item.title}</h4>
                <p className="text-[10px] text-stone-400 font-mono mt-0.5">
                  ช่วงวันที่ลงกำหนดการ: {selectedCalendarItem.item.dates.join(', ')}
                </p>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-stone-200 text-stone-750 font-sans leading-relaxed">
                {selectedCalendarItem.item.details || 'ไม่มีรายละเอียดเพิ่มเติม'}
              </div>

              {/* Attendance toggle inside Schedule/Activities */}
              {selectedCalendarItem.type === 'event' && currentUser && (
                <div className="bg-stone-50 p-4 border border-stone-200 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-stone-800">ลงชื่อยินยันการเข้าร่วม:</span>
                    <span className="text-[10px] px-2 py-0.5 bg-white border border-stone-250 text-stone-600 rounded">
                      ผู้ร่วม {Object.values(selectedCalendarItem.item.attendees || {}).filter(v => v === 'join').length} คน
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        onToggleEventAttendance(selectedCalendarItem.item.id, currentUser.email, 'join');
                        // Quick simulation update for modal
                        setSelectedCalendarItem({
                          ...selectedCalendarItem,
                          item: {
                            ...selectedCalendarItem.item,
                            attendees: { ...selectedCalendarItem.item.attendees, [currentUser.email]: 'join' }
                          }
                        });
                      }}
                      className={`flex-1 py-1.5 rounded-lg border font-bold text-xs transition-all ${
                        selectedCalendarItem.item.attendees?.[currentUser.email] === 'join'
                          ? 'bg-emerald-600 border-emerald-700 text-white shadow-sm'
                          : 'bg-white border-stone-200 text-stone-700 hover:bg-stone-100'
                      }`}
                    >
                      👍 เข้าร่วม
                    </button>
                    <button
                      onClick={() => {
                        onToggleEventAttendance(selectedCalendarItem.item.id, currentUser.email, 'leave');
                        setSelectedCalendarItem({
                          ...selectedCalendarItem,
                          item: {
                            ...selectedCalendarItem.item,
                            attendees: { ...selectedCalendarItem.item.attendees, [currentUser.email]: 'leave' }
                          }
                        });
                      }}
                      className={`flex-1 py-1.5 rounded-lg border font-bold text-xs transition-all ${
                        selectedCalendarItem.item.attendees?.[currentUser.email] === 'leave'
                          ? 'bg-red-650 border-red-700 text-white shadow-sm'
                          : 'bg-white border-stone-200 text-stone-750 hover:bg-stone-100'
                      }`}
                    >
                      ❌ ไม่เข้าร่วม
                    </button>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setSelectedCalendarItem(null)}
                  className="px-4 py-2 bg-stone-900 text-white font-bold rounded-lg hover:bg-stone-850"
                >
                  ปิดแผงกลับไปหน้าหลัก
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= STUDENT ATTENDANCE (เช็คชื่อ) SCREEN ================= */}
      {activeView === 'attendance' && activeAttendanceRoundId && (
        <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden shadow-sm" id="student-attendance-sheet">
          
          {/* Header section with round information */}
          <div className="p-6 bg-[#FAF9F5] border-b border-stone-200 flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <button 
                onClick={() => setActiveView('calendar')} 
                className="text-xs font-mono text-stone-500 hover:text-stone-900 underline block mb-1"
              >
                ย้อนกลับไปหน้าปฏิทินรวม
              </button>
              
              <h2 className="text-xl font-bold text-stone-950 font-sans tracking-tight">
                ห้อง{activeClassroom} ({allRounds.find(r => r.id === activeAttendanceRoundId)?.name}) - วัน{attendanceDay}
              </h2>
              <p className="text-xs text-stone-500 font-sans">
                ระบุเวลาเข้าเรียน ยินยันความประพฤติสมาธิของนักเรียนจำแนกเป็น 8 คาบเรียน (4 วัน วันละ 2 คาบ เช้า/บ่าย)
              </p>
            </div>

            {/* Change Classroom and Day tabs */}
            <div className="flex items-center gap-3">
              <div className="space-y-1">
                <span className="text-[9px] font-bold text-stone-550 block font-mono">ห้องเรียน:</span>
                <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200 text-[11px] font-sans font-bold">
                  {(['ห้องสถาปัตย์', 'ห้องมัณฑนศิลป์'] as const).map(room => (
                    <button
                      key={room}
                      onClick={() => setActiveClassroom(room)}
                      className={`px-3 py-1 rounded-md transition-all ${
                        activeClassroom === room ? 'bg-white shadow-xs text-stone-950 font-bold' : 'text-stone-500 hover:text-stone-850'
                      }`}
                    >
                      {room}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[9px] font-bold text-stone-550 block font-mono">วันเรียนประจำสัปดาห์:</span>
                <div className="flex bg-stone-100 p-0.5 rounded-lg border border-stone-200 text-[11px] font-sans font-bold">
                  {(['เสาร์', 'อาทิตย์'] as const).map(day => (
                    <button
                      key={day}
                      onClick={() => setAttendanceDay(day)}
                      className={`px-3.5 py-1 rounded-md transition-all ${
                        attendanceDay === day ? 'bg-white shadow-xs text-stone-950 font-bold' : 'text-stone-500 hover:text-stone-850'
                      }`}
                    >
                      {day}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Sorting and action list */}
          <div className="p-6 pb-2 flex justify-between items-center bg-[#FCFBF8]">
            <span className="text-xs text-stone-600 font-mono">
              นักเรียนตอบรับกลุ่มเกณฑ์นี้: <span className="font-bold text-stone-900">{attendanceStudents.length} คน</span>
            </span>

            <button
              onClick={handleStudentsSort}
              className="flex items-center gap-1.5 text-xs text-stone-850 font-bold hover:text-stone-950 px-2 py-1 bg-white border border-stone-200 rounded-lg focus:outline-none"
              id="attendance-sorting-button"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              สลับลำดับ (A-Z ไทย)
            </button>
          </div>

          {/* Grid attendance listing */}
          <div className="p-6">
            {attendanceStudents.length === 0 ? (
              <div className="text-center py-12 text-stone-400 italic">
                ไม่มีนักเรียนที่ลงทะเบียนเรียนในหลักสูตรที่จัดสรรห้อง "{activeClassroom}" ฤดูกาลวัน "{attendanceDay}" ถือเป็นค่าว่าง
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-stone-200">
                <table className="w-full text-left border-collapse text-xs md:text-sm">
                  <thead>
                    <tr className="bg-stone-50 text-stone-700 border-b border-stone-150 font-semibold">
                      <th className="p-3 pl-5 w-[50px] text-center">คิวจัดลำดับ</th>
                      <th className="p-3">ข้อมูลนักเรียน</th>
                      <th className="p-3">หลักสูตรหลัก</th>
                      <th className="p-3 text-center" colSpan={2}>วันเรียนที่ 1</th>
                      <th className="p-3 text-center" colSpan={2}>วันเรียนที่ 2</th>
                      <th className="p-3 text-center" colSpan={2}>วันเรียนที่ 3</th>
                      <th className="p-3 text-center" colSpan={2}>วันเรียนที่ 4</th>
                    </tr>
                    <tr className="bg-stone-150/40 text-stone-600 text-[10px] text-center border-b border-stone-200">
                      <th></th>
                      <th></th>
                      <th></th>
                      <th className="p-2 border-r border-stone-100">เช้า (คาบ 1)</th>
                      <th className="p-2 border-r border-stone-100">บ่าย (คาบ 2)</th>
                      <th className="p-2 border-r border-stone-100">เช้า (คาบ 3)</th>
                      <th className="p-2 border-r border-stone-100">บ่าย (คาบ 4)</th>
                      <th className="p-2 border-r border-stone-100">เช้า (คาบ 5)</th>
                      <th className="p-2 border-r border-stone-100">บ่าย (คาบ 6)</th>
                      <th className="p-2 border-r border-stone-100">เช้า (คาบ 7)</th>
                      <th className="p-2">บ่าย (คาบ 8)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-150 text-stone-800">
                    {attendanceStudents.map((student, studentIndex) => {
                      const enrollment = student.coursesEnrolled.find(enroll => enroll.roundId === activeAttendanceRoundId)!;
                      const isBoth = enrollment.registrationDays.includes('เสาร์') && enrollment.registrationDays.includes('อาทิตย์');

                      const renderPeriodsTd = (attendanceList: typeof enrollment.attendance, targetDay?: 'เสาร์' | 'อาทิตย์') => {
                        return (attendanceList || Array(8).fill(null)).map((att, periodIdx) => (
                          <td key={periodIdx} className={`p-1.5 text-center border-r border-stone-100 ${periodIdx === 7 ? 'border-none' : ''}`}>
                            {currentUser ? (
                              <select
                                value={att || ''}
                                onChange={(e) => {
                                  const val = e.target.value === '' ? null : (e.target.value as 'เข้า' | 'สาย' | 'ขาด');
                                  onUpdateStudentAttendance(student.id, activeAttendanceRoundId, periodIdx, val, targetDay);
                                }}
                                className={`p-1 text-[11px] font-bold font-sans rounded border focus:none w-[52px] cursor-pointer ${
                                  att === 'เข้า' ? 'bg-emerald-100 text-emerald-800 border-emerald-300 shadow-xs' :
                                  att === 'สาย' ? 'bg-yellow-100 text-yellow-800 border-yellow-300 shadow-xs' :
                                  att === 'ขาด' ? 'bg-red-100 text-red-800 border-red-300 shadow-xs' :
                                  'bg-white text-stone-400 border-stone-200'
                                }`}
                              >
                                <option value="">-</option>
                                <option value="เข้า">เข้า</option>
                                <option value="สาย">สาย</option>
                                <option value="ขาด">ขาด</option>
                              </select>
                            ) : (
                              <span className={`inline-block px-1.5 py-0.5 text-[10px] font-black rounded border font-mono ${
                                att === 'เข้า' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                                att === 'สาย' ? 'bg-yellow-50 text-yellow-700 border-yellow-250' :
                                att === 'ขาด' ? 'bg-red-50 text-red-700 border-red-200' :
                                'text-stone-300 border-transparent'
                              }`}>
                                {att || 'ว่าง'}
                              </span>
                            )}
                          </td>
                        ));
                      };

                      const targetAttendance = (isBoth && attendanceDay === 'อาทิตย์')
                        ? (enrollment.attendanceSunday || Array(8).fill(null))
                        : enrollment.attendance;

                      const updateDay = isBoth ? attendanceDay : undefined;

                      return (
                        <tr key={student.id} className="hover:bg-stone-50/50">
                          {/* Re-ordering arrows inside cell */}
                          <td className="p-3 pl-5 text-center">
                            <div className="flex flex-col items-center justify-center gap-0.5">
                              <button 
                                onClick={() => handleMoveUp(studentIndex)}
                                disabled={studentIndex === 0}
                                className="p-0.5 disabled:opacity-20 hover:bg-stone-200 rounded text-stone-600"
                              >
                                ▲
                              </button>
                              <span className="font-mono text-[10px] font-bold text-stone-500">{studentIndex + 1}</span>
                              <button 
                                onClick={() => handleMoveDown(studentIndex)}
                                disabled={studentIndex === attendanceStudents.length - 1}
                                className="p-0.5 disabled:opacity-20 hover:bg-stone-200 rounded text-stone-600"
                              >
                                ▼
                              </button>
                            </div>
                          </td>

                          {/* Student Info - cohort follows nickname */}
                          <td className="p-3">
                            <div className="font-bold text-stone-900 flex items-center gap-1.5">
                              <span>{student.nickname} ({student.cohort})</span>
                              {isBoth ? (
                                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold font-sans border ${
                                  attendanceDay === 'เสาร์' 
                                    ? 'bg-emerald-100 text-emerald-800 border-emerald-200' 
                                    : 'bg-sky-100 text-sky-850 border-sky-200'
                                }`}>
                                  {attendanceDay} (ลงเรียนทั้ง 2 วัน)
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 rounded text-[9px] bg-stone-100 text-stone-700 font-bold font-sans border border-stone-250">
                                  {attendanceDay}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-stone-500">{student.fullName}</div>
                          </td>

                          {/* Primary Curriculum */}
                          <td className="p-3">
                            <span className="px-2 py-0.5 text-[10px] bg-stone-100 rounded-full font-mono text-stone-800 border border-stone-200 block text-center font-bold">
                              {enrollment.curriculum}
                            </span>
                          </td>

                          {renderPeriodsTd(targetAttendance, updateDay)}
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

       {/* ================= ADD ROUND FORM (ADMIN ONLY) ================= */}
       {isAddingRound && (
         <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
           <div className="bg-[#FAF9F5] border border-stone-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
             <div className="p-4 bg-white border-b border-stone-200 flex justify-between items-center">
               <h3 className="font-bold text-stone-900 flex items-center gap-1.5 text-xs font-sans">
                 <Plus className="w-4 h-4 text-stone-700" />
                 เพิ่มรอบเรียนใหม่ (Course Calendar Round)
               </h3>
               <button onClick={() => setIsAddingRound(false)} className="text-stone-400 hover:text-stone-700">
                 <X className="w-5 h-5" />
               </button>
             </div>
 
             <form onSubmit={handleAddRoundSubmit} className="p-6 space-y-4 text-xs font-sans">
               <div className="space-y-1">
                 <label className="font-semibold text-stone-700">ชื่อรอบเรียน :</label>
                 <input
                   type="text"
                   required
                   placeholder="เช่น รอบ 05, รอบเร่งด่วน"
                   value={roundNameInput}
                   onChange={(e) => setRoundNameInput(e.target.value)}
                   className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                 />
               </div>
 
               <div className="space-y-1">
                 <label className="font-semibold text-stone-700 block">เลือกวันเรียนสถาบันของรอบปฏิทิน :</label>
                 {/* === INTERACTIVE MULTI-DATE PICKER CALENDAR === */}
                 <div className="border border-stone-200 bg-stone-50 p-3 rounded-2xl space-y-3">
                   <div className="flex items-center justify-between">
                     <span className="font-bold text-stone-800 text-[10px]">เลือกหลายวันพร้อมกันในเดือน :</span>
                     <div className="flex items-center gap-1">
                       <button
                         type="button"
                         onClick={() => {
                           if (pickerMonth === 0) {
                             setPickerMonth(11);
                             setPickerYear(pickerYear - 1);
                           } else {
                             setPickerMonth(pickerMonth - 1);
                           }
                         }}
                         className="p-1 hover:bg-stone-200 rounded text-stone-600 transition-colors"
                         title="เดือนก่อนหน้า"
                       >
                         <ChevronLeft className="w-3.5 h-3.5" />
                       </button>
                       <span className="text-[10px] font-bold text-stone-700 min-w-[75px] text-center">
                         {MONTHS_TH[pickerMonth]} {pickerYear}
                       </span>
                       <button
                         type="button"
                         onClick={() => {
                           if (pickerMonth === 11) {
                             setPickerMonth(0);
                             setPickerYear(pickerYear + 1);
                           } else {
                             setPickerMonth(pickerMonth + 1);
                           }
                         }}
                         className="p-1 hover:bg-stone-200 rounded text-stone-600 transition-colors"
                         title="เดือนถัดไป"
                       >
                         <ChevronRight className="w-3.5 h-3.5" />
                       </button>
                     </div>
                   </div>

                   {/* Day labels header */}
                   <div className="grid grid-cols-7 gap-1 text-[9px] text-center font-bold text-stone-500 border-b border-stone-200 pb-1">
                     <div>จ</div>
                      <div>อ</div>
                      <div>พ</div>
                      <div>พฤ</div>
                      <div>ศ</div>
                      <div className="text-amber-700">ส</div>
                      <div className="text-red-700">อา</div>
                   </div>

                   {/* Days grid */}
                   <div className="grid grid-cols-7 gap-1">
                     {getDaysInMonth(pickerYear, pickerMonth).map((day, idx) => {
                       if (day === null) {
                         return <div key={`empty-${idx}`} />;
                       }

                       const dateStr = `${pickerYear}-${String(pickerMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                       const isDraftSelected = selectedDraftDates.includes(dateStr);
                       const isAlreadyAdded = roundDatesInput.includes(dateStr);
                       
                       const isWeekend = idx % 7 === 5 || idx % 7 === 6; // index 5 is Saturday, 6 is Sunday when starting on Monday

                       return (
                         <button
                           key={dateStr}
                           type="button"
                           onClick={() => {
                             if (selectedDraftDates.includes(dateStr)) {
                               setSelectedDraftDates(selectedDraftDates.filter(d => d !== dateStr));
                             } else {
                               setSelectedDraftDates([...selectedDraftDates, dateStr]);
                             }
                           }}
                           className={`w-6 h-6 mx-auto rounded-full text-[10px] font-sans font-medium flex items-center justify-center transition-colors relative ${
                             isAlreadyAdded
                               ? 'bg-stone-200 text-stone-400 cursor-not-allowed line-through'
                               : isDraftSelected
                               ? 'bg-amber-600 text-white font-extrabold shadow-xs cursor-pointer'
                               : isWeekend
                               ? 'text-red-700 hover:bg-stone-200 cursor-pointer'
                               : 'text-stone-700 hover:bg-stone-200 cursor-pointer'
                           }`}
                           title={dateStr}
                         >
                           {day}
                           {isAlreadyAdded && (
                             <span className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-green-600 rounded-full" />
                           )}
                           {isDraftSelected && !isAlreadyAdded && (
                             <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-amber-500 rounded-full" />
                           )}
                         </button>
                       );
                     })}
                   </div>

                   {/* Shortcuts */}
                   <div className="flex flex-wrap items-center justify-between gap-1 text-[9px] pt-1.5 text-stone-600 border-t border-stone-200">
                     <div className="flex gap-1">
                       <button
                         type="button"
                         onClick={selectAllSaturdaysInPickerMonth}
                         className="px-1.5 py-0.5 bg-white border border-stone-200 hover:bg-stone-100 rounded text-stone-700 font-medium cursor-pointer"
                       >
                         + ช็อคคัตเสาร์
                       </button>
                       <button
                         type="button"
                         onClick={selectAllSundaysInPickerMonth}
                         className="px-1.5 py-0.5 bg-white border border-stone-200 hover:bg-stone-100 rounded text-stone-700 font-medium cursor-pointer"
                       >
                         + ช็อคคัตอาทิตย์
                       </button>
                     </div>
                     {selectedDraftDates.length > 0 && (
                       <button
                         type="button"
                         onClick={clearAllDrafts}
                         className="text-red-700 font-semibold hover:underline cursor-pointer"
                       >
                         ล้างหมดที่จิ้มไว้
                       </button>
                     )}
                   </div>

                   {/* Add Selected Dates Action BTN */}
                   <button
                     type="button"
                     onClick={() => {
                       const uniqueNewDates = selectedDraftDates.filter(d => !roundDatesInput.includes(d));
                       setRoundDatesInput([...roundDatesInput, ...uniqueNewDates].sort());
                       setSelectedDraftDates([]);
                     }}
                     disabled={selectedDraftDates.length === 0}
                     className={`w-full py-2 rounded-xl text-[10px] font-bold text-center flex items-center justify-center gap-1 transition-all ${
                       selectedDraftDates.length > 0
                         ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-sm'
                         : 'bg-stone-100 text-stone-450 cursor-not-allowed border border-stone-200'
                     }`}
                   >
                     <Check className="w-3.5 h-3.5" />
                     เตรียมเพิ่มวันเรียนที่เลือกพร้อมกัน ({selectedDraftDates.length} วัน)
                   </button>
                 </div>
               </div>
 
               {/* Show selected list */}
               {roundDatesInput.length > 0 && (
                 <div className="space-y-1">
                   <span className="font-bold text-stone-600">วันที่อยู่ในรอบเรียนนี้ ({roundDatesInput.length} วัน):</span>
                   <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto p-1.5 bg-stone-50 border border-stone-250 rounded-xl">
                     {roundDatesInput.map(d => (
                       <span key={d} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-stone-100 border border-stone-200 rounded text-stone-800 font-mono text-[9px]">
                         {d}
                         <button 
                           type="button" 
                           onClick={() => setRoundDatesInput(roundDatesInput.filter(x => x !== d))}
                           className="text-stone-400 hover:text-stone-850 font-black cursor-pointer ml-0.5"
                         >
                           x
                         </button>
                       </span>
                     ))}
                   </div>
                 </div>
               )}
 
               <div className="flex gap-2 justify-end pt-2">
                 <button
                   type="button"
                   onClick={() => setIsAddingRound(false)}
                   className="px-4 py-2 bg-stone-150 hover:bg-stone-200 text-stone-700 font-semibold rounded-xl"
                 >
                   ยกเลิก
                 </button>
                 <button
                   type="submit"
                   className="px-5 py-2 bg-stone-900 hover:bg-stone-850 text-white font-bold rounded-xl"
                   id="submit-add-round-calendar"
                 >
                   บันทึกสร้างรอบ
                 </button>
               </div>
             </form>
           </div>
         </div>
       )}

            {/* ================= ADD EVENT FORM (ADMIN ONLY) ================= */}
      {isAddingEvent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF9F5] border border-stone-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
            <div className="p-4 bg-white border-b border-stone-200 flex justify-between items-center">
              <h3 className="font-bold text-stone-900 flex items-center gap-1.5 text-xs font-sans">
                <Plus className="w-4 h-4 text-stone-700" />
                เพิ่มกำหนดการหรือจัดสถาบันกิจกรรมใหม่
              </h3>
              <button onClick={() => { setSelectedDraftDates([]); setIsAddingEvent(false); }} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddEventSubmit} className="p-6 space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">ชื่อกำหนดการ :</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น แนะแนวยื่นรับตรงมัณฑนศิลป์"
                  value={eventTitleInput}
                  onChange={(e) => setEventTitleInput(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">รายละเอียดกำหนดการ :</label>
                <textarea
                  required
                  placeholder="เช่น รายละเอียดสไลด์พอร์ต เกณฑ์การนับสัดส่วนแนะแนวห้องเรียนจำแนกงาน"
                  rows={2}
                  value={eventDetailsInput}
                  onChange={(e) => setEventDetailsInput(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">เลือกวันปฏิทินของกำหนดการ :</label>
                
                {/* === INTERACTIVE MULTI-DATE PICKER CALENDAR === */}
                <div className="border border-stone-200 bg-stone-50 p-3 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 text-[10px]">เลือกหลายวันพร้อมกันในเดือน :</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (pickerMonth === 0) {
                            setPickerMonth(11);
                            setPickerYear(pickerYear - 1);
                          } else {
                            setPickerMonth(pickerMonth - 1);
                          }
                        }}
                        className="p-1 hover:bg-stone-200 rounded text-stone-600 transition-colors"
                        title="เดือนก่อนหน้า"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-bold text-stone-700 min-w-[75px] text-center">
                        {MONTHS_TH[pickerMonth]} {pickerYear}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (pickerMonth === 11) {
                            setPickerMonth(0);
                            setPickerYear(pickerYear + 1);
                          } else {
                            setPickerMonth(pickerMonth + 1);
                          }
                        }}
                        className="p-1 hover:bg-stone-200 rounded text-stone-600 transition-colors"
                        title="เดือนถัดไป"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Day labels header */}
                  <div className="grid grid-cols-7 gap-1 text-[9px] text-center font-bold text-stone-500 border-b border-stone-200 pb-1">
                    <div>จ</div>
                    <div>อ</div>
                    <div>พ</div>
                    <div>พฤ</div>
                    <div>ศ</div>
                    <div className="text-amber-700">ส</div>
                    <div className="text-red-700">อา</div>
                  </div>

                  {/* Days grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {getDaysInMonth(pickerYear, pickerMonth).map((day, idx) => {
                      if (day === null) {
                        return <div key={`empty-${idx}`} />;
                      }

                      const dateStr = `${pickerYear}-${String(pickerMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      const isDraftSelected = selectedDraftDates.includes(dateStr);
                      const isAlreadyAdded = eventDatesInput.includes(dateStr);
                      
                      const isWeekend = idx % 7 === 5 || idx % 7 === 6; // index 5 is Saturday, 6 is Sunday when starting on Monday

                      return (
                        <button
                          key={dateStr}
                          type="button"
                          onClick={() => {
                            if (selectedDraftDates.includes(dateStr)) {
                              setSelectedDraftDates(selectedDraftDates.filter(d => d !== dateStr));
                            } else {
                              setSelectedDraftDates([...selectedDraftDates, dateStr]);
                            }
                          }}
                          className={`w-6 h-6 mx-auto rounded-full text-[10px] font-sans font-medium flex items-center justify-center transition-colors relative ${
                            isAlreadyAdded
                              ? 'bg-stone-200 text-stone-400 cursor-not-allowed line-through'
                              : isDraftSelected
                              ? 'bg-amber-600 text-white font-extrabold shadow-xs cursor-pointer'
                              : isWeekend
                              ? 'text-red-700 hover:bg-stone-200 cursor-pointer'
                              : 'text-stone-700 hover:bg-stone-200 cursor-pointer'
                          }`}
                          title={dateStr}
                        >
                          {day}
                          {isAlreadyAdded && (
                            <span className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-green-600 rounded-full" />
                          )}
                          {isDraftSelected && !isAlreadyAdded && (
                            <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-amber-500 rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Shortcuts */}
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[9px] pt-1.5 text-stone-600 border-t border-stone-200">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={selectAllSaturdaysInPickerMonth}
                        className="px-1.5 py-0.5 bg-white border border-stone-200 hover:bg-stone-100 rounded text-stone-700 font-medium cursor-pointer"
                      >
                        + ช็อคคัตเสาร์
                      </button>
                      <button
                        type="button"
                        onClick={selectAllSundaysInPickerMonth}
                        className="px-1.5 py-0.5 bg-white border border-stone-200 hover:bg-stone-100 rounded text-stone-700 font-medium cursor-pointer"
                      >
                        + ช็อคคัตอาทิตย์
                      </button>
                    </div>
                    {selectedDraftDates.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllDrafts}
                        className="text-red-700 font-semibold hover:underline cursor-pointer"
                      >
                        ล้างหมดที่จิ้มไว้
                      </button>
                    )}
                  </div>

                  {/* Add Selected Dates Action BTN */}
                  <button
                    type="button"
                    onClick={() => {
                      const uniqueNewDates = selectedDraftDates.filter(d => !eventDatesInput.includes(d));
                      setEventDatesInput([...eventDatesInput, ...uniqueNewDates].sort());
                      setSelectedDraftDates([]);
                    }}
                    disabled={selectedDraftDates.length === 0}
                    className={`w-full py-2 rounded-xl text-[10px] font-bold text-center flex items-center justify-center gap-1 transition-all ${
                      selectedDraftDates.length > 0
                        ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-sm'
                        : 'bg-stone-100 text-stone-450 cursor-not-allowed border border-stone-200'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    เตรียมเพิ่มกำหนดการที่เลือกพร้อมกัน ({selectedDraftDates.length} วัน)
                  </button>
                </div>
              </div>

              {/* Show selected list */}
              {eventDatesInput.length > 0 && (
                <div className="space-y-1">
                  <span className="font-bold text-stone-600">วันที่อยู่ในกิจกรรมนี้ ({eventDatesInput.length} วัน):</span>
                  <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto p-1.5 bg-stone-50 border border-stone-250 rounded-xl">
                    {eventDatesInput.map(d => (
                      <span key={d} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-stone-100 border border-stone-200 rounded text-stone-800 font-mono text-[9px]">
                        {d}
                        <button 
                          type="button" 
                          onClick={() => setEventDatesInput(eventDatesInput.filter(x => x !== d))}
                          className="text-stone-400 hover:text-stone-850 font-black cursor-pointer ml-0.5"
                        >
                          x
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => { setSelectedDraftDates([]); setIsAddingEvent(false); }}
                  className="px-4 py-2 bg-stone-150 hover:bg-stone-200 text-stone-700 font-semibold rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-850 text-white font-bold rounded-xl"
                  id="submit-add-event"
                >
                  บันทึกปฏิทิน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= ADD HOLIDAY FORM (ADMIN ONLY) ================= */}
      {isAddingHoliday && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF9F5] border border-stone-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
            <div className="p-4 bg-white border-b border-stone-200 flex justify-between items-center">
              <h3 className="font-bold text-stone-900 flex items-center gap-1.5 text-xs font-sans">
                <Plus className="w-4 h-4 text-stone-700" />
                เพิ่มวันหยุดประจำสถาบันใหม่ (ไฮไลท์สีแดง)
              </h3>
              <button onClick={() => { setSelectedDraftDates([]); setIsAddingHoliday(false); }} className="text-stone-400 hover:text-stone-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddHolidaySubmit} className="p-6 space-y-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="font-semibold text-stone-700">ชื่อวันหยุดสถาบัน :</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น หยุดเนื่องในวันมาฆบูชา"
                  value={holidayTitleInput}
                  onChange={(e) => setHolidayTitleInput(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">รายละเอียดเพิ่มเติมวันหยุด :</label>
                <textarea
                  required
                  placeholder="เช่น หยุดงดคลาสสถาปัตย์และ drawing ทุกระดับชั้น"
                  rows={2}
                  value={holidayDetailsInput}
                  onChange={(e) => setHolidayDetailsInput(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-1.5 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700 block">เลือกวันปฏิทินของวันหยุด :</label>
                
                {/* === INTERACTIVE MULTI-DATE PICKER CALENDAR === */}
                <div className="border border-stone-200 bg-stone-50 p-3 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-stone-800 text-[10px]">เลือกหลายวันพร้อมกันในเดือน :</span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          if (pickerMonth === 0) {
                            setPickerMonth(11);
                            setPickerYear(pickerYear - 1);
                          } else {
                            setPickerMonth(pickerMonth - 1);
                          }
                        }}
                        className="p-1 hover:bg-stone-200 rounded text-stone-600 transition-colors"
                        title="เดือนก่อนหน้า"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[10px] font-bold text-stone-700 min-w-[75px] text-center">
                        {MONTHS_TH[pickerMonth]} {pickerYear}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          if (pickerMonth === 11) {
                            setPickerMonth(0);
                            setPickerYear(pickerYear + 1);
                          } else {
                            setPickerMonth(pickerMonth + 1);
                          }
                        }}
                        className="p-1 hover:bg-stone-200 rounded text-stone-600 transition-colors"
                        title="เดือนถัดไป"
                      >
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Day labels header */}
                  <div className="grid grid-cols-7 gap-1 text-[9px] text-center font-bold text-stone-500 border-b border-stone-200 pb-1">
                    <div>จ</div>
                    <div>อ</div>
                    <div>พ</div>
                    <div>พฤ</div>
                    <div>ศ</div>
                    <div className="text-amber-700">ส</div>
                    <div className="text-red-700">อา</div>
                  </div>

                  {/* Days grid */}
                  <div className="grid grid-cols-7 gap-1">
                    {getDaysInMonth(pickerYear, pickerMonth).map((day, idx) => {
                      if (day === null) {
                        return <div key={`empty-${idx}`} />;
                      }

                      const dateStr = `${pickerYear}-${String(pickerMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                      const isDraftSelected = selectedDraftDates.includes(dateStr);
                      const isAlreadyAdded = holidayDatesInput.includes(dateStr);
                      
                      const isWeekend = idx % 7 === 5 || idx % 7 === 6; // index 5 is Saturday, 6 is Sunday when starting on Monday

                      return (
                        <button
                          key={dateStr}
                          type="button"
                          onClick={() => {
                            if (selectedDraftDates.includes(dateStr)) {
                              setSelectedDraftDates(selectedDraftDates.filter(d => d !== dateStr));
                            } else {
                              setSelectedDraftDates([...selectedDraftDates, dateStr]);
                            }
                          }}
                          className={`w-6 h-6 mx-auto rounded-full text-[10px] font-sans font-medium flex items-center justify-center transition-colors relative ${
                            isAlreadyAdded
                              ? 'bg-stone-200 text-stone-400 cursor-not-allowed line-through'
                              : isDraftSelected
                              ? 'bg-amber-600 text-white font-extrabold shadow-xs cursor-pointer'
                              : isWeekend
                              ? 'text-red-700 hover:bg-stone-200 cursor-pointer'
                              : 'text-stone-700 hover:bg-stone-200 cursor-pointer'
                          }`}
                          title={dateStr}
                        >
                          {day}
                          {isAlreadyAdded && (
                            <span className="absolute bottom-0.5 right-0.5 w-1 h-1 bg-green-600 rounded-full" />
                          )}
                          {isDraftSelected && !isAlreadyAdded && (
                            <span className="absolute top-0.5 right-0.5 w-1 h-1 bg-amber-500 rounded-full" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Shortcuts */}
                  <div className="flex flex-wrap items-center justify-between gap-1 text-[9px] pt-1.5 text-stone-600 border-t border-stone-200">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        onClick={selectAllSaturdaysInPickerMonth}
                        className="px-1.5 py-0.5 bg-white border border-stone-200 hover:bg-stone-100 rounded text-stone-700 font-medium cursor-pointer"
                      >
                        + ช็อคคัตเสาร์
                      </button>
                      <button
                        type="button"
                        onClick={selectAllSundaysInPickerMonth}
                        className="px-1.5 py-0.5 bg-white border border-stone-200 hover:bg-stone-100 rounded text-stone-700 font-medium cursor-pointer"
                      >
                        + ช็อคคัตอาทิตย์
                      </button>
                    </div>
                    {selectedDraftDates.length > 0 && (
                      <button
                        type="button"
                        onClick={clearAllDrafts}
                        className="text-red-700 font-semibold hover:underline cursor-pointer"
                      >
                        ล้างหมดที่จิ้มไว้
                      </button>
                    )}
                  </div>

                  {/* Add Selected Dates Action BTN */}
                  <button
                    type="button"
                    onClick={() => {
                      const uniqueNewDates = selectedDraftDates.filter(d => !holidayDatesInput.includes(d));
                      setHolidayDatesInput([...holidayDatesInput, ...uniqueNewDates].sort());
                      setSelectedDraftDates([]);
                    }}
                    disabled={selectedDraftDates.length === 0}
                    className={`w-full py-2 rounded-xl text-[10px] font-bold text-center flex items-center justify-center gap-1 transition-all ${
                      selectedDraftDates.length > 0
                        ? 'bg-amber-600 hover:bg-amber-700 text-white cursor-pointer shadow-sm'
                        : 'bg-stone-100 text-stone-450 cursor-not-allowed border border-stone-200'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    เตรียมเพิ่มวันหยุดที่เลือกพร้อมกัน ({selectedDraftDates.length} วัน)
                  </button>
                </div>
              </div>

              {/* Show selected list */}
              {holidayDatesInput.length > 0 && (
                <div className="space-y-1">
                  <span className="font-bold text-stone-600">วันที่อยู่ในวันหยุดนี้ ({holidayDatesInput.length} วัน):</span>
                  <div className="flex flex-wrap gap-1 max-h-[80px] overflow-y-auto p-1.5 bg-stone-50 border border-stone-250 rounded-xl">
                    {holidayDatesInput.map(d => (
                      <span key={d} className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-stone-100 border border-stone-200 rounded text-stone-850 font-mono text-[9px]">
                        {d}
                        <button 
                          type="button" 
                          onClick={() => setHolidayDatesInput(holidayDatesInput.filter(x => x !== d))}
                          className="text-stone-400 hover:text-stone-850 font-black cursor-pointer ml-0.5"
                        >
                          x
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-2 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => { setSelectedDraftDates([]); setIsAddingHoliday(false); }}
                  className="px-4 py-2 bg-stone-150 hover:bg-stone-200 text-stone-700 font-semibold rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-850 text-white font-bold rounded-xl"
                  id="submit-add-holiday"
                >
                  บันทึกปฏิทินวันหยุด
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
</div>
  );
}
