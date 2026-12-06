interface RoleClient {
  rpc: (name: "has_role", args: { _user_id: string; _role: "admin" }) => PromiseLike<{ data: boolean | null; error: unknown }>;
}

export async function assertAdminRole(client: RoleClient, userId: string) {
  const { data, error } = await client.rpc("has_role", { _user_id: userId, _role: "admin" });
  if (error) throw new Error("এডমিন অনুমতি যাচাই করা যায়নি");
  if (data !== true) throw new Error("এই অ্যাকাউন্টে এডমিন অনুমতি নেই");
}