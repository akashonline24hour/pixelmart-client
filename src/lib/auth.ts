import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

function required(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

// One shared MongoDB connection (it also survives hot reloads in development)
const globalForMongo = globalThis as unknown as { _mongoClient?: MongoClient };
const client = (globalForMongo._mongoClient ??= new MongoClient(
  required("MONGODB_URI"),
));
const db = client.db(process.env.DB_NAME || "pixelmart");

const baseURL = process.env.BETTER_AUTH_URL || "http://localhost:3000";

const googleId = process.env.GOOGLE_CLIENT_ID;
const googleSecret = process.env.GOOGLE_CLIENT_SECRET;

const PHONE_PATTERN = /^[+\d][\d\s\-()]{5,19}$/;

export const auth = betterAuth({
  baseURL,
  secret: required("BETTER_AUTH_SECRET"),
  trustedOrigins: [baseURL],
  database: mongodbAdapter(db, { client }),

  emailAndPassword: { enabled: true, minPasswordLength: 6 },

  // Google is switched on only when both of its keys are set
  socialProviders: {
    ...(googleId && googleSecret
      ? { google: { clientId: googleId, clientSecret: googleSecret } }
      : {}),
  },

  user: {
    additionalFields: {
      // input: false means the browser can never set these, not at sign-up and not in a profile update
      role: {
        type: "string",
        required: false,
        defaultValue: "buyer",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      // These two can be edited by the user (validated below)
      phone: { type: "string", required: false },
      bio: { type: "string", required: false },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Runs for every new account, email or Google. Everyone starts as an active buyer.
        before: async (user) => ({
          data: { ...user, role: "buyer", status: "active" },
        }),
      },
    },
  },

  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      const body = (ctx.body ?? {}) as Record<string, unknown>;

      // Password rule from the assignment: an uppercase and a lowercase letter
      if (ctx.path === "/sign-up/email") {
        const password = typeof body.password === "string" ? body.password : "";
        if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
          throw new APIError("BAD_REQUEST", {
            message:
              "Password must include an uppercase and a lowercase letter",
          });
        }
      }

      if (ctx.path === "/sign-up/email" || ctx.path === "/update-user") {
        if (typeof body.name === "string") {
          const length = body.name.trim().length;
          if (length < 2 || length > 60) {
            throw new APIError("BAD_REQUEST", {
              message: "Name must be 2 to 60 characters",
            });
          }
        }
        if (
          typeof body.image === "string" &&
          body.image !== "" &&
          !body.image.startsWith("https://")
        ) {
          throw new APIError("BAD_REQUEST", {
            message: "The photo link must start with https://",
          });
        }
      }

      if (ctx.path === "/update-user") {
        if (
          typeof body.phone === "string" &&
          body.phone !== "" &&
          !PHONE_PATTERN.test(body.phone)
        ) {
          throw new APIError("BAD_REQUEST", {
            message: "Enter a valid phone number",
          });
        }
        if (typeof body.bio === "string" && body.bio.length > 300) {
          throw new APIError("BAD_REQUEST", {
            message: "Bio can be at most 300 characters",
          });
        }
      }
    }),
  },

  plugins: [
    jwt({
      jwt: {
        expirationTime: "15m",
        // The token only identifies the user. The server reads the role from the database.
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
        }),
      },
    }),
  ],
});
