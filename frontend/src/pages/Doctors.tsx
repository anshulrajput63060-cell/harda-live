import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AlertCircle, BadgeCheck, MapPin, Phone, Search, Stethoscope } from "lucide-react";
import { getData } from "@/lib/api";
import { useApi } from "@/hooks/useApi";
import { useSeo } from "@/lib/seo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { SmartImage } from "@/components/common/SmartImage";
import { CardSkeleton, EmptyState, ErrorState } from "@/components/common/States";
import { Pagination } from "@/components/common/Pagination";
import type { Doctor, PageResponse, Specialisation } from "@/types";

export default function Doctors() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get("page") || 0);
  const specialisation = params.get("specialisation") || "";
  const query = params.get("q") || "";
  const [searchInput, setSearchInput] = useState(query);

  const specialisations = useApi<Specialisation[]>(
    () => getData<Specialisation[]>("/public/specialisations"),
    [],
  );

  const { data, loading, error, reload } = useApi<PageResponse<Doctor>>(
    () =>
      getData<PageResponse<Doctor>>("/public/doctors", {
        page,
        size: 9,
        specialisation: specialisation || undefined,
        q: query || undefined,
      }),
    [page, specialisation, query],
  );

  useSeo({
    title: "हरदा डॉक्टर — सत्यापित चिकित्सक एवं क्लिनिक डायरेक्टरी",
    description: "हरदा के सत्यापित डॉक्टर, विशेषज्ञता, क्लिनिक पता, परामर्श समय और संपर्क जानकारी।",
  });

  const update = (key: string, value: string | null) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    if (key !== "page") next.delete("page");
    setParams(next, { replace: true });
  };

  return (
    <div>
      <section className="border-b border-border bg-primary-soft/60">
        <div className="container-page py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Harda Doctors</p>
          <h1 className="mt-1 font-serif text-3xl font-extrabold sm:text-4xl">डॉक्टर एवं स्वास्थ्य डायरेक्टरी</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground sm:text-base">
            हरदा के सत्यापित चिकित्सकों की जानकारी — विशेषज्ञता, क्लिनिक, समय और संपर्क।
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <form
              className="flex flex-1 gap-2"
              onSubmit={(event) => {
                event.preventDefault();
                update("q", searchInput.trim() || null);
              }}
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(event) => setSearchInput(event.target.value)}
                  placeholder="डॉक्टर का नाम खोजें…"
                  className="pl-9"
                  aria-label="डॉक्टर खोजें"
                />
              </div>
              <Button type="submit">खोजें</Button>
            </form>
            <Select
              value={specialisation}
              onChange={(event) => update("specialisation", event.target.value || null)}
              className="sm:w-60"
              aria-label="विशेषज्ञता"
            >
              <option value="">सभी विशेषज्ञताएँ</option>
              {(specialisations.data || []).map((item) => (
                <option key={item.id} value={item.slug}>{item.name}</option>
              ))}
            </Select>
          </div>
        </div>
      </section>

      <div className="container-page py-8">
        <div className="mb-5 flex items-start gap-2 rounded-md border border-destructive/25 bg-destructive/5 p-3 text-xs text-destructive">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>
            आपात स्थिति में तुरंत <strong>108</strong> (एम्बुलेंस) या निकटतम अस्पताल से संपर्क करें। यहाँ दी गई जानकारी केवल
            संदर्भ हेतु है और चिकित्सकीय सलाह का विकल्प नहीं है।
          </p>
        </div>

        {loading ? (
          <CardSkeleton count={6} />
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data || data.content.length === 0 ? (
          <EmptyState
            icon={Stethoscope}
            title="कोई डॉक्टर नहीं मिला"
            description="खोज या विशेषज्ञता बदलकर देखें।"
          />
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {data.content.map((doctor) => (
                <article key={doctor.id} className="surface group flex flex-col">
                  <div className="flex gap-4 p-4">
                    <SmartImage
                      src={doctor.imageUrl}
                      alt={doctor.name}
                      ratio="aspect-square"
                      wrapperClassName="w-24 shrink-0 rounded-md"
                      className="rounded-md"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <h2 className="font-serif text-base font-bold leading-tight group-hover:text-primary">
                          <Link to={`/doctors/${doctor.slug}`}>{doctor.name}</Link>
                        </h2>
                        {doctor.verified ? <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" /> : null}
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-primary">{doctor.specialisation?.name}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">{doctor.qualification}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        अनुभव: {doctor.experienceYears ?? "—"} वर्ष
                      </p>
                    </div>
                  </div>
                  <div className="mt-auto space-y-1.5 border-t border-border px-4 py-3 text-xs text-muted-foreground">
                    <p className="flex items-start gap-1.5">
                      <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" />
                      {doctor.clinic?.name}, {doctor.clinic?.area || doctor.clinic?.address}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 shrink-0 text-primary" />
                      {doctor.contactPhone || doctor.clinic?.phone || "संपर्क उपलब्ध नहीं"}
                    </p>
                    <div className="flex items-center justify-between pt-1">
                      {doctor.verified ? (
                        <Badge variant="success" className="rounded-sm">सत्यापित</Badge>
                      ) : (
                        <Badge variant="muted" className="rounded-sm">असत्यापित</Badge>
                      )}
                      <Link to={`/doctors/${doctor.slug}`} className="text-xs font-semibold text-primary hover:underline">
                        प्रोफ़ाइल देखें →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <Pagination
              page={data.page}
              totalPages={data.totalPages}
              onChange={(next) => update("page", String(next))}
              className="mt-10"
            />
          </>
        )}
      </div>
    </div>
  );
}
