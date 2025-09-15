import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { Request, Response, BaseResponse } from "@/middlewares/extend-express";
import UserController from "@/features/user/user.controller";
import UserService from "@/features/user/user.service";
import UserDto from "@/features/user/user.dto";
import User from "@/features/user/user.entity";

// Mock the UserService
jest.mock("@/features/user/user.service");
jest.mock("@/middlewares/validator", () => ({
  validator: jest.fn(),
}));

describe("UserController", () => {
  let userController: UserController;
  let mockUserService: jest.Mocked<UserService>;
  let mockRequest: Partial<Request>;
  let mockResponse: Partial<Response>;

  beforeEach(() => {
    mockUserService = new UserService(
      jest.fn() as any
    ) as jest.Mocked<UserService>;
    userController = new UserController(mockUserService);

    // Create mock response with chainable methods
    // const successResponse = () => ({
    //   message: "",
    //   data: null,
    //   statusCode: 200,
    // });
    // const errorResponse = { message: "", error: "" };

    // mockResponse = {
    //   success: jest.fn().mockReturnValue(successResponse),
    //   error: jest.fn().mockReturnValue(errorResponse),
    // };

    // const successResponse = () => ({
    //   message: "",
    //   data: null,
    //   statusCode: 200,
    // });
    // const errorResponse = { message: "", error: "", statusCode: 400 };

    mockResponse = {
      success: jest.fn(
        (message: string, data?: any): BaseResponse => ({
          message,
          data,
        })
      ),
      error: jest.fn(
        (message: string, data?: any): BaseResponse => ({
          message,
          data,
        })
      ),
    };

    mockRequest = {
      body: {},
      params: {},
    };
  });

  describe("createUser", () => {
    it("should create user successfully", async () => {
      // Arrange
      const userDto = { name: "John Doe" };
      const createdUser: User = {
        id: 1,
        ...userDto,
      };

      mockRequest.body = userDto;
      mockUserService.createUser.mockResolvedValue(createdUser);

      // Mock UserDto methods
      const mockFromJson = jest.fn().mockReturnValue(userDto);
      const mockToJson = jest.fn().mockReturnValue(createdUser);
      (UserDto.fromJson as jest.Mock) = mockFromJson;
      (UserDto.toJson as jest.Mock) = mockToJson;

      // Act
      const result = await userController.createUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(UserDto.fromJson).toHaveBeenCalledWith(userDto);
      expect(mockUserService.createUser).toHaveBeenCalledWith(userDto);
      expect(UserDto.toJson).toHaveBeenCalledWith(createdUser);
      expect(mockResponse.success).toHaveBeenCalledWith(
        "User created.",
        createdUser
      );
    });

    it("should handle service errors", async () => {
      // Arrange
      const userDto = { name: "John Doe" };
      const error = new Error("User already exists");

      mockRequest.body = userDto;
      mockUserService.createUser.mockRejectedValue(error);

      const mockFromJson = jest.fn().mockReturnValue(userDto);
      (UserDto.fromJson as jest.Mock) = mockFromJson;

      // Act
      const result = await userController.createUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.error).toHaveBeenCalledWith(
        "User not created!",
        "User already exists"
      );
    });
  });

  describe("findAllUsers", () => {
    it("should return all users successfully", async () => {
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

      mockUserService.findAllUsers.mockResolvedValue(users);

      const mockToArray = jest.fn().mockReturnValue(users);
      (UserDto.toArray as jest.Mock) = mockToArray;

      // Act
      const result = await userController.findAllUsers(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockUserService.findAllUsers).toHaveBeenCalledWith();
      expect(UserDto.toArray).toHaveBeenCalledWith(users);
      expect(mockResponse.success).toHaveBeenCalledWith("All users.", users);
    });

    it("should handle service errors", async () => {
      // Arrange
      const error = new Error("Database error");
      mockUserService.findAllUsers.mockRejectedValue(error);

      // Act
      const result = await userController.findAllUsers(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.error).toHaveBeenCalledWith(
        "Users not found!",
        "Database error"
      );
    });
  });

  describe("findOneUser", () => {
    it("should return user by id successfully", async () => {
      // Arrange
      const userId = 1;
      const user: User = {
        id: userId,
        name: "John",
      };

      mockRequest.params = { id: userId.toString() };
      mockUserService.findOneUser.mockResolvedValue(user);

      const mockToJson = jest.fn().mockReturnValue(user);
      (UserDto.toJson as jest.Mock) = mockToJson;

      // Act
      const result = await userController.findOneUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockUserService.findOneUser).toHaveBeenCalledWith(userId);
      expect(UserDto.toJson).toHaveBeenCalledWith(user);
      expect(mockResponse.success).toHaveBeenCalledWith("User details.", user);
    });

    it("should handle invalid user id", async () => {
      // Arrange
      const error = new Error("User not found");
      mockRequest.params = { id: "999" };
      mockUserService.findOneUser.mockRejectedValue(error);

      // Act
      const result = await userController.findOneUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockUserService.findOneUser).toHaveBeenCalledWith(999);
      expect(mockResponse.error).toHaveBeenCalledWith(
        "User not found!",
        "User not found"
      );
    });
  });

  describe("updateUser", () => {
    it("should update user successfully", async () => {
      // Arrange
      const userId = 1;
      const updateData = { name: "Updated Name" };
      const updatedUser: User = {
        id: userId,
        ...updateData,
      };

      mockRequest.params = { id: userId.toString() };
      mockRequest.body = updateData;
      mockUserService.updateUser.mockResolvedValue(updatedUser);

      const mockFromJson = jest.fn().mockReturnValue(updateData);
      const mockToJson = jest.fn().mockReturnValue(updatedUser);
      (UserDto.fromJson as jest.Mock) = mockFromJson;
      (UserDto.toJson as jest.Mock) = mockToJson;

      // Act
      const result = await userController.updateUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(UserDto.fromJson).toHaveBeenCalledWith(updateData);
      expect(mockUserService.updateUser).toHaveBeenCalledWith(
        userId,
        updateData
      );
      expect(UserDto.toJson).toHaveBeenCalledWith(updatedUser);
      expect(mockResponse.success).toHaveBeenCalledWith(
        "User updated.",
        updatedUser
      );
    });

    it("should handle update errors", async () => {
      // Arrange
      const userId = 999;
      const updateData = { name: "Updated Name" };
      const error = new Error("User not found");

      mockRequest.params = { id: userId.toString() };
      mockRequest.body = updateData;
      mockUserService.updateUser.mockRejectedValue(error);

      const mockFromJson = jest.fn().mockReturnValue(updateData);
      (UserDto.fromJson as jest.Mock) = mockFromJson;

      // Act
      const result = await userController.updateUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.error).toHaveBeenCalledWith(
        "User not updated!",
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

      mockRequest.params = { id: userId.toString() };
      mockUserService.deleteUser.mockResolvedValue(deletedUser);

      const mockToJson = jest.fn().mockReturnValue(deletedUser);
      (UserDto.toJson as jest.Mock) = mockToJson;

      // Act
      const result = await userController.deleteUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockUserService.deleteUser).toHaveBeenCalledWith(userId);
      expect(UserDto.toJson).toHaveBeenCalledWith(deletedUser);
      expect(mockResponse.success).toHaveBeenCalledWith(
        "User deleted.",
        deletedUser
      );
    });

    it("should handle delete errors", async () => {
      // Arrange
      const userId = 999;
      const error = new Error("User not found");

      mockRequest.params = { id: userId.toString() };
      mockUserService.deleteUser.mockRejectedValue(error);

      // Act
      const result = await userController.deleteUser(
        mockRequest as Request,
        mockResponse as Response
      );

      // Assert
      expect(mockResponse.error).toHaveBeenCalledWith(
        "User not deleted!",
        "User not found"
      );
    });
  });
});
