export type Task = {
  id: string;
  title: string;
  description: string | null;
  visibility: "private" | "shared";
  owner_id: string;
  partner_id: string | null;
  completed: boolean;
  points: number;
  due_date: string | null;
  created_at: string;
};
export type Reward = {
  id: string;
  user_id: string;
  title: string;
  cost: number;
  redeemed: boolean;
  created_at: string;
};
export type Mood = {
  id: string;
  user_id: string;
  mood: "happy" | "calm" | "tired" | "stressed";
  note: string | null;
  created_at: string;
};
