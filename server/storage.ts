import { users, chatMessages, type User, type InsertUser, type ChatMessage, type InsertChatMessage } from "@shared/schema";
import { supabase } from "./supabase";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  validatePassword(email: string, password: string): Promise<User | null>;
  saveChatMessage(message: InsertChatMessage): Promise<ChatMessage>;
  getUserChatHistory(userEmail: string): Promise<ChatMessage[]>;
}

export class SupabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password_hash,
      fullName: data.full_name,
      phoneNumber: data.phone_number
    } as User;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password_hash,
      fullName: data.full_name,
      phoneNumber: data.phone_number
    } as User;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password_hash,
      fullName: data.full_name,
      phoneNumber: data.phone_number
    } as User;
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const { data, error } = await supabase
      .from('app_users')
      .select('*')
      .eq('phone_number', phoneNumber)
      .single();

    if (error || !data) {
      return undefined;
    }

    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password_hash,
      fullName: data.full_name,
      phoneNumber: data.phone_number
    } as User;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    console.log('[SUPABASE] Creating user:', insertUser.email);
    
    const { data, error } = await supabase
      .from('app_users')
      .insert([{
        username: insertUser.username || insertUser.email,
        email: insertUser.email,
        password_hash: insertUser.password,
        full_name: insertUser.fullName,
        phone_number: insertUser.phoneNumber,
        is_verified: true
      }])
      .select()
      .single();

    if (error) {
      console.error('[SUPABASE] Error creating user:', error);
      throw new Error(`Failed to create user: ${error.message}`);
    }

    if (!data) {
      throw new Error('Failed to create user: No data returned');
    }

    console.log('[SUPABASE] User created successfully:', data.email);
    
    return {
      id: data.id,
      username: data.username,
      email: data.email,
      password: data.password_hash,
      fullName: data.full_name,
      phoneNumber: data.phone_number
    } as User;
  }

  async validatePassword(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) {
      return null;
    }

    if (user.password === password) {
      return user;
    }

    return null;
  }

  async saveChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    console.log('[SUPABASE] Saving chat message for user:', message.userEmail);
    console.log('[SUPABASE] Message details:', { userId: message.userId, fullName: message.fullName });
    
    // Simple insert that should work - skip user_id for now due to schema cache
    const { data, error } = await supabase
      .from('chat_messages')
      .insert([{
        user_email: message.userEmail,
        full_name: message.fullName,
        question: message.question,
        response: message.response || null,
        created_at: message.createdAt
      }])
      .select()
      .single();

    if (error) {
      console.error('[SUPABASE] Error saving chat message:', error);
      throw new Error(`Failed to save chat message: ${error.message}`);
    }

    if (!data) {
      throw new Error('Failed to save chat message: No data returned');
    }

    console.log('[SUPABASE] Chat message saved successfully');
    
    return {
      id: data.id,
      userId: data.user_id,
      userEmail: data.user_email,
      fullName: data.full_name,
      question: data.question,
      response: data.response,
      createdAt: data.created_at
    } as ChatMessage;
  }

  async getUserChatHistory(userEmail: string): Promise<ChatMessage[]> {
    const { data, error } = await supabase
      .from('chat_messages')
      .select('*')
      .eq('user_email', userEmail)
      .order('created_at', { ascending: false })
      .limit(50); // Get last 50 messages

    if (error) {
      console.error('[SUPABASE] Error fetching chat history:', error);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map(item => ({
      id: item.id,
      userId: item.user_id,
      userEmail: item.user_email,
      fullName: item.full_name,
      question: item.question,
      response: item.response,
      createdAt: item.created_at
    })) as ChatMessage[];
  }
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  currentId: number;

  constructor() {
    this.users = new Map();
    this.currentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.email === email,
    );
  }

  async getUserByPhone(phoneNumber: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.phoneNumber === phoneNumber,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async validatePassword(email: string, password: string): Promise<User | null> {
    const user = await this.getUserByEmail(email);
    if (!user) {
      return null;
    }

    if (user.password === password) {
      return user;
    }

    return null;
  }

  async saveChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    // Stub implementation for memory storage
    return {
      id: Date.now(),
      userId: message.userId,
      userEmail: message.userEmail,
      fullName: message.fullName,
      question: message.question,
      response: message.response,
      createdAt: message.createdAt
    } as ChatMessage;
  }

  async getUserChatHistory(userEmail: string): Promise<ChatMessage[]> {
    // Stub implementation for memory storage
    return [];
  }
}

export const storage = new SupabaseStorage();
