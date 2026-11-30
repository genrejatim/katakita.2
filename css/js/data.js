const materials = [
  {
    id: 1,
    category: "genre",
    icon: "💙",
    title: "Mengenal GenRe",
    description: "Generasi Berencana",
    content: "GenRe atau Generasi Berencana merupakan program yang mendorong remaja untuk merencanakan kehidupan masa depan secara matang. Remaja didorong untuk memiliki pengetahuan, keterampilan, dan sikap positif dalam menjalani kehidupan."
  },
  {
    id: 2,
    category: "krr",
    icon: "🌱",
    title: "Triad KRR",
    description: "Tiga risiko kesehatan reproduksi remaja",
    content: "Triad KRR meliputi tiga risiko utama yang perlu dihindari remaja, yaitu seksualitas berisiko, HIV/AIDS, dan penyalahgunaan NAPZA."
  },
  {
    id: 3,
    category: "family",
    icon: "🏡",
    title: "8 Fungsi Keluarga",
    description: "Membangun keluarga berkualitas",
    content: "Delapan fungsi keluarga meliputi fungsi keagamaan, sosial budaya, cinta kasih, perlindungan, reproduksi, sosialisasi dan pendidikan, ekonomi, serta pembinaan lingkungan."
  },
  {
    id: 4,
    category: "genre",
    icon: "🎯",
    title: "Pendewasaan Usia Perkawinan",
    description: "Merencanakan masa depan",
    content: "Pendewasaan Usia Perkawinan merupakan upaya untuk meningkatkan kesadaran remaja dan keluarga dalam merencanakan kehidupan berkeluarga secara matang."
  },
  {
    id: 5,
    category: "krr",
    icon: "🧠",
    title: "NAPZA",
    description: "Kenali dan hindari penyalahgunaan",
    content: "NAPZA adalah singkatan dari Narkotika, Psikotropika, dan Zat Adiktif lainnya. Pemahaman mengenai risiko NAPZA membantu remaja mengambil keputusan yang sehat dan bertanggung jawab."
  },
  {
    id: 6,
    category: "family",
    icon: "❤️",
    title: "Peran Keluarga",
    description: "Keluarga sebagai lingkungan pertama",
    content: "Keluarga berperan dalam memberikan kasih sayang, perlindungan, pendidikan, serta membangun komunikasi yang sehat bagi seluruh anggotanya."
  }
];

const categories = [
  {icon:"💙",title:"GenRe",description:"Dasar-dasar Generasi Berencana",category:"genre"},
  {icon:"🌱",title:"Triad KRR",description:"Edukasi kesehatan reproduksi remaja",category:"krr"},
  {icon:"🏡",title:"Keluarga",description:"8 fungsi keluarga dan ketahanan keluarga",category:"family"}
];

const quizQuestions = [
  {
    category:"genre",
    question:"Apa kepanjangan dari GenRe?",
    answers:["Generasi Remaja","Generasi Berencana","Gerakan Remaja","Generasi Berkarya"],
    correct:1,
    explanation:"GenRe merupakan singkatan dari Generasi Berencana."
  },
  {
    category:"genre",
    question:"Apa tujuan utama program GenRe?",
    answers:["Meningkatkan popularitas","Mendorong perencanaan kehidupan remaja","Mengurangi kegiatan sekolah","Menggantikan pendidikan formal"],
    correct:1,
    explanation:"Program GenRe mendorong remaja merencanakan kehidupan secara matang."
  },
  {
    category:"krr",
    question:"Triad KRR terdiri dari berapa risiko utama?",
    answers:["Dua","Tiga","Empat","Lima"],
    correct:1,
    explanation:"Triad KRR membahas tiga risiko utama kesehatan reproduksi remaja."
  },
  {
    category:"krr",
    question:"Manakah yang termasuk Triad KRR?",
    answers:["Bullying","HIV/AIDS","Kurang tidur","Kecanduan game"],
    correct:1,
    explanation:"HIV/AIDS merupakan salah satu bagian dari Triad KRR."
  },
  {
    category:"family",
    question:"Berapa jumlah fungsi keluarga?",
    answers:["Enam","Tujuh","Delapan","Sembilan"],
    correct:2,
    explanation:"Terdapat delapan fungsi keluarga."
  },
  {
    category:"family",
    question:"Manakah yang merupakan salah satu fungsi keluarga?",
    answers:["Fungsi ekonomi","Fungsi kompetisi","Fungsi popularitas","Fungsi hiburan digital"],
    correct:0,
    explanation:"Fungsi ekonomi merupakan salah satu dari delapan fungsi keluarga."
  },
  {
    category:"genre",
    question:"Apa arti PUP dalam program GenRe?",
    answers:["Pendidikan Usia Produktif","Pendewasaan Usia Perkawinan","Program Usaha Pemuda","Pemberdayaan Usia Pelajar"],
    correct:1,
    explanation:"PUP adalah Pendewasaan Usia Perkawinan."
  },
  {
    category:"krr",
    question:"Apa kepanjangan dari NAPZA?",
    answers:["Narkotika, Psikotropika, dan Zat Adiktif","Nasional, Psikologi, dan Zat Aktif","Narkotika, Psikologi, dan Zat Alami","Nasional, Psikotropika, dan Zat Aman"],
    correct:0,
    explanation:"NAPZA adalah Narkotika, Psikotropika, dan Zat Adiktif lainnya."
  },
  {
    category:"family",
    question:"Fungsi keluarga yang berkaitan dengan kasih sayang adalah...",
    answers:["Ekonomi","Cinta kasih","Perlindungan","Sosial budaya"],
    correct:1,
    explanation:"Fungsi cinta kasih membangun hubungan emosional yang positif."
  },
  {
    category:"genre",
    question:"Siapa yang menjadi sasaran utama program GenRe?",
    answers:["Remaja dan keluarga","Hanya lansia","Hanya balita","Hanya pekerja"],
    correct:0,
    explanation:"Program GenRe berfokus pada remaja dan lingkungan keluarga."
  }
];

const memoryPairs = [
  ["PUP","Pendewasaan Usia Perkawinan"],
  ["GenRe","Generasi Berencana"],
  ["NAPZA","Narkotika dan Zat Adiktif"],
  ["KRR","Kesehatan Reproduksi Remaja"]
];

const scrambleWords = [
  {word:"GENRE",hint:"Generasi Berencana"},
  {word:"KELUARGA",hint:"Lingkungan pertama"},
  {word:"REMAJA",hint:"Masa transisi kehidupan"},
  {word:"PUP",hint:"Pendewasaan Usia Perkawinan"},
  {word:"KRR",hint:"Kesehatan Reproduksi Remaja"}
];
