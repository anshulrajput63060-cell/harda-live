import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowUpRight,
  CalendarClock,
  Eye,
  FileText,
  MessageSquare,
  Stethoscope,
  Users,
  FilePenLine,
  Inbox,
} from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { PageLoader, ErrorState } from "@/components/common/States";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber, timeAgo } from "@/lib/format";
import type { DashboardStats } from "@/types";

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: React.ElementType;
}) {
  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="mt-2 font-serif text-2xl font-extrabold">{value}</p>
      {hint ? <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export default function Dashboard() {
  const { data, loading, error, reload } = useApi<DashboardStats>(
    () => getData<DashboardStats>("/admin/dashboard"),
    [],
  );

  if (loading) return <PageLoader />;
  if (error || !data) return <ErrorState message={error || "डैशबोर्ड लोड नहीं हुआ"} onRetry={reload} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">डैशबोर्ड</h1>
          <p className="text-sm text-muted-foreground">न्यूज़रूम की आज की स्थिति एक नज़र में।</p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/admin/articles/new"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
          >
            + नई खबर लिखें
          </Link>
          <Link to="/admin/enquiries" className="rounded-md border border-border px-4 py-2 text-sm font-semibold hover:bg-muted">
            पूछताछ देखें
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="प्रकाशित खबरें" value={formatNumber(data.publishedArticles)} icon={FileText} />
        <StatCard label="ड्राफ्ट" value={data.draftArticles} hint="प्रकाशन बाकी" icon={FilePenLine} />
        <StatCard label="कुल व्यूज़" value={formatNumber(data.totalViews)} icon={Eye} />
        <StatCard label="उपयोगकर्ता" value={data.totalUsers} icon={Users} />
        <StatCard label="नए सबमिशन" value={data.pendingSubmissions} hint="समीक्षा आवश्यक" icon={Inbox} />
        <StatCard label="संपर्क पूछताछ" value={data.contactEnquiries} icon={MessageSquare} />
        <StatCard label="अपॉइंटमेंट अनुरोध" value={data.appointmentEnquiries} icon={Stethoscope} />
        <StatCard label="मॉडरेशन बाकी" value={data.pendingComments} hint="टिप्पणियाँ" icon={CalendarClock} />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="surface p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold">पिछले 14 दिनों का ट्रैफ़िक</h2>
            <Badge variant="secondary" className="rounded-sm">व्यूज़</Badge>
          </div>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.traffic}>
                <defs>
                  <linearGradient id="views" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(349 79% 36%)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="hsl(349 79% 36%)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220 13% 89%)" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis tick={{ fontSize: 11 }} tickLine={false} axisLine={false} width={36} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Area type="monotone" dataKey="views" stroke="hsl(349 79% 36%)" strokeWidth={2} fill="url(#views)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="surface p-5">
          <h2 className="font-serif text-lg font-bold">श्रेणीवार खबरें</h2>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.categoryBreakdown} layout="vertical" margin={{ left: 4, right: 12 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="name" type="category" width={86} tick={{ fontSize: 11 }} tickLine={false} axisLine={false} />
                <Tooltip contentStyle={{ fontSize: 12, borderRadius: 8 }} />
                <Bar dataKey="count" fill="hsl(349 79% 36%)" radius={[0, 4, 4, 0]} barSize={12} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="surface p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold">सबसे ज़्यादा पढ़ी गई खबरें</h2>
            <Link to="/admin/articles" className="text-xs font-semibold text-primary hover:underline">
              सभी <ArrowUpRight className="inline h-3 w-3" />
            </Link>
          </div>
          <table className="mt-3 w-full text-sm">
            <tbody>
              {data.mostViewed.map((article) => (
                <tr key={article.id} className="border-b border-border last:border-0">
                  <td className="py-2.5 pr-2">
                    <Link to={`/news/${article.slug}`} className="line-clamp-2 font-medium hover:text-primary">
                      {article.title}
                    </Link>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">
                      {article.category?.name} · {formatDate(article.publishedAt)}
                    </p>
                  </td>
                  <td className="py-2.5 text-right text-xs font-semibold text-muted-foreground">
                    {formatNumber(article.views)}
                  </td>
                </tr>
              ))}
              {data.mostViewed.length === 0 ? (
                <tr><td className="py-4 text-sm text-muted-foreground">अभी कोई डेटा नहीं।</td></tr>
              ) : null}
            </tbody>
          </table>
        </div>

        <div className="surface p-5">
          <h2 className="font-serif text-lg font-bold">हाल की गतिविधियाँ</h2>
          <ul className="mt-3 space-y-3">
            {data.recentActivities.map((activity) => (
              <li key={activity.id} className="flex gap-3 text-sm">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                <div>
                  <p>{activity.action}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {activity.actor} · {timeAgo(activity.at)}
                  </p>
                </div>
              </li>
            ))}
            {data.recentActivities.length === 0 ? (
              <li className="text-sm text-muted-foreground">कोई गतिविधि दर्ज नहीं।</li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
}
