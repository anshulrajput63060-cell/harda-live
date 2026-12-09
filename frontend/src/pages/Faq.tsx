import { Link } from "react-router-dom";
import { useSeo } from "@/lib/seo";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

const FAQS = [
  {
    q: "हरदा लाइव क्या है?",
    a: "हरदा लाइव हरदा जिले का हाइपरलोकल न्यूज़ और कम्युनिटी प्लेटफ़ॉर्म है। यहाँ स्थानीय खबरें, कार्यक्रम, खेल और सत्यापित डॉक्टर डायरेक्टरी उपलब्ध है।",
  },
  {
    q: "अपनी खबर कैसे भेजें?",
    a: "‘अपनी खबर भेजें’ पृष्ठ पर जाकर फ़ॉर्म भरें। संपादकीय टीम सत्यापन के बाद खबर प्रकाशित कर सकती है। आप चाहें तो सीधे हमारे ईमेल पर भी जानकारी भेज सकते हैं।",
  },
  {
    q: "क्या खबर भेजने के पैसे लगते हैं?",
    a: "नहीं। नागरिक पत्रकारिता के लिए खबर भेजना पूरी तरह नि:शुल्क है। हम केवल सत्यापित और प्रासंगिक खबरें प्रकाशित करते हैं।",
  },
  {
    q: "डॉक्टर की जानकारी कैसे सत्यापित होती है?",
    a: "क्लिनिक या डॉक्टर द्वारा उपलब्ध कराए गए विवरण, पंजीकरण विवरण और सीधे संपर्क के आधार पर जानकारी जोड़ी जाती है। केवल सत्यापित प्रविष्टियों पर ‘सत्यापित’ बैज दिखता है।",
  },
  {
    q: "क्या मैं अपॉइंटमेंट बुक कर सकता/सकती हूँ?",
    a: "डॉक्टर पृष्ठ पर ‘अपॉइंटमेंट पूछताछ’ फ़ॉर्म भरें। यह पक्की बुकिंग नहीं है — क्लिनिक टीम आपसे संपर्क करके समय तय करेगी।",
  },
  {
    q: "खबर में गलती मिलने पर क्या करें?",
    a: "लेख के नीचे ‘गलती की शिकायत करें’ बटन से सूचित करें। हमारी टीम जाँच करके सुधार प्रकाशित करती है।",
  },
  {
    q: "क्या खबरें ईमेल पर मिल सकती हैं?",
    a: "हाँ। फुटर में ईमेल डालकर न्यूज़लेटर सब्सक्राइब करें। आप कभी भी अनसब्सक्राइब कर सकते हैं।",
  },
  {
    q: "विज्ञापन कैसे दें?",
    a: "‘विज्ञापन दें’ पृष्ठ पर उपलब्ध पैकेज देखें या ads@hardalive.in पर संपर्क करें। सभी विज्ञापन स्पष्ट रूप से लेबल किए जाते हैं।",
  },
  {
    q: "क्या कंटेंट का पुनःप्रकाशन कर सकते हैं?",
    a: "छोटे अंश के साथ स्रोत लिंक देना अनुमत है। पूरा लेख या फोटो पुनःप्रकाशित करने के लिए लिखित अनुमति आवश्यक है।",
  },
];

export default function Faq() {
  useSeo({
    title: "अक्सर पूछे जाने वाले प्रश्न",
    description: "हरदा लाइव के बारे में आम सवाल — खबर भेजना, डॉक्टर सत्यापन, अपॉइंटमेंट, विज्ञापन और कॉपीराइट।",
  });

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-3xl">
        <h1 className="font-serif text-3xl font-extrabold sm:text-4xl">अक्सर पूछे जाने वाले प्रश्न</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          आपके सवालों के जवाब यहाँ हैं। और जानकारी चाहिए तो हमसे संपर्क करें।
        </p>

        <Accordion type="single" collapsible className="mt-6">
          {FAQS.map((faq, index) => (
            <AccordionItem key={faq.q} value={`item-${index}`}>
              <AccordionTrigger className="text-left font-serif text-base">{faq.q}</AccordionTrigger>
              <AccordionContent className="text-sm leading-relaxed">{faq.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="mt-8 rounded-lg border border-border bg-muted/40 p-6 text-center">
          <p className="font-serif text-lg font-bold">आपका सवाल यहाँ नहीं है?</p>
          <p className="mt-1 text-sm text-muted-foreground">हमें लिखें — हम 24–48 घंटों में उत्तर देने का प्रयास करेंगे।</p>
          <Button className="mt-4" asChild>
            <Link to="/contact">संपर्क करें</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
