import type { User } from '../../domain/entities/user.js';

export interface UserProfileRecord {
  user: User;
  avatarUrl: string | null;
  profileUpdatedAt: Date | null;
}

export interface UserProfileDetails {
  avatarUrl: string | null;
}
