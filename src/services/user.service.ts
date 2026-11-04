export interface UserProfile {
  id: number;
  firstName: string;
  lastName?: string;
  username?: string;
  fileCount: number;
  firstSeen: number;
  lastSeen: number;
}

export class UserService {
  private kv?: KVNamespace;
  private static memoryUsers = new Map<number, UserProfile>();

  constructor(kv?: KVNamespace) {
    this.kv = kv;
  }

  /**
   * Checks if user is new or returning, and saves/updates their record.
   * Returns true if user is first-time visitor.
   */
  async handleUserVisit(
    id: number,
    firstName: string,
    lastName?: string,
    username?: string
  ): Promise<boolean> {
    const key = `user:${id}`;
    let isFirstTime = false;

    if (this.kv) {
      try {
        const raw = await this.kv.get(key);
        if (!raw) {
          isFirstTime = true;
          const profile: UserProfile = {
            id,
            firstName,
            lastName,
            username,
            fileCount: 0,
            firstSeen: Date.now(),
            lastSeen: Date.now(),
          };
          await this.kv.put(key, JSON.stringify(profile));
          await this.incrementTotalUsersCount();
        } else {
          const profile = JSON.parse(raw) as UserProfile;
          profile.firstName = firstName;
          profile.lastName = lastName;
          profile.username = username;
          profile.lastSeen = Date.now();
          await this.kv.put(key, JSON.stringify(profile));
        }
      } catch (err) {
        console.error('KV user visit error:', err);
      }
    } else {
      // Memory fallback
      if (!UserService.memoryUsers.has(id)) {
        isFirstTime = true;
        UserService.memoryUsers.set(id, {
          id,
          firstName,
          lastName,
          username,
          fileCount: 0,
          firstSeen: Date.now(),
          lastSeen: Date.now(),
        });
      } else {
        const profile = UserService.memoryUsers.get(id)!;
        profile.firstName = firstName;
        profile.lastName = lastName;
        profile.username = username;
        profile.lastSeen = Date.now();
      }
    }

    return isFirstTime;
  }

  private async incrementTotalUsersCount(): Promise<void> {
    if (!this.kv) return;
    try {
      const current = (await this.kv.get('stats:total_users')) || '0';
      const updated = parseInt(current, 10) + 1;
      await this.kv.put('stats:total_users', updated.toString());
    } catch (e) {
      console.error('Failed to increment stats:total_users', e);
    }
  }

  async getTotalUsersCount(): Promise<number> {
    if (this.kv) {
      try {
        const val = await this.kv.get('stats:total_users');
        if (val) return parseInt(val, 10);
      } catch (e) {}
    }
    return UserService.memoryUsers.size;
  }
}
