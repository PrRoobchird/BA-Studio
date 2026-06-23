/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Users, Plus, Search, MapPin, School, BookOpen, Calendar, 
  Upload, FolderHeart, MessageSquare, ArrowLeftRight, Heart, Trash2, X, PlusCircle, Check, Edit2
} from 'lucide-react';
import { Student, Tutor, Artwork, Comment, CourseRound, StudentRoundEnrollment } from '../types';

interface StudentManagerProps {
  students: Student[];
  onAddStudent: (student: Omit<Student, 'id' | 'coursesEnrolled'>) => void;
  onUpdateStudent: (studentId: string, updatedFields: Partial<Omit<Student, 'id' | 'coursesEnrolled'>>) => void;
  onUpdateStudentEnrollment: (studentId: string, enrollment: StudentRoundEnrollment, oldRoundId?: string) => void;
  onDeleteStudentEnrollment: (studentId: string, roundId: string) => void;
  artworks: Artwork[];
  onAddArtwork: (artwork: Omit<Artwork, 'id' | 'likes' | 'comments' | 'createdAt'>) => void;
  onDeleteArtwork: (artworkId: string) => void;
  onAddComment: (artworkId: string, authorName: string, authorRole: 'tutor' | 'admin' | 'student', content: string, isPrivate: boolean) => void;
  allRounds: CourseRound[];
  currentUser: Tutor | null;
  activeStudentId: string | null;
  setActiveStudentId: (id: string | null) => void;
  onUpdateStudentAttendance?: (
    studentId: string, 
    roundId: string, 
    periodIndex: number, 
    status: 'เข้า' | 'สาย' | 'ขาด' | null,
    day?: 'เสาร์' | 'อาทิตย์'
  ) => void;
}

