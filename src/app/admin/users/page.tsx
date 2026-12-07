"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { RoleSlug } from "@/types";

interface UserRow {
  _id: string;
  name: string;
  email: string;
  roleSlug: RoleSlug;
  title?: string;
  isActive: boolean;
}

interface RoleRow {
  slug: RoleSlug;
  name: string;
  description: string;
  permissions: string[];
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [roleSlug, setRoleSlug] = useState<RoleSlug>("journalist");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadUsers() {
    const res = await fetch("/api/admin/users");
    const data = (await res.json()) as {
      users?: UserRow[];
      roles?: RoleRow[];
      error?: string;
    };
    if (!res.ok) {
      setError(data.error || "Unable to load users");
      return;
    }
    setUsers(data.users || []);
    setRoles(data.roles || []);
  }

  useEffect(() => {
    let mounted = true;
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data: { users?: UserRow[]; roles?: RoleRow[]; error?: string }) => {
        if (!mounted) return;
        if (data.error) {
          setError(data.error);
          return;
        }
        setUsers(data.users || []);
        setRoles(data.roles || []);
      });
    return () => {
      mounted = false;
    };
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMessage("");
    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, roleSlug, title }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setError(data.error || "Failed to create user");
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setTitle("");
    setMessage("User created with RBAC permissions.");
    await loadUsers();
  }

  async function toggleActive(u: UserRow) {
    await fetch(`/api/admin/users/${u._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !u.isActive }),
    });
    await loadUsers();
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#0f2544]">
          <Users className="h-6 w-6" />
          Users & Role-Based Access Control
        </h2>
        <p className="text-sm text-slate-600">
          All permissions are enforced server-side across API routes and Server Actions.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          {message}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Create Staff Account</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleCreate} className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <Input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full Name"
            />
            <Input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email"
            />
            <Input
              required
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (min 8 chars)"
            />
            <Select
              value={roleSlug}
              onChange={(e) => setRoleSlug(e.target.value as RoleSlug)}
            >
              <option value="journalist">Journalist</option>
              <option value="editor">Editor</option>
              <option value="legal_reviewer">Legal Reviewer</option>
              <option value="video_manager">Video Manager</option>
              <option value="administrator">Administrator</option>
              <option value="super_admin">Super Admin</option>
            </Select>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Designation (e.g. Senior Advocate)"
            />
            <Button type="submit">Create User</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Staff Directory ({users.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="divide-y divide-slate-100">
            {users.map((u) => (
              <div
                key={u._id}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div>
                  <span className="font-bold text-slate-900">{u.name}</span>{" "}
                  <span className="text-xs text-slate-500">({u.email})</span>
                  <div className="mt-1 flex gap-2">
                    <Badge variant="default">{u.roleSlug}</Badge>
                    <Badge variant={u.isActive ? "emerald" : "destructive"}>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toggleActive(u)}
                >
                  {u.isActive ? "Suspend" : "Activate"}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>RBAC Role Matrix</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {roles.map((r) => (
            <div key={r.slug} className="rounded-lg border border-slate-200 p-3 text-xs">
              <div className="font-bold text-[#0f2544]">{r.name}</div>
              <p className="mt-0.5 text-slate-600">{r.description}</p>
              <p className="mt-2 font-mono text-[11px] text-slate-500">
                {r.permissions.join(", ")}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
