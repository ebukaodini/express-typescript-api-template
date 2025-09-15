import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { PrismaClient } from "@prisma/client";
import { mockDeep } from "jest-mock-extended";
import UserRepo from "@/features/user/user.repo";
import UserDto from "@/features/user/user.dto";
import User from "@/features/user/user.entity";
import { DatabaseService } from "@/services/database";
import { globalTestSetup } from "../../config";

describe("UserRepo", () => {
  globalTestSetup();

  let userRepo: UserRepo;
  let mockPrisma: ReturnType<typeof mockDeep<PrismaClient>>;
  let mockDatabaseService: jest.Mocked<DatabaseService>;

  beforeEach(() => {
    mockPrisma = mockDeep<PrismaClient>();
    mockDatabaseService = {
      db: mockPrisma,
    } as unknown as jest.Mocked<DatabaseService>;
    userRepo = new UserRepo(mockDatabaseService);
  });

  describe("create", () => {
    it("should create a user successfully", async () => {
      // Arrange
      const userDto: UserDto = { name: "John Doe" };
      const expectedUser: User = {
        id: 1,
        ...userDto,
      };

      mockPrisma.user.create.mockResolvedValue(expectedUser);

      // Act
      const result = await userRepo.create(userDto);

      // Assert
      expect(mockPrisma.user.create).toHaveBeenCalledWith({
        data: userDto,
      });
      expect(result).toEqual(expectedUser);
    });

    it("should throw error when create fails", async () => {
      // Arrange
      const userDto: UserDto = { name: "John Doe" };
      const error = new Error("Database error");

      mockPrisma.user.create.mockRejectedValue(error);

      // Act & Assert
      await expect(userRepo.create(userDto)).rejects.toThrow("Database error");
    });
  });

  describe("findAll", () => {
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

      mockPrisma.user.findMany.mockResolvedValue(users);

      // Act
      const result = await userRepo.findAll();

      // Assert
      expect(mockPrisma.user.findMany).toHaveBeenCalledWith();
      expect(result).toEqual(users);
    });

    it("should throw error when findAll fails", async () => {
      // Arrange
      const error = new Error("Database error");
      mockPrisma.user.findMany.mockRejectedValue(error);

      // Act & Assert
      await expect(userRepo.findAll()).rejects.toThrow("Database error");
    });
  });

  describe("userNameExists", () => {
    it("should return user if name exists", async () => {
      // Arrange
      const userName = "John Doe";
      const user: User = {
        id: 1,
        name: userName,
      };

      mockPrisma.user.findFirst.mockResolvedValue(user);

      // Act
      const result = await userRepo.userNameExists(userName);

      // Assert
      expect(mockPrisma.user.findFirst).toHaveBeenCalledWith({
        where: { name: userName },
      });
      expect(result).toEqual(user);
    });

    it("should return null if name does not exist", async () => {
      // Arrange
      const userName = "NonExistent";
      mockPrisma.user.findFirst.mockResolvedValue(null);

      // Act
      const result = await userRepo.userNameExists(userName);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe("findOne", () => {
    it("should return user by id", async () => {
      // Arrange
      const userId = 1;
      const user: User = {
        id: userId,
        name: "John",
      };

      mockPrisma.user.findFirstOrThrow.mockResolvedValue(user);

      // Act
      const result = await userRepo.findOne(userId);

      // Assert
      expect(mockPrisma.user.findFirstOrThrow).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toEqual(user);
    });

    it("should throw error when user not found", async () => {
      // Arrange
      const userId = 999;
      const error = new Error("User not found");
      mockPrisma.user.findFirstOrThrow.mockRejectedValue(error);

      // Act & Assert
      await expect(userRepo.findOne(userId)).rejects.toThrow("User not found");
    });
  });

  describe("update", () => {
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

      mockPrisma.user.update.mockResolvedValue(updatedUser);

      // Act
      const result = await userRepo.update(userId, userDto);

      // Assert
      expect(mockPrisma.user.update).toHaveBeenCalledWith({
        data: userDto,
        where: { id: userId },
      });
      expect(result).toEqual(updatedUser);
    });

    it("should throw error when update fails", async () => {
      // Arrange
      const userId = 999;
      const userDto: UserDto = {
        name: "Updated Name",
      };
      const error = new Error("User not found");

      mockPrisma.user.update.mockRejectedValue(error);

      // Act & Assert
      await expect(userRepo.update(userId, userDto)).rejects.toThrow(
        "User not found"
      );
    });
  });

  describe("delete", () => {
    it("should delete user successfully", async () => {
      // Arrange
      const userId = 1;
      const deletedUser: User = {
        id: userId,
        name: "John",
      };

      mockPrisma.user.delete.mockResolvedValue(deletedUser);

      // Act
      const result = await userRepo.delete(userId);

      // Assert
      expect(mockPrisma.user.delete).toHaveBeenCalledWith({
        where: { id: userId },
      });
      expect(result).toEqual(deletedUser);
    });

    it("should throw error when delete fails", async () => {
      // Arrange
      const userId = 999;
      const error = new Error("User not found");

      mockPrisma.user.delete.mockRejectedValue(error);

      // Act & Assert
      await expect(userRepo.delete(userId)).rejects.toThrow("User not found");
    });
  });
});
