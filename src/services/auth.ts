// @ts-nocheck
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Strategy as JwtStrategy, ExtractJwt } from "passport-jwt";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export class AuthService implements Service {
  constructor(
    private logger: Logger,
    private config: Config
  ) {}

  async initialize(): Promise<void> {
    // Local Strategy
    passport.use(
      new LocalStrategy(
        {
          usernameField: "email",
          passwordField: "password",
        },
        async (email, password, done) => {
          try {
            // You would implement your user lookup logic here
            const user = await this.findUserByEmail(email);
            if (!user) {
              return done(null, false, { message: "Invalid credentials" });
            }

            const isValid = await bcrypt.compare(password, user.password);
            if (!isValid) {
              return done(null, false, { message: "Invalid credentials" });
            }

            return done(null, user);
          } catch (error) {
            return done(error);
          }
        }
      )
    );

    // JWT Strategy
    passport.use(
      new JwtStrategy(
        {
          jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
          secretOrKey: this.config.auth.jwtSecret,
        },
        async (payload, done) => {
          try {
            const user = await this.findUserById(payload.sub);
            if (user) {
              return done(null, user);
            } else {
              return done(null, false);
            }
          } catch (error) {
            return done(error, false);
          }
        }
      )
    );

    // Serialization
    passport.serializeUser((user: any, done) => {
      done(null, user.id);
    });

    passport.deserializeUser(async (id: string, done) => {
      try {
        const user = await this.findUserById(id);
        done(null, user);
      } catch (error) {
        done(error, null);
      }
    });

    this.logger.info("Auth service initialized ✓");
  }

  async destroy(): Promise<void> {
    // Passport doesn't need explicit cleanup
    this.logger.info("Auth service disconnected");
  }

  async healthCheck(): Promise<boolean> {
    return true; // Always healthy as it's just passport configuration
  }

  initialize() {
    return passport.initialize();
  }

  session() {
    return passport.session();
  }

  authenticate(strategy: string, options?: any) {
    return passport.authenticate(strategy, options);
  }

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.config.auth.saltRounds);
  }

  async comparePassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  generateToken(payload: any): string {
    return jwt.sign(payload, this.config.auth.jwtSecret, {
      expiresIn: this.config.auth.jwtExpiresIn,
    });
  }

  verifyToken(token: string): any {
    return jwt.verify(token, this.config.auth.jwtSecret);
  }

  // These methods should be implemented based on your database service
  private async findUserByEmail(email: string): Promise<any> {
    // Implement user lookup by email
    throw new Error("Not implemented - connect to your database service");
  }

  private async findUserById(id: string): Promise<any> {
    // Implement user lookup by ID
    throw new Error("Not implemented - connect to your database service");
  }
}
