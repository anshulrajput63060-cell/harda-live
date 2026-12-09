import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { AlertCircle, ArrowLeft, BadgeCheck, Clock, Mail, MapPin, Phone } from "lucide-react";
import { getData, postData, apiMessage } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { SmartImage } from "@/components/common/SmartImage";
import { ErrorState, PageLoader } from "@/components/common/States";
import { formatDate } from "@/lib/format";
import { toast } from "sonner";
import type { Doctor } from "@/types";

export default function DoctorDetail() {
  const { slug = "" } = useParams();
  const { data, loading, error, reload } = useApi<Doctor>(
    () => getData<Doctor>(`/public/doctors/${slug}`),
    [slug],
  );
  const [form, setForm] = useState({ name: "", phone: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);

  useSeo({
    title: data ? `${data.name} — ${data.specialisation?.name || "डॉक्टर"}` : "डॉक्टर प्रोफ़ाइल",
    description: data
      ? `${data.name}, ${data.specialisation?.name}, ${data.clinic?.name}, हरदा। परामर्श समय और संपर्क जानकारी।`
      : "हरदा के सत्यापित डॉक्टर की प्रोफ़ाइल",
    image: data?.imageUrl,
  });

  if (loading) return <PageLoader />;
  if (error || !data) {
    return (
      <div className="container-page py-10">
        <ErrorState message={error || "प्रोफ़ाइल नहीं मिली"} onRetry={reload} />
      </div>
    );
  }

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !/^[0-9+\-\s]{8,15}$/.test(form.phone)) {
      toast.error("कृपया नाम और सही फ़ोन नंबर भरें");
      return;
    }
    setBusy(true);
    try {
      await postData("/public/appointments", {
        doctorId: data.id,
        patientName: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email.trim(),
        preferredDate: null,
        message: form.message.trim(),
      });
      toast.success("अनुरोध भेज दिया गया — क्लिनिक संपर्क करेगा");
      setForm({ name: "", phone: "", email: "", message: "" });
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="container-page py-6">
      <Link to="/doctors" className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary">
        <ArrowLeft className="h-3.5 w-3.5" /> सभी डॉक्टर
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <div className="surface flex flex-col gap-5 p-5 sm:flex-row">
            <SmartImage
              src={data.imageUrl}
              alt={data.name}
              ratio="aspect-square"
              wrapperClassName="w-36 shrink-0 rounded-lg"
              className="rounded-lg"
            />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-serif text-2xl font-extrabold sm:text-3xl">{data.name}</h1>
                {data.verified ? (
                  <Badge variant="success" className="gap-1 rounded-sm">
                    <BadgeCheck className="h-3 w-3" /> सत्यापित
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm font-semibold text-primary">{data.specialisation?.name}</p>
              <p className="mt-1 text-sm text-muted-foreground">{data.qualification}</p>
              <div className="mt-3 grid gap-1.5 text-xs text-muted-foreground">
                <p className="flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5 text-primary" /> {data.clinic?.name}, {data.clinic?.address}</p>
                <p className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5 text-primary" /> {data.contactPhone || data.clinic?.phone}</p>
                {data.contactEmail ? <p className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5 text-primary" /> {data.contactEmail}</p> : null}
                <p className="flex items-center gap-1.5"><Clock className="h-3.5 w-3.5 text-primary" /> अनुभव {data.experienceYears ?? "—"} वर्ष</p>
              </div>
              {data.about ? <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{data.about}</p> : null}
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="surface p-4">
              <h2 className="font-serif text-base font-bold">परामर्श समय</h2>
              <table className="mt-2 w-full text-sm">
                <tbody>
                  {data.timings?.length ? (
                    data.timings.map((timing) => (
                      <tr key={`${timing.day}-${timing.from}`} className="border-b border-border last:border-0">
                        <td className="py-1.5 font-medium">{timing.day}</td>
                        <td className="py-1.5 text-right text-muted-foreground">{timing.from} – {timing.to}</td>
                      </tr>
                    ))
                  ) : (
                    <tr><td className="py-2 text-sm text-muted-foreground">समय उपलब्ध नहीं</td></tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="surface p-4">
              <h2 className="font-serif text-base font-bold">उपलब्ध तारीखें</h2>
              {data.availability?.length ? (
                <ul className="mt-2 space-y-1.5 text-sm">
                  {data.availability.slice(0, 6).map((date) => (
                    <li key={date} className="flex items-center gap-2">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      {formatDate(date)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">कृपया क्लिनिक से संपर्क करें।</p>
              )}
              <p className="mt-3 text-[11px] text-muted-foreground">
                समय में बदलाव संभव है — कृपया जाने से पहले पुष्टि करें।
              </p>
            </div>
          </div>

          <div className="mt-6 rounded-md border border-destructive/25 bg-destructive/5 p-4 text-xs text-destructive">
            <p className="flex items-start gap-2">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              यह जानकारी केवल संदर्भ हेतु है। कोई भी दवा या इलाज शुरू करने से पहले योग्य चिकित्सक से परामर्श लें।
              आपात स्थिति में 108 पर कॉल करें।
            </p>
          </div>
        </div>

        <aside className="lg:col-span-4">
          <form onSubmit={submit} className="surface sticky top-4 space-y-3 p-5">
            <h2 className="font-serif text-lg font-bold">अपॉइंटमेंट पूछताछ</h2>
            <p className="text-xs text-muted-foreground">
              फ़ॉर्म भेजने पर क्लिनिक टीम आपसे संपर्क करेगी। यह पक्की बुकिंग नहीं है।
            </p>
            <div className="space-y-1.5">
              <Label htmlFor="patientName">मरीज़ का नाम</Label>
              <Input
                id="patientName"
                value={form.name}
                onChange={(event) => setForm({ ...form, name: event.target.value })}
                required
                maxLength={120}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">फ़ोन नंबर</Label>
              <Input
                id="phone"
                value={form.phone}
                onChange={(event) => setForm({ ...form, phone: event.target.value })}
                required
                inputMode="tel"
                placeholder="98765 43210"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">ईमेल (वैकल्पिक)</Label>
              <Input
                id="email"
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="message">समस्या / प्रश्न</Label>
              <Textarea
                id="message"
                value={form.message}
                onChange={(event) => setForm({ ...form, message: event.target.value })}
                maxLength={1000}
              />
            </div>
            <Button type="submit" className="w-full" disabled={busy}>
              {busy ? "भेज रहे हैं…" : "अनुरोध भेजें"}
            </Button>
          </form>
        </aside>
      </div>
    </div>
  );
}
