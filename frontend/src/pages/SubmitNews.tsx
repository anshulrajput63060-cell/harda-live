import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Info, Send } from "lucide-react";
import { apiMessage, postData } from "@/lib/api";
import { useSeo } from "@/lib/seo";
import { useApi } from "@/hooks/useApi";
import { getData } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import type { Category } from "@/types";

const schema = z.object({
  title: z.string().min(8, "शीर्षक कम से कम 8 अक्षरों का हो").max(180),
  categoryId: z.string().optional(),
  location: z.string().min(2, "स्थान लिखें").max(120),
  name: z.string().min(2, "अपना नाम लिखें").max(120),
  phone: z
    .string()
    .min(8, "फ़ोन नंबर कम से कम 8 अंकों का हो")
    .max(15)
    .regex(/^[0-9+\-\s]+$/, "केवल अंक दर्ज करें"),
  email: z.string().email("मान्य ईमेल दर्ज करें"),
  content: z.string().min(40, "कृपया कम से कम 40 अक्षरों में खबर लिखें").max(5000),
  imageUrl: z.string().url("मान्य छवि लिंक दर्ज करें").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof schema>;

export default function SubmitNews() {
  const categories = useApi<Category[]>(() => getData<Category[]>("/public/categories"), []);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  useSeo({
    title: "अपनी खबर भेजें",
    description: "हरदा की स्थानीय खबर, शिकायत या सूचना हरदा लाइव को भेजें। सत्यापन के बाद प्रकाशन।",
  });

  const onSubmit = async (values: FormValues) => {
    try {
      await postData("/public/submissions", {
        title: values.title,
        categoryId: values.categoryId ? Number(values.categoryId) : null,
        location: values.location,
        submitterName: values.name,
        submitterPhone: values.phone,
        submitterEmail: values.email,
        content: values.content,
        imageUrl: values.imageUrl || null,
      });
      toast.success("आपकी खबर प्राप्त हुई — संपादकीय टीम सत्यापन के बाद संपर्क करेगी।");
      reset();
    } catch (error) {
      toast.error(apiMessage(error));
    }
  };

  return (
    <div className="container-page py-10">
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Community</p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold sm:text-4xl">अपनी खबर भेजें</h1>
          <p className="mt-2 text-sm text-muted-foreground sm:text-base">
            आपके मोहल्ले, गाँव या शहर की कोई खबर है? नीचे विवरण भरें। हमारी टीम सत्यापन के बाद प्रकाशित करेगी।
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="surface mt-6 space-y-4 p-6" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="title">खबर का शीर्षक *</Label>
              <Input id="title" {...register("title")} aria-invalid={!!errors.title} />
              {errors.title ? <p className="text-xs text-destructive">{errors.title.message}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="categoryId">श्रेणी</Label>
                <Select id="categoryId" {...register("categoryId")}>
                  <option value="">चुनें…</option>
                  {(categories.data || []).map((category) => (
                    <option key={category.id} value={category.id}>{category.name}</option>
                  ))}
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="location">स्थान *</Label>
                <Input id="location" placeholder="जैसे: हरदा, वार्ड 7" {...register("location")} />
                {errors.location ? <p className="text-xs text-destructive">{errors.location.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="name">आपका नाम *</Label>
                <Input id="name" {...register("name")} />
                {errors.name ? <p className="text-xs text-destructive">{errors.name.message}</p> : null}
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="phone">फ़ोन नंबर *</Label>
                <Input id="phone" inputMode="tel" {...register("phone")} />
                {errors.phone ? <p className="text-xs text-destructive">{errors.phone.message}</p> : null}
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email">ईमेल *</Label>
              <Input id="email" type="email" {...register("email")} />
              {errors.email ? <p className="text-xs text-destructive">{errors.email.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="content">खबर का विवरण *</Label>
              <Textarea id="content" rows={7} placeholder="क्या हुआ, कब हुआ, कहाँ हुआ…" {...register("content")} />
              {errors.content ? <p className="text-xs text-destructive">{errors.content.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="imageUrl">फ़ोटो लिंक (वैकल्पिक)</Label>
              <Input id="imageUrl" placeholder="https://…" {...register("imageUrl")} />
              {errors.imageUrl ? <p className="text-xs text-destructive">{errors.imageUrl.message}</p> : null}
            </div>
            <Button type="submit" disabled={isSubmitting}>
              <Send /> {isSubmitting ? "भेज रहे हैं…" : "खबर भेजें"}
            </Button>
          </form>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <div className="rounded-lg border border-border bg-muted/40 p-5">
            <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
              <Info className="h-4 w-4 text-primary" /> दिशानिर्देश
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
              <li>• खबर सत्य, स्पष्ट और आपकी स्वयं की जानकारी पर आधारित होनी चाहिए।</li>
              <li>• व्यक्तिगत हमले, अफवाह या सांप्रदायिक सामग्री स्वीकार नहीं की जाएगी।</li>
              <li>• फोटो/वीडियो के साथ स्रोत और अनुमति की जानकारी दें।</li>
              <li>• संपादकीय टीम सत्यापन के बाद ही प्रकाशित करती है।</li>
              <li>• आपका नाम और फ़ोन नंबर सार्वजनिक नहीं किया जाएगा।</li>
            </ul>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-5 text-sm dark:border-amber-900/40 dark:bg-amber-950/30">
            <p className="font-semibold text-amber-900 dark:text-amber-200">आपातकालीन सूचना?</p>
            <p className="mt-1 text-amber-800/80 dark:text-amber-200/70">
              दुर्घटना या अपराध की स्थिति में पहले पुलिस (100) या एम्बुलेंस (108) को सूचित करें।
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
