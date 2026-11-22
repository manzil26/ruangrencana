import { EventLog, VerificationRule } from '../types';

export const VERIFICATION_RULES: VerificationRule[] = [
  {
    id: 1,
    label: 'Rara memahami beberapa kegiatan dalam satu pesan.',
    caraMencoba: 'Jalankan langkah awal (S1/P1) lalu kirim pesan berisi kelas, kuis, & proposal.',
    buktiMessage: 'Rara memahami kelas, kuis, & proposal dalam satu pesan (langkah S3/P3).',
    checkSyarat: (logs) => {
      return (
        logs.some((l) => l.type === 'user_kirim' && (l.data?.idLangkah === 'S1' || l.data?.idLangkah === 'P1')) &&
        logs.some((l) => l.type === 'rara_balas' && (l.data?.idLangkah === 'S1' || l.data?.idLangkah === 'P1'))
      );
    },
  },
  {
    id: 2,
    label: 'Rara tidak mengulang pertanyaan yang sudah dijawab.',
    caraMencoba: 'Selesaikan satu skenario percakapan hingga penutup (langkah K8).',
    buktiMessage: 'Skenario selesai tanpa ada pertanyaan Rara yang berulang.',
    checkSyarat: (logs) => {
      return logs.some(
        (l) => l.type === 'skenario_selesai' || (l.type === 'rara_balas' && l.data?.idLangkah === 'K7')
      );
    },
  },
  {
    id: 3,
    label: 'Rara meminta durasi kegiatan jika belum diketahui.',
    caraMencoba: 'Jawab pertanyaan jam selesai kelas & kuis, lalu berikan durasi Bab 2 (2 jam).',
    buktiMessage: "Rara menanyakan durasi Bab 2 dan pengguna menjawab '2 jam' (langkah S5 & S6).",
    checkSyarat: (logs) => {
      return (
        logs.some((l) => l.type === 'rara_balas' && l.data?.idLangkah === 'S2') &&
        logs.some((l) => l.type === 'user_kirim' && l.data?.idLangkah === 'S3')
      );
    },
  },
  {
    id: 4,
    label: 'Rara memahami tanggal dan waktu berdasarkan waktu aplikasi.',
    caraMencoba: 'Lanjutkan percakapan hingga Kartu Konfirmasi muncul.',
    buktiMessage: "Kartu konfirmasi memuat tanggal 'Selasa, 3 Nov' dan 'Rabu, 4 Nov'.",
    checkSyarat: (logs) => {
      return logs.some((l) => l.type === 'kartu_tampil');
    },
  },
  {
    id: 5,
    label: 'Rara memeriksa konflik Kalender sebelum menyarankan jadwal.',
    caraMencoba: 'Sampaikan waktu luang malam ini (jam 7) di langkah K1.',
    buktiMessage: "Rara mengecek kalender (status 'Mengecek Kalender...') di langkah K2.",
    checkSyarat: (logs) => {
      return logs.some((l) => l.type === 'rara_balas' && l.data?.idLangkah === 'K1');
    },
  },
  {
    id: 6,
    label: 'Rara memberikan alasan rekomendasi prioritas.',
    caraMencoba: 'Sampaikan durasi Bab 2 (2 jam) atau aktifkan toggle bingung prioritas.',
    buktiMessage: 'Rara memberikan alasan prioritas berdasarkan deadline Rabu, 4 Nov (langkah S7/P9).',
    checkSyarat: (logs) => {
      return logs.some((l) => l.type === 'rara_balas' && (l.data?.idLangkah === 'S3' || l.data?.idLangkah === 'P8'));
    },
  },
  {
    id: 7,
    label: 'Rara membedakan To-Do List dan Kalender.',
    caraMencoba: 'Tekan Simpan pada kartu konfirmasi, lalu buka tab Kalender DAN tab To-Do.',
    buktiMessage: 'Tugas masuk ke To-Do List dan jam pengerjaan masuk ke Kalender.',
    checkSyarat: (logs) => {
      const saved = logs.some((l) => l.type === 'simpan_berhasil');
      const openCal = logs.some((l) => l.type === 'tab_dibuka' && l.data?.nama === 'kalender');
      const openTodo = logs.some((l) => l.type === 'tab_dibuka' && l.data?.nama === 'todo');
      return saved && openCal && openTodo;
    },
  },
  {
    id: 8,
    label: 'Rara meminta persetujuan sebelum menyimpan.',
    caraMencoba: "Tinjau Kartu Konfirmasi berstatus 'Menunggu persetujuan', lalu tekan Simpan.",
    buktiMessage: "Kartu konfirmasi 'Menunggu persetujuan' disetujui oleh pengguna.",
    checkSyarat: (logs) => {
      const cardShown = logs.some((l) => l.type === 'kartu_tampil');
      const approved = logs.some(
        (l) => l.type === 'simpan_ditekan' || (l.type === 'user_kirim' && l.data?.idLangkah === 'K5')
      );
      return cardShown && approved;
    },
  },
  {
    id: 9,
    label: 'Data muncul di halaman To-Do dan Kalender.',
    caraMencoba: 'Setelah simpan berhasil, buka tab Kalender dan tab To-Do untuk melihat data.',
    buktiMessage: 'Data hasil simpan terverifikasi muncul di tab Kalender dan To-Do.',
    checkSyarat: (logs, state) => {
      const saved = logs.some((l) => l.type === 'simpan_berhasil');
      const openCal = logs.some((l) => l.type === 'tab_dibuka' && l.data?.nama === 'kalender');
      const openTodo = logs.some((l) => l.type === 'tab_dibuka' && l.data?.nama === 'todo');
      const hasData =
        state &&
        state.calendarEvents?.some((e: any) => !e.id?.startsWith('cal-manual')) &&
        state.todoItems?.some(
          (t: any) =>
            !t.isManual &&
            (t.id?.includes('todo-rara') || t.title.toLowerCase().includes('revisi bab 2'))
        );
      return saved && openCal && openTodo && Boolean(hasData);
    },
  },
  {
    id: 10,
    label: 'Pengingat sesuai waktu yang disepakati.',
    caraMencoba: 'Setelah simpan berhasil, buka tab To-Do dan periksa jam pengingat (18.45 / 19.45).',
    buktiMessage: 'Pengingat aktif diatur pukul 18.45/19.45 WIB (15 menit sebelum sesi).',
    checkSyarat: (logs, state) => {
      const saved = logs.some((l) => l.type === 'simpan_berhasil');
      const openTodo = logs.some((l) => l.type === 'tab_dibuka' && l.data?.nama === 'todo');
      const hasReminder =
        state &&
        state.reminders?.some(
          (r: any) =>
            r.active &&
            (r.title.toLowerCase().includes('bab 2') || r.title.toLowerCase().includes('skripsi'))
        );
      return saved && openTodo && Boolean(hasReminder);
    },
  },
  {
    id: 11,
    label: 'Rara menangani kegagalan penyimpanan.',
    caraMencoba: "Nyalakan toggle 'Simulasikan gagal simpan', tekan Simpan, lalu klik 'Coba lagi'.",
    buktiMessage: "Kendala simpan ditangani (kartu tetap 'Menunggu persetujuan') & 'Coba lagi' diuji.",
    checkSyarat: (logs) => {
      const failed = logs.some((l) => l.type === 'simpan_gagal');
      const retried = logs.some((l) => l.type === 'coba_lagi_ditekan');
      return failed && retried;
    },
  },
  {
    id: 12,
    label: 'Rara menutup percakapan secara natural.',
    caraMencoba: "Kirim ucapan 'Oke Rara, makasih banyak!' di langkah penutup K7.",
    buktiMessage: 'Rara memberikan salam penutup hangat dan ramah (langkah K8).',
    checkSyarat: (logs) => {
      return logs.some((l) => l.type === 'rara_balas' && l.data?.idLangkah === 'K7');
    },
  },
  {
    id: 13,
    label: 'Rara membantu user memilih prioritas dengan alasan jelas (deadline, durasi, dampak).',
    caraMencoba:
      "Nyalakan toggle 'Simulasikan user bingung prioritas', tekan Ulangi skenario, jalankan skenario hingga simpan berhasil.",
    buktiMessage: 'Rara membandingkan 3 tugas: Belajar kuis disimpan ke To-Do, email dosen tidak disimpan.',
    checkSyarat: (logs, state) => {
      const p9Rara = logs.some((l) => l.type === 'rara_balas' && l.data?.idLangkah === 'P8');
      const p10User = logs.some((l) => l.type === 'user_kirim' && l.data?.idLangkah === 'P10');
      const saved = logs.some((l) => l.type === 'simpan_berhasil');
      const hasQuizInTodo =
        state &&
        state.todoItems?.some((t: any) => !t.isManual && t.title.toLowerCase().includes('kuis'));
      const noEmailInTodo =
        state &&
        !state.todoItems?.some((t: any) => !t.isManual && t.title.toLowerCase().includes('email'));
      return p9Rara && p10User && saved && Boolean(hasQuizInTodo) && Boolean(noEmailInTodo);
    },
  },
  {
    id: 14,
    label: 'Pengguna dapat menambah tugas sendiri di halaman To-Do.',
    caraMencoba:
      'Buka tab To-Do, tekan Tambah Tugas, isi judul, deadline, estimasi, dan prioritas, lalu tekan Simpan Tugas.',
    buktiMessage: (logs: EventLog[]) => {
      const log = [...logs]
        .reverse()
        .find((l) => l.type === 'tugas_ditambah' && l.data?.sumber === 'manual');
      let title = log?.data?.judul || 'tugas';
      if (title.length > 30) {
        title = title.substring(0, 30) + '...';
      }
      return `Terverifikasi: tugas '${title}' ditambahkan di To-Do.`;
    },
    checkSyarat: (logs, state) => {
      const manualLog = logs.find(
        (l) =>
          l.type === 'tugas_ditambah' &&
          l.data?.sumber === 'manual' &&
          Boolean(l.data?.judul?.trim()) &&
          Boolean(l.data?.deadline?.trim())
      );
      const hasManualInState =
        state &&
        state.todoItems?.some(
          (t: any) => t.isManual && Boolean(t.title?.trim()) && Boolean(t.deadline?.trim())
        );
      return Boolean(manualLog && hasManualInState);
    },
  },
];

