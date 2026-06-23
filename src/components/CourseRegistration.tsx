/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Phone, Mail, Instagram, MapPin, Send, Check } from 'lucide-react';

export default function CourseRegistration() {
  const [inquirerName, setInquirerName] = useState('');
  const [inquirerTel, setInquirerTel] = useState('');
  const [inquirerCategory, setInquirerCategory] = useState('สถาปัตย์');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState('');

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquirerName || !inquirerTel) return;

    setIsSubmitting(true);
    setTimeout(() => {
      setSubmittedMessage(`ขอบคุณค่ะน้อง ${inquirerName}! ทางสถาบันจะส่งโบรชัวร์กลุ่มวิชา ${inquirerCategory} ไปยังหมายเลข ${inquirerTel} ทันทีทีคอร์สใหม่ประกาศ`);
      setIsSubmitting(false);
      setInquirerName('');
      setInquirerTel('');
    }, 1500);
  };

  return (
    <div className="bg-white border border-brand-border rounded-none overflow-hidden shadow-xs" id="course-registration-container">
      
      {/* Upper Banner Section */}
      <div className="p-8 bg-brand-beige border-b border-brand-border text-center relative overflow-hidden">
        <div className="absolute top-5 right-5 text-brand-gold animate-pulse">
          <Sparkles className="w-4 h-4" />
        </div>
        
        <h2 className="text-xl font-bold text-brand-dark font-display tracking-tight uppercase mb-1.5">
          ระบบรับสมัครเรียน / ลงทะเบียนจองคอร์สเตรียมแฟ้มผลงาน
        </h2>
        <p className="text-xs text-zinc-500 max-w-xl mx-auto leading-relaxed">
          สารประชาสัมพันธ์: น้องๆ สามารถกรอกเพื่อดาวน์โหลดคู่มือแนะแนวสอบ พร้อมทั้งรับข่าวสารอัพเดทตารางติวสดคอร์สถัดไป
        </p>
      </div>

      <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8 text-xs font-sans">
        
        {/* Left Columns: Dynamic brochure placeholder */}
        <div className="space-y-6">
          <div>
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-brand-gold font-display pb-2 border-b border-brand-border mb-4 block">
              ตารางปฏิทินคอร์สปั้นพอร์ต 2569 ที่เตรียมจัดส่งโบรชัวร์
            </h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-none bg-brand-dark text-white flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0 mt-0.5">
                  1
                </span>
                <div>
                  <p className="font-extrabold text-brand-dark text-xs font-display uppercase tracking-wide">คอร์สปูพื้นฐาน Drawing สำหรับน้องใหม่</p>
                  <p className="text-zinc-500 text-[11px] font-sans mt-0.5">เน้นการสังเกตรูปทรง น้ำหนักแสงเงาเบื้องต้น และโครงสร้างหุ่นเหลี่ยมที่จำเป็น</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-none bg-brand-dark text-white flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0 mt-0.5">
                  2
                </span>
                <div>
                  <p className="font-extrabold text-brand-dark text-xs font-display uppercase tracking-wide">คอร์สตลุยโจทย์ภาคปฏิบัติสถาปัตยกรรมหลัก</p>
                  <p className="text-zinc-500 text-[11px] font-sans mt-0.5 font-normal">แนะแนวสอบทักษะการออกแบบและวิเคราะห์พื้นที่ใช้สอย เขียนทัศนียภาพ 1-2 จุด</p>
                </div>
              </li>
              <li className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-none bg-brand-dark text-white flex items-center justify-center font-bold font-mono text-[10px] flex-shrink-0 mt-0.5">
                  3
                </span>
                <div>
                  <p className="font-extrabold text-brand-dark text-xs font-display uppercase tracking-wide font-bold">แคมป์สรุปจัดสัดส่วนพอร์ตโฟลิโอออกแบบ</p>
                  <p className="text-zinc-500 text-[11px] font-sans mt-0.5">เทคนิคการทำ Layout สวยหรูสไตล์ Minimalist แนะนำวิธีเล่าจุดเด่นให้ตราตรึงผู้ตัดสิน</p>
                </div>
              </li>
            </ul>
          </div>

          <div className="p-4 bg-brand-beige/50 border border-brand-border rounded-none space-y-3">
            <h4 className="font-bold text-brand-dark uppercase tracking-wider text-[11px] font-display">ช่องทางลงทะเบียนหรือปรึกษาพี่แอดมินโดยตรง:</h4>
            <div className="space-y-2 text-[11px] text-zinc-600 font-mono">
              <p className="flex items-center gap-2"><Phone className="w-4 h-4 text-brand-gold" /> โทรศัพท์สายตรง: 089-123-XXXX / 061-XXX-XXXX</p>
              <p className="flex items-center gap-2"><Mail className="w-4 h-4 text-brand-gold" /> ช่องทางอีเมลสตาฟน์: info@artdesignstudio.com</p>
              <p className="flex items-center gap-2"><Instagram className="w-4 h-4 text-brand-gold" /> ฟอลโลว์ไอจี: art_design_studio_hub</p>
              <p className="flex items-center gap-2"><MapPin className="w-4 h-4 text-brand-gold" /> พิกัดสถานที่เรียน: ตึกศิลปะ คลาส 3 ห้าแยกปากเกร็ด นนทบุรี</p>
            </div>
          </div>
        </div>

        {/* Right Columns: Register brochure reminder email */}
        <div className="bg-[#FCFBF9] border border-brand-border p-6 rounded-none flex flex-col justify-between">
          <div className="space-y-4">
            <div>
              <h3 className="font-bold text-xs uppercase tracking-wider text-brand-dark font-display">ลงทะเบียนเพื่อจองสิทธิ์และรับสปอยล์ตารางเรียน</h3>
              <p className="text-zinc-500 text-[11px] font-sans mt-0.5">
                เลือกหลักสูตรออกแบบที่น้องต้องการรับข้อมูลทางเล่มโบรชัวร์ พี่ติวเตอร์จะรีบจัดส่งให้ทันทีที่มีคลาสปี 2569 บูธแคมป์
              </p>
            </div>

            {submittedMessage && (
              <div className="p-3 bg-[#FAF8F5] border border-brand-gold text-brand-gold text-[11px] rounded-none flex items-start gap-2">
                <Check className="w-4 h-4 flex-shrink-0 text-brand-gold mt-0.5" />
                <span className="font-semibold text-brand-dark">{submittedMessage}</span>
              </div>
            )}

            <form onSubmit={handleInquirySubmit} className="space-y-3">
              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">ชื่อเล่น / ชื่อจริงของน้องผู้เรียน :</label>
                <input
                  type="text"
                  required
                  placeholder="เช่น น้องมุกต์"
                  value={inquirerName}
                  onChange={(e) => setInquirerName(e.target.value)}
                  className="w-full bg-white border border-brand-border rounded-none p-2 text-xs focus:outline-none focus:border-brand-gold font-sans text-brand-dark"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">เบอร์โทรศัพท์ติดต่อกลับได้สะดวก :</label>
                <input
                  type="tel"
                  required
                  placeholder="เช่น 0891234567"
                  value={inquirerTel}
                  onChange={(e) => setInquirerTel(e.target.value)}
                  className="w-full bg-white border border-brand-border rounded-none p-2 text-xs focus:outline-none focus:border-brand-gold font-mono text-brand-dark"
                />
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-zinc-700">หลักสูตรวิชาเอกที่ต้องการมุ่งเน้น :</label>
                <select
                  className="w-full bg-white border border-brand-border rounded-none p-2 text-xs focus:outline-none focus:border-brand-gold font-sans text-brand-dark"
                  value={inquirerCategory}
                  onChange={(e) => setInquirerCategory(e.target.value)}
                >
                  <option value="สถาปัตย์">สถาปัตยณ์ (Architecture)</option>
                  <option value="ออกแบบภายใน">ออกแบบภายใน (Interior)</option>
                  <option value="นิเทศศิลป์">นิเทศศิลป์ (Communication)</option>
                  <option value="แฟชั่น">แฟชั่น (Fashion)</option>
                  <option value="ดิจิตอลอ๊าท">ดิจิตอลอ๊าท (Digital Art)</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full mt-2 py-2.5 bg-brand-dark hover:bg-brand-gold disabled:bg-zinc-300 text-white font-extrabold uppercase tracking-widest rounded-none transition-sleek flex items-center justify-center gap-1.5 focus:outline-none text-xs cursor-pointer"
                id="submit-brochure-request-btn"
              >
                <Send className="w-3.5 h-3.5" />
                {isSubmitting ? 'กำลังจัดระบบคิวรับเอกสาร...' : 'ลงชื่อขอโบชัวร์และอัพเดทตารางติว'}
              </button>
            </form>
          </div>

          <div className="pt-4 border-t border-brand-border mt-4 text-[10px] text-zinc-400 italic font-sans text-center">
            ระบบรับจองตรงออนไลน์ ผ่านการปรับปรุงดีไซน์เป็น Sleek Interface เรียบร้อยแล้ว
          </div>
        </div>

      </div>
    </div>
  );
}
