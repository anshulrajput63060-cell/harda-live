import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowLeft, Save, Send, Trash2 } from "lucide-react";
import { deleteData, getData, postData, putData, apiMessage } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { slugify } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { PageLoader } from "@/components/common/States";
import { SmartImage } from "@/components/common/SmartImage";
import { toast } from "sonner";
import type { Article, Category } from "@/types";

const schema = z.object({
  title: z.string().min(8, "शीर्षक कम से कम 8 अक्षरों का हो"),
  titleEn: z.string().optional(),
  slug: z.string().optional(),
  categoryId: z.string().min(1, "श्रेणी चुनें"),
  excerpt: z.string().min(20, "संक्षेप कम से कम 20 अक्षरों का हो").max(400),
  content: z.string().min(50, "सामग्री कम से कम 50 अक्षरों की हो"),
  imageUrl: z.string().optional(),
  imageAlt: z.string().optional(),
  galleryUrls: z.string().optional(),
  videoUrl: z.string().optional(),
  tags: z.string().optional(),
  seoTitle: z.string().optional(),
  seoDescription: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "SCHEDULED"]),
  scheduledAt: z.string().optional(),
  featured: z.boolean(),
  breaking: z.boolean(),
  sponsored: z.boolean(),
});

type FormValues = z.infer<typeof schema>;

