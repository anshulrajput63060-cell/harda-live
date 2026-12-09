import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { apiMessage, postData } from "@/lib/api";
import { useSeo } from "@/lib/seo";
import { useSiteSettings } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const schema = z.object({
  name: z.string().min(2, "कृपया पूरा नाम लिखें"),
  email: z.string().email("मान्य ईमेल पता दर्ज करें"),
  phone: z
    .string()
    .min(8, "फ़ोन नंबर कम से कम 8 अंकों का हो")
    .max(15, "फ़ोन नंबर बहुत लंबा है")
    .regex(/^[0-9+\-\s]+$/, "फ़ोन नंबर में केवल अंक होने चाहिए"),
  subject: z.string().min(3, "विषय लिखें").max(150),
  message: z.string().min(10, "संदेश कम से कम 10 अक्षरों का हो").max(2000),
});

type FormValues = z.infer<typeof schema>;

export default function Contact() {
  const settings = useSiteSettings();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useSeo({
    title: "संपर्क करें",
    description: "हरदा लाइव से संपर्क करें — समाचार सुझाव, विज्ञापन, शिकायत या सहयोग के लिए।",
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await postData("/public/contact", values);
      toast.success("आपका संदेश भेज दिया गया — हम शीघ्र संपर्क करेंगे।");
      reset();
    } catch (error) {
      toast.error(apiMessage(error));
    }
  };

  return (
    <div className="container-page py-10">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Contact</p>
        <h1 className="mt-1 font-serif text-3xl font-extrabold sm:text-4xl">संपर्क करें</h1>
        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
          खबर सुझाव, विज्ञापन पूछताछ, शिकायत या सहयोग — नीचे फ़ॉर्म भरें या सीधे संपर्क करें।
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        <form onSubmit={handleSubmit(onSubmit)} className="surface space-y-4 p-6 lg:col-span-7" noValidate>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name">पूरा नाम *</Label>
              <Input id="name" {...register("name")} aria-invalid={!!errors.name} />
              {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">ईमेल *</Label>
              <Input id="email" type="email" {...register("email")} aria-invalid={!!errors.email} />
              {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="phone">फ़ोन नंबर *</Label>
              <Input id="phone" inputMode="tel" {...register("phone")} aria-invalid={!!errors.phone} />
              {errors.phone ? <p className="text-xs text-destructive">{errors.phone.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="subject">विषय *</Label>
              <Input id="subject" {...register("subject")} aria-invalid={!!errors.subject} />
              {errors.subject ? <p className="text-xs text-destructive">{errors.subject.message}</p> : null}
            </div>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="message">संदेश *</Label>
            <Textarea id="message" rows={6} {...register("message")} aria-invalid={!!errors.message} />
            {errors.message ? <p className="text-xs text-destructive">{errors.message.message}</p> : null}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[11px] text-muted-foreground">
              आपकी जानकारी केवल संपर्क उद्देश्य के लिए उपयोग होगी।
            </p>
            <Button type="submit" disabled={isSubmitting}>
              <Send /> {isSubmitting ? "भेज रहे हैं…" : "संदेश भेजें"}
            </Button>
          </div>
        </form>

        <aside className="space-y-4 lg:col-span-5">
          <div className="surface space-y-4 p-6">
            <h2 className="font-serif text-lg font-bold">संपर्क विवरण</h2>
            <p className="flex items-start gap-3 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              {settings.address}
            </p>
            <p className="flex items-center gap-3 text-sm">
              <Phone className="h-4 w-4 shrink-0 text-primary" />
              <a href={`tel:${settings.contactPhone}`} className="hover:text-primary">{settings.contactPhone}</a>
            </p>
            <p className="flex items-center gap-3 text-sm">
              <Mail className="h-4 w-4 shrink-0 text-primary" />
              <a href={`mailto:${settings.contactEmail}`} className="hover:text-primary">{settings.contactEmail}</a>
            </p>
            <p className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 shrink-0 text-primary" />
              सोम–शनि, सुबह 10 से शाम 7 बजे
            </p>
            <div className="border-t border-border pt-4">
              <p className="text-sm font-semibold">व्यावसायिक पूछताछ</p>
              <p className="mt-1 text-sm text-muted-foreground">
                विज्ञापन एवं साझेदारी: <a href="mailto:ads@hardalive.in" className="text-primary hover:underline">ads@hardalive.in</a>
              </p>
            </div>
          </div>

          <div className="surface overflow-hidden">
            <iframe
              title="हरदा का नक्शा"
              src={settings.mapEmbedUrl || undefined}
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </div>
        </aside>
      </div>
    </div>
  );
}
