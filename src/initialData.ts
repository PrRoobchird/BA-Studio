import { Tutor, Student, CourseRound, ScheduleEvent, Holiday, Artwork } from './types';

export const INITIAL_TUTORS: Tutor[] = [
  {
    id: 'tutor-01',
    nickname: 'พี่เอ็ม',
    fullName: 'เอ็มพัฒน์ มงคลศิลป์',
    university: 'จุฬาลงกรณ์มหาวิทยาลัย',
    faculty: 'สถาปัตยกรรมศาสตร์ (สถาปัตยกรรมหลัก)',
    email: 'm@artstudio.com',
    role: 'admin',
    isApproved: true,
  },
  {
    id: 'tutor-02',
    nickname: 'พี่พาย',
    fullName: 'พาย ไตรทัศนีย์',
    university: 'มหาวิทยาลัยศิลปากร',
    faculty: 'มัณฑนศิลป์ (ออกแบบภายใน)',
    email: 'pie@artstudio.com',
    role: 'tutor',
    isApproved: true,
  },
  {
    id: 'tutor-03',
    nickname: 'พี่นัท',
    fullName: 'ณัฐกร รัตนสว่าง',
    university: 'สถาบันเทคโนโลยีพระจอมเกล้าเจ้าคุณทหารลาดกระบัง',
    faculty: 'สถาปัตยกรรมศาสตร์ (นิเทศศิลป์)',
    email: 'nut@artstudio.com',
    role: 'tutor',
    isApproved: false, // Testing admin approval flow
  }
];

export const INITIAL_ROUNDS: CourseRound[] = [];

export const INITIAL_STUDENTS: Student[] = [];

export const INITIAL_SCHEDULE_EVENTS: ScheduleEvent[] = [];

export const INITIAL_HOLIDAYS: Holiday[] = [];

export const INITIAL_ARTWORKS: Artwork[] = [];
