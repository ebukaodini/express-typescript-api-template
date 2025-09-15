import UserDto from "./user.dto";
import User from "./user.entity";
import UserRepo from "./user.repo";

export default class UserService {
  constructor(private userRepo: UserRepo) {}

  async createUser(userDto: UserDto): Promise<User> {
    try {
      const exists = await this.userRepo.userNameExists(userDto.name);
      if (exists) {
        throw new Error("User already exists");
      }

      return await this.userRepo.create(userDto);
    } catch (error: any) {
      throw error;
    }
  }

  async findAllUsers(): Promise<User[]> {
    try {
      return await this.userRepo.findAll();
    } catch (error: any) {
      throw error;
    }
  }

  async findOneUser(userId: number): Promise<User> {
    try {
      return await this.userRepo.findOne(userId);
    } catch (error: any) {
      throw error;
    }
  }

  async updateUser(userId: number, userDto: UserDto): Promise<User> {
    try {
      return await this.userRepo.update(userId, userDto);
    } catch (error: any) {
      throw error;
    }
  }

  async deleteUser(userId: number): Promise<User> {
    try {
      return await this.userRepo.delete(userId);
    } catch (error: any) {
      throw error;
    }
  }
}
