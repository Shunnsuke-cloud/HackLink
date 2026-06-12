export type Page =
  | "top"
  | "login"
  | "home"
  | "list"
  | "detail"
  | "create"
  | "profile"
  | "profileEdit"
  | "applications"
  | "manage"
  | "applicants"
  | "chats"
  | "chat";

export type Recruitment = {
  id: string;
  title: string;
  hackathonName: string;
  description: string;
  requiredSkills: string[];
  capacity: number;
  applied: number;
  ownerId: string;
  deadline: string;
  createdAt: string;
  category: string;
  status: "募集中" | "締切間近" | "募集終了";
};

export type Application = {
  id: string;
  recruitmentTitle: string;
  appliedAt: string;
  status: "審査中" | "承認" | "不承認";
};

export type Applicant = {
  id: string;
  name: string;
  role: string;
  skills: string[];
  appliedAt: string;
  status: "審査中" | "承認" | "不承認";
};

export type ChatMessage = {
  id: string;
  sender: string;
  text: string;
  time: string;
  mine?: boolean;
};
