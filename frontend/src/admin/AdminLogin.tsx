import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Lock, Mail, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth";
import { apiMessage } from "@/lib/api";
import { toast } from "sonner";
import { useSiteSettings } from "@/lib/site";

const schema = z.object({
  email: z.string().email("मान्य ईमेल दर्ज करें"),
  password: z.string().min(6, "पासवर्ड कम से कम 6 अक्षरों का हो"),
});

type FormValues = z.infer<typeof schema>;

export default function AdminLogin() {
  const { user, login, loading } = useAuth();
  const settings = useSiteSettings();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useEffect(() => {
    document.title = "एडमिन लॉगिन | हरदा लाइव";
  }, []);

  useEffect(() => {
    if (!loading && user) {
      const from = (location.state as { from?: string } | null)?.from;
      navigate(from && from.startsWith("/admin") ? from : "/admin", { replace: true });
    }
  }, [user, loading, navigate, location.state]);

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const logged = await login(values.email.trim().toLowerCase(), values.password);
      toast.success(`स्वागत है, ${logged.name}`);
      navigate("/admin", { replace: true });
    } catch (err) {
      setError(apiMessage(err));
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-foreground p-10 text-background lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="grid h-10 w-10 place-items-center bg-brand font-serif text-lg font-bold text-brand-foreground">
            ह
          </span>
          <span>
            <span className="block font-serif text-xl font-bold">{settings.siteName}</span>
            <span className="block font-latin text-[9px] font-semibold uppercase tracking-[0.24em] text-background/50">Newsroom Console</span>
          </span>
        </Link>
        <div className="max-w-md">
          <h1 className="font-serif text-4xl font-extrabold leading-tight">
            संपादकीय डेस्क से सीधे पाठकों तक।
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-background/60">
            समाचार प्रकाशित करें, श्रेणियाँ प्रबंधित करें, डॉक्टर एवं कार्यक्रम जोड़ें, और पाठकों की
            पूछताछ का उत्तर दें — सब एक सुरक्षित डैशबोर्ड से।
          </p>
          <ul className="mt-6 space-y-2 text-sm text-background/70">
            {["भूमिका-आधारित सुरक्षित पहुँच", "शेड्यूल्ड प्रकाशन और ड्राफ्ट", "मीडिया एवं विज्ञापन प्रबंधन", "विस्तृत आँकड़े और रिपोर्ट"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-primary" /> {item}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-background/40">© {new Date().getFullYear()} {settings.siteName}. केवल अधिकृत कर्मचारी।</p>
      </div>

      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm">
          <Link to="/" className="mb-8 inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-primary">
            <ArrowLeft className="h-3.5 w-3.5" /> वेबसाइट पर लौटें
          </Link>
          <h2 className="font-serif text-2xl font-bold">एडमिन लॉगिन</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            अपने कार्यालय खाते से साइन इन करें।
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="email">ईमेल</Label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="email" type="email" autoComplete="username" className="pl-9" {...register("email")} />
              </div>
              {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">पासवर्ड</Label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input id="password" type="password" autoComplete="current-password" className="pl-9" {...register("password")} />
              </div>
              {errors.password ? <p className="text-xs text-destructive">{errors.password.message}</p> : null}
            </div>

            {error ? (
              <p className="rounded-md border border-destructive/30 bg-destructive/5 px-3 py-2 text-xs text-destructive">
                {error}
              </p>
            ) : null}

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? "साइन इन हो रहा है…" : "साइन इन करें"}
            </Button>
          </form>

          <p className="mt-6 rounded-md border border-border bg-muted/40 p-3 text-[11px] leading-relaxed text-muted-foreground">
            प्रथम बार लॉगिन? प्रोजेक्ट README में दिए गए प्रारंभिक सुपर एडमिन क्रेडेंशियल का उपयोग करें और
            लॉगिन के तुरंत बाद पासवर्ड बदलें।
          </p>
        </div>
      </div>
    </div>
  );
}
