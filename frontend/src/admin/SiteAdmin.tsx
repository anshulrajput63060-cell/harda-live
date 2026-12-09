import { useEffect, useRef, useState } from "react";
import { Image as ImageIcon, Pencil, Plus, Trash2, Upload } from "lucide-react";
import { deleteData, getData, http, patchData, postData, putData, apiMessage } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { slugify } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ErrorState, PageLoader } from "@/components/common/States";
import { formatDate, formatNumber } from "@/lib/format";
import { toast } from "sonner";
import type { Ad, AdminUser, Category, MediaItem, Role, SiteSettings } from "@/types";

export default function SiteAdmin({ section }: { section: "categories" | "media" | "ads" | "users" | "settings" }) {
  if (section === "categories") return <CategoriesAdmin />;
  if (section === "media") return <MediaAdmin />;
  if (section === "ads") return <AdsAdmin />;
  if (section === "users") return <UsersAdmin />;
  return <SettingsAdmin />;
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className || ""}`}>
      <Label className="text-xs">{label}</Label>
      {children}
    </div>
  );
}

function CategoriesAdmin() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ id: 0, name: "", nameEn: "", slug: "", description: "", imageUrl: "", sortOrder: "0" });
  const { data, loading, error, reload } = useApi<Category[]>(() => getData<Category[]>("/public/categories"), []);

  const save = async () => {
    if (!form.name.trim()) {
      toast.error("श्रेणी का नाम आवश्यक है");
      return;
    }
    setBusy(true);
    const payload = {
      name: form.name.trim(),
      nameEn: form.nameEn.trim() || null,
      slug: form.slug.trim() || slugify(form.name),
      description: form.description.trim() || null,
      imageUrl: form.imageUrl.trim() || null,
      sortOrder: Number(form.sortOrder) || 0,
    };
    try {
      if (form.id) await putData(`/admin/categories/${form.id}`, payload);
      else await postData("/admin/categories", payload);
      toast.success("श्रेणी सहेजी गई");
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (category: Category) => {
    if (!window.confirm(`"${category.name}" हटाएँ? इस श्रेणी की खबरें भी प्रभावित होंगी।`)) return;
    try {
      await deleteData(`/admin/categories/${category.id}`);
      toast.success("श्रेणी हटाई गई");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">श्रेणी प्रबंधन</h1>
          <p className="text-sm text-muted-foreground">न्यूज़ श्रेणियाँ, क्रम और विवरण।</p>
        </div>
        <Button onClick={() => { setForm({ id: 0, name: "", nameEn: "", slug: "", description: "", imageUrl: "", sortOrder: "0" }); setOpen(true); }}>
          <Plus /> नई श्रेणी
        </Button>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>नाम</TableHead>
                <TableHead>स्लग</TableHead>
                <TableHead>खबरें</TableHead>
                <TableHead>क्रम</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data || []).map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}<p className="text-[11px] text-muted-foreground">{category.nameEn}</p></TableCell>
                  <TableCell className="text-xs text-muted-foreground">{category.slug}</TableCell>
                  <TableCell className="text-xs">{category.articleCount ?? 0}</TableCell>
                  <TableCell className="text-xs">{category.sortOrder ?? 0}</TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => {
                        setForm({
                          id: category.id,
                          name: category.name,
                          nameEn: category.nameEn || "",
                          slug: category.slug,
                          description: category.description || "",
                          imageUrl: category.imageUrl || "",
                          sortOrder: String(category.sortOrder ?? 0),
                        });
                        setOpen(true);
                      }} aria-label="संपादित"><Pencil /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(category)} aria-label="हटाएँ"><Trash2 className="text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{form.id ? "श्रेणी संपादित करें" : "नई श्रेणी"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Field label="नाम (हिंदी) *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="नाम (English)"><Input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} /></Field>
              <Field label="स्लग"><Input value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} placeholder="auto" /></Field>
            </div>
            <Field label="विवरण"><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="छवि URL"><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
              <Field label="क्रम"><Input type="number" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} /></Field>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>रद्द करें</Button>
            <Button onClick={save} disabled={busy}>{busy ? "सहेज रहे हैं…" : "सहेजें"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MediaAdmin() {
  const [uploading, setUploading] = useState(false);
  const [alt, setAlt] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const { data, loading, error, reload } = useApi<MediaItem[]>(() => getData<MediaItem[]>("/admin/media"), []);

  const upload = async (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      toast.error("फ़ाइल 5MB से छोटी होनी चाहिए");
      return;
    }
    if (!["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif"].includes(file.type)) {
      toast.error("केवल JPG, PNG, WebP, AVIF या GIF अपलोड करें");
      return;
    }
    setUploading(true);
    const body = new FormData();
    body.append("file", file);
    body.append("altText", alt);
    try {
      await http.post("/admin/media/upload", body, { headers: { "Content-Type": "multipart/form-data" } });
      toast.success("मीडिया अपलोड हो गया");
      setAlt("");
      if (fileRef.current) fileRef.current.value = "";
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const remove = async (item: MediaItem) => {
    if (!window.confirm("यह मीडिया हटाएँ?")) return;
    try {
      await deleteData(`/admin/media/${item.id}`);
      toast.success("हटाया गया");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-extrabold">मीडिया लाइब्रेरी</h1>
        <p className="text-sm text-muted-foreground">छवियाँ अपलोड करें, alt टेक्स्ट दें और प्रबंधित करें। (अधिकतम 5MB)</p>
      </div>

      <div className="surface flex flex-col gap-3 p-4 sm:flex-row sm:items-end">
        <Field label="alt टेक्स्ट" className="flex-1">
          <Input value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="छवि का वर्णन" />
        </Field>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) void upload(file);
          }}
          className="text-sm"
        />
        <Button variant="outline" onClick={() => fileRef.current?.click()} disabled={uploading}>
          <Upload /> {uploading ? "अपलोड हो रहा है…" : "फ़ाइल चुनें"}
        </Button>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {(data || []).map((item) => (
            <div key={item.id} className="surface overflow-hidden">
              <img src={item.url} alt={item.altText || item.fileName} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div className="p-3">
                <p className="truncate text-xs font-medium">{item.fileName}</p>
                <p className="text-[11px] text-muted-foreground">
                  {item.sizeBytes ? `${(item.sizeBytes / 1024).toFixed(0)} KB` : ""} · {formatDate(item.createdAt)}
                </p>
                <div className="mt-2 flex items-center justify-between">
                  <button
                    className="text-[11px] text-primary hover:underline"
                    onClick={() => navigator.clipboard.writeText(item.url).then(() => toast.success("URL कॉपी हो गया"))}
                  >
                    URL कॉपी
                  </button>
                  <Button size="icon" variant="ghost" onClick={() => remove(item)} aria-label="हटाएँ">
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
          {data && data.length === 0 ? (
            <p className="surface col-span-full p-10 text-center text-sm text-muted-foreground">
              <ImageIcon className="mx-auto mb-2 h-6 w-6" /> अभी कोई मीडिया अपलोड नहीं हुआ।
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}

function AdsAdmin() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const empty = { id: 0, title: "", imageUrl: "", targetUrl: "", position: "SIDEBAR", sponsor: "", startAt: "", endAt: "", active: true };
  const [form, setForm] = useState(empty);
  const { data, loading, error, reload } = useApi<Ad[]>(() => getData<Ad[]>("/admin/ads"), []);

  const save = async () => {
    if (!form.title.trim() || !form.imageUrl.trim() || !form.targetUrl.trim()) {
      toast.error("शीर्षक, छवि और लिंक आवश्यक हैं");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        title: form.title.trim(),
        imageUrl: form.imageUrl.trim(),
        targetUrl: form.targetUrl.trim(),
        position: form.position,
        sponsor: form.sponsor.trim() || null,
        startAt: form.startAt || null,
        endAt: form.endAt || null,
        active: form.active,
      };
      if (form.id) await putData(`/admin/ads/${form.id}`, payload);
      else await postData("/admin/ads", payload);
      toast.success("विज्ञापन सहेजा गया");
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const toggle = async (ad: Ad) => {
    try {
      await patchData(`/admin/ads/${ad.id}/active`, { active: !ad.active });
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  const remove = async (ad: Ad) => {
    if (!window.confirm("विज्ञापन हटाएँ?")) return;
    try {
      await deleteData(`/admin/ads/${ad.id}`);
      toast.success("हटाया गया");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">विज्ञापन प्रबंधन</h1>
          <p className="text-sm text-muted-foreground">बैनर, स्थान, तारीखें और स्थिति।</p>
        </div>
        <Button onClick={() => { setForm(empty); setOpen(true); }}><Plus /> नया विज्ञापन</Button>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>विज्ञापन</TableHead>
                <TableHead>स्थान</TableHead>
                <TableHead>अवधि</TableHead>
                <TableHead>स्थिति</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data || []).map((ad) => (
                <TableRow key={ad.id}>
                  <TableCell>
                    <p className="font-medium">{ad.title}</p>
                    <p className="text-[11px] text-muted-foreground">{ad.sponsor || "—"}</p>
                  </TableCell>
                  <TableCell className="text-xs">{ad.position}</TableCell>
                  <TableCell className="whitespace-nowrap text-[11px] text-muted-foreground">
                    {formatDate(ad.startAt)} → {formatDate(ad.endAt) || "अनंत"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={ad.active ? "success" : "muted"} className="rounded-sm">{ad.active ? "सक्रिय" : "निष्क्रिय"}</Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => toggle(ad)}>{ad.active ? "बंद" : "चालू"}</Button>
                      <Button size="icon" variant="ghost" onClick={() => {
                        setForm({
                          id: ad.id,
                          title: ad.title,
                          imageUrl: ad.imageUrl,
                          targetUrl: ad.targetUrl,
                          position: ad.position,
                          sponsor: ad.sponsor || "",
                          startAt: ad.startAt ? ad.startAt.slice(0, 16) : "",
                          endAt: ad.endAt ? ad.endAt.slice(0, 16) : "",
                          active: ad.active,
                        });
                        setOpen(true);
                      }} aria-label="संपादित"><Pencil /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(ad)} aria-label="हटाएँ"><Trash2 className="text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{form.id ? "विज्ञापन संपादित करें" : "नया विज्ञापन"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Field label="शीर्षक *"><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></Field>
            <Field label="बैनर छवि URL *"><Input value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} /></Field>
            <Field label="टारगेट लिंक *"><Input value={form.targetUrl} onChange={(e) => setForm({ ...form, targetUrl: e.target.value })} placeholder="https://…" /></Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="स्थान">
                <Select value={form.position} onChange={(e) => setForm({ ...form, position: e.target.value })}>
                  <option value="SIDEBAR">साइडबार</option>
                  <option value="HOME_TOP">होम टॉप</option>
                  <option value="HOME_MID">होम मिड</option>
                  <option value="ARTICLE_INLINE">लेख के बीच</option>
                </Select>
              </Field>
              <Field label="प्रायोजक"><Input value={form.sponsor} onChange={(e) => setForm({ ...form, sponsor: e.target.value })} /></Field>
              <Field label="प्रारंभ"><Input type="datetime-local" value={form.startAt} onChange={(e) => setForm({ ...form, startAt: e.target.value })} /></Field>
              <Field label="समाप्ति"><Input type="datetime-local" value={form.endAt} onChange={(e) => setForm({ ...form, endAt: e.target.value })} /></Field>
            </div>
            <label className="flex items-center gap-2 text-sm">सक्रिय <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /></label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>रद्द करें</Button>
            <Button onClick={save} disabled={busy}>{busy ? "सहेज रहे हैं…" : "सहेजें"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

const ROLES: { value: Role; label: string }[] = [
  { value: "SUPER_ADMIN", label: "सुपर एडमिन" },
  { value: "ADMIN", label: "एडमिन" },
  { value: "EDITOR", label: "एडिटर" },
  { value: "REPORTER", label: "रिपोर्टर" },
  { value: "CONTRIBUTOR", label: "कंट्रीब्यूटर" },
];

function UsersAdmin() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const empty = { id: 0, name: "", email: "", password: "", role: "REPORTER" as Role, active: true };
  const [form, setForm] = useState(empty);
  const { data, loading, error, reload } = useApi<AdminUser[]>(() => getData<AdminUser[]>("/admin/users"), []);

  const save = async () => {
    if (!form.name.trim() || !form.email.trim() || (!form.id && form.password.length < 8)) {
      toast.error("नाम, ईमेल और कम से कम 8 अक्षरों का पासवर्ड आवश्यक है");
      return;
    }
    setBusy(true);
    try {
      const payload: Record<string, unknown> = {
        name: form.name.trim(),
        email: form.email.trim().toLowerCase(),
        role: form.role,
        active: form.active,
      };
      if (form.password) payload.password = form.password;
      if (form.id) await putData(`/admin/users/${form.id}`, payload);
      else await postData("/admin/users", payload);
      toast.success("उपयोगकर्ता सहेजा गया");
      setOpen(false);
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (user: AdminUser) => {
    if (!window.confirm(`${user.name} को हटाएँ?`)) return;
    try {
      await deleteData(`/admin/users/${user.id}`);
      toast.success("उपयोगकर्ता हटाया गया");
      reload();
    } catch (err) {
      toast.error(apiMessage(err));
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl font-extrabold">उपयोगकर्ता प्रबंधन</h1>
          <p className="text-sm text-muted-foreground">भूमिका-आधारित पहुँच — सुपर एडमिन, एडमिन, एडिटर, रिपोर्टर, कंट्रीब्यूटर।</p>
        </div>
        <Button onClick={() => { setForm(empty); setOpen(true); }}><Plus /> नया उपयोगकर्ता</Button>
      </div>

      {loading ? <PageLoader /> : error ? <ErrorState message={error} onRetry={reload} /> : (
        <div className="surface overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>नाम</TableHead>
                <TableHead>ईमेल</TableHead>
                <TableHead>भूमिका</TableHead>
                <TableHead>स्थिति</TableHead>
                <TableHead className="text-right">क्रियाएँ</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {(data || []).map((user) => (
                <TableRow key={user.id}>
                  <TableCell className="font-medium">{user.name}</TableCell>
                  <TableCell className="text-xs">{user.email}</TableCell>
                  <TableCell><Badge variant="secondary" className="rounded-sm">{ROLES.find((r) => r.value === user.role)?.label || user.role}</Badge></TableCell>
                  <TableCell><Badge variant={user.active ? "success" : "muted"} className="rounded-sm">{user.active ? "सक्रिय" : "निष्क्रिय"}</Badge></TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" onClick={() => {
                        setForm({ id: user.id, name: user.name, email: user.email, password: "", role: user.role, active: user.active });
                        setOpen(true);
                      }} aria-label="संपादित"><Pencil /></Button>
                      <Button size="icon" variant="ghost" onClick={() => remove(user)} aria-label="हटाएँ"><Trash2 className="text-destructive" /></Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>{form.id ? "उपयोगकर्ता संपादित करें" : "नया उपयोगकर्ता"}</DialogTitle></DialogHeader>
          <div className="space-y-3">
            <Field label="नाम *"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="ईमेल *"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label={form.id ? "नया पासवर्ड (खाली छोड़ें = अपरिवर्तित)" : "पासवर्ड * (कम से कम 8 अक्षर)"}>
              <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} autoComplete="new-password" />
            </Field>
            <Field label="भूमिका">
              <Select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                {ROLES.map((role) => <option key={role.value} value={role.value}>{role.label}</option>)}
              </Select>
            </Field>
            <label className="flex items-center gap-2 text-sm">सक्रिय <Switch checked={form.active} onCheckedChange={(v) => setForm({ ...form, active: v })} /></label>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>रद्द करें</Button>
            <Button onClick={save} disabled={busy}>{busy ? "सहेज रहे हैं…" : "सहेजें"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SettingsAdmin() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getData<SiteSettings>("/admin/settings")
      .then(setSettings)
      .catch((err) => toast.error(apiMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const save = async () => {
    if (!settings) return;
    setBusy(true);
    try {
      const updated = await putData<SiteSettings>("/admin/settings", settings);
      setSettings(updated);
      toast.success("सेटिंग्स सहेजी गईं");
    } catch (err) {
      toast.error(apiMessage(err));
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <PageLoader />;
  if (!settings) return <ErrorState message="सेटिंग्स लोड नहीं हो सकीं" />;

  const fields: { key: keyof SiteSettings; label: string; textarea?: boolean }[] = [
    { key: "siteName", label: "वेबसाइट नाम (हिंदी)" },
    { key: "siteNameEn", label: "वेबसाइट नाम (English)" },
    { key: "tagline", label: "टैगलाइन" },
    { key: "logoUrl", label: "लोगो URL" },
    { key: "faviconUrl", label: "फ़ेविकॉन URL" },
    { key: "contactEmail", label: "संपर्क ईमेल" },
    { key: "contactPhone", label: "संपर्क फ़ोन" },
    { key: "address", label: "पता", textarea: true },
    { key: "facebookUrl", label: "Facebook URL" },
    { key: "twitterUrl", label: "Twitter / X URL" },
    { key: "instagramUrl", label: "Instagram URL" },
    { key: "youtubeUrl", label: "YouTube URL" },
    { key: "whatsappNumber", label: "WhatsApp नंबर (कंट्री कोड सहित)" },
    { key: "seoTitle", label: "SEO शीर्षक" },
    { key: "seoDescription", label: "SEO विवरण", textarea: true },
    { key: "footerText", label: "फुटर टेक्स्ट", textarea: true },
    { key: "mapEmbedUrl", label: "मैप embed URL" },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-serif text-2xl font-extrabold">वेबसाइट सेटिंग्स</h1>
        <p className="text-sm text-muted-foreground">ब्रांड, संपर्क, सोशल लिंक और SEO — कोड बदले बिना।</p>
      </div>

      <div className="surface grid gap-4 p-5 sm:grid-cols-2">
        {fields.map((field) => (
          <div key={field.key} className={field.textarea ? "sm:col-span-2 space-y-1.5" : "space-y-1.5"}>
            <Label className="text-xs">{field.label}</Label>
            {field.textarea ? (
              <Textarea
                rows={2}
                value={(settings[field.key] as string) || ""}
                onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })}
              />
            ) : (
              <Input
                value={(settings[field.key] as string) || ""}
                onChange={(e) => setSettings({ ...settings, [field.key]: e.target.value })}
              />
            )}
          </div>
        ))}
        <div className="sm:col-span-2 flex justify-end">
          <Button onClick={save} disabled={busy}>{busy ? "सहेज रहे हैं…" : "सेटिंग्स सहेजें"}</Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        सुझाव: लोगो 240×64px PNG/SVG और फ़ेविकॉन 64×64px रखें। सभी बदलाव तुरंत सार्वजनिक साइट पर लागू होते हैं।
      </p>
    </div>
  );
}
