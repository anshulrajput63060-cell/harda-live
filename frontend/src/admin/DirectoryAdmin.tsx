import { useEffect, useState } from "react";
import { CalendarDays, Pencil, Plus, Stethoscope, Trash2 } from "lucide-react";
import { deleteData, getData, postData, putData, apiMessage } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageLoader, ErrorState } from "@/components/common/States";
import { formatDate } from "@/lib/format";
import { toast } from "sonner";
import type { Doctor, EventItem, EventType, PageResponse, Specialisation } from "@/types";
import { EVENT_TYPE_LABELS } from "@/pages/Activities";

type DoctorForm = {
  id?: number;
  name: string;
  nameEn: string;
  specialisationId: string;
  qualification: string;
  experienceYears: string;
  imageUrl: string;
  about: string;
  clinicName: string;
  clinicAddress: string;
  clinicArea: string;
  clinicPhone: string;
  contactPhone: string;
  contactEmail: string;
  consultationFee: string;
  languages: string;
  timingsText: string;
  availabilityText: string;
  verified: boolean;
  sponsored: boolean;
  published: boolean;
};

const EMPTY_DOCTOR: DoctorForm = {
  name: "",
  nameEn: "",
  specialisationId: "",
  qualification: "",
  experienceYears: "",
  imageUrl: "",
  about: "",
  clinicName: "",
  clinicAddress: "",
  clinicArea: "",
  clinicPhone: "",
  contactPhone: "",
  contactEmail: "",
  consultationFee: "",
  languages: "हिंदी, English",
  timingsText: "सोम–शनि|10:00|14:00",
  availabilityText: "",
  verified: false,
  sponsored: false,
  published: true,
};

type EventForm = {
  id?: number;
  title: string;
  description: string;
  content: string;
  imageUrl: string;
  location: string;
  venue: string;
  startAt: string;
  endAt: string;
  type: EventType;
  featured: boolean;
  published: boolean;
};

const EMPTY_EVENT: EventForm = {
  title: "",
  description: "",
  content: "",
  imageUrl: "",
  location: "",
  venue: "",
  startAt: "",
  endAt: "",
  type: "COMMUNITY",
  featured: false,
  published: true,
};

export default function DirectoryAdmin({ section }: { section: "doctors" | "events" }) {
  return section === "doctors" ? <DoctorsAdmin /> : <EventsAdmin />;
}

