export interface StoredUser {
  id: number;
  first_name: string;
  last_name?: string;
  username?: string;
  first_seen: number;
  last_seen: number;
}
