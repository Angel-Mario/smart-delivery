"use client";
// @no-compiler
"use no memo";

import { api } from "@my-better-t-app/backend/convex/_generated/api";
import { useAction, useMutation, useQuery } from "convex/react";
import UserTable from "./_components/UserTable";

export type User = {
  _id: any;
  email: string;
  name: string;
  role: "admin" | "delivery" | string;
};

export default function Page() {
  const users = useQuery(api.users.getUsers);
  const createUser = useAction(api.users.createUser);
  const deleteUser = useMutation(api.users.deleteUser);

  async function handleCreate(input: any) {
    return await createUser(input as any);
  }

  async function handleDelete(ids: any[]) {
    await Promise.all(ids.map((id) => deleteUser({ userId: id })));
  }

  return (
    <div className="w-full">
      <UserTable
        onCreateUser={handleCreate}
        onDeleteUsers={handleDelete}
        users={users ?? []}
      />
    </div>
  );
}
