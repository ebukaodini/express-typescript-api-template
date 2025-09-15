import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import UserService from "@/features/user/user.service";
import UserRepo from "@/features/user/user.repo";
import UserDto from "@/features/user/user.dto";
import User from "@/features/user/user.entity";

// Mock the UserRepo
jest.mock("@/features/user/user.repo");

describe("UserService", () => {
  let userService: UserService;
  let mockUserRepo: jest.Mocked<UserRepo>;

  beforeEach(() => {
    mockUserRepo = new UserRepo(jest.fn() as any) as jest.Mocked<UserRepo>;
    userService = new UserService(mockUserRepo);
  });

  describe("createUser", () => {
    it("should create a user when name does not exist", async () => {
      // Arrange
      const userDto: UserDto = { name: "John Doe" };
      const createdUser: User = {
        id: 1,
        ...userDto,
      };

      mockUserRepo.userNameExists.mockResolvedValue(null as unknown as User);
      mockUserRepo.create.mockResolvedValue(createdUser);

      // Act
      const result = await userService.createUser(userDto);

      // Assert
      expect(mockUserRepo.userNameExists).toHaveBeenCalledWith(userDto.name);
      expect(mockUserRepo.create).toHaveBeenCalledWith(userDto);
      expect(result).toEqual(createdUser);
    });

    it("should throw error when user already exists", async () => {
      // Arrange
      const userDto: UserDto = { name: "John Doe" };
      const existingUser: User = {
        id: 1,
        ...userDto,
      };

      mockUserRepo.userNameExists.mockResolvedValue(existingUser);

      // Act & Assert
      await expect(userService.createUser(userDto)).rejects.toThrow(
        "User already exists"
      );
      expect(mockUserRepo.userNameExists).toHaveBeenCalledWith(userDto.name);
      expect(mockUserRepo.create).not.toHaveBeenCalled();
    });

    it("should propagate repository errors", async () => {
      // Arrange
      const userDto: UserDto = { name: "John Doe" };
      const error = new Error("Database connection failed");

      mockUserRepo.userNameExists.mockRejectedValue(error);

      // Act & Assert
      await expect(userService.createUser(userDto)).rejects.toThrow(
        "Database connection failed"
      );
    });
  });

  describe("findAllUsers", () => {
    it("should return all users", async () => {
      // Arrange
      const users: User[] = [
        {
          id: 1,
          name: "John",
        },
        {
          id: 2,
          name: "Jane",
        },
      ];

      mockUserRepo.findAll.mockResolvedValue(users);

      // Act
      const result = await userService.findAllUsers();

      // Assert
      expect(mockUserRepo.findAll).toHaveBeenCalledWith();
      expect(result).toEqual(users);
    });

    it("should return empty array when no users found", async () => {
      // Arrange
      mockUserRepo.findAll.mockResolvedValue([]);

      // Act
      const result = await userService.findAllUsers();

      // Assert
      expect(result).toEqual([]);
    });

    it("should propagate repository errors", async () => {
      // Arrange
      const error = new Error("Database error");
      mockUserRepo.findAll.mockRejectedValue(error);

      // Act & Assert
      await expect(userService.findAllUsers()).rejects.toThrow(
        "Database error"
      );
    });
  });

  describe("findOneUser", () => {
    it("should return user by id", async () => {
      // Arrange
      const userId = 1;
      const user: User = {
        id: userId,
        name: "John",
      };

      mockUserRepo.findOne.mockResolvedValue(user);

      // Act
      const result = await userService.findOneUser(userId);

      // Assert
      expect(mockUserRepo.findOne).toHaveBeenCalledWith(userId);
      expect(result).toEqual(user);
    });

    it("should propagate repository errors when user not found", async () => {
      // Arrange
      const userId = 999;
      const error = new Error("User not found");
      mockUserRepo.findOne.mockRejectedValue(error);

      // Act & Assert
      await expect(userService.findOneUser(userId)).rejects.toThrow(
        "User not found"
      );
    });
  });

  describe("updateUser", () => {
    it("should update user successfully", async () => {
      // Arrange
      const userId = 1;
      const userDto: UserDto = {
        name: "Updated Name",
      };
      const updatedUser: User = {
        id: userId,
        ...userDto,
      };

      mockUserRepo.update.mockResolvedValue(updatedUser);

      // Act
      const result = await userService.updateUser(userId, userDto);

      // Assert
      expect(mockUserRepo.update).toHaveBeenCalledWith(userId, userDto);
      expect(result).toEqual(updatedUser);
    });

    it("should propagate repository errors", async () => {
      // Arrange
      const userId = 999;
      const userDto: UserDto = {
        name: "Updated Name",
      };
      const error = new Error("User not found");

      mockUserRepo.update.mockRejectedValue(error);

      // Act & Assert
      await expect(userService.updateUser(userId, userDto)).rejects.toThrow(
        "User not found"
      );
    });
  });

  describe("deleteUser", () => {
    it("should delete user successfully", async () => {
      // Arrange
      const userId = 1;
      const deletedUser: User = {
        id: userId,
        name: "John",
      };

      mockUserRepo.delete.mockResolvedValue(deletedUser);

      // Act
      const result = await userService.deleteUser(userId);

      // Assert
      expect(mockUserRepo.delete).toHaveBeenCalledWith(userId);
      expect(result).toEqual(deletedUser);
    });

    it("should propagate repository errors", async () => {
      // Arrange
      const userId = 999;
      const error = new Error("User not found");

      mockUserRepo.delete.mockRejectedValue(error);

      // Act & Assert
      await expect(userService.deleteUser(userId)).rejects.toThrow(
        "User not found"
      );
    });
  });
});
