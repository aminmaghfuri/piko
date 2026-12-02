import { DailyTask, SchoolDay, SchoolSubjectItem } from '../types/game';

export const SCHOOL_DAYS: SchoolDay[] = [
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
];

export function getTodaySchoolDay(): { day: SchoolDay; isSunday: boolean } {
  const jsDay = new Date().getDay(); // 0 = Sunday, 1 = Monday ... 6 = Saturday
  if (jsDay === 0) {
    return { day: 'Senin', isSunday: true };
  }
  return { day: SCHOOL_DAYS[jsDay - 1], isSunday: false };
}

export function createDefaultTasks(): DailyTask[] {
  return [
    { id: 't1', title: '🛏️ Bangun & rapikan kasur', time: '05:30', period: 'Pagi', done: false },
    { id: 't2', title: '🪥 Mandi pagi & gosok gigi', time: '06:00', period: 'Pagi', done: false },
    { id: 't3', title: '🥣 Sarapan sehat', time: '06:30', period: 'Pagi', done: false },
    { id: 't4', title: '🏫 Belajar / sekolah semangat', time: '07:00', period: 'Pagi', done: false },
    { id: 't5', title: '🍱 Makan siang & cuci tangan', time: '12:30', period: 'Siang', done: false },
    { id: 't6', title: '😴 Istirahat siang', time: '13:30', period: 'Siang', done: false },
    { id: 't7', title: '📚 Kerjakan PR & belajar', time: '16:00', period: 'Sore', done: false },
    { id: 't8', title: '🚿 Mandi sore & olahraga', time: '17:00', period: 'Sore', done: false },
    { id: 't9', title: '🎒 Siapkan tas besok', time: '19:30', period: 'Malam', done: false },
    { id: 't10', title: '🌙 Gosok gigi & tidur tepat waktu', time: '20:30', period: 'Malam', done: false },
  ];
}

export function createDefaultSchoolSchedule(): SchoolSubjectItem[] {
  return [
    { id: 's1', day: 'Senin', subject: '🇮🇩 Upacara & PPKn', startTime: '07:00', endTime: '08:30', note: 'Seragam Merah Putih' },
    { id: 's2', day: 'Senin', subject: '🔢 Matematika', startTime: '08:45', endTime: '10:15', note: 'Buku berpetak' },
    { id: 's3', day: 'Selasa', subject: '📖 Bahasa Indonesia', startTime: '07:30', endTime: '09:00', note: 'Buku paket & tulis' },
    { id: 's4', day: 'Selasa', subject: '🌿 Ilmu Pengetahuan Alam', startTime: '09:15', endTime: '10:45' },
    { id: 's5', day: 'Rabu', subject: '🏃 PJOK (Olahraga)', startTime: '07:30', endTime: '09:00', note: 'Pakai seragam olahraga' },
    { id: 's6', day: 'Rabu', subject: '🎨 Seni Budaya', startTime: '09:15', endTime: '10:45', note: 'Bawa pensil warna' },
    { id: 's7', day: 'Kamis', subject: '🔢 Matematika', startTime: '07:30', endTime: '09:00' },
    { id: 's8', day: 'Kamis', subject: '🌍 Bahasa Inggris', startTime: '09:15', endTime: '10:45', note: 'Seragam Batik' },
    { id: 's9', day: 'Jumat', subject: '🕌 Pendidikan Agama', startTime: '07:30', endTime: '09:00', note: 'Seragam Muslim/Pramuka' },
    { id: 's10', day: 'Jumat', subject: '📖 Literasi & Membaca', startTime: '09:15', endTime: '10:15', note: 'Bawa buku cerita' },
    { id: 's11', day: 'Sabtu', subject: '⛺ Pramuka & Ekstrakurikuler', startTime: '07:30', endTime: '09:30', note: 'Seragam Pramuka' },
  ];
}
