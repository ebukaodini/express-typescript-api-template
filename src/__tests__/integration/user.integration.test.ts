import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach,
} from "@jest/globals";
import { PrismaClient } from "@prisma/client";
import request from "supertest";
import { Application } from "../../app/application";
import UserDto from "@/features/user/user.dto";

describe("User Integration Tests", () => {
  let app: Application;
  let prisma: PrismaClient;
  let server: any;

  beforeAll(async () => {
    // Use test database
    process.env.NODE_ENV = "test";
    process.env.DATABASE_URL =
      process.env.TEST_DATABASE_URL ||
      "postgresql://test:test@localhost:5432/test_db";

    // Initialize test application
    app = new Application();
    await app.start();

    // Get Express app instance for supertest
    server = (app as any).app; // You may need to expose this in your Application class

    // Initialize Prisma for cleanup
    prisma = new PrismaClient();
  });

  afterAll(async () => {
    await app.stop();
    await prisma.$disconnect();
  });

  beforeEach(async () => {
    // Clean database before each test
    await prisma.user.deleteMany();
  });

  describe("POST /users", () => {
    it("should create a new user", async () => {
      // Arrange
      const newUser = {
        name: "John Doe",
        email: "john@example.com",
      };

      // Act
      const response = await request(server)
        .post("/users")
        .send(newUser)
        .expect(200);

      // Assert
      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("User created.");
      expect(response.body.data).toMatchObject({
        name: newUser.name,
        email: newUser.email,
      });
      expect(response.body.data.id).toBeDefined();

      // Verify in database
      const dbUser = await prisma.user.findUnique({
        where: { id: response.body.data.id },
      });
      expect(dbUser).toMatchObject(newUser);
    });

    it("should return error when creating user with duplicate name", async () => {
      // Arrange
      const userData = {
        name: "John Doe",
        email: "john@example.com",
      };

      // Create first user
      await prisma.user.create({ data: userData });

      // Act
      const response = await request(server)
        .post("/users")
        .send({ ...userData, email: "different@example.com" })
        .expect(200);

      // Assert
      expect(response.body.success).toBe(false);
      expect(response.body.message).toBe("User not created!");
      expect(response.body.error).toBe("User already exists");
    });

    it("should return validation error for invalid data", async () => {
      // Act
      const response = await request(server)
        .post("/users")
        .send({}) // Empty body
        .expect(400); // Assuming validator middleware returns 400

      // Assert should be based on your validator middleware behavior
    });
  });

  // describe("GET /users", () => {
  //   it("should return all users", async () => {
  //     // Arrange
  //     const users = [
  //       { name: "John Doe", email: "john@example.com" },
  //       { name: "Jane Smith", email: "jane@example.com" },
  //     ];

  //     for (const user of users) {
  //       await prisma.user.create({ data: user });
  //     }

  //     // Act
  //     const response = await request(server).get("/users").expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(true);
  //     expect(response.body.message).toBe("All users.");
  //     expect(response.body.data).toHaveLength(2);
  //     expect(response.body.data).toEqual(
  //       expect.arrayContaining([
  //         expect.objectContaining({
  //           name: "John Doe",
  //           email: "john@example.com",
  //         }),
  //         expect.objectContaining({
  //           name: "Jane Smith",
  //           email: "jane@example.com",
  //         }),
  //       ])
  //     );
  //   });

  //   it("should return empty array when no users exist", async () => {
  //     // Act
  //     const response = await request(server).get("/users").expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(true);
  //     expect(response.body.data).toEqual([]);
  //   });
  // });

  // describe("GET /users/:id", () => {
  //   it("should return user by id", async () => {
  //     // Arrange
  //     const userData = { name: "John Doe", email: "john@example.com" };
  //     const createdUser = await prisma.user.create({ data: userData });

  //     // Act
  //     const response = await request(server)
  //       .get(`/users/${createdUser.id}`)
  //       .expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(true);
  //     expect(response.body.message).toBe("User details.");
  //     expect(response.body.data).toMatchObject({
  //       id: createdUser.id,
  //       name: userData.name,
  //       email: userData.email,
  //     });
  //   });

  //   it("should return error for non-existent user", async () => {
  //     // Act
  //     const response = await request(server).get("/users/999").expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(false);
  //     expect(response.body.message).toBe("User not found!");
  //   });
  // });

  // describe("PATCH /users/:id", () => {
  //   it("should update user successfully", async () => {
  //     // Arrange
  //     const userData = { name: "John Doe", email: "john@example.com" };
  //     const createdUser = await prisma.user.create({ data: userData });
  //     const updateData = { name: "Jane Doe", email: "jane@example.com" };

  //     // Act
  //     const response = await request(server)
  //       .patch(`/users/${createdUser.id}`)
  //       .send(updateData)
  //       .expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(true);
  //     expect(response.body.message).toBe("User updated.");
  //     expect(response.body.data).toMatchObject({
  //       id: createdUser.id,
  //       name: updateData.name,
  //       email: updateData.email,
  //     });

  //     // Verify in database
  //     const updatedUser = await prisma.user.findUnique({
  //       where: { id: createdUser.id },
  //     });
  //     expect(updatedUser).toMatchObject(updateData);
  //   });

  //   it("should return error for non-existent user", async () => {
  //     // Arrange
  //     const updateData = { name: "Jane Doe", email: "jane@example.com" };

  //     // Act
  //     const response = await request(server)
  //       .patch("/users/999")
  //       .send(updateData)
  //       .expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(false);
  //     expect(response.body.message).toBe("User not updated!");
  //   });
  // });

  // describe("DELETE /users/:id", () => {
  //   it("should delete user successfully", async () => {
  //     // Arrange
  //     const userData = { name: "John Doe", email: "john@example.com" };
  //     const createdUser = await prisma.user.create({ data: userData });

  //     // Act
  //     const response = await request(server)
  //       .delete(`/users/${createdUser.id}`)
  //       .expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(true);
  //     expect(response.body.message).toBe("User deleted.");
  //     expect(response.body.data).toMatchObject({
  //       id: createdUser.id,
  //       name: userData.name,
  //       email: userData.email,
  //     });

  //     // Verify deletion in database
  //     const deletedUser = await prisma.user.findUnique({
  //       where: { id: createdUser.id },
  //     });
  //     expect(deletedUser).toBeNull();
  //   });

  //   it("should return error for non-existent user", async () => {
  //     // Act
  //     const response = await request(server).delete("/users/999").expect(200);

  //     // Assert
  //     expect(response.body.success).toBe(false);
  //     expect(response.body.message).toBe("User not deleted!");
  //   });
  // });

  // describe("Error handling", () => {
  //   it("should handle database connection errors gracefully", async () => {
  //     // This test would require mocking database failures
  //     // Implementation depends on your error handling strategy
  //   });

  //   it("should validate request data properly", async () => {
  //     // Test various validation scenarios
  //     const invalidData = [
  //       {}, // empty object
  //       { name: "" }, // empty name
  //       { email: "invalid-email" }, // invalid email format
  //       { name: "a".repeat(256) }, // name too long
  //     ];

  //     for (const data of invalidData) {
  //       const response = await request(server).post("/users").send(data);

  //       // Expect validation error (status depends on your validator middleware)
  //       expect([400, 422]).toContain(response.status);
  //     }
  //   });
  // });
});
