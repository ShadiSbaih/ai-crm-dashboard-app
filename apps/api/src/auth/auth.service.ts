import type { AuthResult, User } from '@crm/contracts';
import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import bcrypt from 'bcryptjs';
import type { HydratedDocument } from 'mongoose';
import type { LoginDto, ProfileDto, RegisterDto } from './auth.dto.js';
import { UserRepository } from './user.repository.js';
import type { UserEntity } from './user.schema.js';
const toUser = (record: HydratedDocument<UserEntity>): User => ({
  id: record._id.toString(),
  name: record.name,
  email: record.email,
  role: record.role,
  company: record.company,
  avatar: record.avatar,
  createdAt: record.createdAt.toISOString(),
});
@Injectable()
export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwt: JwtService,
  ) {}
  private async session(record: HydratedDocument<UserEntity>): Promise<AuthResult> {
    const user = toUser(record);
    return { user, token: await this.jwt.signAsync({ id: user.id }) };
  }
  async register(input: RegisterDto) {
    if (await this.users.findByEmail(input.email))
      throw new ConflictException('An account with that email already exists');
    return this.session(
      await this.users.create({ ...input, password: await bcrypt.hash(input.password, 10) }),
    );
  }
  async login(input: LoginDto) {
    const record = await this.users.findByEmail(input.email);
    if (!record || !(await bcrypt.compare(input.password, record.password)))
      throw new UnauthorizedException('Invalid email or password');
    return this.session(record);
  }
  async authenticate(token: string): Promise<User> {
    let id: string;
    try {
      const decoded: unknown = await this.jwt.verifyAsync(token);
      if (
        !decoded ||
        typeof decoded !== 'object' ||
        !('id' in decoded) ||
        typeof decoded.id !== 'string'
      )
        throw new Error('Invalid token');
      id = decoded.id;
    } catch {
      throw new UnauthorizedException('Not authorized, token invalid or expired');
    }
    const record = await this.users.findById(id);
    if (!record) throw new UnauthorizedException('Not authorized, user no longer exists');
    return toUser(record);
  }
  async updateProfile(id: string, input: ProfileDto) {
    const updates = {
      ...input,
      ...(input.password ? { password: await bcrypt.hash(input.password, 10) } : {}),
    };
    const record = await this.users.update(id, updates);
    if (!record) throw new UnauthorizedException('Not authorized, user no longer exists');
    return toUser(record);
  }
}