export default function StudentManager({
  students,
  onAddStudent,
  onUpdateStudent,
  onUpdateStudentEnrollment,
  onDeleteStudentEnrollment,
  artworks,
  onAddArtwork,
  onDeleteArtwork,
  onAddComment,
  allRounds,
  currentUser,
  activeStudentId,
  setActiveStudentId,
  onUpdateStudentAttendance
}: StudentManagerProps) {
  
  const [activeTab, setActiveTab] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท'>('สถาปัตย์');
  const [isAddingStudent, setIsAddingStudent] = useState(false);
  const [isAddingEnrollment, setIsAddingEnrollment] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Create Student Form
  const [nickName, setNickname] = useState('');
  const [fullName, setFullName] = useState('');
  const [cohort, setCohort] = useState<'DEK70' | 'DEK71' | 'DEK72' | 'DEK73' | 'DEK74' | 'DEK75'>('DEK70');
  const [school, setSchool] = useState('');
  const [province, setProvince] = useState('');
  const [primaryCurriculum, setPrimaryCurriculum] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท'>('สถาปัตย์');

  // Single Student Round Enrollment form items
  const [selectedRoundId, setSelectedRoundId] = useState(allRounds[0]?.id || '');
  const [enrollCurriculum, setEnrollCurriculum] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท'>('สถาปัตย์');
  const [enrollDays, setEnrollDays] = useState<('เสาร์' | 'อาทิตย์')[]>(['เสาร์']);

  // Editing Course Round state items
  const [editingEnrollIndex, setEditingEnrollIndex] = useState<number | null>(null);
  const [editingRoundId, setEditingRoundId] = useState('');
  const [editingCurriculum, setEditingCurriculum] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท'>('สถาปัตย์');
  const [editingEnrollDays, setEditingEnrollDays] = useState<('เสาร์' | 'อาทิตย์')[]>([]);

  // Editing Student Profile state items
  const [isEditingStudent, setIsEditingStudent] = useState(false);
  const [editedNickname, setEditedNickname] = useState('');
  const [editedFullName, setEditedFullName] = useState('');
  const [editedCohort, setEditedCohort] = useState<'DEK70' | 'DEK71' | 'DEK72' | 'DEK73' | 'DEK74' | 'DEK75'>('DEK70');
  const [editedSchool, setEditedSchool] = useState('');
  const [editedProvince, setEditedProvince] = useState('');
  const [editedPrimaryCurriculum, setEditedPrimaryCurriculum] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท'>('สถาปัตย์');
  
  // Artwork comment details
  const [chosenArtwork, setChosenArtwork] = useState<Artwork | null>(null);
  const [newCommentText, setNewCommentText] = useState('');
  
  // File upload state
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadCategory, setUploadCategory] = useState<'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท' | 'ดรออิ้ง'>('สถาปัตย์');
  const [uploadSubCategory, setUploadSubCategory] = useState('');
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  // Sub-categories list helper
  const subCategoryOptions: { [key: string]: string[] } = {
    'สถาปัตย์': ['Perspective', 'Delineation', 'Sketch Design', 'Diagram Design', 'สถาปัตย์อื่นๆ'],
    'ออกแบบภายใน': ['ห้องนอน', 'ห้องนั่งเล่น', 'ร้านอาหาร', 'ร้านค้า', 'ออกแบบภายในอื่นๆ'],
    'นิเทศศิลป์': ['การลดทอนภาพ', 'Typo', 'Poster', 'Illustration', 'Branding', 'นิเทศศิลป์อื่นๆ'],
    'แฟชั่น': ['แฟชั่น 1', 'แฟชั่น 2', 'แฟชั่นอื่นๆ'],
    'ดิจิตอลอ๊าท': ['Character Design', 'Illustration', 'Digital Painting', 'ดิจิตอลอ๊าทอื่นๆ'],
    'ดรออิ้ง': ['หุ่นเรขาคณิต', 'วัตถุผิวด้าน', 'วัตถุผิวกึ่งด้านกึ่งมัน', 'วัตถุผิวมันวาว', 'วัตถุโปร่งใส', 'วันถุอื่นๆ', 'ผ้าและกระดาษ', 'มือ', 'ใบหน้าคน', 'ดรออิ้งอื่นๆ']
  };

  // Automatically initialize sub-category when category alters
  const handleCategoryChange = (cat: 'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท' | 'ดรออิ้ง') => {
    setUploadCategory(cat);
    setUploadSubCategory(subCategoryOptions[cat][0]);
  };

  // Classroom automated assignment:
  // "หากเลือกหลักสูตร สถาปัตย์ จะเลือกเป็นห้องสถาปัตย์ และหากเลือกหลักสูตร ออกแบบภายใน นิเทศศิลป์ แฟชั่น หรือดิจิตอลอ๊าท จะเลือกเป็นห้องมัณฑนศิลป์"
  const getAutoClassroom = (curr: 'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท'): 'ห้องสถาปัตย์' | 'ห้องมัณฑนศิลป์' => {
    return curr === 'สถาปัตย์' ? 'ห้องสถาปัตย์' : 'ห้องมัณฑนศิลป์';
  };

  const currentStudent = students.find(s => s.id === activeStudentId);

  // Filter students based on current tab and search query
  const filteredStudents = students.filter(s => {
    const matchesTab = s.primaryCurriculum === activeTab;
    const matchesSearch = s.nickname.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          s.school.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickName || !fullName || !school || !province) return;

    onAddStudent({
      nickname: nickName,
      fullName,
      cohort,
      school,
      province,
      primaryCurriculum
    });

    // Reset Form
    setNickname('');
    setFullName('');
    setSchool('');
    setProvince('');
    setIsAddingStudent(false);
  };

  const handleCreateEnrollment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentId) return;

    onUpdateStudentEnrollment(activeStudentId, {
      roundId: selectedRoundId,
      curriculum: enrollCurriculum,
      registrationDays: enrollDays,
      classroom: getAutoClassroom(enrollCurriculum),
      attendance: Array(8).fill(null), // 8 empty slots for Saturday / first day
      attendanceSunday: Array(8).fill(null) // 8 empty slots for Sunday if registered on both
    });

    setIsAddingEnrollment(false);
  };

  const handleEnrollDayToggle = (day: 'เสาร์' | 'อาทิตย์') => {
    if (enrollDays.includes(day)) {
      if (enrollDays.length > 1) {
        setEnrollDays(enrollDays.filter(d => d !== day));
      }
    } else {
      setEnrollDays([...enrollDays, day]);
    }
  };

  const handleEditEnrollDayToggle = (day: 'เสาร์' | 'อาทิตย์') => {
    if (editingEnrollDays.includes(day)) {
      if (editingEnrollDays.length > 1) {
        setEditingEnrollDays(editingEnrollDays.filter(d => d !== day));
      }
    } else {
      setEditingEnrollDays([...editingEnrollDays, day]);
    }
  };

  const handleSaveEditedEnrollment = (e: React.FormEvent, index: number, oldRoundId: string) => {
    e.preventDefault();
    if (!activeStudentId || !currentStudent) return;

    onUpdateStudentEnrollment(
      activeStudentId,
      {
        roundId: editingRoundId,
        curriculum: editingCurriculum,
        registrationDays: editingEnrollDays,
        classroom: getAutoClassroom(editingCurriculum),
        attendance: currentStudent.coursesEnrolled[index]?.attendance || Array(8).fill(null),
        attendanceSunday: currentStudent.coursesEnrolled[index]?.attendanceSunday || Array(8).fill(null)
      },
      oldRoundId
    );

    setEditingEnrollIndex(null);
  };

  const handleStartEditingStudent = () => {
    if (!currentStudent) return;
    setEditedNickname(currentStudent.nickname);
    setEditedFullName(currentStudent.fullName);
    setEditedCohort(currentStudent.cohort);
    setEditedSchool(currentStudent.school);
    setEditedProvince(currentStudent.province);
    setEditedPrimaryCurriculum(currentStudent.primaryCurriculum);
    setIsEditingStudent(true);
  };

  const handleSaveStudentProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentId) return;
    onUpdateStudent(activeStudentId, {
      nickname: editedNickname,
      fullName: editedFullName,
      cohort: editedCohort,
      school: editedSchool,
      province: editedProvince,
      primaryCurriculum: editedPrimaryCurriculum
    });
    setIsEditingStudent(false);
  };

  // Drag and drop events for file uploading
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file: File) => {
    // Generate simple client image preview using Unsplash fallback based on topic for premium looks
    // But allow local FileReader for real custom upload demonstration!
    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleUploadArtworkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeStudentId || !currentStudent) return;

    // Use previewUrl or fallback Unsplash
    let finalImageUrl = previewUrl;
    if (!finalImageUrl) {
      finalImageUrl = `https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800&auto=format&fit=crop&q=80&sig=${Math.floor(Math.random() * 100)}`;
    }

    onAddArtwork({
      studentId: activeStudentId,
      studentNickname: currentStudent.nickname,
      category: uploadCategory,
      subCategory: uploadSubCategory || subCategoryOptions[uploadCategory][0],
      imageUrl: finalImageUrl
    });

    // Reset Panel
    setPreviewUrl(null);
    setUploadSubCategory('');
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chosenArtwork || !newCommentText.trim() || !currentUser) return;

    onAddComment(
      chosenArtwork.id, 
      currentUser.nickname, 
      currentUser.role, 
      newCommentText,
      true // Private comments on student persona profiles! "โดยจะเห็นเฉพาะเจ้าของผลงาน"
    );

    // Refresh modal local state
    const updatedCol = artworks.find(a => a.id === chosenArtwork.id);
    if (updatedCol) {
      setChosenArtwork({
        ...updatedCol,
        comments: [...updatedCol.comments, {
          id: Math.random().toString(),
          authorName: currentUser.nickname,
          authorRole: currentUser.role,
          content: newCommentText,
          createdAt: new Date().toISOString(),
          isPrivate: true
        }]
      });
    }

    setNewCommentText('');
  };

  // Get student's artworks
  const studentArtworks = artworks.filter(art => art.studentId === activeStudentId);

  // Group student works by subCategory
  const uploadedCategories = Array.from(new Set(studentArtworks.map(a => a.category)));

  return (
    <div className="space-y-6" id="student-manager-root">
      
      {!activeStudentId ? (
        /* =================== STUDENT LISTING SCREEN =================== */
        <div className="bg-white border border-brand-border rounded-none overflow-hidden shadow-xs">
          {/* Header Bar */}
          <div className="p-6 bg-brand-beige border-b border-brand-border flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-brand-dark font-display tracking-tight flex items-center gap-2">
                <Users className="w-4.5 h-4.5 text-brand-gold" />
                ฐานข้อมูลทะเบียนนักเรียนรายบุคคล
              </h2>
              <p className="text-xs text-zinc-500 font-sans mt-0.5">
                เลือกหลักสูตรที่เปิดติวเพื่อตรวจสอบรายชื่อนักเรียน ประวัติการสมัครเรียน และพอร์ตผลงานรายบุคคล
              </p>
            </div>
            
            {/* Quick search & add student */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-zinc-400" />
                <input
                  type="text"
                  placeholder="ค้นหาชื่อนักเรียน/โรงเรียน..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-white border border-brand-border rounded-none py-2 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-gold font-sans w-[190px] text-brand-dark"
                />
              </div>
              
              {currentUser?.role === 'admin' && (
                <button
                  onClick={() => setIsAddingStudent(true)}
                  className="flex items-center gap-1.5 bg-brand-dark text-white rounded-none py-2 px-4 text-xs font-bold uppercase tracking-wider font-display hover:bg-brand-gold transition-colors shadow-xs"
                  id="add-student-database-button"
                >
                  <Plus className="w-3.5 h-3.5" />
                  เพิ่มข้อมูลนักเรียน
                </button>
              )}
            </div>
          </div>

          {/* Curriculum Category Tabs */}
          <div className="px-6 border-b border-brand-border flex gap-1 overflow-x-auto bg-brand-beige/40" id="curriculum-tabs-row">
            {(['สถาปัตย์', 'ออกแบบภายใน', 'นิเทศศิลป์', 'แฟชั่น', 'ดิจิตอลอ๊าท'] as const).map(tab => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setEnrollCurriculum(tab);
                }}
                className={`py-3 px-5 text-xs font-extrabold uppercase tracking-wider border-b-2 transition-sleek font-display focus:outline-none flex-shrink-0 ${
                  activeTab === tab 
                    ? 'border-brand-gold text-brand-gold' 
                    : 'border-transparent text-zinc-400 hover:text-brand-dark'
                }`}
                id={`curriculum-tab-${tab}`}
              >
                {tab} ({students.filter(s => s.primaryCurriculum === tab).length})
              </button>
            ))}
          </div>

          {/* Student Grid Table */}
          <div className="p-6">
            {filteredStudents.length === 0 ? (
              <div className="text-center py-16 text-zinc-400 italic font-sans" id="no-students-message">
                ไม่มีข้อมูลรายชื่อนักเรียนสังกัดหลักสูตร "{activeTab}" ในขณะนี้
              </div>
            ) : (
              <div className="overflow-x-auto rounded-none border border-brand-border bg-white" id="students-table-wrap">
                <table className="w-full text-left border-collapse text-xs md:text-sm font-sans">
                  <thead>
                    <tr className="bg-brand-lightbg text-brand-gold border-b border-brand-border text-[11px] uppercase tracking-wider font-bold">
                      <th className="p-3.5 pl-5">ชื่อเล่นนักเรียน</th>
                      <th className="p-3.5">ชื่อจริง - นามสกุล</th>
                      <th className="p-3.5">หลักสูตรติวหลัก</th>
                      <th className="p-3.5">โรงเรียน</th>
                      <th className="p-3.5 text-center">ห้องเรียนที่ติวสดสัปดาห์ปัจจุบัน</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100 text-brand-dark">
                    {filteredStudents.map((student) => {
                      const totalArtworks = artworks.filter(a => a.studentId === student.id).length;
                      return (
                        <tr 
                          key={student.id} 
                          onClick={() => setActiveStudentId(student.id)}
                          className="hover:bg-brand-sand transition-colors cursor-pointer"
                        >
                          <td className="p-3.5 pl-5">
                            <button
                              onClick={() => setActiveStudentId(student.id)}
                              className="font-bold text-brand-gold underline decoration-brand-border hover:decoration-brand-dark transition-sleek text-left cursor-pointer flex items-center gap-1.5"
                              id={`click-student-${student.id}`}
                            >
                              <span>{student.nickname}</span>
                              <span className="font-mono text-[10px] px-1.5 py-0.5 bg-stone-100 text-stone-700 border border-stone-200 rounded font-bold">
                                {student.cohort}
                              </span>
                            </button>
                          </td>
                          <td className="p-3.5 font-medium">{student.fullName}</td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded-none bg-brand-lightbg text-brand-dark text-[10px] font-mono border border-brand-border">
                              {student.primaryCurriculum}
                            </span>
                          </td>
                          <td className="p-3.5 text-zinc-600 flex items-center gap-1.5 pt-4">
                            <School className="w-3.5 h-3.5 text-zinc-400" />
                            {student.school}
                          </td>
                          <td className="p-3.5 text-center">
                            <div className="flex flex-wrap gap-1 justify-center">
                              {student.coursesEnrolled.length === 0 ? (
                                <span className="text-[10px] text-zinc-400 italic">ไม่ได้ลงห้องเรียน</span>
                              ) : (
                                student.coursesEnrolled.map((enroll, idx) => {
                                  const round = allRounds.find(r => r.id === enroll.roundId);
                                  return (
                                    <span 
                                      key={idx} 
                                      className="inline-block px-2 py-0.5 bg-brand-dark text-white rounded-none text-[10px] uppercase font-mono tracking-wide"
                                      title={`${enroll.classroom} - ${enroll.registrationDays.join('+')}`}
                                    >
                                      {round ? round.name : 'รอบพิเศษ'} ({enroll.registrationDays.join('')})
                                    </span>
                                  );
                                })
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* =================== DETAILED INDIVIDUAL STUDENT VIEW =================== */
        <div className="space-y-6" id="student-detail-panel">
          {/* Back Navigation Bar */}
          <div className="flex justify-between items-center bg-white p-4 rounded-none border border-brand-border">
            <button
              onClick={() => setActiveStudentId(null)}
              className="flex items-center gap-1.5 text-xs font-bold text-brand-dark hover:text-brand-gold transition-sleek font-display uppercase tracking-wider focus:outline-none"
              id="back-to-database-btn"
            >
              <ArrowLeftRight className="w-3.5 h-3.5 rotate-180" />
              กลับหน้าทำเนียบทะเบียนนักเรียนทั้งหมด
            </button>
            <div className="text-[10px] uppercase tracking-widest font-bold text-brand-gold font-display">
              หลักสูตรวิชาหลัก: <span className="text-brand-dark font-sans">{currentStudent?.primaryCurriculum}</span>
            </div>
          </div>

          {currentStudent && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Left Column: Student Bio & Course registrations */}
              <div className="space-y-6 lg:col-span-1">
                {/* Profile Card */}
                <div className="bg-white border border-brand-border rounded-none p-6 space-y-4 shadow-xs relative">
                  {isEditingStudent ? (
                    <form onSubmit={handleSaveStudentProfile} className="space-y-4" id="edit-student-profile-form">
                      <div className="flex justify-between items-center pb-2 border-b border-brand-border">
                        <h3 className="font-bold text-sm text-brand-dark font-display flex items-center gap-1.5 uppercase tracking-wider">
                          <Edit2 className="w-4 h-4 text-brand-gold" />
                          แก้ไขข้อมูลนักเรียน
                        </h3>
                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-105 text-amber-800 font-bold uppercase font-mono">
                          EDITING
                        </span>
                      </div>

                      <div className="space-y-3 text-xs font-sans text-stone-700">
                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 block">ชื่อเล่น:</label>
                          <input
                            type="text"
                            required
                            value={editedNickname}
                            onChange={(e) => setEditedNickname(e.target.value)}
                            className="w-full bg-white border border-stone-200 p-2 text-xs rounded-none font-sans focus:outline-none focus:border-brand-gold"
                            placeholder="เช่น นนท์"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 block">ชื่อจริง-นามสกุล:</label>
                          <input
                            type="text"
                            required
                            value={editedFullName}
                            onChange={(e) => setEditedFullName(e.target.value)}
                            className="w-full bg-white border border-stone-200 p-2 text-xs rounded-none font-sans focus:outline-none focus:border-brand-gold"
                            placeholder="ชื่อและนามสกุลจริง"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 block">รุ่นปี (Cohort):</label>
                          <select
                            value={editedCohort}
                            onChange={(e) => setEditedCohort(e.target.value as any)}
                            className="w-full bg-white border border-stone-200 p-2 text-xs rounded-none font-sans focus:outline-none focus:border-brand-gold"
                          >
                            <option value="DEK70">DEK70</option>
                            <option value="DEK71">DEK71</option>
                            <option value="DEK72">DEK72</option>
                            <option value="DEK73">DEK73</option>
                            <option value="DEK74">DEK74</option>
                            <option value="DEK75">DEK75</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 block">โรงเรียน:</label>
                          <input
                            type="text"
                            required
                            value={editedSchool}
                            onChange={(e) => setEditedSchool(e.target.value)}
                            className="w-full bg-white border border-stone-200 p-2 text-xs rounded-none font-sans focus:outline-none focus:border-brand-gold"
                            placeholder="เช่น สวนกุหลาบวิทยาลัย"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 block">จังหวัด:</label>
                          <input
                            type="text"
                            required
                            value={editedProvince}
                            onChange={(e) => setEditedProvince(e.target.value)}
                            className="w-full bg-white border border-stone-200 p-2 text-xs rounded-none font-sans focus:outline-none focus:border-brand-gold"
                            placeholder="เช่น กรุงเทพมหานคร"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[10px] font-bold text-stone-500 block">หลักสูตรสอบหลัก:</label>
                          <select
                            value={editedPrimaryCurriculum}
                            onChange={(e) => setEditedPrimaryCurriculum(e.target.value as any)}
                            className="w-full bg-white border border-stone-200 p-2 text-xs rounded-none font-sans focus:outline-none focus:border-brand-gold"
                          >
                            <option value="สถาปัตย์">สถาปัตย์</option>
                            <option value="ออกแบบภายใน">ออกแบบภายใน</option>
                                    <option value="นิเทศศิลป์">นิเทศศิลป์</option>
                                    <option value="แฟชั่น">แฟชั่น</option>
                                    <option value="ดิจิตอลอ๊าท">ดิจิตอลอ๊าท</option>
                                  </select>
                                </div>
                              </div>

                              {/* Save & Cancel Buttons for Student Profile Edit */}
                              <div className="flex gap-2 justify-end pt-3 border-t border-stone-100">
                                <button
                                  type="button"
                                  onClick={() => setIsEditingStudent(false)}
                                  className="px-2.5 py-1 text-stone-500 bg-stone-100 hover:bg-stone-200 font-semibold rounded cursor-pointer"
                                >
                                  ยกเลิก
                                </button>
                                <button
                                  type="submit"
                                  className="px-3 py-1 text-white bg-stone-900 hover:bg-stone-850 font-bold rounded flex items-center gap-0.5 cursor-pointer"
                                >
                                  <Check className="w-3 h-3" />
                                  บันทึกข้อมูล
                                </button>
                              </div>
                            </form>
                          ) : (
                            <>
                              {/* Bio Details */}
                              <div className="space-y-4 font-sans text-xs">
                                <div className="flex items-center gap-2">
                                  <div className="w-12 h-12 bg-[#FAF9F5] border border-stone-200 flex items-center justify-center font-bold text-stone-700 text-lg rounded-none">
                                    {currentStudent.nickname[0]}
                                  </div>
                                  <div>
                                    <h2 className="font-bold text-base text-stone-900 font-display flex items-center gap-1.5 leading-none">
                                      {currentStudent.nickname}
                                      <span className="text-[11px] px-1.5 py-0.5 bg-stone-100 text-stone-800 font-bold font-mono border border-stone-200">
                                        {currentStudent.cohort}
                                      </span>
                                    </h2>
                                    <p className="text-[10px] text-stone-400 font-mono mt-0.5">{currentStudent.fullName}</p>
                                  </div>
                                </div>

                                <div className="space-y-1.5 pt-2 border-t border-stone-100">
                                  <p className="text-[11px] text-[#555] flex items-center gap-1.5">
                                    <School className="w-3.5 h-3.5 text-stone-400" />
                                    โรงเรียน: <strong className="text-stone-900">{currentStudent.school}</strong>
                                  </p>
                                  <p className="text-[11px] text-[#555] flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-stone-400" />
                                    จังหวัด: <strong className="text-stone-900">{currentStudent.province}</strong>
                                  </p>
                                  <p className="text-[11px] text-[#555] flex items-center gap-1.5">
                                    <BookOpen className="w-3.5 h-3.5 text-stone-400" />
                                    หลักสูตร: <strong className="text-stone-900">{currentStudent.primaryCurriculum}</strong>
                                  </p>
                                </div>
                              </div>

                              {currentUser && (
                                <div className="pt-2 border-t border-stone-100">
                                  <button
                                    onClick={handleStartEditingStudent}
                                    className="w-full py-1.5 border border-brand-border bg-stone-50 hover:bg-stone-100 text-stone-700 text-xs font-bold rounded-none flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                                    title="แก้ไขข้อมูลนักเรียนคนนี้"
                                  >
                                    <Edit2 className="w-3.5 h-3.5 text-brand-gold" />
                                    แก้ไขข้อมูลนักเรียน
                                  </button>
                                </div>
                              )}
                            </>
                          )}
                        </div>

                        {/* Course Sessions Enrollments */}
                        <div className="bg-white border border-brand-border rounded-none p-6 space-y-4 shadow-xs">
                          <div className="flex justify-between items-center pb-2 border-b border-brand-border">
                            <h3 className="font-bold text-sm text-brand-dark font-display flex items-center gap-1.5 uppercase tracking-wider">
                              <Calendar className="w-4 h-4 text-brand-gold" />
                              ตารางรอบห้องเรียนที่สังกัด
                            </h3>
                            
                            {currentUser && ( // Approved tutors / admin can edit student enrollment
                              <button
                                onClick={() => {
                                  setIsAddingEnrollment(!isAddingEnrollment);
                                  setSelectedRoundId(allRounds[0]?.id || '');
                                  setEnrollCurriculum(currentStudent.primaryCurriculum);
                                }}
                                className="p-1 rounded-lg hover:bg-stone-100 text-stone-700 text-xs font-bold flex items-center gap-0.5 focus:none border border-stone-100"
                                id="toggle-add-enrollment-button"
                              >
                                <PlusCircle className="w-3.5 h-3.5" />
                                เพิ่มรอบเรียน
                              </button>
                            )}
                          </div>

                          {/* Add Enrollment panel */}
                          {isAddingEnrollment && (
                            <form onSubmit={handleCreateEnrollment} className="p-3 bg-stone-50 border border-stone-200 rounded-xl space-y-3 text-xs" id="add-enrollment-panel">
                              <div className="space-y-1">
                                <label className="font-semibold text-stone-700">เลือกรอบเรียนที่ครูกำหนดไว้:</label>
                                <select
                                  className="w-full bg-white border border-stone-200 rounded-lg p-1.5 text-xs focus:none font-mono"
                                  value={selectedRoundId}
                                  onChange={(e) => setSelectedRoundId(e.target.value)}
                                >
                                  {allRounds.map(r => (
                                    <option key={r.id} value={r.id}>{r.name} ({r.dates[0]} - {r.dates[r.dates.length - 1]})</option>
                                  ))}
                                </select>
                              </div>

                              <div className="space-y-1">
                                <label className="font-semibold text-stone-700">หลักสูตรลงเรียนรอบนี้:</label>
                                <select
                                  className="w-full bg-white border border-stone-200 rounded-lg p-1.5 text-xs focus:none font-sans"
                                  value={enrollCurriculum}
                                  onChange={(e) => setEnrollCurriculum(e.target.value as any)}
                                >
                                  <option value="สถาปัตย์">สถาปัตย์</option>
                                  <option value="ออกแบบภายใน">ออกแบบภายใน</option>
                                  <option value="นิเทศศิลป์">นิเทศศิลป์</option>
                                  <option value="แฟชั่น">แฟชั่น</option>
                                  <option value="ดิจิตอลอ๊าท">ดิจิตอลอ๊าท</option>
                                </select>
                              </div>

                              {/* Display reactive classroom choice based on curriculum selection */}
                              <div className="p-2 rounded bg-white text-[11px] text-stone-600 border border-stone-100">
                                ห้องเรียนที่จัดตารางให้: <span className="font-bold text-stone-900 font-mono">{getAutoClassroom(enrollCurriculum)}</span>
                                <p className="text-[9px] text-stone-400 mt-0.5">*(ล็อคห้องเรียนอัตโนมัติ: สถาปัตย์ ไปห้องสถาปัตย์, แขนงอื่นไปห้องมัณฑนศิลป์ ตามเงื่อนไข)*</p>
                              </div>

                              <div className="space-y-1">
                                <label className="font-semibold text-stone-700 block">วันที่ลงทะเบียนเรียน (เสาร์/อาทิตย์):</label>
                                <div className="flex gap-2">
                                  {(['เสาร์', 'อาทิตย์'] as const).map(day => (
                                    <button
                                      type="button"
                                      key={day}
                                      onClick={() => handleEnrollDayToggle(day)}
                                      className={`flex-1 py-1 rounded border text-center font-bold tracking-tight text-[11px] ${
                                        enrollDays.includes(day)
                                          ? 'bg-amber-100 text-amber-900 border-amber-300'
                                          : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
                                      }`}
                                    >
                                      {day}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              <div className="flex gap-2 justify-end pt-1">
                                <button
                                  type="button"
                                  onClick={() => setIsAddingEnrollment(false)}
                                  className="px-2.5 py-1 text-stone-500 bg-stone-100 hover:bg-stone-200 font-semibold rounded"
                                >
                                  ยกเลิก
                                </button>
                                <button
                                  type="submit"
                                  className="px-2.5 py-1 text-white bg-stone-900 hover:bg-stone-850 font-bold rounded flex items-center gap-0.5"
                                >
                                  <Check className="w-3 h-3" />
                                  บันทึกรอบ
                                </button>
                              </div>
                            </form>
                          )}

                          {/* Enrolled Courses list */}
                          <div className="space-y-2.5">
                            {currentStudent.coursesEnrolled.length === 0 ? (
                              <p className="text-xs text-stone-400 italic py-4 text-center bg-stone-50 border border-dashed border-stone-200 rounded-xl">
                                ยังไม่ได้จัดตารางลงทะเบียนรอบเรียนของครู
                              </p>
                            ) : (
                              currentStudent.coursesEnrolled.map((enroll, index) => {
                                const round = allRounds.find(r => r.id === enroll.roundId);
                                const isEditing = editingEnrollIndex === index;

                                if (isEditing) {
                                  return (
                                    <form 
                                      key={index}
                                      onSubmit={(e) => handleSaveEditedEnrollment(e, index, enroll.roundId)} 
                                      className="p-3 bg-[#FFFDF5] border border-amber-300 rounded-xl text-xs space-y-3 shadow-xs relative"
                                    >
                                      <div className="flex justify-between items-center pb-2 border-b border-amber-100">
                                        <span className="font-bold text-stone-900 text-xs flex items-center gap-1">
                                          <Edit2 className="w-3.5 h-3.5 text-amber-600" />
                                          แก้ไขข้อมูลรอบเรียน
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded text-[9px] bg-amber-100 text-amber-800 font-bold">
                                          กำลังแก้ไข
                                        </span>
                                      </div>

                                      <div className="space-y-2 font-sans text-stone-700">
                                        {/* 1. Course Round Selection */}
                                        <div className="space-y-0.5">
                                          <label className="text-[10px] font-bold text-stone-600 block">รอบเรียน:</label>
                                          <select
                                            className="w-full bg-white border border-stone-200 rounded-lg p-1.5 text-xs focus:none font-mono"
                                            value={editingRoundId}
                                            onChange={(e) => setEditingRoundId(e.target.value)}
                                          >
                                            {allRounds.map(r => (
                                              <option key={r.id} value={r.id}>
                                                {r.name} ({r.dates[0]} - {r.dates[r.dates.length - 1]})
                                              </option>
                                            ))}
                                          </select>
                                        </div>

                                        {/* 2. Curriculum Selection */}
                                        <div className="space-y-0.5">
                                          <label className="text-[10px] font-bold text-stone-600 block">หลักสูตรรอบเรียนนี้:</label>
                                          <select
                                            className="w-full bg-white border border-stone-200 rounded-lg p-1.5 text-xs focus:none font-sans"
                                            value={editingCurriculum}
                                            onChange={(e) => setEditingCurriculum(e.target.value as any)}
                                          >
                                            <option value="สถาปัตย์">สถาปัตย์</option>
                                            <option value="ออกแบบภายใน">ออกแบบภายใน</option>
                                            <option value="นิเทศศิลป์">นิเทศศิลป์</option>
                                            <option value="แฟชั่น">แฟชั่น</option>
                                            <option value="ดิจิตอลอ๊าท">ดิจิตอลอ๊าท</option>
                                          </select>
                                        </div>

                                        {/* Auto-selected classroom */}
                                        <div className="p-2 rounded bg-white text-[11px] text-stone-600 border border-stone-100">
                                          ห้องเรียนที่จัดตารางให้: <span className="font-bold text-stone-900 font-mono">${getAutoClassroom(editingCurriculum)}</span>
                                        </div>

                                        {/* 3. Register Days Selection */}
                                        <div className="space-y-1">
                                          <label className="text-[10px] font-bold text-stone-600 block">วันที่ลงทะเบียนเรียน (เสาร์/อาทิตย์):</label>
                                          <div className="flex gap-2">
                                            {(['เสาร์', 'อาทิตย์'] as const).map(day => (
                                              <button
                                                type="button"
                                                key={day}
                                                onClick={() => handleEditEnrollDayToggle(day)}
                                                className={`flex-1 py-1 rounded border text-center font-bold tracking-tight text-[11px] ${
                                                  editingEnrollDays.includes(day)
                                                    ? 'bg-amber-100 text-amber-900 border-amber-300'
                                                    : 'bg-white text-stone-500 border-stone-200 hover:bg-stone-50'
                                                }`}
                                              >
                                                {day}
                                              </button>
                                            ))}
                                          </div>
                                        </div>

                                        {/* Action Buttons for editing */}
                                        <div className="flex gap-2 justify-end pt-2 border-t border-amber-100 mt-2">
                                          <button
                                            type="button"
                                            onClick={() => setEditingEnrollIndex(null)}
                                            className="px-2.5 py-1 text-stone-500 bg-stone-100 hover:bg-stone-200 font-semibold rounded text-[10px]"
                                          >
                                            ยกเลิก
                                          </button>
                                          <button
                                            type="submit"
                                            className="px-2.5 py-1 text-white bg-amber-600 hover:bg-amber-500 font-bold rounded flex items-center gap-0.5 text-[10px]"
                                          >
                                            <Check className="w-3 h-3" />
                                            บันทึก
                                          </button>
                                        </div>
                                      </div>
                                    </form>
                                  );
                                }
                        return (
                          <div key={index} className="p-3 bg-[#FAF9F5] border border-stone-200 rounded-xl text-xs space-y-1.5 shadow-xs relative">
                            <div className="flex justify-between items-center">
                              <span className="font-bold text-stone-900 text-sm">
                                {round ? round.name : 'รอบสถาบันพิเศษ'}
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] bg-stone-955 text-white font-mono uppercase font-bold">
                                {enroll.classroom}
                              </span>
                            </div>
                            
                            <div className="text-stone-600 font-mono space-y-0.5 text-[11px]">
                              <p>หลักสูตรรอบเรียนนี้: <strong className="text-stone-900">{enroll.curriculum}</strong></p>
                              <p>วันเรียนที่ลงเรียน: <strong className="text-stone-950">{enroll.registrationDays.join(' และ ')}</strong></p>
                            </div>

                            {/* Summary Attendance status along with Edit and Cancel buttons */}
                            <div className="pt-2 border-t border-stone-100 space-y-2">
                              <div className="flex flex-col gap-2">
                                {enroll.registrationDays.includes('เสาร์') && (
                                  <div>
                                    <p className="text-[10px] font-semibold text-stone-500 mb-1">สรุปเวลาลงเรียน วันเสาร์ (8 คาบ):</p>
                                    <div className="flex flex-wrap gap-1">
                                      {enroll.attendance.map((att, i) => {
                                        if (currentUser && onUpdateStudentAttendance) {
                                          return (
                                            <select
                                              key={i}
                                              value={att || ''}
                                              onChange={(e) => {
                                                const val = e.target.value === '' ? null : (e.target.value as 'เข้า' | 'สาย' | 'ขาด');
                                                onUpdateStudentAttendance(currentStudent.id, enroll.roundId, i, val, 'เสาร์');
                                              }}
                                              className={`w-11 h-6 text-[10px] p-0 rounded-none border text-center font-bold cursor-pointer focus:outline-none transition-colors ${
                                                att === 'เข้า' ? 'bg-emerald-100 text-emerald-800 border-emerald-300 pointer-events-auto' :
                                                att === 'สาย' ? 'bg-yellow-100 text-yellow-800 border-yellow-300 pointer-events-auto' :
                                                att === 'ขาด' ? 'bg-red-100 text-red-800 border-red-300 pointer-events-auto' :
                                                'bg-white text-stone-400 border-stone-200'
                                              }`}
                                              title={`วันเสาร์ คาบที่ ${i+1}`}
                                            >
                                              <option value="">-</option>
                                              <option value="เข้า">เข้า</option>
                                              <option value="สาย">สาย</option>
                                              <option value="ขาด">ขาด</option>
                                            </select>
                                          );
                                        }
                                        return (
                                          <div 
                                            key={i} 
                                            className={`w-4 h-4 rounded text-[9px] font-bold font-mono flex items-center justify-center border ${
                                              att === 'เข้า' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                                              att === 'สาย' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                              att === 'ขาด' ? 'bg-red-100 text-red-800 border-red-300' :
                                              'bg-stone-50 text-stone-300 border-stone-200'
                                            }`}
                                            title={`วันเสาร์ คาบที่ ${i+1}`}
                                          >
                                            {att ? att[0] : '-'}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}

                                {enroll.registrationDays.includes('อาทิตย์') && (
                                  <div>
                                    <p className="text-[10px] font-semibold text-stone-500 mb-1">สรุปเวลาลงเรียน วันอาทิตย์ (8 คาบ):</p>
                                    <div className="flex flex-wrap gap-1">
                                      {(enroll.attendanceSunday || Array(8).fill(null)).map((att, i) => {
                                        if (currentUser && onUpdateStudentAttendance) {
                                          return (
                                            <select
                                              key={i}
                                              value={att || ''}
                                              onChange={(e) => {
                                                const val = e.target.value === '' ? null : (e.target.value as 'เข้า' | 'สาย' | 'ขาด');
                                                onUpdateStudentAttendance(currentStudent.id, enroll.roundId, i, val, 'อาทิตย์');
                                              }}
                                              className={`w-11 h-6 text-[10px] p-0 rounded-none border text-center font-bold cursor-pointer focus:outline-none transition-colors ${
                                                att === 'เข้า' ? 'bg-emerald-100 text-emerald-800 border-emerald-300 pointer-events-auto' :
                                                att === 'สาย' ? 'bg-yellow-100 text-yellow-800 border-yellow-300 pointer-events-auto' :
                                                att === 'ขาด' ? 'bg-red-100 text-red-800 border-red-300 pointer-events-auto' :
                                                'bg-white text-stone-400 border-stone-200'
                                              }`}
                                              title={`วันอาทิตย์ คาบที่ ${i+1}`}
                                            >
                                              <option value="">-</option>
                                              <option value="เข้า">เข้า</option>
                                              <option value="สาย">สาย</option>
                                              <option value="ขาด">ขาด</option>
                                            </select>
                                          );
                                        }
                                        return (
                                          <div 
                                            key={i} 
                                            className={`w-4 h-4 rounded text-[9px] font-bold font-mono flex items-center justify-center border ${
                                              att === 'เข้า' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' :
                                              att === 'สาย' ? 'bg-yellow-100 text-yellow-800 border-yellow-300' :
                                              att === 'ขาด' ? 'bg-red-100 text-red-800 border-red-300' :
                                              'bg-[#FAF9F5] text-stone-300 border-stone-200'
                                            }`}
                                            title={`วันอาทิตย์ คาบที่ ${i+1}`}
                                          >
                                            {att ? att[0] : '-'}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>

                              <div className="flex items-center justify-end gap-1 shadow-xs pt-2 border-t border-stone-100">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingEnrollIndex(index);
                                    setEditingRoundId(enroll.roundId);
                                    setEditingCurriculum(enroll.curriculum);
                                    setEditingEnrollDays(enroll.registrationDays);
                                  }}
                                  className="px-2 py-1 text-[10px] bg-stone-105 hover:bg-stone-200 text-stone-700 font-bold rounded border border-stone-200 flex items-center gap-0.5 cursor-pointer transition-colors"
                                  title="แก้ไขข้อมูลรอบเรียนนี้"
                                >
                                  <Edit2 className="w-2.5 h-2.5" />
                                  แก้ไข
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (confirm(`คุณต้องการยกเลิกรอบเรียน "${round ? round.name : 'รอบสถาบันพิเศษ'}" หรือไม่?`)) {
                                      onDeleteStudentEnrollment(currentStudent.id, enroll.roundId);
                                    }
                                  }}
                                  className="px-2 py-1 text-[10px] bg-red-50 hover:bg-red-100 text-red-750 font-bold rounded border border-red-100 flex items-center gap-0.5 cursor-pointer transition-colors"
                                  title="ยกเลิกรอบเรียนนี้สำหรับนักเรียนคนนี้"
                                >
                                  <Trash2 className="w-2.5 h-2.5" />
                                  ยกเลิก
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              {/* Right Columns: Personal Portfolio view and Uploader */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* Artwork Uploader Section - visible only to logged-in tutors */}
                {currentUser && (
                  <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm">
                    <h3 className="font-bold text-sm text-stone-900 font-sans flex items-center gap-1.5 pb-2 border-b border-stone-100">
                      <Upload className="w-4.5 h-4.5 text-stone-700" />
                      พื้นที่ส่งผลงานภาพวาด / อัปโหลดชิ้นงานใหม่
                    </h3>

                    <form onSubmit={handleUploadArtworkSubmit} className="space-y-4 text-xs">
                      {/* Drag & Drop Canvas Wrapper */}
                      <div 
                        onDragEnter={handleDrag}
                        onDragOver={handleDrag}
                        onDragLeave={handleDrag}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center gap-2 ${
                          dragActive 
                            ? 'border-stone-900 bg-amber-50/10' 
                            : 'border-stone-200 bg-[#FCFBF8] hover:bg-[#FAF9F5]'
                        }`}
                        id="portfolio-dropzone"
                      >
                        <input
                          ref={fileInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleFileInputChange}
                        />
                        {previewUrl ? (
                          <div className="relative max-h-[140px] overflow-hidden rounded-lg border border-stone-200">
                            <img src={previewUrl} alt="Preview" className="object-contain max-h-[140px] max-w-full" referrerPolicy="no-referrer" />
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewUrl(null);
                              }}
                              className="absolute top-1 right-1 p-1 bg-black/70 text-white rounded-full hover:bg-black"
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ) : (
                          <>
                            <Upload className="w-8 h-8 text-stone-400" />
                            <p className="font-bold text-stone-750 font-sans">ลากไฟล์ภาพศิลปะมาวางที่นี่ หรือคลิกเพื่อเลือกไฟล์</p>
                            <p className="text-[10px] text-stone-400 font-sans">รองรับเฉพาะนามสกุลภาพ .PNG, .JPG (แนะนำแนวนอนอัตราส่วน 4:3)</p>
                          </>
                        )}
                      </div>

                      {/* Select Category and Subcategory */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="font-semibold text-stone-700">จัดหมวดวิชาผลงาน:</label>
                          <select
                            className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs focus:none font-sans"
                            value={uploadCategory}
                            onChange={(e) => handleCategoryChange(e.target.value as any)}
                          >
                            <option value="สถาปัตย์">สถาปัตย์</option>
                            <option value="ออกแบบภายใน">ออกแบบภายใน</option>
                            <option value="นิเทศศิลป์">นิเทศศิลป์</option>
                            <option value="แฟชั่น">แฟชั่น</option>
                            <option value="ดิจิตอลอ๊าท">ดิจิตอลอ๊าท</option>
                            <option value="ดรออิ้ง">ดรออิ้ง (Drawing)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="font-semibold text-stone-700">หัวข้องานย่อย:</label>
                          <select
                            className="w-full bg-white border border-stone-200 rounded-lg p-2 text-xs focus:none font-sans"
                            value={uploadSubCategory}
                            onChange={(e) => setUploadSubCategory(e.target.value)}
                          >
                            <option value="">-- เลือกหัวข้องานย่อย --</option>
                            {subCategoryOptions[uploadCategory].map(opt => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="submit"
                          className="px-5 py-2 bg-stone-900 hover:bg-stone-850 text-white font-bold rounded-xl transition-all shadow-sm"
                          id="submit-artwork-upload"
                        >
                          ส่งขึ้นแฟ้มรวมผลงานตามหัวข้องาน
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Personal Art Portfolio Gallery folders */}
                <div className="bg-white border border-stone-200 rounded-2xl p-6 space-y-4 shadow-sm" id="student-portfolio-album">
                  <div className="flex justify-between items-center pb-2 border-b border-stone-100">
                    <div>
                      <h3 className="font-bold text-sm text-stone-900 font-sans flex items-center gap-1.5">
                        <FolderHeart className="w-4.5 h-4.5 text-stone-700" />
                        แกลเลอรีเก็บผลงานชิ้นงานส่วนตัว ({studentArtworks.length} ชิ้น)
                      </h3>
                      <p className="text-[11px] text-stone-400 font-sans">
                        ผลงานจัดส่งเข้าแฟ้มหมวดกลางอัตโนมัติ กดแว่นขยายเพื่อเขียนแนะแนววิพากษ์ส่วนตัว
                      </p>
                    </div>
                  </div>

                  {studentArtworks.length === 0 ? (
                    <div className="text-center py-12 text-stone-400 italic">
                      ยังไม่มีภาพผลงานศิลปะส่งในแฟมสะสมส่วนตัว
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Show list of categories containing works */}
                      {uploadedCategories.map(cat => {
                        const works = studentArtworks.filter(a => a.category === cat);
                        return (
                          <div key={cat} className="space-y-2.5">
                            <span className="px-2.5 py-0.5 bg-stone-100 border border-stone-200 text-stone-800 text-[10px] font-bold font-sans rounded-full uppercase tracking-wider">
                              กลุ่มวิชา: {cat} ({works.length} ผลงาน)
                            </span>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                              {works.map((work) => (
                                <div 
                                  key={work.id} 
                                  onClick={() => setChosenArtwork(work)}
                                  className="group bg-[#FCFBF8] border border-stone-250 rounded-xl overflow-hidden cursor-pointer shadow-xs hover:shadow-md transition-all relative"
                                >
                                  {/* Thumbnail */}
                                  <div className="w-full aspect-[4/3] bg-stone-100 overflow-hidden relative">
                                    <img 
                                      src={work.imageUrl} 
                                      alt={work.subCategory} 
                                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                                      referrerPolicy="no-referrer"
                                    />
                                    <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-150 transition-opacity flex items-center justify-center">
                                      <span className="text-[10px] text-white font-bold bg-[#1a1a1a]/80 py-1 px-2.5 rounded-full font-sans shadow">
                                        เขียนความเห็นแนะนำ
                                      </span>
                                    </div>
                                  </div>
                                  
                                  {/* Sub-label and feedback status */}
                                  <div className="p-2 text-stone-950 font-sans flex justify-between items-center">
                                    <div>
                                      <p className="font-bold text-[11px] font-sans truncate pr-1">{work.subCategory}</p>
                                      <p className="text-[9px] text-stone-400 font-sans">
                                        {new Date(work.createdAt).toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}
                                      </p>
                                    </div>
                                    <div className="flex items-center gap-1.5 text-stone-400 text-[10px] bg-white px-2 py-0.5 border border-stone-200 rounded">
                                      <MessageSquare className="w-3 h-3 text-stone-500" />
                                      <span className="font-bold">{work.comments.length}</span>
                                    </div>
                                  </div>

                                  {/* Delete button (only for tutors/admin) */}
                                  {currentUser && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (confirm('คุณต้องการลบผลงานชิ้นนี้ใช่หรือไม่?')) {
                                          onDeleteArtwork(work.id);
                                        }
                                      }}
                                      className="absolute top-1.5 right-1.5 p-1 rounded-full bg-red-50 text-red-650 hover:bg-red-500 hover:text-white transition-all shadow-sm opacity-0 group-hover:opacity-100 focus:outline-none"
                                      title="ลบผลงาน"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

            </div>
          )}

          {/* Individual Artwork Modal Review with Tutor comment entry (Private focus: "โดยจะเห็นเฉพาะเจ้าของผลงาน") */}
          {chosenArtwork && (
            <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="artwork-review-dialog">
              <div className="bg-[#FAF9F5] border border-stone-250 rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden shadow-2xl flex flex-col md:flex-row">
                
                {/* Left Panel: Big artwork display */}
                <div className="md:w-3/5 bg-stone-900 flex items-center justify-center p-4 relative min-h-[300px]">
                  <img 
                    src={chosenArtwork.imageUrl} 
                    alt={chosenArtwork.subCategory} 
                    className="max-h-[80vh] max-w-full object-contain shadow" 
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-4 left-4 flex gap-1.5">
                    <span className="px-2.5 py-0.5 bg-black/60 text-stone-200 rounded font-bold text-[10px] font-sans">
                      {chosenArtwork.category}
                    </span>
                    <span className="px-2.5 py-0.5 bg-amber-500 text-white rounded font-bold text-[10px] font-sans">
                      {chosenArtwork.subCategory}
                    </span>
                  </div>
                </div>

                {/* Right Panel: Tutor Private comment list (เห็นเฉพาะเจ้าของและติวเตอร์) */}
                <div className="md:w-2/5 p-5 md:p-6 flex flex-col max-h-[80vh] md:max-h-none justify-between overflow-y-auto bg-white border-l border-stone-150">
                  <div className="space-y-4 flex-1 overflow-y-auto pr-1">
                    <div className="flex justify-between items-start border-b border-stone-100 pb-3">
                      <div>
                        <h4 className="font-bold text-base text-stone-900 font-sans tracking-tight">ข้อเสนอแนะพัฒนางานวาด</h4>
                        <p className="text-[11px] font-mono text-stone-500">
                          ส่งงานโดย: <strong>{chosenArtwork.studentNickname}</strong>เมื่อ {new Date(chosenArtwork.createdAt).toLocaleDateString('th-TH')}
                        </p>
                      </div>
                      <button
                        onClick={() => setChosenArtwork(null)}
                        className="p-1 rounded-full hover:bg-stone-100 text-stone-500 focus:none"
                      >
                        <X className="w-5 h-5" />
                      </button>
                    </div>

                    {/* Comments Listing */}
                    <div className="space-y-3.5 pt-2">
                      <div className="p-3 bg-amber-50 text-amber-900 rounded-xl text-[10px] font-sans border border-amber-200">
                        🔒 **ระบบเขียนแนะแนวรายบุคคล**: ข้อความและผลสะท้อนในส่วนพอร์ตโฟลิโอรายส่วนนี้ จะแชร์สิทธิ์แสดงผลเฉพาะพี่ติวและเจ้าของผลงานเท่านั้น
                      </div>

                      {chosenArtwork.comments.length === 0 ? (
                        <p className="text-xs text-stone-400 italic text-center py-6">
                          ยังไม่มีข้อเสนอแนะจากพี่ติว เริ่มขัดเกลาเขียนส่งความเห็นด้านล่างได้เลย
                        </p>
                      ) : (
                        chosenArtwork.comments.map((comment) => (
                          <div 
                            key={comment.id} 
                            className={`p-3 rounded-xl border text-xs space-y-1 ${
                              comment.authorRole === 'admin' || comment.authorRole === 'tutor'
                                ? 'bg-stone-50 border-stone-200'
                                : 'bg-amber-50/40 border-amber-100'
                            }`}
                          >
                            <div className="flex justify-between items-center text-[10px]">
                              <span className="font-bold text-stone-900 flex items-center gap-1">
                                {comment.authorName}
                                <span className="font-mono text-[9px] font-light bg-stone-200 text-stone-600 px-1 py-0.1 ml-1 rounded">
                                  {comment.authorRole}
                                </span>
                              </span>
                              <span className="text-stone-400 font-mono">
                                {new Date(comment.createdAt).toLocaleTimeString('th-TH', {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                            <p className="text-stone-750 font-sans leading-relaxed whitespace-pre-line">{comment.content}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>

                  {/* Comment Input form (Open to student placeholder simulated and approved tutor writers) */}
                  <form onSubmit={handleCommentSubmit} className="pt-4 border-t border-stone-100 space-y-2 mt-4">
                    <textarea
                      placeholder={
                        currentUser 
                          ? "เขียนชี้จุดแนะแนว หรือเทคนิคแก้ไขลายเส้น..." 
                          : "เฉพาะพี่ติวที่อนุมัติระบบแล้วเท่านั้นที่มีสิทธิ์ตอบกลับคอมเม้นได้"
                      }
                      rows={2.5}
                      required
                      disabled={!currentUser}
                      value={newCommentText}
                      onChange={(e) => setNewCommentText(e.target.value)}
                      className="w-full text-xs font-sans p-2.5 border border-stone-200 bg-stone-50 rounded-xl focus:outline-none focus:border-stone-500 focus:bg-white resize-none"
                    />
                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={!currentUser}
                        className="px-4 py-2 text-xs font-bold bg-stone-900 hover:bg-stone-850 disabled:bg-stone-300 text-white rounded-lg shadow-sm transition-all focus:none font-sans"
                      >
                        บันทึกความเห็นแนะนำ
                      </button>
                    </div>
                  </form>
                </div>

              </div>
            </div>
          )}
        </div>
      )}

      {/* =================== ADD STUDENT COMPONENT (ADMIN ONLT) =================== */}
      {isAddingStudent && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-[#FAF9F5] border border-stone-200 rounded-2xl max-w-md w-full overflow-hidden shadow-xl">
            <div className="p-4 bg-white border-b border-stone-200 flex justify-between items-center">
              <h3 className="font-bold text-stone-900 flex items-center gap-1 text-sm font-sans">
                <Plus className="w-4 h-4 text-stone-700" />
                กรอกข้อมูลลงทะเบียนนักเรียนคนใหม่
              </h3>
              <button 
                onClick={() => setIsAddingStudent(false)}
                className="text-stone-400 hover:text-stone-700 focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">ชื่อเล่นน้อง <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น น้องดิว"
                    value={nickName}
                    onChange={(e) => setNickname(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">รุ่นปีการศึกษา (ตัวเลือก) <span className="text-red-500">*</span></label>
                  <select
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-mono"
                    value={cohort}
                    onChange={(e) => setCohort(e.target.value as any)}
                  >
                    <option value="DEK70">DEK70</option>
                    <option value="DEK71">DEK71</option>
                    <option value="DEK72">DEK72</option>
                    <option value="DEK73">DEK73</option>
                    <option value="DEK74">DEK74</option>
                    <option value="DEK75">DEK75</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">ชื่อจริง - นามสกุล <span className="text-red-500">*</span></label>
                <input
                  type="text"
                  required
                  placeholder="เช่น สมศักดิ์ วาดเก่ง"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">โรงเรียน <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น สวนกุหลาบวิทยาลัย"
                    value={school}
                    onChange={(e) => setSchool(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-semibold text-stone-700">จังหวัดที่อยู่อาศัย <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    required
                    placeholder="เช่น นนทบุรี"
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-stone-700">กลุ่มวิชาหลักสูตรหลักที่ลงทะเบียนสมัคร:</label>
                <select
                  className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-xs focus:outline-none focus:border-stone-500 font-sans"
                  value={primaryCurriculum}
                  onChange={(e) => setPrimaryCurriculum(e.target.value as any)}
                >
                  <option value="สถาปัตย์">สถาปัตย์</option>
                  <option value="ออกแบบภายใน">ออกแบบภายใน</option>
                  <option value="นิเทศศิลป์">นิเทศศิลป์</option>
                  <option value="แฟชั่น">แฟชั่น</option>
                  <option value="ดิจิตอลอ๊าท">ดิจิตอลอ๊าท</option>
                </select>
              </div>

              <div className="flex gap-2 justify-end pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddingStudent(false)}
                  className="px-4 py-2 bg-stone-150 hover:bg-stone-200 text-stone-700 font-semibold rounded-xl"
                >
                  ยกเลิก
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-stone-900 hover:bg-stone-850 text-white font-bold rounded-xl shadow-md"
                  id="submit-add-student"
                >
                  เพิ่มข้อมูลนักเรียน
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
