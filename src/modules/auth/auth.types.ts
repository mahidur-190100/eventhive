export type SignupInput = {
  name: string;
  email: string;
  password: string;
  role?: 'attendee' | 'organizer';
};

export type LoginInput = {
  email: string;
  password: string;
};