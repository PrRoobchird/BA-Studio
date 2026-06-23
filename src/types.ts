/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Tutor {
  id: string;
  nickname: string;
  fullName: string;
  university: string;
  faculty: string;
  email: string;
  role: 'tutor' | 'admin';
  isApproved: boolean;
}

export interface StudentRoundEnrollment {
  roundId: string; // References CourseRound
  curriculum: 'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท';
  registrationDays: ('เสาร์' | 'อาทิตย์')[]; // One or both
  classroom: 'ห้องสถาปัตย์' | 'ห้องมัณฑนศิลป์';
  attendance: ('เข้า' | 'สาย' | 'ขาด' | null)[]; // 8 periods (4 days x 2 sessions)
  attendanceSunday?: ('เข้า' | 'สาย' | 'ขาด' | null)[]; // 8 periods for Sunday if enrolled both Saturday and Sunday
}

export interface Student {
  id: string;
  nickname: string;
  fullName: string;
  cohort: 'DEK70' | 'DEK71' | 'DEK72' | 'DEK73' | 'DEK74' | 'DEK75';
  school: string;
  province: string;
  primaryCurriculum: 'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท';
  coursesEnrolled: StudentRoundEnrollment[];
  customOrderIndex?: number; // Allows tutors/admins to sort student lists
}

export interface CourseRound {
  id: string;
  name: string; // e.g. "รอบ 01"
  dates: string[]; // ISO date strings (YYYY-MM-DD)
}

export interface ScheduleEvent {
  id: string;
  title: string;
  details: string;
  dates: string[]; // ISO date strings
  attendees: { [actorIdOrEmail: string]: 'join' | 'leave' }; // เข้าร่วม / ไม่เข้าร่วม
}

export interface Holiday {
  id: string;
  title: string;
  details: string;
  dates: string[]; // ISO date strings (Highlighted red)
}

export interface Comment {
  id: string;
  authorName: string;
  authorRole: 'tutor' | 'admin' | 'student';
  content: string;
  createdAt: string;
  isPrivate?: boolean; // True if it's premium feedback on student's personal portfolio
}

export interface Artwork {
  id: string;
  studentId: string;
  studentNickname: string;
  category: 'สถาปัตย์' | 'ออกแบบภายใน' | 'นิเทศศิลป์' | 'แฟชั่น' | 'ดิจิตอลอ๊าท' | 'ดรออิ้ง';
  subCategory: string; // e.g. Perspective, ห้องนอน, Typo, etc.
  imageUrl: string;
  createdAt: string;
  likes: string[]; // List of user strings (emails or nicknames)
  comments: Comment[];
}
