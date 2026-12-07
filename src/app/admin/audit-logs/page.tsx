"use client";

import { useEffect, useState } from "react";
import { Shield } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface AuditRow {
  _id: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string;
  createdAt: string;
}

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/audit-logs")
      .then((r) => r.json())
      .then((data: { items?: AuditRow[]; error?: string }) => {
        if (data.error) setError(data.error);
        else setLogs(data.items || []);
      })
      .catch(() => setError("Unable to load audit logs"));
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-extrabold text-[#0f2544]">
          <Shield className="h-6 w-6" />
          Security Audit Logs
        </h2>
        <p className="text-sm text-slate-600">
          Immutable log of administrative logins, content workflow approvals, and RBAC changes.
        </p>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
          {error}
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity ({logs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {logs.length === 0 ? (
            <p className="text-sm text-slate-500">No audit records yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 uppercase text-slate-500">
                    <th className="py-2 pr-4">Timestamp</th>
                    <th className="py-2 pr-4">Actor</th>
                    <th className="py-2 pr-4">Action</th>
                    <th className="py-2">Resource</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {logs.map((log) => (
                    <tr key={log._id}>
                      <td className="py-2 pr-4 whitespace-nowrap text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2 pr-4">
                        <span className="font-semibold">{log.actorEmail || "system"}</span>{" "}
                        {log.actorRole ? (
                          <Badge variant="slate">{log.actorRole}</Badge>
                        ) : null}
                      </td>
                      <td className="py-2 pr-4 font-mono font-bold text-[#0f2544]">
                        {log.action}
                      </td>
                      <td className="py-2 text-slate-600">
                        {log.resourceType} {log.resourceId ? `(${log.resourceId})` : ""}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
