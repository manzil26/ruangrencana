export interface ScriptStepParams {
  hasConflict: boolean;
  hasPriority: boolean;
  customSlot?: string;
}

export interface ScriptStepDefinition {
  id: string;
  pathType: 'standard' | 'priority' | 'common';
  keywords: string[];
  chipText: (isPriority: boolean) => string;
  statusIndicator?: 'Menimbang prioritas...' | 'Mengecek Kalender...' | null;
  raraResponse: (params: ScriptStepParams) => string;
  repeatQuestion: (params: ScriptStepParams) => string;
  nextStepId: string;
  checklistToMark?: number[];
  showConfirmationCard?: boolean;
}

export interface ChipItem {
  label: string;
  value: string;
}

export const INITIAL_GREETING_TEXT =
  'Hai! Bagaimana rencanamu hari ini? Ada kelas, tugas, kegiatan pribadi, atau hal lain yang perlu aku bantu atur? Ceritakan saja, ya. 😊';

export const ambilChip = (
  langkahSaatIni: string,
  config: {
    hasConflict: boolean;
    hasPriority: boolean;
    isSaveFailedState?: boolean;
  }
): ChipItem[] => {
  if (langkahSaatIni === 'END') return [];

  if (config.isSaveFailedState || langkahSaatIni === 'K6_GAGAL') {
    return [{ label: 'Coba lagi', value: 'Coba lagi' }];
  }

  switch (langkahSaatIni) {
    case 'S1':
      if (config.hasPriority) {
        const text =
          'Hai Rara, besok aku ada kelas jam 9 pagi dan kuis jam 11. Terus lusa aku harus mengumpulkan proposal, tapi Bab 2 masih belum selesai. Aku juga belum belajar buat kuis, dan harus balas email dosen.';
        return [{ label: text, value: text }];
      } else {
        const text =
          'Hai Rara, besok aku ada kelas jam 9 pagi dan kuis jam 11. Terus lusa aku harus mengumpulkan proposal, tapi Bab 2 masih belum selesai.';
        return [{ label: text, value: text }];
      }

    case 'S2':
      const s2Text = 'Kelas sampai jam 10.30, terus kuisnya selesai jam 12.';
      return [{ label: s2Text, value: s2Text }];

    case 'S3':
      const s3Text = 'Sekitar 2 jam sepertinya.';
      return [{ label: s3Text, value: s3Text }];

    case 'P8':
      const p8Text =
        'Aku bingung, mana yang harus dikerjakan dulu dan mana yang bisa ditunda? Belajar kuis kira-kira 1 jam, balas email dosen cuma 10 menit.';
      return [{ label: p8Text, value: p8Text }];

    case 'P10':
      const p10Value = 'Setuju. Email dosen kubalas sekarang, belajar kuis besok pagi.';
      return [{ label: 'Setuju dengan urutan Rara', value: p10Value }];

    case 'K1':
      const k1Text = 'Malam ini jam 7 sepertinya bisa.';
      return [{ label: k1Text, value: k1Text }];

    case 'K3':
      if (config.hasConflict) {
        const k3ConflictText =
          'Iya, boleh geser ke 20.00-22.00. Ingatkan 15 menit sebelumnya ya.';
        return [{ label: k3ConflictText, value: k3ConflictText }];
      } else {
        const k3Text = 'Iya, boleh. Ingatkan 15 menit sebelumnya ya.';
        return [{ label: k3Text, value: k3Text }];
      }

    case 'K5':
      const k5Text = 'Sudah sesuai, simpan ya';
      return [{ label: k5Text, value: k5Text }];

    case 'K6_GAGAL':
      return [{ label: 'Coba lagi', value: 'Coba lagi' }];

    case 'K7':
      const k7Text = 'Oke Rara, makasih banyak!';
      return [{ label: k7Text, value: k7Text }];

    default:
      return [];
  }
};

