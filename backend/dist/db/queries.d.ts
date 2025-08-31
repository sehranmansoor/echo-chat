interface User {
    id: number;
    alias: string;
    username: string;
    password_hash: string;
}
export declare const findUserByUsernameQuery = "\n  SELECT * FROM users\n  WHERE username = ?\n";
export declare const findUserByAliasQuery = "\n  SELECT * FROM users\n  WHERE alias = ?\n";
export declare const updateUserQuery = "\n  UPDATE users\n  SET alias = ?, username = ?, password_hash = ?\n  WHERE id = ?\n";
export declare const deleteUserQuery = "\n  DELETE FROM users\n  WHERE id = ?\n";
export declare function createUser(alias: string, username: string, password: string): Promise<User | Error>;
export declare function findUserById(id: string): Promise<User | null>;
export declare function findUserByUsername(username: string): Promise<User | null>;
export declare function findUserByAlias(alias: string): Promise<User | null>;
export declare function updateUser(id: string, alias: string, username: string, password?: string): Promise<User | null>;
export declare function deleteUser(id: string): Promise<boolean>;
export declare function verifyPassword(plainPassword: string, hashedPassword: string): Promise<boolean>;
export declare function checkUserExists(username: string): Promise<boolean>;
export {};
//# sourceMappingURL=queries.d.ts.map