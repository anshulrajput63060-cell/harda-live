import { Link } from "react-router-dom";
import { Home, Newspaper, Search } from "lucide-react";
import { useSeo } from "@/lib/seo";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  useSeo({ title: "पृष्ठ नहीं मिला (404)" });

  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <p className="font-serif text-7xl font-extrabold text-primary/20 sm:text-9xl">404</p>
      <h1 className="mt-2 font-serif text-2xl font-bold sm:text-3xl">यह पृष्ठ नहीं मिला</h1>
      <p className="mt-2 max-w-md text-sm text-muted-foreground">
        जिस पृष्ठ को आप खोज रहे हैं वह हटा दिया गया हो सकता है या लिंक गलत है। नीचे से आगे बढ़ें।
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild><Link to="/"><Home /> होम पर जाएँ</Link></Button>
        <Button variant="outline" asChild><Link to="/news"><Newspaper /> खबरें पढ़ें</Link></Button>
        <Button variant="ghost" asChild><Link to="/search"><Search /> खोजें</Link></Button>
      </div>
    </div>
  );
}
