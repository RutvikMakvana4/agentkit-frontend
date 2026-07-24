import Link from "next/link";
import { ListTree } from "lucide-react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "@/components/ui/table";
import { ExecutionStatusBadge } from "@/components/executions/execution-status-badge";
import { ComingNext } from "@/components/layout/coming-next";
import { getExecutions } from "@/lib/mock-data";

export default async function ExecutionsPage() {
  const executions = await getExecutions();

  if (executions.length === 0) {
    return (
      <ComingNext
        icon={ListTree}
        title="No executions yet"
        description="Runs from the playground or the public API will show up here."
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Agent</TableHead>
          <TableHead>Input</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Latency</TableHead>
          <TableHead>Tokens</TableHead>
          <TableHead>Tool calls</TableHead>
          <TableHead>Run at</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {executions.map((execution) => (
          <TableRow key={execution.id} className="cursor-pointer">
            <TableCell>
              <Link
                href={`/executions/${execution.id}`}
                className="block font-medium hover:text-primary"
              >
                {execution.agentName}
              </Link>
            </TableCell>
            <TableCell className="max-w-64 truncate text-muted-foreground">
              <Link href={`/executions/${execution.id}`}>
                {execution.input}
              </Link>
            </TableCell>
            <TableCell>
              <ExecutionStatusBadge status={execution.status} />
            </TableCell>
            <TableCell className="font-mono text-xs">
              {(execution.latencyMs / 1000).toFixed(2)}s
            </TableCell>
            <TableCell className="font-mono text-xs">
              {execution.tokens}
            </TableCell>
            <TableCell className="font-mono text-xs">
              {execution.toolCalls.length}
            </TableCell>
            <TableCell className="text-xs text-muted-foreground">
              {new Date(execution.createdAt).toLocaleString()}
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
