import { useState } from "react";
import { Check, MessageSquare, Trash2 } from "lucide-react";
import { deleteData, getData, patchData, apiMessage } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState, PageLoader } from "@/components/common/States";
import { formatDateTime } from "@/lib/format";
import { toast } from "sonner";
import type { Comment, Enquiry } from "@/types";

const ENQUIRY_TYPES = [
  { value: "CONTACT", label: "संपर्क" },
  { value: "SUBMISSION", label: "खबर सबमिशन" },
  { value: "APPOINTMENT", label: "अपॉइंटमेंट" },
];

export default function CommunityAdmin({ section }: { section: "enquiries" | "comments" }) {
  return section === "enquiries" ? <EnquiriesAdmin /> : <CommentsAdmin />;
}

function EnquiriesAdmin() {
  const [type, setType] = useState("CONTACT");
  const [noteDraft, setNoteDraft] = useState<Record<number, string>>({});

  const { data, loading, error, reload } = useApi<Enquiry[]>(
    () => getData<Enquiry[]>("/admin/enquiries", { type }),
    [type],
  );

  const update = async (enquiry: Enquiry, status: string, internalNote?: string) => {
    try {
      await patchData(`/admin/enquiries/${type}/${enquiry.id}`, { status, internalNote: internalNote ?? enquiry.internalNote });
      toast.success("अपडेट हो गया");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-extrabold">पूछताछ एवं सबमिशन</h1>
        <p className="text-sm text-muted-foreground">पाठकों के संदेश, खबर सबमिशन और अपॉइंटमेंट अनुरोध।</p>
      </div>

      <Tabs value={type} onValueChange={setType}>
        <TabsList>
          {ENQUIRY_TYPES.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>{item.label}</TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="space-y-3">
          {(data || []).map((enquiry) => (
            <div key={enquiry.id} className="surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-semibold">{enquiry.name} <span className="text-xs font-normal text-muted-foreground">· {enquiry.phone} · {enquiry.email}</span></p>
                  <p className="text-xs text-muted-foreground">{enquiry.subject || "—"} · {formatDateTime(enquiry.createdAt)}</p>
                </div>
                <Badge variant={enquiry.status === "RESOLVED" ? "success" : "accent"} className="rounded-sm">
                  {enquiry.status === "RESOLVED" ? "निपटाया" : "लंबित"}
                </Badge>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm text-foreground/80">{enquiry.message}</p>
              <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                <Textarea
                  rows={2}
                  placeholder="आंतरिक टिप्पणी (केवल एडमिन को दिखेगी)"
                  value={noteDraft[enquiry.id] ?? enquiry.internalNote ?? ""}
                  onChange={(event) => setNoteDraft({ ...noteDraft, [enquiry.id]: event.target.value })}
                  className="text-xs"
                />
                <div className="flex shrink-0 flex-col gap-2">
                  <Button size="sm" variant="outline" onClick={() => update(enquiry, enquiry.status === "RESOLVED" ? "PENDING" : "RESOLVED", noteDraft[enquiry.id])}>
                    <Check /> {enquiry.status === "RESOLVED" ? "पुनः लंबित" : "निपटाया"}
                  </Button>
                  <Button size="sm" variant="ghost" onClick={() => update(enquiry, enquiry.status, noteDraft[enquiry.id])}>
                    टिप्पणी सहेजें
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {data && data.length === 0 ? (
            <p className="surface p-8 text-center text-sm text-muted-foreground">कोई प्रविष्टि नहीं।</p>
          ) : null}
        </div>
      )}
    </div>
  );
}

function CommentsAdmin() {
  const { data, loading, error, reload } = useApi<Comment[]>(
    () => getData<Comment[]>("/admin/comments"),
    [],
  );

  const approve = async (comment: Comment) => {
    try {
      await patchData(`/admin/comments/${comment.id}/approve`);
      toast.success("टिप्पणी स्वीकृत");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  const remove = async (comment: Comment) => {
    if (!window.confirm("टिप्पणी हटाएँ?")) return;
    try {
      await deleteData(`/admin/comments/${comment.id}`);
      toast.success("टिप्पणी हटाई गई");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-extrabold">टिप्पणी मॉडरेशन</h1>
        <p className="text-sm text-muted-foreground">प्रकाशन से पहले टिप्पणियाँ स्वीकृत करें या हटाएँ।</p>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>लेखक</TableHead>
                <TableHead>टिप्पणी</TableHead>
                <TableHead>स्थिति</TableHead>
                <TableHead>समय</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data || []).map((comment) => (
                <TableRow key={comment.id}>
                  <TableCell className="text-sm font-medium">{comment.authorName}</TableCell>
                  <TableCell className="max-w-md text-sm">{comment.content}</TableCell>
                  <TableCell>
                    <Badge variant={comment.approved ? "success" : "muted"} className="rounded-sm">
                      {comment.approved ? "स्वीकृत" : "लंबित"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{formatDateTime(comment.createdAt)}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      {!comment.approved ? (
                        <Button size="icon" variant="ghost" onClick={() => approve(comment)} aria-label="स्वीकृत करें">
                          <Check className="text-emerald-600" />
                        </Button>
                      ) : null}
                      <Button size="icon" variant="ghost" onClick={() => remove(comment)} aria-label="हटाएँ">
                        <Trash2 className="text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {data && data.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">
                    <MessageSquare className="mx-auto mb-2 h-5 w-5" /> कोई टिप्पणी नहीं।
                  </TableCell>
                </TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