function DoctorsAdmin() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<DoctorForm>(EMPTY_DOCTOR);
  const [busy, setBusy] = useState(false);
  const [specialisations, setSpecialisations] = useState<Specialisation[]>([]);

  const { data, loading, error, reload } = useApi<PageResponse<Doctor>>(
    () => getData<PageResponse<Doctor>>("/admin/doctors", { size: 50 }),
    [],
  );

  useEffect(() => {
    getData<Specialisation[]>("/public/specialisations").then(setSpecialisations).catch(() => {});
  }, []);

  const openCreate = () => {
    setForm(EMPTY_DOCTOR);
    setDialogOpen(true);
  };

  const openEdit = (doctor: Doctor) => {
    setForm({
      id: doctor.id,
      name: doctor.name,
      nameEn: doctor.nameEn || "",
      specialisationId: doctor.specialisation ? String(doctor.specialisation.id) : "",
      qualification: doctor.qualification || "",
      experienceYears: doctor.experienceYears ? String(doctor.experienceYears) : "",
      imageUrl: doctor.imageUrl || "",
      about: doctor.about || "",
      clinicName: doctor.clinic?.name || "",
      clinicAddress: doctor.clinic?.address || "",
      clinicArea: doctor.clinic?.area || "",
      clinicPhone: doctor.clinic?.phone || "",
      contactPhone: doctor.contactPhone || "",
      contactEmail: doctor.contactEmail || "",
      consultationFee: doctor.consultationFee ? String(doctor.consultationFee) : "",
      languages: doctor.languages || "",
      timingsText: (doctor.timings || []).map((t) => `${t.day}|${t.from}|${t.to}`).join("\n"),
      availabilityText: (doctor.availability || []).join("\n"),
      verified: doctor.verified,
      sponsored: doctor.sponsored,
      published: doctor.published ?? true,
    });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.name.trim() || !form.specialisationId) {
      toast.error("नाम और विशेषज्ञता आवश्यक है");
      return;
    }
    setBusy(true);
    const payload = {
      name: form.name.trim(),
      nameEn: form.nameEn.trim() || null,
      specialisationId: Number(form.specialisationId),
      qualification: form.qualification.trim() || null,
      experienceYears: form.experienceYears ? Number(form.experienceYears) : null,
      imageUrl: form.imageUrl.trim() || null,
      about: form.about.trim() || null,
      clinic: {
        name: form.clinicName.trim(),
        address: form.clinicAddress.trim(),
        area: form.clinicArea.trim() || null,
        phone: form.clinicPhone.trim() || null,
      },
      contactPhone: form.contactPhone.trim() || null,
      contactEmail: form.contactEmail.trim() || null,
      consultationFee: form.consultationFee ? Number(form.consultationFee) : null,
      languages: form.languages.trim() || null,
      timings: form.timingsText
        .split("\n")
        .map((line) => line.split("|").map((part) => part.trim()))
        .filter((parts) => parts.length === 3 && parts[0])
        .map(([day, from, to]) => ({ day, from, to })),
      availability: form.availabilityText.split("\n").map((d) => d.trim()).filter(Boolean),
      verified: form.verified,
      sponsored: form.sponsored,
      published: form.published,
    };
    try {
      if (form.id) await putData(`/admin/doctors/${form.id}`, payload);
      else await postData("/admin/doctors", payload);
      toast.success("डॉक्टर सहेजा गया");
      setDialogOpen(false);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (doctor: Doctor) => {
    if (!window.confirm(`${doctor.name} को हटाएँ?`)) return;
    try {
      await deleteData(`/admin/doctors/${doctor.id}`);
      toast.success("हटा दिया गया");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">डॉक्टर प्रबंधन</h1>
          <p className="text-sm text-muted-foreground">सत्यापित चिकित्सक, क्लिनिक और परामर्श समय।</p>
        </div>
        <Button onClick={openCreate}><Plus /> डॉक्टर जोड़ें</Button>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>नाम</TableHead>
                <TableHead>विशेषज्ञता</TableHead>
                <TableHead>क्लिनिक</TableHead>
                <TableHead>स्थिति</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.content || []).map((doctor) => (
                <TableRow key={doctor.id}>
                  <TableCell>
                    <p className="font-medium">{doctor.name}</p>
                    <p className="text-[11px] text-muted-foreground">{doctor.qualification}</p>
                  </TableCell>
                  <TableCell className="text-xs">{doctor.specialisation?.name}</TableCell>
                  <TableCell className="text-xs">{doctor.clinic?.name}<br /><span className="text-muted-foreground">{doctor.clinic?.area}</span></TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {doctor.verified ? <Badge variant="success" className="rounded-sm">सत्यापित</Badge> : <Badge variant="muted" className="rounded-sm">असत्यापित</Badge>}
                      {doctor.published === false ? <Badge variant="outline" className="rounded-sm">छिपा</Badge> : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(doctor)} aria-label="संपादित"><Pencil /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(doctor)} aria-label="हटाएँ"><Trash2 className="text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {data && data.content.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">कोई डॉक्टर दर्ज नहीं।</TableCell></TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Stethoscope className="h-5 w-5 text-primary" /> {form.id ? "डॉक्टर संपादित करें" : "नया डॉक्टर"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="डॉक्टर का नाम *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="विशेषज्ञता *">
              <Select value={form.specialisationId} onChange={(e) => setForm({ ...form, specialisationId: e.target.value })}>
                <option value="">चुनें…</option>
                {specialisations.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
              </Select>
            </Field>
            <Field label="योग्यता"><Input value={form.qualification} onChange={(e) => setForm({ ...form, qualification: e.target.value })} placeholder="MBBS, MD" /></Field>
            <Field label="अनुभव (वर्ष)"><Input type="number" value={form.experienceYears} onChange={(e) => setForm({ ...form, experienceYears: e.target.value })} /></Field>
            <Field label="फोटो URL"><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
            <Field label="परामर्श शुल्क (₹)"><Input type="number" value={form.consultationFee} onChange={(e) => setForm({ ...form, consultationFee: e.target.value })} /></Field>
            <Field label="क्लिनिक का नाम"><Input value={form.clinicName} onChange={(e) => setForm({ ...form, clinicName: e.target.value })} /></Field>
            <Field label="क्षेत्र"><Input value={form.clinicArea} onChange={(e) => setForm({ ...form, clinicArea: e.target.value })} /></Field>
            <Field label="पता" className="sm:col-span-2"><Input value={form.clinicAddress} onChange={(e) => setForm({ ...form, clinicAddress: e.target.value })} /></Field>
            <Field label="क्लिनिक फोन"><Input value={form.clinicPhone} onChange={(e) => setForm({ ...form, clinicPhone: e.target.value })} /></Field>
            <Field label="सार्वजनिक फोन"><Input value={form.contactPhone} onChange={(e) => setForm({ ...form, contactPhone: e.target.value })} /></Field>
            <Field label="ईमेल"><Input value={form.contactEmail} onChange={(e) => setForm({ ...form, contactEmail: e.target.value })} /></Field>
            <Field label="भाषाएँ"><Input value={form.languages} onChange={(e) => setForm({ ...form, languages: e.target.value })} /></Field>
            <Field label="परामर्श समय (दिन|से|तक)" className="sm:col-span-2">
              <Textarea rows={2} value={form.timingsText} onChange={(e) => setForm({ ...form, timingsText: e.target.value })} />
            </Field>
            <Field label="उपलब्ध तारीखें (YYYY-MM-DD, प्रति पंक्ति)" className="sm:col-span-2">
              <Textarea rows={2} value={form.availabilityText} onChange={(e) => setForm({ ...form, availabilityText: e.target.value })} />
            </Field>
            <Field label="परिचय" className="sm:col-span-2">
              <Textarea rows={3} value={form.about} onChange={(e) => setForm({ ...form, about: e.target.value })} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">सत्यापित <Switch checked={form.verified} onCheckedChange={(v) => setForm({ ...form, verified: v })} /></label>
            <label className="flex items-center gap-2">प्रायोजित <Switch checked={form.sponsored} onCheckedChange={(v) => setForm({ ...form, sponsored: v })} /></label>
            <label className="flex items-center gap-2">प्रकाशित <Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} /></label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>रद्द करें</Button>
            <Button onClick={save} disabled={busy}>{busy ? "सहेज रहे हैं…" : "सहेजें"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function EventsAdmin() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState<EventForm>(EMPTY_EVENT);
  const [busy, setBusy] = useState(false);
  const { data, loading, error, reload } = useApi<PageResponse<EventItem>>(
    () => getData<PageResponse<EventItem>>("/admin/events", { size: 50 }),
    [],
  );

  const openEdit = (event: EventItem) => {
    setForm({
      id: event.id,
      title: event.title,
      description: event.description,
      content: event.content || "",
      imageUrl: event.imageUrl || "",
      location: event.location || "",
      venue: event.venue || "",
      startAt: event.startAt?.slice(0, 16) || "",
      endAt: event.endAt ? event.endAt.slice(0, 16) : "",
      type: event.type,
      featured: event.featured,
      published: event.published ?? true,
    });
    setDialogOpen(true);
  };

  const save = async () => {
    if (!form.title.trim() || !form.startAt) {
      toast.error("शीर्षक और प्रारंभ समय आवश्यक है");
      return;
    }
    setBusy(true);
    const payload = {
      title: form.title.trim(),
      description: form.description.trim(),
      content: form.content.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      location: form.location.trim() || null,
      venue: form.venue.trim() || null,
      startAt: form.startAt,
      endAt: form.endAt || null,
      type: form.type,
      featured: form.featured,
      published: form.published,
    };
    try {
      if (form.id) await putData(`/admin/events/${form.id}`, payload);
      else await postData("/admin/events", payload);
      toast.success("कार्यक्रम सहेजा गया");
      setDialogOpen(false);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (event: EventItem) => {
    if (!window.confirm(`"${event.title}" हटाएँ?`)) return;
    try {
      await deleteData(`/admin/events/${event.id}`);
      toast.success("कार्यक्रम हटाया गया");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">कार्यक्रम प्रबंधन</h1>
          <p className="text-sm text-muted-foreground">इवेंट्स, त्योहार, बैठकें और खेल कार्यक्रम।</p>
        </div>
        <Button onClick={() => { setForm(EMPTY_EVENT); setDialogOpen(true); }}><Plus /> कार्यक्रम जोड़ें</Button>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>कार्यक्रम</TableHead>
                <TableHead>प्रकार</TableHead>
                <TableHead>तारीख</TableHead>
                <TableHead>स्थान</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data?.content || []).map((event) => (
                <TableRow key={event.id}>
                  <TableCell>
                    <p className="line-clamp-2 font-medium">{event.title}</p>
                    {!event.published ? <Badge variant="outline" className="mt-1 rounded-sm">छिपा</Badge> : null}
                  </TableCell>
                  <TableCell className="text-xs">{EVENT_TYPE_LABELS[event.type] || event.type}</TableCell>
                  <TableCell className="whitespace-nowrap text-xs">{formatDate(event.startAt)}</TableCell>
                  <TableCell className="text-xs">{event.venue || event.location}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => openEdit(event)} aria-label="संपादित"><Pencil /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(event)} aria-label="हटाएँ"><Trash2 className="text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {data && data.content.length === 0 ? (
                <TableRow><TableCell colSpan={5} className="py-10 text-center text-sm text-muted-foreground">कोई कार्यक्रम दर्ज नहीं।</TableCell></TableRow>
              ) : null}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-primary" /> {form.id ? "कार्यक्रम संपादित करें" : "नया कार्यक्रम"}
            </DialogTitle>
          </DialogHeader>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="शीर्षक *" className="sm:col-span-2"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="प्रकार">
              <Select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as EventType })}>
                {Object.entries(EVENT_TYPE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </Select>
            </Field>
            <Field label="छवि URL"><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
            <Field label="प्रारंभ *"><Input type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} /></Field>
            <Field label="समाप्ति"><Input type="datetime-local" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} /></Field>
            <Field label="स्थान"><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
            <Field label="वेन्यू"><Input value={form.venue} onChange={(e) => setForm({ ...form, venue: e.target.value })} /></Field>
            <Field label="संक्षिप्त विवरण" className="sm:col-span-2">
              <Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </Field>
            <Field label="विस्तृत सामग्री (HTML)" className="sm:col-span-2">
              <Textarea rows={4} className="font-mono text-xs" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
            </Field>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <label className="flex items-center gap-2">फ़ीचर्ड <Switch checked={form.featured} onCheckedChange={(v) => setForm({ ...form, featured: v })} /></label>
            <label className="flex items-center gap-2">प्रकाशित <Switch checked={form.published} onCheckedChange={(v) => setForm({ ...form, published: v })} /></label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>रद्द करें</Button>
            <Button onClick={save} disabled={busy}>{busy ? "सहेज रहे हैं…" : "सहेजें"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}