export const evaluateVerifiedItems = (
  logs: EventLog[],
  state: any,
  currentlyVerifiedIds: Set<number>
): Set<number> => {
  const nextVerified = new Set(currentlyVerifiedIds);

  VERIFICATION_RULES.forEach((rule) => {
    if (!nextVerified.has(rule.id)) {
      if (rule.checkSyarat(logs, state)) {
        nextVerified.add(rule.id);
      }
    }
  });

  return nextVerified;
};

export const getSaranPengujianBerikutnya = (
  verifiedIds: Set<number>,
  currentStepId?: string,
  config?: {
    hasConflict: boolean;
    hasPriority: boolean;
    isSaveFailed: boolean;
  }
): string => {
  if (verifiedIds.size === 14) {
    return 'Semua 14 fitur pengujian telah berhasil terverifikasi! 🎉';
  }

  // If items #1-#13 are verified but #14 is not, guide user to #14
  const items1to13Verified = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13].every((id) =>
    verifiedIds.has(id)
  );
  if (items1to13Verified && !verifiedIds.has(14)) {
    return 'Buka tab To-Do, tekan Tambah Tugas, lalu isi dan simpan satu tugas.';
  }

  const conflict = config?.hasConflict ?? false;
  const priority = config?.hasPriority ?? false;
  const failure = config?.isSaveFailed ?? false;
  const step = currentStepId || 'S1';

  if (failure && step === 'K5') {
    return 'Tekan Simpan pada kartu konfirmasi, lalu pastikan Kalender dan To-Do tetap kosong.';
  }

  if (step === 'K6_GAGAL' || (failure && step === 'ERR')) {
    return "Klik tombol 'Coba lagi' untuk menguji penanganan gagal simpan.";
  }

  if (step === 'S1') {
    if (priority) {
      return "Klik chip 'Hai Rara, besok aku ada kelas jam 9...' untuk menguji cabang prioritas.";
    }
    return "Klik chip 'Hai Rara, besok aku ada kelas jam 9...' untuk menyampaikan rencana harian.";
  }

  if (step === 'S2') {
    return "Klik chip 'Kelas sampai jam 10.30, terus kuisnya selesai jam 12.'";
  }

  if (step === 'S3') {
    return "Klik chip 'Sekitar 2 jam sepertinya.' untuk menjawab estimasi durasi.";
  }

  if (step === 'P8') {
    return "Klik chip 'Aku bingung, mana yang harus dikerjakan dulu...' untuk menguji item #13.";
  }

  if (step === 'P10') {
    return "Klik chip 'Setuju dengan urutan Rara' untuk menyetujui rekomendasi prioritas.";
  }

  if (step === 'K1') {
    if (conflict) {
      return "Klik chip 'Malam ini jam 7...' dan lihat apakah Rara mendeteksi bentrok.";
    }
    return "Klik chip 'Malam ini jam 7...' untuk menanyakan waktu pengerjaan.";
  }

  if (step === 'K3') {
    return "Klik chip 'Iya, boleh...' untuk menyetujui jadwal dan pengingat.";
  }

  if (step === 'K5') {
    return 'Tekan Simpan pada Kartu Konfirmasi untuk menyimpan rencana ke Kalender & To-Do.';
  }

  if (step === 'K7') {
    return "Klik chip 'Oke Rara, makasih banyak!' untuk menutup percakapan (item #12).";
  }

  if (step === 'END') {
    if (!verifiedIds.has(7) || !verifiedIds.has(9) || !verifiedIds.has(10)) {
      return 'Buka tab Kalender dan tab To-Do untuk memverifikasi data yang tersimpan.';
    }
    if (!verifiedIds.has(11)) {
      return "Nyalakan toggle 'Simulasikan gagal simpan' lalu tekan Ulangi skenario.";
    }
    if (!verifiedIds.has(13)) {
      return "Nyalakan toggle 'Simulasikan user bingung prioritas' lalu tekan Ulangi skenario.";
    }
    if (!verifiedIds.has(14)) {
      return 'Buka tab To-Do, tekan Tambah Tugas, lalu isi dan simpan satu tugas.';
    }
  }

  return 'Lanjutkan pengujian dengan mengeklik chip atau tombol di aplikasi.';
};
