import type { Applicant, Application, ChatMessage, Recruitment } from "./types";

export const recruitments: Recruitment[] = [
  {
    id: "ai-web",
    title: "AIで課題解決するWebサービスを一緒に作りませんか？",
    hackathonName: "AI開発甲子園",
    description:
      "AIを活用した課題解決型Webサービスを開発します。機械学習モデルの実装や、フロントエンドまで幅広く関わっていただける方を募集しています。",
    requiredSkills: ["Python", "React", "Firebase", "Tailwind CSS"],
    capacity: 5,
    applied: 3,
    ownerId: "tanaka",
    deadline: "2025/06/20",
    createdAt: "2025/05/28",
    category: "AI/機械学習",
    status: "募集中",
  },
  {
    id: "education-web",
    title: "教育系Webアプリの開発メンバーを募集！",
    hackathonName: "Webチャレンジ2025",
    description:
      "学習体験を改善する教育系Webアプリを作ります。TypeScriptとFirebaseが得意な方を歓迎します。",
    requiredSkills: ["TypeScript", "Firebase"],
    capacity: 4,
    applied: 2,
    ownerId: "sato",
    deadline: "2025/06/18",
    createdAt: "2025/05/27",
    category: "Webアプリ",
    status: "募集中",
  },
  {
    id: "iot-web",
    title: "IoTデバイスとWebアプリの連携プロジェクト",
    hackathonName: "IoT Innovators",
    description:
      "センサー情報をWebで可視化するチームです。バックエンドやデバイス連携に興味がある方を探しています。",
    requiredSkills: ["Python", "MongoDB"],
    capacity: 4,
    applied: 2,
    ownerId: "kondo",
    deadline: "2025/06/18",
    createdAt: "2025/05/26",
    category: "IoT",
    status: "募集中",
  },
  {
    id: "designer",
    title: "デザイナー募集！UI/UXにこだわったプロダクトを作りたい",
    hackathonName: "Design Sprint Cup",
    description:
      "ユーザー体験から磨き込むチームです。Figmaでのプロトタイプ制作やUI設計を任せたいです。",
    requiredSkills: ["Figma", "UI/UX"],
    capacity: 3,
    applied: 1,
    ownerId: "yamada",
    deadline: "2025/06/25",
    createdAt: "2025/05/25",
    category: "デザイン",
    status: "締切間近",
  },
  {
    id: "backend",
    title: "バックエンドエンジニア募集（TypeScript）",
    hackathonName: "Serverless Hack",
    description:
      "API設計とデータベース設計を中心に担当してくれるメンバーを募集しています。",
    requiredSkills: ["TypeScript", "Next.js"],
    capacity: 2,
    applied: 1,
    ownerId: "ito",
    deadline: "2025/06/22",
    createdAt: "2025/05/24",
    category: "バックエンド",
    status: "募集中",
  },
];

export const applications: Application[] = [
  {
    id: "app-1",
    recruitmentTitle: recruitments[0].title,
    appliedAt: "2025/05/30",
    status: "審査中",
  },
  {
    id: "app-2",
    recruitmentTitle: recruitments[1].title,
    appliedAt: "2025/05/28",
    status: "承認",
  },
  {
    id: "app-3",
    recruitmentTitle: recruitments[3].title,
    appliedAt: "2025/05/25",
    status: "不承認",
  },
  {
    id: "app-4",
    recruitmentTitle: recruitments[2].title,
    appliedAt: "2025/05/20",
    status: "審査中",
  },
];

export const applicants: Applicant[] = [
  {
    id: "hana",
    name: "山田 花子",
    role: "学生",
    skills: ["TypeScript", "React"],
    appliedAt: "2025/05/30",
    status: "審査中",
  },
  {
    id: "ichiro",
    name: "鈴木 一郎",
    role: "機械学習",
    skills: ["Python"],
    appliedAt: "2025/05/29",
    status: "審査中",
  },
  {
    id: "ken",
    name: "佐藤 健",
    role: "フロントエンド",
    skills: ["Next.js", "Tailwind CSS"],
    appliedAt: "2025/05/28",
    status: "承認",
  },
  {
    id: "mai",
    name: "高橋 真央",
    role: "デザイン",
    skills: ["Figma"],
    appliedAt: "2025/05/27",
    status: "不承認",
  },
];

export const chatMessages: ChatMessage[] = [
  {
    id: "msg-1",
    sender: "佐藤 健",
    text: "よろしくお願いします！一緒に頑張りましょう！",
    time: "10:30",
  },
  {
    id: "msg-2",
    sender: "田中 太郎",
    text: "こちらこそ、よろしくお願いします！何から進めていきましょうか？",
    time: "10:31",
    mine: true,
  },
  {
    id: "msg-3",
    sender: "山田 花子",
    text: "ありがとうございます！まずは認証について相談したいです。",
    time: "10:32",
  },
];
