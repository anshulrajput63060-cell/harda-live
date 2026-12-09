import { BookOpen, Eye, Mail, MapPin, Phone, ShieldCheck, Target, Users } from "lucide-react";
import { useSeo } from "@/lib/seo";
import { useSiteSettings } from "@/lib/site";
import { Badge } from "@/components/ui/badge";

const TEAM = [
  { name: "संपादकीय टीम", role: "संपादक", detail: "स्थानीय रिपोर्टिंग, सत्यापन और संपादन" },
  { name: "रिपोर्टिंग डेस्क", role: "संवाददाता", detail: "हरदा, खिरकिया, टिमरनी, हंडिया, सिराली क्षेत्र" },
  { name: "फोटो एवं वीडियो", role: "मल्टीमीडिया", detail: "घटनास्थल की तस्वीरें और वीडियो रिपोर्ट" },
  { name: "तकनीकी टीम", role: "डिजिटल", detail: "प्लेटफ़ॉर्म, प्रदर्शन और सुरक्षा" },
];

export default function About() {
  const settings = useSiteSettings();
  useSeo({
    title: "हमारे बारे में",
    description: "हरदा लाइव — हरदा जिले का स्वतंत्र, सत्यापित और स्थानीय समाचार मंच। हमारा मिशन, विज़न और संपादकीय सिद्धांत।",
  });

  return (
    <div>
      <section className="border-b border-border bg-primary-soft/60">
        <div className="container-page py-12">
          <Badge variant="accent" className="rounded-sm">हमारे बारे में</Badge>
          <h1 className="mt-3 max-w-3xl font-serif text-3xl font-extrabold leading-tight sm:text-4xl">
            हरदा की आवाज़, हरदा के लिए — स्वतंत्र और भरोसेमंद पत्रकारिता
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {settings.siteName} एक हाइपरलोकल न्यूज़ और कम्युनिटी प्लेटफ़ॉर्म है, जो हरदा जिले की खबरों को
            सत्यापित, सुलभ और निष्पक्ष रूप से पाठकों तक पहुँचाता है।
          </p>
        </div>
      </section>

      <div className="container-page py-10">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="space-y-10 lg:col-span-8">
            <section>
              <h2 className="font-serif text-2xl font-bold">प्लेटफ़ॉर्म परिचय</h2>
              <div className="article-body mt-3">
                <p>
                  हरदा जिले में स्थानीय खबरें अक्सर बिखरी रहती हैं — कहीं सोशल मीडिया पर अफवाहें, तो कहीं
                  अधूरी जानकारी। हरदा लाइव इसी अंतर को भरने के लिए बनाया गया है: एक ऐसा मंच जहाँ शहर, गाँव,
                  प्रशासन, शिक्षा, स्वास्थ्य, कृषि और खेल की खबरें एक ही जगह, सही संदर्भ के साथ मिलें।
                </p>
                <p>
                  हमारा मॉडल सरल है — स्थानीय पत्रकार और नागरिक रिपोर्टर जानकारी भेजते हैं, संपादकीय टीम
                  सत्यापन करती है, और पाठकों तक तथ्य पहुँचते हैं। हम विज्ञापन को स्पष्ट रूप से चिह्नित करते
                  हैं और किसी भी प्रायोजित सामग्री को समाचार के रूप में प्रस्तुत नहीं करते।
                </p>
              </div>
            </section>

            <section className="grid gap-4 sm:grid-cols-2">
              <div className="surface p-5">
                <Target className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-serif text-lg font-bold">हमारा मिशन</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  हरदा जिले के हर नागरिक तक भरोसेमंद, स्थानीय और उपयोगी जानकारी पहुँचाना — बिना पक्षपात,
                  बिना डर, बिना भ्रम।
                </p>
              </div>
              <div className="surface p-5">
                <Eye className="h-6 w-6 text-primary" />
                <h3 className="mt-3 font-serif text-lg font-bold">हमारा विज़न</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  मध्य भारत का सबसे भरोसेमंद हाइपरलोकल न्यूज़ नेटवर्क बनना, जहाँ नागरिक खबर का उपभोक्ता ही
                  नहीं, सह-निर्माता भी हों।
                </p>
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
                <ShieldCheck className="h-6 w-6 text-primary" /> संपादकीय सिद्धांत
              </h2>
              <div className="mt-4 space-y-3">
                {[
                  {
                    title: "सत्यापन पहले",
                    text: "किसी भी खबर को प्रकाशित करने से पहले कम से कम दो स्वतंत्र स्रोतों से पुष्टि की जाती है। अफवाहों को खबर नहीं बनाया जाता।",
                  },
                  {
                    title: "निष्पक्षता",
                    text: "सभी पक्षों को सुनने का अवसर दिया जाता है। राजनीतिक, धार्मिक या व्यावसायिक दबाव में कोई खबर प्रकाशित या रोकी नहीं जाती।",
                  },
                  {
                    title: "सुधार की स्वतंत्रता",
                    text: "तथ्यात्मक गलती सामने आने पर सुधार प्रकाशित किया जाता है। पाठक 'गलती की शिकायत' के ज़रिए सुधार का अनुरोध कर सकते हैं।",
                  },
                  {
                    title: "निजता का सम्मान",
                    text: "पीड़ितों, बच्चों और संवेदनशील मामलों की पहचान सुरक्षित रखी जाती है। पीड़ित-केंद्रित रिपोर्टिंग प्राथमिकता है।",
                  },
                  {
                    title: "चिकित्सकीय और कानूनी सावधानी",
                    text: "स्वास्थ्य संबंधी जानकारी में केवल सत्यापित चिकित्सकों से प्राप्त तथ्य प्रकाशित होते हैं; कोई चिकित्सीय दावा या सलाह नहीं दी जाती।",
                  },
                ].map((item) => (
                  <div key={item.title} className="rounded-md border border-border p-4">
                    <p className="font-serif font-semibold">{item.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{item.text}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <h2 className="flex items-center gap-2 font-serif text-2xl font-bold">
                <Users className="h-6 w-6 text-primary" /> टीम
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {TEAM.map((member) => (
                  <div key={member.name} className="surface p-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-10 w-10 place-items-center rounded-full bg-primary-soft font-serif font-bold text-primary">
                        {member.role.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-semibold">{member.name}</p>
                        <p className="text-[11px] uppercase tracking-wide text-primary">{member.role}</p>
                      </div>
                    </div>
                    <p className="mt-2 text-xs text-muted-foreground">{member.detail}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-4 lg:col-span-4">
            <div className="surface p-5">
              <h2 className="font-serif text-lg font-bold">संपर्क जानकारी</h2>
              <div className="mt-3 space-y-3 text-sm">
                <p className="flex items-start gap-2"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" /> {settings.address}</p>
                <p className="flex items-center gap-2"><Phone className="h-4 w-4 shrink-0 text-primary" /> {settings.contactPhone}</p>
                <p className="flex items-center gap-2"><Mail className="h-4 w-4 shrink-0 text-primary" /> {settings.contactEmail}</p>
              </div>
            </div>
            <div className="rounded-lg border border-border bg-muted/40 p-5">
              <h2 className="flex items-center gap-2 font-serif text-lg font-bold">
                <BookOpen className="h-4 w-4 text-primary" /> पारदर्शिता
              </h2>
              <ul className="mt-2 space-y-2 text-xs text-muted-foreground">
                <li>• विज्ञापन और प्रायोजित सामग्री स्पष्ट रूप से चिह्नित होती है।</li>
                <li>• डॉक्टर डायरेक्टरी में केवल सत्यापित प्रविष्टियाँ प्रदर्शित होती हैं।</li>
                <li>• पाठक डेटा की सुरक्षा हमारी प्राथमिकता है; हम डेटा नहीं बेचते।</li>
                <li>• कॉपीराइट शिकायतों के लिए DMCA नीति उपलब्ध है।</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
