import { Button } from "@/components/ui/button";
import { useI18n, Language } from "@/lib/i18n";
import { Globe } from "lucide-react";

export function LanguageSwitcher() {
  const { lang, setLang } = useI18n();

  const toggleLanguage = () => {
    const newLang: Language = lang === 'en' ? 'zh' : 'en';
    setLang(newLang);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={toggleLanguage}
      className="font-mono text-xs border-primary/30 hover:bg-primary/10 hover:border-primary/50 gap-2"
    >
      <Globe className="w-3 h-3" />
      {lang === 'en' ? '中文' : 'EN'}
    </Button>
  );
}
