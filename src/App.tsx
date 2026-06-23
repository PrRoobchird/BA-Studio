/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Users, Calendar as CalendarIcon, FolderHeart, Sparkles, BookOpen, 
  KeyRound, GraduationCap, School, Heart, Check, HelpCircle, Shield, ArrowLeftRight
} from 'lucide-react';
import { Tutor, Student, CourseRound, ScheduleEvent, Holiday, Artwork, Comment } from './types';
import { 
  INITIAL_TUTORS, INITIAL_STUDENTS, INITIAL_ROUNDS, 
  INITIAL_SCHEDULE_EVENTS, INITIAL_HOLIDAYS, INITIAL_ARTWORKS 
} from './initialData';

import Banner from './components/Banner';
import AuthModal from './components/AuthModal';
import StudentManager from './components/StudentManager';
import ScheduleCalendar from './components/ScheduleCalendar';
import PortfolioGallery from './components/PortfolioGallery';
import CourseRegistration from './components/CourseRegistration';

export default function App() {
  // --- DATABASE LOCAL STORAGE PERSISTENCE ENGINE ---
  const [tutors, setTutors] = useState<Tutor[]>(() => {
    const saved = localStorage.getItem('art_studio_tutors');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_TUTORS;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const saved = localStorage.getItem('art_studio_students');
    let loaded: Student[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          loaded = parsed;
        }
      } catch (e) {}
    }
    if (loaded.length === 0) {
      return INITIAL_STUDENTS;
    }
    // Merge any missing INITIAL_STUDENTS by their ID and nickname to safeguard against data loss
    const merged = [...loaded];
    for (const initSt of INITIAL_STUDENTS) {
      const existsId = merged.some(s => s.id === initSt.id);
      const existsName = merged.some(s => s.nickname === initSt.nickname);
      if (!existsId && !existsName) {
        merged.push(initSt);
      }
    }
    return merged;
  });

  const [rounds, setRounds] = useState<CourseRound[]>(() => {
    const saved = localStorage.getItem('art_studio_rounds');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_ROUNDS;
  });

  const [events, setEvents] = useState<ScheduleEvent[]>(() => {
    const saved = localStorage.getItem('art_studio_events');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_SCHEDULE_EVENTS;
  });

  const [holidays, setHolidays] = useState<Holiday[]>(() => {
    const saved = localStorage.getItem('art_studio_holidays');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_HOLIDAYS;
  });

  const [artworks, setArtworks] = useState<Artwork[]>(() => {
    const saved = localStorage.getItem('art_studio_artworks');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      } catch (e) {}
    }
    return INITIAL_ARTWORKS;
  });

  // Active Authenticated user state
  const [currentUser, setCurrentUser] = useState<Tutor | null>(() => {
    const saved = localStorage.getItem('art_studio_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Modal control & Navigation control
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authInitialRegister, setAuthInitialRegister] = useState(false);
  const [activeView, setActiveView] = useState<'dashboard' | 'calendar' | 'attendance' | 'portfolio' | 'reg' | null>('dashboard');
  const [activeStudentId, setActiveStudentId] = useState<string | null>(null);

  // Sync state back to local storage upon modification
  useEffect(() => {
    localStorage.setItem('art_studio_tutors', JSON.stringify(tutors));
  }, [tutors]);

  useEffect(() => {
    localStorage.setItem('art_studio_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('art_studio_rounds', JSON.stringify(rounds));
  }, [rounds]);

  useEffect(() => {
    localStorage.setItem('art_studio_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('art_studio_holidays', JSON.stringify(holidays));
  }, [holidays]);

  useEffect(() => {
    localStorage.setItem('art_studio_artworks', JSON.stringify(artworks));
  }, [artworks]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('art_studio_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('art_studio_current_user');
    }
  }, [currentUser]);

  // One-time automatic cleanup to make sure client browser memory has a fully empty slate
  useEffect(() => {
    const isWiped = localStorage.getItem('art_studio_wiped_fresh_v9');
    if (!isWiped) {
      setStudents([]);
      setRounds([]);
      setArtworks([]);
      setEvents([]);
      setHolidays([]);
      localStorage.setItem('art_studio_students', JSON.stringify([]));
      localStorage.setItem('art_studio_rounds', JSON.stringify([]));
      localStorage.setItem('art_studio_artworks', JSON.stringify([]));
      localStorage.setItem('art_studio_events', JSON.stringify([]));
      localStorage.setItem('art_studio_holidays', JSON.stringify([]));
      localStorage.setItem('art_studio_wiped_fresh_v9', 'true');
    }
  }, []);

  // --- ACTIONS HANDLERS ---

  // Register Tutor (Waiting for approval)
  const handleRegisterTutor = (newTutorInfo: Omit<Tutor, 'id' | 'role' | 'isApproved'>) => {
    const newTutor: Tutor = {
      ...newTutorInfo,
      id: `tutor-${Math.random().toString(36).substring(2, 9)}`,
      role: 'tutor',
      isApproved: false // Requires admin approval!
    };
    setTutors([...tutors, newTutor]);
  };

  // Login Tutor
  const handleLoginTutor = (email: string, pass: string): { success: boolean; error?: string } => {
    // For demo purposes, we accept '12345678' or any pass as success for initial tutors, 
    // but check constraints:
    const found = tutors.find(t => t.email.toLowerCase() === email.toLowerCase());
    if (!found) {
      return { success: false, error: 'ไม่พบเมลผู้ใช้นี้ในฐานข้อมูลทะเบียนพี่ติว' };
    }

    if (pass !== '12345678') {
      return { success: false, error: 'รหัสผ่านในการเข้าใช้งานสถาบันไม่ถูกต้อง (รหัสทดสอบเริ่มต้น: 12345678)' };
    }

    if (!found.isApproved) {
      return { success: false, error: 'บัญชีพี่ติวของคุณอยู่ระหว่างรอการอนุมัติสิทธิ์ (ให้แอดมินเอ็ม m@artstudio.com เข้ามากดเปิดบัญชี)' };
    }

    setCurrentUser(found);
    return { success: true };
  };

  // Logout Tutor
  const handleLogoutTutor = () => {
    setCurrentUser(null);
  };

  // Approve Tutor (Admin only action)
  const handleApproveTutor = (tutorId: string) => {
    setTutors(tutors.map(t => t.id === tutorId ? { ...t, isApproved: true } : t));
  };

  // Add Student (Admin/Tutor action)
  const handleAddStudent = (newStudent: Omit<Student, 'id' | 'coursesEnrolled'>) => {
    const added: Student = {
      ...newStudent,
      id: `student-${Math.random().toString(36).substring(2, 9)}`,
      coursesEnrolled: []
    };
    setStudents([...students, added]);
  };

  // Update Student (Admin/Tutor action)
  const handleUpdateStudent = (studentId: string, updatedFields: Partial<Omit<Student, 'id' | 'coursesEnrolled'>>) => {
    setStudents(prevStudents => prevStudents.map(student => {
      if (student.id !== studentId) return student;
      return {
        ...student,
        ...updatedFields
      };
    }));
  };

  // Update/Add Course session enrollment for a student
  const handleUpdateStudentEnrollment = (
    studentId: string, 
    enrollment: Omit<Student['coursesEnrolled'][0], 'attendance'> & { 
      attendance?: Student['coursesEnrolled'][0]['attendance'];
      attendanceSunday?: Student['coursesEnrolled'][0]['attendanceSunday'];
    },
    oldRoundId?: string
  ) => {
    setStudents(prevStudents => prevStudents.map(student => {
      if (student.id !== studentId) return student;

      let updatedEnrollments = [...student.coursesEnrolled];
      let preservedAttendance: Student['coursesEnrolled'][0]['attendance'] | undefined;
      let preservedAttendanceSunday: Student['coursesEnrolled'][0]['attendanceSunday'] | undefined;

      // If we are changing from an old round ID to a new round ID,
      // let's preserve the attendance if possible or filter out the old one.
      if (oldRoundId && oldRoundId !== enrollment.roundId) {
        const oldEnroll = updatedEnrollments.find(e => e.roundId === oldRoundId);
        if (oldEnroll) {
          preservedAttendance = oldEnroll.attendance;
          preservedAttendanceSunday = oldEnroll.attendanceSunday;
        }
        updatedEnrollments = updatedEnrollments.filter(e => e.roundId !== oldRoundId);
      } else {
        const existingEnroll = updatedEnrollments.find(e => e.roundId === enrollment.roundId);
        if (existingEnroll) {
          preservedAttendance = existingEnroll.attendance;
          preservedAttendanceSunday = existingEnroll.attendanceSunday;
        }
      }

      const absoluteEnrollment = {
        ...enrollment,
        attendance: enrollment.attendance || preservedAttendance || Array(8).fill(null),
        attendanceSunday: enrollment.attendanceSunday || preservedAttendanceSunday || Array(8).fill(null)
      } as Student['coursesEnrolled'][0];

      const existingIdx = updatedEnrollments.findIndex(e => e.roundId === enrollment.roundId);
      if (existingIdx >= 0) {
        updatedEnrollments[existingIdx] = absoluteEnrollment;
      } else {
        updatedEnrollments.push(absoluteEnrollment);
      }

      return {
        ...student,
        coursesEnrolled: updatedEnrollments
      };
    }));
  };

  // Delete Course session enrollment for a student
  const handleDeleteStudentEnrollment = (studentId: string, roundId: string) => {
    setStudents(prevStudents => prevStudents.map(student => {
      if (student.id !== studentId) return student;
      return {
        ...student,
        coursesEnrolled: student.coursesEnrolled.filter(e => e.roundId !== roundId)
      };
    }));
  };

  // Update Attendance period mark
  const handleUpdateStudentAttendance = (
    studentId: string, 
    roundId: string, 
    periodIndex: number, 
    status: 'เข้า' | 'สาย' | 'ขาด' | null,
    day?: 'เสาร์' | 'อาทิตย์'
  ) => {
    setStudents(prevStudents => prevStudents.map(student => {
      if (student.id !== studentId) return student;

      const updatedEnrollments = student.coursesEnrolled.map(enroll => {
        if (enroll.roundId !== roundId) return enroll;

        const isBoth = enroll.registrationDays.includes('เสาร์') && enroll.registrationDays.includes('อาทิตย์');
        if (isBoth && day === 'อาทิตย์') {
          const updatedSunday = enroll.attendanceSunday ? [...enroll.attendanceSunday] : Array(8).fill(null);
          updatedSunday[periodIndex] = status;
          return {
            ...enroll,
            attendanceSunday: updatedSunday
          };
        } else {
          const updatedAttendance = [...enroll.attendance];
          updatedAttendance[periodIndex] = status;
          return {
            ...enroll,
            attendance: updatedAttendance
          };
        }
      });

      return {
        ...student,
        coursesEnrolled: updatedEnrollments
      };
    }));
  };

  // Custom sorts / Move student orders
  const handleReorderStudents = (reordered: Student[]) => {
    setStudents(reordered);
  };

  // Create Course Round
  const handleAddRound = (newRound: Omit<CourseRound, 'id'>) => {
    const created: CourseRound = {
      ...newRound,
      id: `round-${Math.random().toString(36).substring(2, 9)}`
    };
    setRounds([...rounds, created]);
  };

  // Create Event Calendar
  const handleAddEvent = (newEvent: Omit<ScheduleEvent, 'id' | 'attendees'>) => {
    const created: ScheduleEvent = {
      ...newEvent,
      id: `event-${Math.random().toString(36).substring(2, 9)}`,
      attendees: {}
    };
    setEvents([...events, created]);
  };

  // Toggle attending event status
  const handleToggleEventAttendance = (eventId: string, email: string, status: 'join' | 'leave') => {
    setEvents(events.map(ev => {
      if (ev.id !== eventId) return ev;
      return {
        ...ev,
        attendees: {
          ...ev.attendees,
          [email]: status
        }
      };
    }));
  };

  // Create Holiday
  const handleAddHoliday = (newHoliday: Omit<Holiday, 'id'>) => {
    const created: Holiday = {
      ...newHoliday,
      id: `holiday-${Math.random().toString(36).substring(2, 9)}`
    };
    setHolidays([...holidays, created]);
  };

  // Add Portfolio item
  const handleAddArtwork = (newArt: Omit<Artwork, 'id' | 'likes' | 'comments' | 'createdAt'>) => {
    const created: Artwork = {
      ...newArt,
      id: `art-${Math.random().toString(36).substring(2, 9)}`,
      likes: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    setArtworks([created, ...artworks]);
  };

  // Delete Portfolio item
  const handleDeleteArtwork = (artId: string) => {
    setArtworks(artworks.filter(a => a.id !== artId));
  };

  // Add Comment to artwork (Personal detail or Public folder)
  const handleAddComment = (artId: string, name: string, role: Comment['authorRole'], content: string, isPrivate: boolean) => {
    const newComment: Comment = {
      id: `comment-${Math.random().toString(36).substring(2, 9)}`,
      authorName: name,
      authorRole: role,
      content,
      createdAt: new Date().toISOString(),
      isPrivate
    };

    setArtworks(artworks.map(art => {
      if (art.id !== artId) return art;
      return {
        ...art,
        comments: [...art.comments, newComment]
      };
    }));
  };

  // Toggle Like artwork (Public panel)
  const handleToggleLike = (artId: string, userKey: string) => {
    setArtworks(artworks.map(art => {
      if (art.id !== artId) return art;
      
      const exists = art.likes.includes(userKey);
      const newLikes = exists 
        ? art.likes.filter(name => name !== userKey)
        : [...art.likes, userKey];

      return {
        ...art,
        likes: newLikes
      };
    }));
  };

  // Easy simulation selector for demo ease
  const handleQuickRoleSwap = (roleType: 'guest' | 'tutor' | 'admin') => {
    if (roleType === 'guest') {
      setCurrentUser(null);
    } else if (roleType === 'tutor') {
      const pie = tutors.find(t => t.id === 'tutor-02') || tutors[1];
      setCurrentUser(pie || null);
    } else {
      const prem = tutors.find(t => t.id === 'tutor-01') || tutors[0];
      setCurrentUser(prem || null);
    }
  };

  // Wipe students, rounds, artworks, events, and holidays completely
  const handleWipeAllData = () => {
    setStudents([]);
    setRounds([]);
    setArtworks([]);
    setEvents([]);
    setHolidays([]);
    localStorage.setItem('art_studio_students', JSON.stringify([]));
    localStorage.setItem('art_studio_rounds', JSON.stringify([]));
    localStorage.setItem('art_studio_artworks', JSON.stringify([]));
    localStorage.setItem('art_studio_events', JSON.stringify([]));
    localStorage.setItem('art_studio_holidays', JSON.stringify([]));
  };


  // --- STATS COMPUTATIONS (กรอบที่ 1) ---
  const totalStudentsCount = students.length;

  // Group by curriculum counts
  const curriculums = ['สถาปัตย์', 'ออกแบบภายใน', 'นิเทศศิลป์', 'แฟชั่น', 'ดิจิตอลอ๊าท'] as const;
  const curriculumCounts = curriculums.map(c => ({
    name: c,
    count: students.filter(s => s.primaryCurriculum === c).length
  }));

  // Group by Cohorts count
  const cohorts = ['DEK70', 'DEK71', 'DEK72', 'DEK73', 'DEK74', 'DEK75'] as const;
  const cohortCounts = cohorts.map(coh => ({
    name: coh,
    count: students.filter(s => s.cohort === coh).length
  }));

  // Active round range label for Card 2
  const getActiveRoundInfo = () => {
    const d = new Date();
    const todayStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const today = new Date(todayStr);
    let matched = rounds.find(r => today >= new Date(r.dates[0]) && today <= new Date(r.dates[r.dates.length - 1]));
    let label = 'รอบเรียนปัจจุบัน';
    
    if (!matched) {
      // Find closest next
      const sorted = [...rounds].sort((a,b) => a.dates[0].localeCompare(b.dates[0]));
      matched = sorted.find(r => new Date(r.dates[0]) > today);
      label = 'รอบเรียนถัดไป';
    }

    if (!matched) {
      matched = rounds[1] || rounds[0];
    }

    return { round: matched, statusText: label };
  };

  const currentRoundState = getActiveRoundInfo();

  return (
    <div className="min-h-screen bg-brand-sand text-brand-dark selection:bg-brand-gold/20 selection:text-brand-dark pb-16 flex flex-col justify-between font-sans" id="app-viewport">
      
      {/* Dynamic Bypass Header for interactive review */}
      <div className="bg-brand-dark text-stone-300 py-1.5 px-6 font-mono text-[10px] flex flex-wrap gap-3 items-center justify-between border-b border-zinc-800" id="quick-sim-bar">
        <div className="flex items-center gap-1.5">
          <Shield className="w-3.5 h-3.5 text-brand-gold animate-pulse" />
          <span className="font-bold tracking-wider text-stone-200 uppercase">Simulated Bypass Engine :</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => handleQuickRoleSwap('guest')}
            className={`px-3 py-1 text-[9px] font-extrabold uppercase rounded-none cursor-pointer transition-sleek border ${
              !currentUser 
                ? 'bg-brand-gold text-white border-brand-gold' 
                : 'bg-transparent border-zinc-700 hover:border-stone-400 text-stone-300'
            }`}
          >
            ผู้เยี่ยมชม / นักเรียนทั่วไป
          </button>
          <button 
            onClick={() => handleQuickRoleSwap('tutor')}
            className={`px-3 py-1 text-[9px] font-extrabold uppercase rounded-none cursor-pointer transition-sleek border ${
              currentUser?.role === 'tutor' 
                ? 'bg-brand-gold text-white border-brand-gold' 
                : 'bg-transparent border-zinc-700 hover:border-stone-400 text-stone-300'
            }`}
          >
            พี่พาย (Tutor)
          </button>
          <button 
            onClick={() => handleQuickRoleSwap('admin')}
            className={`px-3 py-1 text-[9px] font-extrabold uppercase rounded-none cursor-pointer transition-sleek border ${
              currentUser?.role === 'admin' 
                ? 'bg-brand-gold text-white border-brand-gold' 
                : 'bg-transparent border-zinc-700 hover:border-stone-400 text-stone-300'
            }`}
          >
            พี่เอ็ม (Admin)
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 w-full pt-6 space-y-6">
        
        {/* TOPMOST SLIDING BILLBOARD ANNOUNCEMENTS */}
        <Banner />

        {/* HEADER BAR AND AUTH LOGIN POPUP PORTAL */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 px-6 py-4 bg-white border border-brand-border rounded-none shadow-xs" id="main-header">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-brand-dark flex items-center justify-center text-white text-lg font-black font-display tracking-wider">
              BTB
            </div>
            <div>
              <span className="text-xs md:text-sm uppercase tracking-widest font-display text-brand-gold font-extrabold block">Born to be Art</span>
              <h1 className="text-[11px] md:text-xs font-semibold tracking-tight text-[#4C4C4C] font-display mt-0.5">
                ระบบบันทึกข้อมูลนักเรียนและติดตามพัฒนาการ
              </h1>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto">
            {currentUser ? (
              <button
                onClick={() => {
                  setAuthInitialRegister(false);
                  setIsAuthOpen(true);
                }}
                className="flex items-center justify-center gap-2 px-5 py-2 bg-white border border-brand-dark text-brand-dark hover:bg-brand-dark hover:text-white text-xs font-semibold uppercase tracking-wider transition-sleek focus:outline-none rounded-none font-display shrink-0 w-full sm:w-auto"
                id="register-login-header-button"
              >
                <KeyRound className="w-3.5 h-3.5" />
                <span>แผงควบคุมหลักแอดมิน</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => {
                    setAuthInitialRegister(false);
                    setIsAuthOpen(true);
                  }}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-brand-dark text-brand-dark hover:bg-brand-dark hover:text-white text-xs font-bold uppercase tracking-wider transition-sleek focus:outline-none rounded-none font-display shrink-0 w-full sm:w-auto cursor-pointer"
                  id="login-header-button"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>เข้าสู่ระบบพี่ติวเตอร์</span>
                </button>
                <button
                  onClick={() => {
                    setAuthInitialRegister(true);
                    setIsAuthOpen(true);
                  }}
                  className="flex items-center justify-center gap-2 px-5 py-2.5 bg-brand-dark text-white hover:bg-brand-gold border border-brand-dark hover:border-brand-gold text-xs font-bold uppercase tracking-wider transition-sleek focus:outline-none rounded-none font-display shrink-0 w-full sm:w-auto shadow-sm cursor-pointer"
                  id="register-header-button"
                >
                  <GraduationCap className="w-4 h-4" />
                  <span>ลงทะเบียนพี่ติวใหม่</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* THE 4 HORIZONTAL SUMMARY CARDS SPREAD (กรอบสรุปข้อมูล 4 กรอบเรียงเป็นแนวนอน) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" id="the-four-summary-grids">
          
          {/* CARD 1: STUDENT STATISTICS & TABLES */}
          <div 
            onClick={() => {
              setActiveStudentId(null);
              setActiveView('dashboard'); // Triggers list
              setTimeout(() => {
                const element = document.getElementById('student-manager-root');
                element?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={`border cursor-pointer transition-sleek p-5 h-40 flex flex-col justify-between rounded-none group ${
              activeView === 'dashboard' && !activeStudentId
                ? 'bg-white border-brand-gold ring-1 ring-brand-gold shadow-md' 
                : 'bg-white border-brand-border hover:border-brand-gold shadow-xs'
            }`}
            id="horizontal-card-1"
          >
            <div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-brand-gold uppercase tracking-wider font-display">
                  จำนวนนักเรียนทั้งหมด
                </span>
                <Users className="w-4 h-4 text-brand-gold" />
              </div>
              <div className="text-4xl font-light text-brand-dark font-display mt-1.5 leading-none tracking-tight">
                {totalStudentsCount}
              </div>
            </div>

            <div className="mt-auto text-[10px] text-zinc-500 font-sans pt-1 border-t border-stone-100">
              <div className="flex flex-col gap-1">
                <div className="flex justify-between items-center">
                  <span>หลักสูตรหลัก:</span>
                  <span className="font-semibold text-brand-dark font-mono flex gap-x-1">
                    {curriculumCounts.slice(0, 2).map((cc, i) => {
                      let displayName: string = cc.name;
                      if (cc.name === 'ออกแบบภายใน') displayName = 'ภายใน';
                      return (
                        <span key={cc.name} className="whitespace-nowrap">
                          {displayName} {cc.count}{i < 1 ? " |" : ""}
                        </span>
                      );
                    })}
                  </span>
                </div>
                <div className="flex justify-end">
                  <span className="font-semibold text-brand-dark font-mono flex gap-x-1">
                    {curriculumCounts.slice(2).map((cc, i) => {
                      let displayName: string = cc.name;
                      if (cc.name === 'นิเทศศิลป์') displayName = 'นิเทศ';
                      if (cc.name === 'ดิจิตอลอ๊าท') displayName = 'ดิจิตอล';
                      return (
                        <span key={cc.name} className="whitespace-nowrap">
                          {displayName} {cc.count}{i < 2 ? " |" : ""}
                        </span>
                      );
                    })}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* CARD 2: COURSE ROUNDS &Attendance CALENDAR */}
          <div 
            onClick={() => {
              setActiveView('calendar');
              setTimeout(() => {
                const element = document.getElementById('schedule-calendar-root');
                element?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={`border cursor-pointer transition-sleek p-5 h-40 flex flex-col justify-between rounded-none ${
              activeView === 'calendar' || activeView === 'attendance'
                ? 'bg-white border-brand-gold ring-1 ring-brand-gold shadow-md' 
                : 'bg-white border-brand-border hover:border-brand-gold shadow-xs'
            }`}
            id="horizontal-card-2"
          >
            <div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-brand-gold uppercase tracking-wider font-display">
                  {currentRoundState.statusText}
                </span>
                <CalendarIcon className="w-4 h-4 text-brand-gold" />
              </div>

              {currentRoundState.round ? (
                <div className="text-3xl font-light text-brand-dark font-display mt-2 tracking-tight">
                  {currentRoundState.round.name}
                </div>
              ) : (
                <p className="text-xs text-stone-400 mt-2">ไม่มีข้อมูลรอบเรียนขณะนี้</p>
              )}
            </div>

            <div className="mt-auto">
              {currentRoundState.round ? (
                <>
                  <p className="text-[10px] text-zinc-500 font-mono">
                    {currentRoundState.round.dates[0]} - {currentRoundState.round.dates[currentRoundState.round.dates.length - 1]}
                  </p>
                  <div className="w-full bg-[#F0EEEB] h-1.5 mt-1.5 rounded-full overflow-hidden">
                    <div className="bg-brand-gold h-full w-2/3"></div>
                  </div>
                </>
              ) : null}
            </div>
          </div>

          {/* CARD 3: PUBLIC PORTFOLIO ALBUM */}
          <div 
            onClick={() => {
              setActiveView('portfolio');
              setTimeout(() => {
                const element = document.getElementById('portfolio-gallery-container');
                element?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={`border cursor-pointer transition-sleek p-5 h-40 flex flex-col justify-between rounded-none ${
              activeView === 'portfolio'
                ? 'bg-white border-brand-gold ring-1 ring-brand-gold shadow-md' 
                : 'bg-white border-brand-border hover:border-brand-gold shadow-xs'
            }`}
            id="horizontal-card-3"
          >
            <div>
              <div className="flex justify-between items-center">
                <span className="text-[11px] font-bold text-brand-gold uppercase tracking-wider font-display">
                  แฟ้มรวมผลงานสากล
                </span>
                <FolderHeart className="w-4 h-4 text-brand-gold" />
              </div>
              <div className="text-2xl font-light font-display mt-2 text-brand-dark tracking-tight">
                {artworks.length} ชิ้นงานศิลปะ
              </div>
            </div>

            <div className="mt-auto flex justify-between items-center">
              <span className="text-[10px] text-zinc-400 font-sans">มีคอมเม้นรอบติวภาพ</span>
              <div className="flex -space-x-1.5">
                <div className="w-6 h-6 rounded-full bg-brand-dark text-white border-2 border-white flex items-center justify-center text-[8px] font-bold">ส</div>
                <div className="w-6 h-6 rounded-full bg-brand-gold text-white border-2 border-white flex items-center justify-center text-[8px] font-bold">น</div>
                <div className="w-6 h-6 rounded-full bg-brand-secondary text-stone-900 border-2 border-white flex items-center justify-center text-[8px] font-bold">ด</div>
              </div>
            </div>
          </div>

          {/* CARD 4: COURSE OFFERS & PROSPECTUS */}
          <div 
            onClick={() => {
              setActiveView('reg');
              setTimeout(() => {
                const element = document.getElementById('course-registration-container');
                element?.scrollIntoView({ behavior: 'smooth' });
              }, 100);
            }}
            className={`border cursor-pointer transition-sleek p-5 h-40 flex flex-col justify-center items-center text-center rounded-none select-none ${
              activeView === 'reg'
                ? 'bg-white border-brand-gold ring-1 ring-brand-gold shadow-inner' 
                : 'bg-brand-lightbg border-dashed border-brand-gold hover:border-brand-dark shadow-xs'
            }`}
            id="horizontal-card-4"
          >
            <div className="text-xs uppercase tracking-widest font-extrabold text-brand-dark font-display">
              สมัครเรียน / ต่อคอร์ส
            </div>
            <div className="text-[10px] font-bold text-brand-gold uppercase tracking-wider mt-2 bg-white px-2.5 py-1 border border-brand-border shadow-xs">
              COMING SOON
            </div>
          </div>

        </div>

        {/* WORKSPACE CENTRAL SWITCHABLE MODULE FRAMER */}
        <div className="pt-4" id="main-central-workspace">
          
          {activeView === 'dashboard' && (
            <StudentManager 
              students={students}
              onAddStudent={handleAddStudent}
              onUpdateStudent={handleUpdateStudent}
              onUpdateStudentEnrollment={handleUpdateStudentEnrollment}
              onDeleteStudentEnrollment={handleDeleteStudentEnrollment}
              artworks={artworks}
              onAddArtwork={handleAddArtwork}
              onDeleteArtwork={handleDeleteArtwork}
              onAddComment={handleAddComment}
              allRounds={rounds}
              currentUser={currentUser}
              activeStudentId={activeStudentId}
              setActiveStudentId={setActiveStudentId}
              onUpdateStudentAttendance={handleUpdateStudentAttendance}
            />
          )}

          {(activeView === 'calendar' || activeView === 'attendance') && (
            <ScheduleCalendar
              students={students}
              onUpdateStudentAttendance={handleUpdateStudentAttendance}
              onReorderStudents={handleReorderStudents}
              allRounds={rounds}
              onAddRound={handleAddRound}
              allEvents={events}
              onAddEvent={handleAddEvent}
              onToggleEventAttendance={handleToggleEventAttendance}
              allHolidays={holidays}
              onAddHoliday={handleAddHoliday}
              currentUser={currentUser}
              activeView={activeView}
              setActiveView={setActiveView}
            />
          )}

          {activeView === 'portfolio' && (
            <PortfolioGallery 
              artworks={artworks}
              onToggleLike={handleToggleLike}
              onAddComment={handleAddComment}
              currentUser={currentUser}
            />
          )}

          {activeView === 'reg' && (
            <CourseRegistration />
          )}

        </div>

      </div>

      {/* FOOTER LOGO */}
      <footer className="mt-20 px-8 py-5 bg-brand-dark text-[#8E8E8E] flex flex-col sm:flex-row justify-between items-center shrink-0 border-t border-brand-dark" id="app-footer">
        <div className="text-[10px] uppercase tracking-widest font-display">© 2026 Born to be Art - Student & Portfolio System</div>
        <div className="flex space-x-6 text-[10px] uppercase tracking-widest mt-2 sm:mt-0 font-display">
          <span>Admin Approved</span>
          <span className="text-white">Tutor Mode Active</span>
        </div>
      </footer>

      {/* MASTER AUTHMODAL COMPONENT REGISTER/LOGIN TUTORS */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onRegister={handleRegisterTutor}
        onLogin={handleLoginTutor}
        currentUser={currentUser}
        onLogout={handleLogoutTutor}
        pendingApprovalTutors={tutors.filter(t => !t.isApproved)}
        onApproveTutor={handleApproveTutor}
        allTutors={tutors}
        initialRegisterMode={authInitialRegister}
      />

    </div>
  );
}

