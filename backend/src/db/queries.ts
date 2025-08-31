import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import db from "./database.js";

// Types
interface User {
  id: number;
  alias: string;
  username: string;
  password_hash: string;
}

interface CreateUserResult {
  id: number;
  changes: number;
}

// Queries
const createUserQuery = `
  INSERT INTO users (id, alias, username, password_hash)
  VALUES (?, ?, ?, ?)
`;

const findUserByIdQuery = `
  SELECT * FROM users
  WHERE id = ?
`;

export const findUserByUsernameQuery = `
  SELECT * FROM users
  WHERE username = ?
`;

export const findUserByAliasQuery = `
  SELECT id, alias, username FROM users
  WHERE alias = ?
`;

export const findAllUsersQuery = `
  SELECT id, alias, username FROM users
`;

export const updateUserQuery = `
  UPDATE users
  SET alias = ?, username = ?, password_hash = ?
  WHERE id = ?
`;

export const deleteUserQuery = `
  DELETE FROM users
  WHERE id = ?
`;

export async function createUser(
  alias: string,
  username: string,
  password: string,
): Promise<User | Error> {
  try {
    const saltRounds = 10;
    const password_hash = await bcrypt.hash(password, saltRounds);
    const id = uuidv4();

    return new Promise((resolve, reject) => {
      db.run(
        createUserQuery,
        [id, alias, username, password_hash],
        function (this: CreateUserResult, err: Error | null) {
          if (err) {
            reject(err);
            return;
          }

          findUserById(id)
            .then((user) => {
              if (user) {
                resolve(user);
              } else {
                reject(new Error("Failed to retrieve created user"));
              }
            })
            .catch(reject);
        },
      );
    });
  } catch (error) {
    return error as Error;
  }
}

export function findUserById(id: string): Promise<User | null> {
  return new Promise((resolve, reject) => {
    db.get(findUserByIdQuery, [id], (err: Error | null, row: User) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row || null);
    });
  });
}

export function findUserByUsername(username: string): Promise<User | null> {
  return new Promise((resolve, reject) => {
    db.get(
      findUserByUsernameQuery,
      [username],
      (err: Error | null, row: User) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(row || null);
      },
    );
  });
}

export function findUserByAlias(alias: string): Promise<User | null> {
  return new Promise((resolve, reject) => {
    db.get(findUserByAliasQuery, [alias], (err: Error | null, row: User) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(row || null);
    });
  });
}

export async function findAllUsers(): Promise<User[]> {
  return new Promise((resolve, reject) => {
    db.all(findAllUsersQuery, (err: Error | null, rows: User[]) => {
      if (err) {
        reject(err);
        return;
      }
			resolve(rows || []);
    });
  });
}

export function updateUser(
  id: string,
  alias: string,
  username: string,
  password?: string,
): Promise<User | null> {
  return new Promise(async (resolve, reject) => {
    try {
      let password_hash: string;

      if (password) {
        const saltRounds = 10;
        password_hash = await bcrypt.hash(password, saltRounds);
      } else {
        const existingUser = await findUserById(id);
        if (!existingUser) {
          reject(new Error("User not found"));
          return;
        }
        password_hash = existingUser.password_hash;
      }

      db.run(
        updateUserQuery,
        [alias, username, password_hash, id],
        function (err: Error | null) {
          if (err) {
            reject(err);
            return;
          }

          if (this.changes === 0) {
            resolve(null);
            return;
          }
          findUserById(id).then(resolve).catch(reject);
        },
      );
    } catch (error) {
      reject(error);
    }
  });
}

export function deleteUser(id: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    db.run(deleteUserQuery, [id], function (err: Error | null) {
      if (err) {
        reject(err);
        return;
      }

      resolve(this.changes > 0);
    });
  });
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string,
): Promise<boolean> {
  try {
    return await bcrypt.compare(plainPassword, hashedPassword);
  } catch (error) {
    return false;
  }
}

export async function checkUserExists(username: string): Promise<boolean> {
  try {
    const userByUsername = await findUserByUsername(username);

    return !!userByUsername;
  } catch (error) {
    throw error;
  }
}