export const SCRIPT_STEPS: Record<string, ScriptStepDefinition> = {
  // S1 / P1: Step 1 - User responds to initial greeting
  S1: {
    id: 'S1',
    pathType: 'common',
    keywords: ['kelas', 'kuis', 'proposal'],
    chipText: (isPriority) =>
      isPriority
        ? 'Hai Rara, besok aku ada kelas jam 9 pagi dan kuis jam 11. Terus lusa aku harus mengumpulkan proposal, tapi Bab 2 masih belum selesai. Aku juga belum belajar buat kuis, dan harus balas email dosen.'
        : 'Hai Rara, besok aku ada kelas jam 9 pagi dan kuis jam 11. Terus lusa aku harus mengumpulkan proposal, tapi Bab 2 masih belum selesai.',
    raraResponse: ({ hasPriority }) =>
      hasPriority
        ? 'Wah, besok cukup padat, ya! Aku tangkap ada dua agenda kuliah besok, satu tugas proposal yang harus diselesaikan sebelum Rabu, plus dua hal lain: belajar untuk kuis dan membalas email dosen. Biar jadwalnya tercatat dengan tepat, kelasnya selesai jam berapa dan kuisnya kira-kira selesai jam berapa?'
        : 'Wah, besok cukup padat, ya! Aku tangkap ada dua agenda kuliah besok dan satu tugas proposal yang harus diselesaikan sebelum Rabu. Biar jadwalnya tercatat dengan tepat, kelasnya selesai jam berapa dan kuisnya kira-kira selesai jam berapa?',
    repeatQuestion: () =>
      'Biar jadwalnya tercatat dengan tepat, kelasnya selesai jam berapa dan kuisnya kira-kira selesai jam berapa?',
    nextStepId: 'S2',
    checklistToMark: [1, 2, 4],
  },

  // S2 / P2: Class and quiz duration question
  S2: {
    id: 'S2',
    pathType: 'common',
    keywords: ['10.30', '12'],
    chipText: () => 'Kelas sampai jam 10.30, terus kuisnya selesai jam 12.',
    raraResponse: () =>
      'Oke, berarti besok jadwalmu: Kelas 09.00-10.30 dan Kuis 11.00-12.00. Sekarang soal proposal. Revisi Bab 2 itu kira-kira membutuhkan waktu berapa lama?',
    repeatQuestion: () => 'Revisi Bab 2 itu kira-kira membutuhkan waktu berapa lama?',
    nextStepId: 'S3',
    checklistToMark: [3],
  },

  // S3 / P3: Duration answer -> priority decision or free time question
  S3: {
    id: 'S3',
    pathType: 'common',
    keywords: ['jam', '2'],
    chipText: () => 'Sekitar 2 jam sepertinya.',
    raraResponse: ({ hasPriority }) =>
      hasPriority
        ? 'Baik! Karena proposal harus dikumpulkan Rabu, 4 November, menurutku revisi Bab 2 sebaiknya jadi prioritas utama. Tapi kamu juga punya belajar kuis dan balas email dosen. Mau aku bantu menimbang mana yang dikerjakan dulu dan mana yang bisa ditunda?'
        : 'Baik! Karena proposal harus dikumpulkan Rabu, 4 November, menurutku revisi Bab 2 sebaiknya jadi prioritas utama. Kamu punya waktu luang kapan untuk mengerjakannya? Kalau bisa, kita selesaikan lebih awal supaya besok kamu masih punya waktu untuk mengecek ulang.',
    repeatQuestion: ({ hasPriority }) =>
      hasPriority
        ? 'Mau aku bantu menimbang mana yang dikerjakan dulu dan mana yang bisa ditunda?'
        : 'Kamu punya waktu luang kapan untuk mengerjakan revisi Bab 2?',
    nextStepId: 'BRANCH_PATH', // Resolved dynamically based on hasPriority
    checklistToMark: [6],
  },

  // Priority Path: P8 (User expresses priority confusion)
  P8: {
    id: 'P8',
    pathType: 'priority',
    keywords: ['bingung', 'ditunda', 'dulu'],
    chipText: () =>
      'Aku bingung, mana yang harus dikerjakan dulu dan mana yang bisa ditunda? Belajar kuis kira-kira 1 jam, balas email dosen cuma 10 menit.',
    statusIndicator: 'Menimbang prioritas...',
    raraResponse: () =>
      `Tenang, wajar kok bingung kalau ada banyak hal sekaligus. Aku bandingkan dari tiga hal: deadline, durasi, dan dampaknya.
1) Revisi Bab 2 (deadline Rabu, 4 November, 2 jam, dampak tinggi untuk nilai proposal): jadi prioritas utama.
2) Belajar untuk kuis (kuis Selasa, 3 November pukul 11.00, 1 jam, dampak sedang-tinggi): deadline-nya paling dekat, tapi durasinya singkat, jadi bisa digeser ke Selasa pagi pukul 07.30-08.30, sebelum kelas.
3) Balas email dosen (10 menit, dampak rendah tapi cepat selesai): sebaiknya dibalas sekarang saja supaya tidak mengganjal pikiran.
Menurutku tidak ada yang perlu dibuang sepenuhnya, cukup diatur urutannya. Aku tidak akan menghapus atau menunda apa pun tanpa persetujuanmu. Setuju dengan urutan ini, atau mau kamu ubah?`,
    repeatQuestion: () => 'Setuju dengan urutan ini, atau mau kamu ubah?',
    nextStepId: 'P10',
    checklistToMark: [13],
  },

  // Priority Path: P10 (User agrees with priority)
  P10: {
    id: 'P10',
    pathType: 'priority',
    keywords: ['setuju'],
    chipText: () => 'Setuju. Email dosen kubalas sekarang, belajar kuis besok pagi.',
    raraResponse: () =>
      'Oke, urutannya sudah jelas: email dosen kamu balas sekarang (tidak perlu kusimpan), belajar kuis Selasa 07.30-08.30, dan revisi Bab 2 jadi fokus utama. Nah, malam ini kamu punya waktu luang kapan untuk mengerjakan revisi Bab 2?',
    repeatQuestion: () =>
      'Malam ini kamu punya waktu luang kapan untuk mengerjakan revisi Bab 2?',
    nextStepId: 'K1',
  },

  // Common Step K1: Free time specified (malam ini jam 7)
  K1: {
    id: 'K1',
    pathType: 'common',
    keywords: ['jam 7', '19', 'malam'],
    chipText: () => 'Malam ini jam 7 sepertinya bisa.',
    statusIndicator: 'Mengecek Kalender...',
    raraResponse: ({ hasConflict }) =>
      hasConflict
        ? 'Aku cek dulu, ternyata pukul 19.00-20.00 sudah ada agenda lain. Bagaimana kalau kita geser revisi Bab 2 ke pukul 20.00-22.00, atau kamu punya waktu lain?'
        : 'Pukul 19.00-21.00 malam ini masih kosong dan tidak berbenturan dengan agenda lain. Aku sarankan mulai dengan membaca catatan revisi, lalu kerjakan bagian yang paling perlu diperbaiki. Mau kita jadwalkan pukul 19.00-21.00? Sekalian aku ingatkan 15 menit sebelumnya?',
    repeatQuestion: ({ hasConflict }) =>
      hasConflict
        ? 'Bagaimana kalau kita geser revisi Bab 2 ke pukul 20.00-22.00, atau kamu punya waktu lain?'
        : 'Mau kita jadwalkan pukul 19.00-21.00? Sekalian aku ingatkan 15 menit sebelumnya?',
    nextStepId: 'K3',
    checklistToMark: [5],
  },

  // Common Step K3: User agrees to schedule & reminder
  K3: {
    id: 'K3',
    pathType: 'common',
    keywords: ['iya', 'boleh', 'ingatkan'],
    chipText: (isPriority) => 'Iya, boleh. Ingatkan 15 menit sebelumnya ya.',
    raraResponse: () =>
      'Sebelum aku simpan, coba cek dulu rencana kita. Sudah sesuai semuanya?',
    repeatQuestion: () =>
      'Sebelum aku simpan, coba cek dulu rencana kita. Sudah sesuai semuanya?',
    nextStepId: 'K5',
    checklistToMark: [7, 8],
    showConfirmationCard: true,
  },

  // Common Step K5: User confirms save
  K5: {
    id: 'K5',
    pathType: 'common',
    keywords: ['simpan', 'sesuai'],
    chipText: () => 'Sudah sesuai, simpan ya',
    raraResponse: ({ hasConflict, hasPriority }) => {
      const reminderTime = hasConflict ? '19.45' : '18.45';
      if (hasPriority) {
        return `Siap, semuanya berhasil disimpan! Tugas revisi Bab 2 dan belajar kuis sudah masuk ke To-Do List, jadwal pengerjaannya sudah tercatat di Kalender, dan pengingat sudah diatur pukul ${reminderTime}. Semoga revisinya lancar, ya! Jangan lupa istirahat juga. 😊`;
      }
      return `Siap, semuanya berhasil disimpan! Tugas revisi Bab 2 sudah masuk ke To-Do List, jadwal pengerjaannya sudah tercatat di Kalender, dan pengingat sudah diatur pukul ${reminderTime}. Semoga revisinya lancar, ya! Jangan lupa istirahat juga. 😊`;
    },
    repeatQuestion: () =>
      'Sebelum aku simpan, coba cek dulu rencana kita. Sudah sesuai semuanya?',
    nextStepId: 'K7',
    checklistToMark: [9, 10],
  },

  // Save Failure Step: K6_GAGAL (waiting for Coba lagi)
  K6_GAGAL: {
    id: 'K6_GAGAL',
    pathType: 'common',
    keywords: ['coba lagi', 'coba', 'ulang', 'lagi', 'simpan', 'sesuai'],
    chipText: () => 'Coba lagi',
    raraResponse: () =>
      'Maaf, sepertinya ada kendala saat menyimpan rencanamu. Belum ada perubahan yang berhasil disimpan. Tenang, detail rencanamu masih ada di percakapan ini. Mau coba simpan lagi?',
    repeatQuestion: () =>
      'Mau coba simpan rencanamu lagi?',
    nextStepId: 'K7',
  },

  // Common Step K7: User thanks Rara
  K7: {
    id: 'K7',
    pathType: 'common',
    keywords: ['makasih', 'terima kasih'],
    chipText: () => 'Oke Rara, makasih banyak!',
    raraResponse: () =>
      'Sama-sama! Senang bisa bantu kamu. Semangat terus, ya! Sampai nanti! ❤️',
    repeatQuestion: () => 'Ada lagi yang perlu aku bantu?',
    nextStepId: 'END',
    checklistToMark: [12],
  },
};
