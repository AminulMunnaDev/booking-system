import { Inbox } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// columns: [{ header: "Name", cell: (row) => row.name, className: "text-right" }]
export default function DataTable({ columns, rows, loading, emptyText = "Nothing found." }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200/85 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader className="bg-slate-50/90">
            <TableRow className="border-b border-slate-200/80 hover:bg-transparent">
              {columns.map((c) => (
                <TableHead
                  key={c.header}
                  className={`h-11 px-4 text-[11px] font-bold uppercase tracking-wider text-slate-500 ${c.className || ""}`}
                >
                  {c.header}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              [1, 2, 3, 4].map((skeletonRow) => (
                <TableRow key={skeletonRow} className="hover:bg-transparent">
                  {columns.map((c) => (
                    <TableCell key={c.header} className="px-4 py-3.5">
                      <div className="h-4 w-24 animate-pulse rounded-md bg-slate-100" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : rows.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={columns.length} className="py-12 text-center">
                  <Inbox className="mx-auto h-8 w-8 text-slate-300" />
                  <p className="mt-2 text-sm font-medium text-slate-500">{emptyText}</p>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={row.id} className="border-b border-slate-100 transition-colors hover:bg-emerald-50/35">
                  {columns.map((c) => (
                    <TableCell key={c.header} className={`px-4 py-3 text-sm ${c.className || ""}`}>
                      {c.cell(row)}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
