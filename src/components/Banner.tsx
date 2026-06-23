/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Sparkles, Calendar, BookOpen, GraduationCap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  accent: string;
  gradient: string;
  icon: React.ReactNode;
}

export default function Banner() {
  const [current, setCurrent] = useState(0);

  const slides: Slide[] = [
    {
      id: 1,
      title: "PROMOTION: PORTFOLIO WORKSHOP 2026",
      subtitle: "โปรโมชันปั้นพอร์ตคู่ใจ ต้อนรับฤดูกาลยื่นรับตรง",
      description: "เมื่อสมัครคอร์สสถาปัตย์หรือสอบตรงมัณฑนศิลป์แพ็กคู่ รับส่วนลดทันที 15% พร้อมสิทธิ์ให้คำปรึกษารายบุคคลฟรีมูลค่า 3,000 บาท",
      accent: "text-brand-secondary bg-[#3A3A3A]",
      gradient: "from-[#2A2218] via-[#1A1A1A] to-[#1C1C1C]",
      icon: <Sparkles className="w-6 h-6 text-brand-secondary" id="banner-icon-1" />
    },
    {
      id: 2,
      title: "NEW ACADEMIC COURSES LAUNCHING",
      subtitle: "เปิดรับสมัครรอบเรียนใหม่: ติวเข้มทฤษฎีสี & ทัศนียภาพ",
      description: "รอบติวสดเจาะประเด็นสกัดโจทย์จริง สตาร์ทรุ่น 'รอบ 03' ทั้งกลุ่มพอร์ตสถาปัตย์และออกแบบภายใน เริ่มเรียนกรกฎาคมนี้",
      accent: "text-brand-gold bg-[#FAF9F6]",
      gradient: "from-brand-beige via-[#F2EFEA] to-brand-sand",
      icon: <GraduationCap className="w-6 h-6 text-brand-gold" id="banner-icon-2" />
    },
    {
      id: 3,
      title: "SUNDAY SEMINAR: EXCLUSIVE GUESTS",
      subtitle: "เทคนิคการลดทอนภาพ แบรนดิง และนิเทศศิลป์ดึงสายตา",
      description: "เรียนเชิญน้องๆ เข้าร่วมฟรีสัมมนากับศิษย์เก่าสถาปนิกและนักออกแบบจากนิตยสารชื่อดัง วันอาทิตย์ที่ 28 มิถุนายนนี้ เวลา 13:00 น.",
      accent: "text-brand-secondary bg-[#333]",
      gradient: "from-[#292929] to-brand-dark",
      icon: <BookOpen className="w-6 h-6 text-brand-secondary" id="banner-icon-3" />
    },
    {
      id: 4,
      title: "DRAWING MASTERY PROGRAM",
      subtitle: "จัดกลุ่มติวดรออิ้งพื้นผิวเงาวาวและวัสดุโปร่งแสง",
      description: "เปิดประตูสู่สติลไลฟ์ขั้นเทพ ด้วยเทคนิค EE แบบไล่เฉดเร็วพิเศษสำหรับผู้เริ่มต้น ชี้จุดสังเกตเงาสะท้อนและสัดส่วนใบหน้ามนุษย์ขยับสูงขึ้น",
      accent: "text-brand-gold bg-[#FAF9F6]",
      gradient: "from-brand-sand via-brand-beige to-[#EBEDE8]",
      icon: <Calendar className="w-6 h-6 text-brand-gold" id="banner-icon-4" />
    }
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrent((prev) => (prev + 1) % slides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [slides.length]);

  const handlePrev = () => {
    setCurrent((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const handleNext = () => {
    setCurrent((prev) => (prev + 1) % slides.length);
  };

  return (
    <div className="relative w-full overflow-hidden rounded-none border border-brand-border bg-brand-dark" id="announcement-banner">
      <div className="w-full h-full min-h-[170px] md:min-h-[190px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4 }}
            className={`w-full p-6 md:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r ${slides[current].gradient}`}
          >
            <div className="flex-1 space-y-2">
              <div className="flex items-center gap-2">
                <span className={`px-3 py-0.5 rounded-none text-[10px] font-extrabold uppercase tracking-widest ${slides[current].accent}`}>
                  {slides[current].title}
                </span>
              </div>
              <h1 className={`text-xl md:text-2xl font-bold tracking-tight font-display ${slides[current].accent.includes('brand-secondary') ? 'text-white' : 'text-brand-dark'}`}>
                {slides[current].subtitle}
              </h1>
              <p className={`text-sm max-w-3xl leading-relaxed ${(slides[current].accent.includes('brand-secondary')) ? 'text-[#E5E2DE]' : 'text-zinc-600'}`}>
                {slides[current].description}
              </p>
            </div>
            
            <div className={`hidden md:flex flex-shrink-0 p-4 rounded-none border ${slides[current].accent.includes('brand-secondary') ? 'bg-[#2A2A2A] border-zinc-700' : 'bg-white border-brand-border'}`}>
              {slides[current].icon}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Manual Slide Navigation */}
      <button
        onClick={handlePrev}
        className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-stone-700 shadow-sm border border-stone-200 transition-colors focus:outline-none"
        aria-label="Previous slide"
        id="banner-prev-button"
      >
        <ChevronLeft className="w-4 h-4" />
      </button>
      <button
        onClick={handleNext}
        className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-white/80 hover:bg-white text-stone-700 shadow-sm border border-stone-200 transition-colors focus:outline-none"
        aria-label="Next slide"
        id="banner-next-button"
      >
        <ChevronRight className="w-4 h-4" />
      </button>

      {/* Slide Indicators */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 z-10" id="banner-indicators">
        {slides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrent(index)}
            className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
              current === index ? 'w-5 bg-stone-850' : 'bg-stone-300 hover:bg-stone-400'
            }`}
            aria-label={`Go to slide ${index + 1}`}
            id={`banner-indicator-dot-${index}`}
          />
        ))}
      </div>
    </div>
  );
}
