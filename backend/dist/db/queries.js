import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import db from "./database.js";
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
  SELECT * FROM users
  WHERE alias = ?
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
export async function createUser(alias, username, password) {
    try {
        const saltRounds = 10;
        const password_hash = await bcrypt.hash(password, saltRounds);
        const id = uuidv4();
        return new Promise((resolve, reject) => {
            db.run(createUserQuery, [id, alias, username, password_hash], function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                findUserById(id)
                    .then((user) => {
                    if (user) {
                        resolve(user);
                    }
                    else {
                        reject(new Error("Failed to retrieve created user"));
                    }
                })
                    .catch(reject);
            });
        });
    }
    catch (error) {
        return error;
    }
}
export function findUserById(id) {
    return new Promise((resolve, reject) => {
        db.get(findUserByIdQuery, [id], (err, row) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(row || null);
        });
    });
}
export function findUserByUsername(username) {
    return new Promise((resolve, reject) => {
        db.get(findUserByUsernameQuery, [username], (err, row) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(row || null);
        });
    });
}
export function findUserByAlias(alias) {
    return new Promise((resolve, reject) => {
        db.get(findUserByAliasQuery, [alias], (err, row) => {
            if (err) {
                reject(err);
                return;
            }
            resolve(row || null);
        });
    });
}
export function updateUser(id, alias, username, password) {
    return new Promise(async (resolve, reject) => {
        try {
            let password_hash;
            if (password) {
                const saltRounds = 10;
                password_hash = await bcrypt.hash(password, saltRounds);
            }
            else {
                const existingUser = await findUserById(id);
                if (!existingUser) {
                    reject(new Error("User not found"));
                    return;
                }
                password_hash = existingUser.password_hash;
            }
            db.run(updateUserQuery, [alias, username, password_hash, id], function (err) {
                if (err) {
                    reject(err);
                    return;
                }
                if (this.changes === 0) {
                    resolve(null);
                    return;
                }
                findUserById(id).then(resolve).catch(reject);
            });
        }
        catch (error) {
            reject(error);
        }
    });
}
export function deleteUser(id) {
    return new Promise((resolve, reject) => {
        db.run(deleteUserQuery, [id], function (err) {
            if (err) {
                reject(err);
                return;
            }
            resolve(this.changes > 0);
        });
    });
}
export async function verifyPassword(plainPassword, hashedPassword) {
    try {
        return await bcrypt.compare(plainPassword, hashedPassword);
    }
    catch (error) {
        return false;
    }
}
export async function checkUserExists(username) {
    try {
        const userByUsername = await findUserByUsername(username);
        return !!userByUsername;
    }
    catch (error) {
        throw error;
    }
}
//# sourceMappingURL=queries.js.map