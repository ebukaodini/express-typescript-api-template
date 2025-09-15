import { before, DELETE, GET, PATCH, POST, route } from "awilix-router-core";
import { Request, Response, BaseResponse } from "@/middlewares/extend-express";
import { validator } from "@/middlewares/validator";
import UserDto from "./user.dto";
import UserService from "./user.service";

@route("/users")
export default class UserController {
  constructor(private userService: UserService) {}

  @POST()
  @before(validator(UserDto, "create"))
  async createUser(req: Request, res: Response): Promise<BaseResponse> {
    try {
      const data = UserDto.fromJson(req.body);
      const user = await this.userService.createUser(data);
      return res.success("User created.", UserDto.toJson(user));
    } catch (error: any) {
      return res.error("User not created!", error.message);
    }
  }

  @GET()
  async findAllUsers(req: Request, res: Response): Promise<BaseResponse> {
    try {
      const users = await this.userService.findAllUsers();
      return res.success("All users.", UserDto.toArray(users));
    } catch (error: any) {
      return res.error("Users not found!", error.message);
    }
  }

  @GET()
  @route("/:id")
  async findOneUser(req: Request, res: Response): Promise<BaseResponse> {
    try {
      const user = await this.userService.findOneUser(Number(req.params.id));
      return res.success("User details.", UserDto.toJson(user));
    } catch (error: any) {
      return res.error("User not found!", error.message);
    }
  }

  @PATCH()
  @route("/:id")
  @before(validator(UserDto, "update"))
  async updateUser(req: Request, res: Response): Promise<BaseResponse> {
    try {
      const data = UserDto.fromJson(req.body);
      const user = await this.userService.updateUser(
        Number(req.params.id),
        data
      );
      return res.success("User updated.", UserDto.toJson(user));
    } catch (error: any) {
      return res.error("User not updated!", error.message);
    }
  }

  @DELETE()
  @route("/:id")
  async deleteUser(req: Request, res: Response): Promise<BaseResponse> {
    try {
      const user = await this.userService.deleteUser(Number(req.params.id));
      return res.success("User deleted.", UserDto.toJson(user));
    } catch (error: any) {
      return res.error("User not deleted!", error.message);
    }
  }
}
