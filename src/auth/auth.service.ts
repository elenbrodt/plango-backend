import { Injectable } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class AuthService {
  private supabase;

  constructor() {
    process.env.NODE_ENV === 'development'
      ? (this.supabase = createClient(
          process.env.SUPABASE_URL_STAGING || '',
          process.env.SUPABASE_SERVICE_ROLE_KEY_STAGING || '',
        ))
      : (this.supabase = createClient(
          process.env.SUPABASE_URL || '',
          process.env.SUPABASE_SERVICE_ROLE_KEY || '',
        ));
  }

  async verifyToken(token: string) {
    try {
      const { data, error } = await this.supabase.auth.getUser(token);

      if (error || !data.user) {
        return null;
      }

      return data.user;
    } catch (error) {
      return null;
    }
  }

  async createUser(email: string, password: string) {
    const { data, error } = await this.supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });

    if (error) {
      throw error;
    }

    return data.user;
  }

  getSupabaseClient() {
    return this.supabase;
  }
}
