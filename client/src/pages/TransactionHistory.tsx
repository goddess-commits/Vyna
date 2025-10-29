import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { format } from "date-fns";

type CreditTransaction = {
  id: string;
  amount: number;
  balanceAfter: number;
  reason: string;
  metadata: string | null;
  createdAt: string;
};

type TransactionsData = {
  transactions: CreditTransaction[];
  total: number;
};

const reasonLabels: Record<string, string> = {
  image_generation: "Image Generation",
  video_generation: "Video Generation",
  video_generation_kling: "Video Generation (Kling)",
  video_generation_tavus: "Video Generation (Tavus)",
  video_generation_huggingface: "Video Generation (HuggingFace)",
  monthly_reset: "Monthly Reset",
  purchase: "Credit Purchase",
  bonus: "Bonus Credits",
  refund: "Refund",
};

export default function TransactionHistory() {
  const [page, setPage] = useState(0);
  const limit = 50;
  const offset = page * limit;

  const { data, isLoading, error } = useQuery<TransactionsData>({
    queryKey: ["/api/usage/transactions", { limit, offset }],
  });

  const totalPages = data ? Math.ceil(data.total / limit) : 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-50 via-cyan-50 to-pink-50 dark:from-slate-950 dark:via-violet-950 dark:to-slate-900">
      <nav className="relative z-10 border-b border-white/10 dark:border-white/5 bg-white/40 dark:bg-slate-900/40 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link
              href="/"
              className="text-2xl font-bold bg-gradient-to-r from-violet-600 to-cyan-600 bg-clip-text text-transparent hover:opacity-80 transition-opacity"
              data-testid="link-home"
            >
              Vyna
            </Link>
            <div className="flex gap-4">
              <Link href="/studio" data-testid="link-studio">
                <Button variant="ghost" data-testid="button-studio">Studio</Button>
              </Link>
              <Link href="/usage" data-testid="link-usage">
                <Button variant="ghost" data-testid="button-usage">Usage</Button>
              </Link>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="space-y-6">
          <div className="flex items-center gap-4">
            <Link href="/usage" data-testid="link-back">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-4xl font-bold text-slate-900 dark:text-white" data-testid="text-title">
                Transaction History
              </h1>
              <p className="text-slate-600 dark:text-slate-400 mt-2">
                Complete audit log of all credit transactions
              </p>
            </div>
          </div>

          <Card className="bg-white/60 dark:bg-slate-900/60 backdrop-blur-xl border-white/20 dark:border-white/10" data-testid="card-transactions">
            <CardHeader>
              <CardTitle>Credit Transactions</CardTitle>
              <CardDescription>
                {data && `Showing ${offset + 1}-${Math.min(offset + limit, data.total)} of ${data.total} transactions`}
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(10)].map((_, i) => (
                    <Skeleton key={i} className="h-12" />
                  ))}
                </div>
              ) : error || !data ? (
                <div className="text-center py-12 text-red-600 dark:text-red-400" data-testid="text-error">
                  Failed to load transactions. Please try again later.
                </div>
              ) : data.transactions.length === 0 ? (
                <div className="text-center py-12 text-slate-600 dark:text-slate-400" data-testid="text-empty">
                  No transactions yet.
                </div>
              ) : (
                <>
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead data-testid="header-date">Date</TableHead>
                          <TableHead data-testid="header-type">Type</TableHead>
                          <TableHead className="text-right" data-testid="header-amount">Amount</TableHead>
                          <TableHead className="text-right" data-testid="header-balance">Balance After</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {data.transactions.map((txn) => (
                          <TableRow key={txn.id} data-testid={`row-transaction-${txn.id}`}>
                            <TableCell className="font-medium" data-testid={`cell-date-${txn.id}`}>
                              {format(new Date(txn.createdAt), "MMM d, yyyy h:mm a")}
                            </TableCell>
                            <TableCell data-testid={`cell-type-${txn.id}`}>
                              <div className="flex flex-col">
                                <span className="font-medium">
                                  {reasonLabels[txn.reason] || txn.reason}
                                </span>
                                {txn.metadata && (
                                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-xs">
                                    {txn.metadata}
                                  </span>
                                )}
                              </div>
                            </TableCell>
                            <TableCell
                              className={`text-right font-bold ${
                                txn.amount > 0
                                  ? "text-green-600 dark:text-green-400"
                                  : "text-red-600 dark:text-red-400"
                              }`}
                              data-testid={`cell-amount-${txn.id}`}
                            >
                              {txn.amount > 0 ? "+" : ""}
                              {txn.amount}
                            </TableCell>
                            <TableCell className="text-right font-medium" data-testid={`cell-balance-${txn.id}`}>
                              {txn.balanceAfter}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between mt-6" data-testid="pagination">
                      <Button
                        variant="outline"
                        onClick={() => setPage(Math.max(0, page - 1))}
                        disabled={page === 0}
                        data-testid="button-prev"
                      >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Previous
                      </Button>
                      <span className="text-sm text-slate-600 dark:text-slate-400" data-testid="text-page">
                        Page {page + 1} of {totalPages}
                      </span>
                      <Button
                        variant="outline"
                        onClick={() => setPage(Math.min(totalPages - 1, page + 1))}
                        disabled={page >= totalPages - 1}
                        data-testid="button-next"
                      >
                        Next
                        <ChevronRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
