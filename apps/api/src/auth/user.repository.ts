import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import type { ProfileDto, RegisterDto } from './auth.dto.js';
import type { UserEntity } from './user.schema.js';
@Injectable()
export class UserRepository {
  constructor(@InjectModel('User') private readonly model: Model<UserEntity>) {}
  findByEmail(email: string) {
    return this.model.findOne({ email: email.toLowerCase() }).select('+password').exec();
  }
  findById(id: string) {
    return this.model.findById(id).exec();
  }
  create(input: RegisterDto) {
    return this.model.create(input);
  }
  update(id: string, input: ProfileDto) {
    return this.model
      .findByIdAndUpdate(id, { $set: input }, { new: true, runValidators: true })
      .exec();
  }
}
