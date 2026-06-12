export const collections = {
  users: "users",
  recruitments: "recruitments",
  applications: "applications",
  chatRooms: "chatRooms",
  messages: "messages",
} as const;

export type UserDocument = {
  uid: string;
  name: string;
  iconUrl: string;
  bio: string;
  skills: string[];
  githubUrl: string;
  portfolioUrl: string;
  createdAt: Date;
};

export type RecruitmentDocument = {
  id: string;
  title: string;
  hackathonName: string;
  description: string;
  requiredSkills: string[];
  capacity: number;
  ownerId: string;
  deadline: Date;
  createdAt: Date;
};

export type ApplicationDocument = {
  id: string;
  recruitmentId: string;
  applicantId: string;
  status: "pending" | "approved" | "rejected";
  createdAt: Date;
};

export type ChatRoomDocument = {
  id: string;
  recruitmentId: string;
  members: string[];
  updatedAt: Date;
};

export type MessageDocument = {
  id: string;
  roomId: string;
  senderId: string;
  text: string;
  createdAt: Date;
};