export default function ArticleEditor() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const categories = useApi<Category[]>(() => getData<Category[]>("/public/categories"), []);
  const [loading, setLoading] = useState(editing);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      status: "DRAFT",
      featured: false,
      breaking: false,
      sponsored: false,
      title: "",
      titleEn: "",
      slug: "",
      categoryId: "",
      excerpt: "",
      content: "",
      imageUrl: "",
      imageAlt: "",
      galleryUrls: "",
      videoUrl: "",
      tags: "",
      seoTitle: "",
      seoDescription: "",
      scheduledAt: "",
    },
  });

  useEffect(() => {
    if (!editing || !id) return;
    setLoading(true);
    getData<Article>(`/admin/articles/${id}`)
      .then((article) => {
        reset({
          title: article.title,
          titleEn: article.titleEn || "",
          slug: article.slug,
          categoryId: article.category ? String(article.category.id) : "",
          excerpt: article.excerpt,
          content: article.content,
          imageUrl: article.imageUrl || "",
          imageAlt: article.imageAlt || "",
          galleryUrls: (article.gallery || []).map((image) => image.url).join("\n"),
          videoUrl: article.videoUrl || "",
          tags: (article.tags || []).map((tag) => tag.name).join(", "),
          seoTitle: article.seoTitle || "",
          seoDescription: article.seoDescription || "",
          status: (article.status as FormValues["status"]) || "DRAFT",
          scheduledAt: article.status === "SCHEDULED" ? (article.publishedAt || "").slice(0, 16) : "",
          featured: article.featured,
          breaking: article.breaking,
          sponsored: article.sponsored,
        });
      })
      .catch((error) => toast.error(apiMessage(error)))
      .finally(() => setLoading(false));
  }, [editing, id, reset]);

  const title = watch("title");
  const imageUrl = watch("imageUrl");

  const onSubmit = async (values: FormValues) => {
    const payload = {
      title: values.title.trim(),
      titleEn: values.titleEn?.trim() || null,
      slug: (values.slug?.trim() || slugify(values.title)).slice(0, 180),
      categoryId: Number(values.categoryId),
      excerpt: values.excerpt.trim(),
      content: values.content,
      imageUrl: values.imageUrl?.trim() || null,
      imageAlt: values.imageAlt?.trim() || null,
      videoUrl: values.videoUrl?.trim() || null,
      tags: (values.tags || "")
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      gallery: (values.galleryUrls || "")
        .split("\n")
        .map((url) => url.trim())
        .filter(Boolean)
        .map((url) => ({ url, caption: null })),
      seoTitle: values.seoTitle?.trim() || null,
      seoDescription: values.seoDescription?.trim() || null,
      status: values.status,
      scheduledAt: values.status === "SCHEDULED" && values.scheduledAt ? values.scheduledAt : null,
      featured: values.featured,
      breaking: values.breaking,
      sponsored: values.sponsored,
    };

    try {
      if (editing && id) {
        await putData(`/admin/articles/${id}`, payload);
        toast.success("खबर अपडेट हो गई");
      } else {
        await postData("/admin/articles", payload);
        toast.success("खबर सहेजी गई");
      }
      navigate("/admin/articles");
    } catch (error) {
      toast.error(apiMessage(error));
    }
  };

  const remove = async () => {
    if (!id || !window.confirm("यह खबर स्थायी रूप से हटाएँ?")) return;
    try {
      await deleteData(`/admin/articles/${id}`);
      toast.success("खबर हटा दी गई");
      navigate("/admin/articles");
    } catch (error) {
      toast.error(apiMessage(error));
    }
  };

  if (loading) return <PageLoader label="खबर लोड हो रही है…" />;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button type="button" variant="ghost" size="icon" asChild>
            <Link to="/admin/articles"><ArrowLeft /></Link>
          </Button>
          <div>
            <h1 className="font-serif text-2xl font-extrabold">{editing ? "खबर संपादित करें" : "नई खबर लिखें"}</h1>
            <p className="text-xs text-muted-foreground">ड्राफ्ट सहेजें या सीधे प्रकाशित करें।</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {editing ? (
            <Button type="button" variant="outline" onClick={remove}>
              <Trash2 className="text-destructive" /> हटाएँ
            </Button>
          ) : null}
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              setValue("status", "DRAFT");
              void handleSubmit(onSubmit)();
            }}
          >
            <Save /> ड्राफ्ट सहेजें
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            <Send /> {isSubmitting ? "सहेज रहे हैं…" : editing ? "अपडेट करें" : "प्रकाशित करें"}
          </Button>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="surface space-y-4 p-5">
            <div className="space-y-1.5">
              <Label htmlFor="title">शीर्षक (हिंदी) *</Label>
              <Input id="title" {...register("title")} placeholder="खबर का मुख्य शीर्षक" />
              {errors.title ? <p className="text-xs text-destructive">{errors.title.message}</p> : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="titleEn">शीर्षक (English)</Label>
                <Input id="titleEn" {...register("titleEn")} placeholder="Optional English headline" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slug">URL स्लग</Label>
                <Input id="slug" {...register("slug")} placeholder={title ? slugify(title) : "auto-generated"} />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="excerpt">संक्षेप *</Label>
              <Textarea id="excerpt" rows={3} {...register("excerpt")} maxLength={400} />
              {errors.excerpt ? <p className="text-xs text-destructive">{errors.excerpt.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="content">खबर की सामग्री (HTML समर्थित) *</Label>
              <Textarea
                id="content"
                rows={18}
                className="font-mono text-xs leading-relaxed"
                {...register("content")}
                placeholder={"<p>पहला पैराग्राफ…</p>\n<h2>उपशीर्षक</h2>\n<p>दूसरा पैराग्राफ…</p>"}
              />
              {errors.content ? <p className="text-xs text-destructive">{errors.content.message}</p> : null}
              <p className="text-[11px] text-muted-foreground">
                सुरक्षित HTML टैग समर्थित: p, h2, h3, ul, ol, li, blockquote, a, strong, em, img, figure।
              </p>
            </div>
          </div>

          <div className="surface space-y-4 p-5">
            <h2 className="font-serif text-base font-bold">मीडिया</h2>
            <div className="space-y-1.5">
              <Label htmlFor="imageUrl">मुख्य छवि URL</Label>
              <Input id="imageUrl" {...register("imageUrl")} placeholder="/images/news/example.jpg या https://…" />
            </div>
            {imageUrl ? (
              <SmartImage src={imageUrl} alt="पूर्वावलोकन" ratio="aspect-[16/9]" wrapperClassName="max-w-sm rounded-md" />
            ) : null}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="imageAlt">छवि का alt टेक्स्ट</Label>
                <Input id="imageAlt" {...register("imageAlt")} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="videoUrl">वीडियो embed URL</Label>
                <Input id="videoUrl" {...register("videoUrl")} placeholder="https://www.youtube.com/embed/…" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="galleryUrls">गैलरी छवियाँ (एक प्रति पंक्ति)</Label>
              <Textarea id="galleryUrls" rows={3} {...register("galleryUrls")} />
            </div>
          </div>

          <div className="surface space-y-4 p-5">
            <h2 className="font-serif text-base font-bold">SEO</h2>
            <div className="space-y-1.5">
              <Label htmlFor="seoTitle">SEO शीर्षक</Label>
              <Input id="seoTitle" {...register("seoTitle")} maxLength={70} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="seoDescription">SEO विवरण</Label>
              <Textarea id="seoDescription" rows={2} {...register("seoDescription")} maxLength={160} />
            </div>
          </div>
        </div>

        <aside className="space-y-4">
          <div className="surface space-y-4 p-5">
            <h2 className="font-serif text-base font-bold">प्रकाशन</h2>
            <div className="space-y-1.5">
              <Label htmlFor="status">स्थिति</Label>
              <Select id="status" {...register("status")}>
                <option value="DRAFT">ड्राफ्ट</option>
                <option value="PUBLISHED">प्रकाशित</option>
                <option value="SCHEDULED">शेड्यूल्ड</option>
              </Select>
            </div>
            {watch("status") === "SCHEDULED" ? (
              <div className="space-y-1.5">
                <Label htmlFor="scheduledAt">प्रकाशन समय</Label>
                <Input id="scheduledAt" type="datetime-local" {...register("scheduledAt")} />
              </div>
            ) : null}
            <div className="space-y-1.5">
              <Label htmlFor="categoryId">श्रेणी *</Label>
              <Select id="categoryId" {...register("categoryId")}>
                <option value="">चुनें…</option>
                {(categories.data || []).map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </Select>
              {errors.categoryId ? <p className="text-xs text-destructive">{errors.categoryId.message}</p> : null}
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tags">टैग (कॉमा से अलग)</Label>
              <Input id="tags" {...register("tags")} placeholder="हरदा, प्रशासन, शिक्षा" />
            </div>
          </div>

          <div className="surface space-y-3 p-5">
            <h2 className="font-serif text-base font-bold">हाइलाइट</h2>
            {[
              { key: "featured" as const, label: "फ़ीचर्ड (होमपेज)" },
              { key: "breaking" as const, label: "ब्रेकिंग न्यूज़" },
              { key: "sponsored" as const, label: "प्रायोजित / विज्ञापन" },
            ].map((item) => (
              <label key={item.key} className="flex items-center justify-between gap-3 text-sm">
                <span>{item.label}</span>
                <Switch
                  checked={watch(item.key)}
                  onCheckedChange={(checked) => setValue(item.key, checked)}
                />
              </label>
            ))}
            {watch("sponsored") ? (
              <Badge variant="muted" className="rounded-sm">प्रायोजित सामग्री स्पष्ट रूप से लेबल होगी</Badge>
            ) : null}
          </div>

          <div className="surface p-5 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">प्रकाशन से पहले जाँचें</p>
            <ul className="mt-2 space-y-1">
              <li>• शीर्षक और सामग्री में तथ्य सही हैं।</li>
              <li>• छवि का अधिकार और alt टेक्स्ट मौजूद है।</li>
              <li>• स्रोत और उद्धरण सत्यापित हैं।</li>
              <li>• संवेदनशील पहचान सुरक्षित है।</li>
            </ul>
          </div>
        </aside>
      </div>
    </form>
  );
}
