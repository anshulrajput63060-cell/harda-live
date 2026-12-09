import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { deleteData, getData, patchData, apiMessage } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination } from "@/components/common/Pagination";
import { ErrorState, PageLoader } from "@/components/common/States";
import { formatDate, formatNumber } from "@/lib/format";
import { toast } from "sonner";
import type { Article, PageResponse } from "@/types";

const STATUS_LABEL: Record<string, string> = {
  PUBLISHED: "प्रकाशित",
  DRAFT: "ड्राफ्ट",
  SCHEDULED: "शेड्यूल्ड",
  ARCHIVED: "संग्रहीत",
};

export default function ArticlesAdmin() {
  const [page, setPage] = useState(0);
  const [status, setStatus] = useState("");
  const [query, setQuery] = useState("");
  const [searchInput, setSearchInput] = useState("");

  const { data, loading, error, reload } = useApi<PageResponse<Article>>(
    () => getData<PageResponse<Article>>("/admin/articles", { page, size: 10, status: status || undefined, q: query || undefined }),
    [page, status, query],
  );

  const setArticleStatus = async (article: Article, next: string) => {
    try {
      await patchData(`/admin/articles/${article.id}/status`, { status: next });
      toast.success(`स्थिति बदली: ${STATUS_LABEL[next] || next}`);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  const remove = async (article: Article) => {
    if (!window.confirm(`"${article.title}" को स्थायी रूप से हटाएँ?`)) return;
    try {
      await deleteData(`/admin/articles/${article.id}`);
      toast.success("खबर हटा दी गई");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">समाचार प्रबंधन</h1>
          <p className="text-sm text-muted-foreground">खबरें बनाएँ, संपादित करें, प्रकाशित करें या ड्राफ्ट रखें।</p>
        </div>
        <Button asChild><Link to="/admin/articles/new"><Plus /> नई खबर</Link></Button>
      </div>

      <div className="surface flex flex-col gap-3 p-4 sm:flex-row">
        <form
          className="flex flex-1 gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            setPage(0);
            setQuery(searchInput.trim());
          }}
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="शीर्षक खोजें…"
              className="pl-9"
            />
          </div>
          <Button type="submit" variant="outline">खोजें</Button>
        </form>
        <Select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value);
            setPage(0);
          }}
          className="sm:w-48"
          aria-label="स्थिति फ़िल्टर"
        >
          <option value="">सभी स्थितियाँ</option>
          <option value="PUBLISHED">प्रकाशित</option>
          <option value="DRAFT">ड्राफ्ट</option>
          <option value="SCHEDULED">शेड्यूल्ड</option>
        </Select>
      </div>

      {loading ? (
        <PageLoader />
      ) : error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>शीर्षक</TableHead>
                <TableHead>श्रेणी</TableHead>
                <TableHead>स्थिति</TableHead>
                <TableHead>व्यूज़</TableHead>
                <TableHead>तारीख</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.content || []).map((article) => (
                <TableRow key={article.id}>
                  <TableCell className="max-w-md">
                    <p className="line-clamp-2 font-medium">{article.title}</p>
                    <p className="text-[11px] text-muted-foreground">/news/{article.slug}</p>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{article.category?.name || "—"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={article.status === "PUBLISHED" ? "success" : article.status === "SCHEDULED" ? "accent" : "muted"}
                      className="rounded-sm"
                    >
                      {STATUS_LABEL[article.status || ""] || article.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs">{formatNumber(article.views)}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{formatDate(article.publishedAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {article.status === "PUBLISHED" ? (
                        <Button size="sm" variant="ghost" onClick={() => setArticleStatus(article, "DRAFT")}>
                          अनपब्लिश
                        </Button>
                      ) : (
                        <Button size="sm" variant="ghost" onClick={() => setArticleStatus(article, "PUBLISHED")}>
                          पब्लिश
                        </Button>
                      )}
                      <Button size="icon" variant="ghost" asChild aria-label="देखें">
                        <Link to={`/news/${article.slug}`} target="_blank"><Eye /></Link>
                      </Button>
                      <Button size="icon" variant="ghost" asChild aria-label="संपादित करें">
                        <Link to={`/admin/articles/${article.id}/edit`}><Pencil /></Link>
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(article)} aria-label="हटाएँ">
                        <Trash2 className="text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {data && data.content.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="py-10 text-center text-sm text-muted-foreground">
                    कोई खबर नहीं मिली। “नई खबर” से पहली खबर लिखें।
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
          {data ? (
            <div className="border-t border-border p-3">
              <Pagination page={data.page} totalPages={data.totalPages} onChange={setPage} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
