import { useState } from "react";
import { BarChart3, Check, Mail, Megaphone, Phone, Target, Users } from "lucide-react";
import { apiMessage, postData } from "@/lib/api";
import { useSeo } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const PACKAGES = [
  {
    name: "स्टार्टर",
    price: "₹2,500 / माह",
    features: ["साइडबार बैनर", "30 दिन प्रदर्शन", "मासिक इम्प्रेशन रिपोर्ट"],
    highlight: false,
  },
  {
    name: "ग्रोथ",
    price: "₹6,500 / माह",
    features: ["होमपेज बैनर + साइडबार", "श्रेणी पेज बैनर", "इम्प्रेशन व क्लिक ट्रैकिंग", "सोशल मीडिया शेयर"],
    highlight: true,
  },
  {
    name: "स्पॉन्सर स्टोरी",
    price: "₹9,000 / लेख",
    features: ["ब्रांडेड स्पॉन्सर लेख", "फोटो व वीडियो सहित", "7 दिन होमपेज फ़ीचर", "स्पष्ट ‘विज्ञापन’ लेबल"],
    highlight: false,
  },
];

export default function Advertise() {
  const [form, setForm] = useState({ name: "", business: "", phone: "", email: "", message: "" });
  const [busy, setBusy] = useState(false);

  useSeo({
    title: "विज्ञापन दें",
    description: "हरदा के स्थानीय दर्शकों तक पहुँचें — हरदा लाइव पर बैनर, स्पॉन्सर स्टोरी और प्रचार पैकेज।",
  });

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.email.trim()) {
      toast.error("कृपया नाम, फ़ोन और ईमेल भरें");
      return;
    }
    setBusy(true);
    try {
      await postData("/public/contact", {
        name: form.name,
        email: form.email,
        phone: form.phone,
        subject: `विज्ञापन पूछताछ: ${form.business || form.name}`.slice(0, 150),
        message: form.message || "विज्ञापन पैकेज के बारे में जानकारी चाहिए।",
      });
      toast.success("पूछताछ भेज दी गई — हमारी टीम संपर्क करेगी");
      setForm({ name: "", business: "", phone: "", email: "", message: "" });
    } catch (error) {
      toast.error(apiMessage(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <section className="border-b border-border bg-foreground text-background">
        <div className="container-page py-12">
          <Badge variant="accent" className="rounded-sm">Advertise with us</Badge>
          <h1 className="mt-3 max-w-3xl font-serif text-3xl font-extrabold leading-tight sm:text-4xl">
            हरदा के स्थानीय दर्शकों तक पहुँचें
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-background/60 sm:text-base">
            हरदा, खिरकिया, टिमरनी और आसपास के क्षेत्रों के पाठक हर दिन हरदा लाइव पढ़ते हैं। अपने व्यवसाय को
            स्थानीय खबरों के साथ जोड़ें।
          </p>
          <div className="mt-6 grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { icon: Users, value: "45K+", label: "मासिक पाठक" },
              { icon: BarChart3, value: "1.2L+", label: "मासिक पेजव्यू" },
              { icon: Target, value: "82%", label: "हरदा से" },
              { icon: Megaphone, value: "12+", label: "सक्रिय विज्ञापनदाता" },
            ].map(({ icon: Icon, value, label }) => (
              <div key={label} className="rounded-lg border border-background/15 p-3">
                <Icon className="h-4 w-4 text-primary" />
                <p className="mt-2 font-serif text-xl font-bold">{value}</p>
                <p className="text-[11px] text-background/50">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="container-page py-10">
        <div className="grid gap-5 md:grid-cols-3">
          {PACKAGES.map((pkg) => (
            <div
              key={pkg.name}
              className={`surface relative flex flex-col p-6 ${pkg.highlight ? "border-primary ring-1 ring-primary/20" : ""}`}
            >
              {pkg.highlight ? (
                <span className="absolute -top-3 left-6 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-foreground">
                  सबसे लोकप्रिय
                </span>
              ) : null}
              <h2 className="font-serif text-xl font-bold">{pkg.name}</h2>
              <p className="mt-1 font-serif text-2xl font-extrabold text-primary">{pkg.price}</p>
              <ul className="mt-4 flex-1 space-y-2 text-sm text-muted-foreground">
                {pkg.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /> {feature}
                  </li>
                ))}
              </ul>
              <Button className="mt-5" variant={pkg.highlight ? "default" : "outline"} asChild>
                <a href="#enquiry">पूछताछ करें</a>
              </Button>
            </div>
          ))}
        </div>

        <div id="enquiry" className="mt-12 grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-serif text-2xl font-bold">विज्ञापन पूछताछ</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              फ़ॉर्म भरें या सीधे संपर्क करें। हम 24 घंटे के भीतर दरें और उपलब्ध स्लॉट भेज देंगे।
            </p>
            <div className="mt-4 space-y-2 text-sm">
              <p className="flex items-center gap-2"><Mail className="h-4 w-4 text-primary" /> ads@hardalive.in</p>
              <p className="flex items-center gap-2"><Phone className="h-4 w-4 text-primary" /> +91 75700 11223</p>
            </div>
            <div className="mt-5 rounded-md border border-border bg-muted/40 p-4 text-xs text-muted-foreground">
              सभी विज्ञापन ‘विज्ञापन’ अथवा ‘स्पॉन्सर्ड’ लेबल के साथ प्रदर्शित होते हैं। हम भ्रामक या अवैध
              सामग्री के विज्ञापन स्वीकार नहीं करते।
            </div>
          </div>
          <form onSubmit={submit} className="surface space-y-3 p-6 lg:col-span-7">
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="adv-name">आपका नाम *</Label>
                <Input id="adv-name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adv-business">व्यवसाय / संस्था</Label>
                <Input id="adv-business" value={form.business} onChange={(event) => setForm({ ...form, business: event.target.value })} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adv-phone">फ़ोन *</Label>
                <Input id="adv-phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} required inputMode="tel" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="adv-email">ईमेल *</Label>
                <Input id="adv-email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} required />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="adv-message">आपकी आवश्यकता</Label>
              <Textarea id="adv-message" rows={4} value={form.message} onChange={(event) => setForm({ ...form, message: event.target.value })} />
            </div>
            <Button type="submit" disabled={busy}>{busy ? "भेज रहे हैं…" : "पूछताछ भेजें"}</Button>
          </form>
        </div>
      </div>
    </div>
  );
}
