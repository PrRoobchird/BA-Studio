/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { X, Check, ShieldAlert, KeyRound, User, Mail, School, Sparkles, LogOut } from 'lucide-react';
import { Tutor } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onRegister: (tutor: Omit<Tutor, 'id' | 'role' | 'isApproved'>) => void;
  onLogin: (email: string, pass: string) => { success: boolean; error?: string };
  currentUser: Tutor | null;
  onLogout: () => void;
  pendingApprovalTutors: Tutor[];
  onApproveTutor: (tutorId: string) => void;
  allTutors: Tutor[];
  initialRegisterMode?: boolean;
}

export default function AuthModal({
  isOpen,
  onClose,
  onRegister,
  onLogin,
  currentUser,
  onLogout,
  pendingApprovalTutors,
  onApproveTutor,
  allTutors,
  initialRegisterMode = false
}: AuthModalProps) {
  const [isRegisterMode, setIsRegisterMode] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsRegisterMode(initialRegisterMode);
    }
  }, [isOpen, initialRegisterMode]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  // Registration Form
  const [nickname, setNickname] = useState('');
  const [fullName, setFullName] = useState('');
  const [university, setUniversity] = useState('');
  const [faculty, setFaculty] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  
  const [errorText, setErrorText] = useState('');
  const [successText, setSuccessText] = useState('');

  if (!isOpen) return null;

  const resetForms = () => {
    setEmail('');
    setPassword('');
    setNickname('');
    setFullName('');
    setUniversity('');
    setFaculty('');
    setRegEmail('');
    setRegPassword('');
    setErrorText('');
    setSuccessText('');
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setSuccessText('');

    if (!email || !password) {
      setErrorText('กรุณากรอกข้อมูลให้ครบถ้วน');
      return;
    }

    const res = onLogin(email, password);
    if (res.success) {
      setSuccessText('เข้าสู่ระบบสำเร็จแล้ว!');
      setTimeout(() => {
        onClose();
        resetForms();
      }, 1000);
    } else {
      setErrorText(res.error || 'รหัสผ่านหรืออีเมลไม่ถูกต้อง');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText('');
    setSuccessText('');

    // Field Val
    if (!nickname || !fullName || !university || !faculty || !regEmail || !regPassword) {
      setErrorText('กรุณากรอกข้อมูลให้ครบสำหรับการลงทะเบียน');
      return;
    }

    // Password validation: must be exact 8 alphanumeric characters
    // ภาษาไทย/อังกฤษ และหรือ ตัวเลข เท่านั้น 8 ตัว
    // Let's use clean regex: exactly 8 characters of letters, numbers
    const validPass = /^[a-zA-Z0-9ก-๙]{8}$/.test(regPassword);
    if (!validPass || regPassword.length !== 8) {
      setErrorText('รหัสผ่านต้องเป็นตัวอักษรและ/หรือตัวเลขจำนวน 8 ตัวอักษรเท่านั้น');
      return;
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(regEmail)) {
      setErrorText('รูปแบบอีเมลไม่ถูกต้อง');
      return;
    }

    // Call callback to store
    onRegister({
      nickname,
      fullName,
      university,
      faculty,
      email: regEmail
    });

    setSuccessText('ลงทะเบียนสำเร็จแล้ว! โปรดรอแอดมินอนุมัติบัญชีเพื่อสิทธิ์เข้าใช้งานระบบ');
    setTimeout(() => {
      setIsRegisterMode(false);
      resetForms();
    }, 3000);
  };

  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-xs z-50 flex items-center justify-center p-4" id="auth-modal-overlay">
      <div className="bg-[#FAF9F6] border border-brand-border rounded-none max-w-lg w-full overflow-hidden shadow-xs flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-5 border-b border-brand-border bg-white flex justify-between items-center" id="auth-modal-header">
          <div className="flex items-center gap-2">
            <KeyRound className="w-4.5 h-4.5 text-brand-gold" />
            <h2 className="text-xs font-bold text-brand-dark font-display tracking-widest uppercase">
              {currentUser ? 'โปรไฟล์พี่ติว / ทะเบียนอนุมัติสิทธิ์เข้าใช้งาน' : isRegisterMode ? 'ลงทะเบียนพี่ติวใหม่' : 'ลงชื่อเข้าใช้สิทธิ์พี่ติว'}
            </h2>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 hover:bg-brand-sand text-brand-dark transition-colors focus:outline-none cursor-pointer"
            id="auth-modal-close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {currentUser ? (
            /* Logged in view */
            <div className="space-y-6" id="auth-logged-in-panel">
              <div className="p-4 rounded-none bg-white border border-brand-border flex items-start gap-4 shadow-sm">
                <div className="w-12 h-12 rounded-none bg-brand-dark text-white flex items-center justify-center text-sm font-bold font-display uppercase tracking-wider">
                  {currentUser.nickname[0]}
                </div>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-brand-dark font-display text-sm">{currentUser.nickname} {currentUser.fullName ? `(${currentUser.fullName})` : ''}</h3>
                    <span className={`px-2 py-0.5 rounded-none text-[9px] font-bold font-display uppercase tracking-widest border ${
                      currentUser.role === 'admin' 
                        ? 'bg-brand-dark text-white border-brand-dark' 
                        : 'bg-brand-beige text-brand-gold border-brand-border'
                    }`}>
                      {currentUser.role === 'admin' ? 'ADMIN / ผู้ดูแลวิพากษ์' : 'TUTOR / พี่ติวประจำแขนง'}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500 font-mono">{currentUser.email}</p>
                  <p className="text-xs text-brand-gold font-display uppercase tracking-wide">{currentUser.university} • คณะ{currentUser.faculty}</p>
                </div>
              </div>

              {/* Approval status check */}
              {currentUser.role === 'admin' && (
                <div className="space-y-3" id="admin-approval-section">
                  <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 font-display flex items-center gap-1.5 pt-2">
                    <ShieldAlert className="w-4 h-4 text-brand-gold" />
                    บัญชีพี่ติวที่รออนุมัติสิทธิ์เข้าใช้ระบบ ({pendingApprovalTutors.length})
                  </h4>

                  {pendingApprovalTutors.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic p-5 bg-white border border-dashed border-brand-border rounded-none text-center">
                      ไม่มีบัญชีพี่ติวรอตรวจสอบการลงนามอนุมัติในขณะนี้
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
                      {pendingApprovalTutors.map((t) => (
                        <div key={t.id} className="p-4 bg-white border border-brand-border rounded-none flex items-center justify-between gap-3 text-xs shadow-xs">
                          <div>
                            <p className="font-bold text-brand-dark font-display">{t.nickname} ({t.fullName})</p>
                            <p className="text-xs text-zinc-500">{t.university} - คณะ{t.faculty}</p>
                            <p className="text-xs font-mono text-zinc-400">{t.email}</p>
                          </div>
                          <button
                            onClick={() => onApproveTutor(t.id)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-brand-dark hover:bg-brand-gold text-white text-[10px] font-bold uppercase tracking-wider font-display rounded-none transition-colors cursor-pointer"
                            id={`approve-tutor-${t.id}`}
                          >
                            <Check className="w-3.5 h-3.5" />
                            อนุมัติสิทธิ์
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* List of active tutors */}
                  <div className="space-y-2 pt-2">
                    <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-500 font-display">
                      ทำเนียบพี่ติวสถาบันได้รับอนุมัติทั้งหมด ({allTutors.length})
                    </h4>
                    <div className="divide-y divide-brand-border bg-white border border-brand-border rounded-none max-h-[140px] overflow-y-auto text-xs">
                      {allTutors.map((t) => (
                        <div key={t.id} className="p-3 flex justify-between items-center">
                          <div>
                            <span className="font-bold text-brand-dark font-display">{t.nickname}</span>
                            <span className="text-zinc-500 text-xs ml-1.5">({t.fullName})</span>
                            <span className="text-zinc-400 block text-[10px]">{t.email} • {t.university} - คณะ{t.faculty}</span>
                          </div>
                          <span className={`px-2 py-0.5 rounded-none text-[9px] font-bold uppercase tracking-wider font-display ${
                            t.isApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-150' : 'bg-amber-50 text-amber-700 border border-amber-150'
                          }`}>
                            {t.isApproved ? 'ใช้งานปกติ' : 'รอรับอนุมัติ'}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end pt-4 border-t border-brand-border">
                <button
                  onClick={() => {
                    onLogout();
                    onClose();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-red-50 text-red-800 hover:bg-red-100 border border-red-200 text-xs font-bold uppercase tracking-wider font-display rounded-none transition-colors cursor-pointer"
                  id="auth-logout-button"
                >
                  <LogOut className="w-4 h-4" />
                  ออกจากระบบพี่ติว
                </button>
              </div>
            </div>
          ) : isRegisterMode ? (
            /* Register mode form */
            <form onSubmit={handleRegisterSubmit} className="space-y-4" id="tutor-register-form">
              {errorText && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl" id="register-error">
                  {errorText}
                </div>
              )}
              {successText && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl" id="register-success">
                  {successText}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">ชื่อเล่น <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                    <input
                      type="text"
                      className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-stone-500 font-sans"
                      placeholder="เช่น พี่พาย"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">ชื่อจริง - นามสกุล <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-stone-500 font-sans"
                    placeholder="เช่น สมชาย มีวิชา"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">มหาวิทยาลัยที่เรียน <span className="text-red-500">*</span></label>
                  <div className="relative">
                    <School className="absolute left-3 top-2.5 w-4 h-4 text-stone-400" />
                    <input
                      type="text"
                      className="w-full bg-white border border-stone-200 rounded-xl py-2 pl-9 pr-3 text-sm focus:outline-none focus:border-stone-500 font-sans"
                      placeholder="เช่น ม.ศิลปากร"
                      value={university}
                      onChange={(e) => setUniversity(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-stone-700 block">คณะ / สาขาวิชา <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    className="w-full bg-white border border-stone-200 rounded-xl py-2 px-3 text-sm focus:outline-none focus:border-stone-500 font-sans"
                    placeholder="เช่น มัณฑนศิลป์ (ออกแบบภายใน)"
                    value={faculty}
                    onChange={(e) => setFaculty(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-dark font-display block">อีเมลสำหรับเข้าใช้งาน <span className="text-red-500">*</span></label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-450" />
                  <input
                    type="email"
                    className="w-full bg-white border border-brand-border rounded-none py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-gold font-sans"
                    placeholder="name@example.com"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-brand-dark font-display">รหัสผ่าน (กำหนด 8 ตัวอักษร/ตัวเลขเท่านั้น) <span className="text-red-500">*</span></label>
                  <span className={`text-[9px] font-mono tracking-widest font-bold px-1.5 py-0.5 rounded-none ${regPassword.length === 8 ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-brand-beige text-zinc-500'}`}>
                    {regPassword.length}/8 CHARS
                  </span>
                </div>
                <input
                  type="password"
                  maxLength={8}
                  className="w-full bg-white border border-brand-border rounded-none py-2.5 px-3 text-xs focus:outline-none focus:border-brand-gold font-sans font-mono"
                  placeholder="เช่น pass1234 (เฉพาะตัวเลข/ตัวอักษร 8 ตัว)"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  required
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3 bg-brand-dark hover:bg-brand-gold text-white font-bold uppercase tracking-wider font-display rounded-none transition-sleek shadow-xs focus:outline-none text-xs cursor-pointer"
                  id="submit-register-button"
                >
                  ส่งข้อมูลลงทะเบียน (รอแอนมินตรวจสอบอนุมัติ)
                </button>
              </div>

              <div className="text-center text-xs text-zinc-500 font-sans pt-1">
                มีบัญชีพี่ติวแล้วได้รับการอนุมัติหลักแล้ว?{' '}
                <button 
                  type="button" 
                  onClick={() => setIsRegisterMode(false)} 
                  className="text-brand-dark underline font-bold focus:outline-none hover:text-brand-gold cursor-pointer font-display uppercase tracking-wider text-[11px]"
                >
                  เข้าสู่ระบบเลย
                </button>
              </div>
            </form>
          ) : (
            /* Login mode form */
            <form onSubmit={handleLoginSubmit} className="space-y-4" id="tutor-login-form">
              {errorText && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-800 text-xs rounded-none font-sans" id="login-error">
                  {errorText}
                </div>
              )}
              {successText && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-none font-sans" id="login-success">
                  {successText}
                </div>
              )}

              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-dark font-display">อีเมลลงนามพี่ติว</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-zinc-400" />
                  <input
                    type="email"
                    className="w-full bg-white border border-brand-border rounded-none py-2.5 pl-9 pr-3 text-xs focus:outline-none focus:border-brand-gold font-sans"
                    placeholder="email@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5 flex flex-col">
                <label className="text-xs font-bold uppercase tracking-wider text-brand-dark font-display">รหัสผ่าน 8 ตัวหลัก</label>
                <input
                  type="password"
                  className="w-full bg-white border border-brand-border rounded-none py-2.5 px-3 text-xs focus:outline-none focus:border-brand-gold font-mono"
                  placeholder="รหัสเข้าใช้งานสิทธิ์สระ 8 หลัก"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="pt-3">
                <button
                  type="submit"
                  className="w-full py-3 bg-brand-dark hover:bg-brand-gold text-white font-bold uppercase tracking-wider font-display rounded-none transition-sleek shadow-xs focus:outline-none text-xs cursor-pointer"
                  id="submit-login-button"
                >
                  ลงชื่อเข้าใช้ระบบ
                </button>
              </div>

              <div className="bg-brand-beige p-3.5 rounded-none border border-brand-border flex flex-col space-y-2">
                <div className="text-[10px] font-extrabold text-brand-dark uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-brand-gold" />
                  ทดลองใช้งานด่วนสำหรับเข้าตรวจสอบระบบ (Demo User):
                </div>
                <div className="text-[10px] text-zinc-650 space-y-1.5 font-sans leading-relaxed">
                  <p><strong>ผู้จัดระดับ (Admin):</strong> <code className="bg-white px-1.5 py-0.5 border border-brand-border font-mono text-[9px]">m@artstudio.com</code> รหัสผ่านการจำลอง <code className="bg-white px-1.5 py-0.5 border border-brand-border font-mono text-[9px]">12345678</code> (กดอนุมัติสิทธิ์ได้)</p>
                  <p><strong>พี่ติวผู้ได้รับสิทธิ์:</strong> <code className="bg-white px-1.5 py-0.5 border border-brand-border font-mono text-[9px]">pie@artstudio.com</code> รหัสผ่าน <code className="bg-white px-1.5 py-0.5 border border-brand-border font-mono text-[9px]">12345678</code></p>
                  <p><strong>พี่ติวสมัครใหม่:</strong> <code className="bg-white px-1.5 py-0.5 border border-brand-border font-mono text-[9px]">nut@artstudio.com</code> (ต้องใช้แอดมินเข้ามากดอนุมัติก่อนใช้งาน)</p>
                </div>
              </div>

              <div className="text-center text-xs text-zinc-500 font-sans pt-1">
                ต้องการร่วมทีมพี่ติวประจำสาขา?{' '}
                <button 
                  type="button" 
                  onClick={() => setIsRegisterMode(true)} 
                  className="text-brand-dark underline font-bold focus:outline-none hover:text-brand-gold cursor-pointer font-display uppercase tracking-wider text-[11px]"
                >
                  สมัครลงทะเบียนใหม่ที่นี่
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
