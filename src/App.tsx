import { useState, useRef, ChangeEvent, useEffect } from "react";
import { 
  Shield, 
  MessageSquare, 
  Mic, 
  Upload, 
  Search, 
  Loader2, 
  AlertTriangle,
  Info,
  History,
  Trash2,
  Moon,
  Sun
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { analyzeText, analyzeAudio, AnalysisResult } from "@/src/services/geminiService";
import { AnalysisResultView } from "@/src/components/AnalysisResultView";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [text, setText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("text");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("theme") === "dark" || 
        (!localStorage.getItem("theme") && window.matchMedia("(prefers-color-scheme: dark)").matches);
    }
    return false;
  });
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [isDarkMode]);

  const toggleTheme = () => setIsDarkMode(!isDarkMode);

  const handleTextAnalysis = async (input?: any) => {
    const textToAnalyze = typeof input === 'string' ? input : text;
    if (!textToAnalyze || typeof textToAnalyze !== 'string' || !textToAnalyze.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeText(textToAnalyze);
      setResult(data);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze message. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleAudioUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        setError("File too large. Please upload a snippet under 10MB.");
        return;
      }
      setAudioFile(file);
      setError(null);
    }
  };

  const handleAudioAnalysis = async () => {
    if (!audioFile) return;
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const reader = new FileReader();
      reader.readAsDataURL(audioFile);
      reader.onload = async () => {
        const base64 = (reader.result as string).split(",")[1];
        const data = await analyzeAudio(base64, audioFile.type);
        setResult(data);
        setIsAnalyzing(false);
      };
    } catch (err) {
      console.error(err);
      setError("Failed to analyze audio. Please try again.");
      setIsAnalyzing(false);
    }
  };

  const loadSample = () => {
    const sample = "URGENT: Your bank account has been locked due to suspicious activity. Click here to verify your identity immediately or your funds will be frozen: http://secure-bank-verify-99.com/login";
    setText(sample);
    handleTextAnalysis(sample);
  };

  return (
    <div className="min-h-screen bg-background pb-20 transition-colors duration-300">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-10 transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-1.5 rounded-lg">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-foreground">Say No to Scams</h1>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={toggleTheme} className="text-muted-foreground">
              {isDarkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <Button variant="ghost" size="sm" className="text-muted-foreground hidden sm:flex">
              <History className="h-4 w-4 mr-2" />
              History
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8">
          
          {/* Left Column: Input */}
          <div className="lg:col-span-7 space-y-6">
            <section className="space-y-2">
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-foreground">Verify Reality</h2>
              <p className="text-muted-foreground text-base sm:text-lg">
                Upload a message or voice note to check for deceptive intent.
              </p>
            </section>

            <Tabs defaultValue="text" className="w-full flex flex-col" onValueChange={setActiveTab}>
              <TabsList className="flex w-full mb-6 p-1 bg-muted rounded-lg">
                <TabsTrigger 
                  value="text" 
                  className="flex-1 flex items-center justify-center gap-2 py-2 data-active:text-blue-600 dark:data-active:text-blue-400"
                >
                  <MessageSquare className="h-4 w-4" />
                  <span className="text-sm sm:text-base">Message</span>
                </TabsTrigger>
                <TabsTrigger 
                  value="audio" 
                  className="flex-1 flex items-center justify-center gap-2 py-2 data-active:text-violet-600 dark:data-active:text-violet-400"
                >
                  <Mic className="h-4 w-4" />
                  <span className="text-sm sm:text-base">Voice Note</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="text" className="space-y-4 w-full">
                <div className="relative w-full">
                  <Textarea 
                    placeholder="Paste the suspicious message here..."
                    className="min-h-[180px] sm:min-h-[220px] text-base sm:text-lg p-4 resize-none glass-panel focus:ring-blue-500 w-full block"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    onPaste={(e) => {
                      const pastedText = e.clipboardData.getData('text');
                      if (pastedText.length > 10) {
                        handleTextAnalysis(pastedText);
                      }
                    }}
                  />
                  <div className="absolute bottom-3 right-3 flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setText("")}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <Button variant="outline" size="sm" onClick={loadSample}>
                    Try a Sample
                  </Button>
                  <Button 
                    size="lg" 
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 shadow-lg shadow-blue-500/20"
                    disabled={!text || isAnalyzing}
                    onClick={() => handleTextAnalysis()}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 h-4 w-4" />
                        Scan Message
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="audio" className="space-y-4 w-full">
                <div 
                  className={`border-2 border-dashed rounded-xl p-8 sm:p-16 flex flex-col items-center justify-center gap-4 transition-colors cursor-pointer w-full block ${audioFile ? 'border-blue-500 bg-blue-50/10' : 'border-border hover:border-blue-400 hover:bg-muted/50'}`}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="audio/*"
                    onChange={handleAudioUpload}
                  />
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-full">
                    <Upload className="h-8 w-8 text-blue-600 dark:text-blue-400" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-lg text-foreground">
                      {audioFile ? audioFile.name : "Upload audio snippet"}
                    </p>
                    <p className="text-muted-foreground">
                      MP3, WAV, or M4A (Max 10MB)
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button 
                    size="lg" 
                    className="bg-violet-600 hover:bg-violet-700 text-white px-8 shadow-lg shadow-violet-500/20"
                    disabled={!audioFile || isAnalyzing}
                    onClick={handleAudioAnalysis}
                  >
                    {isAnalyzing ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Search className="mr-2 h-4 w-4" />
                        Scan Audio
                      </>
                    )}
                  </Button>
                </div>
              </TabsContent>
            </Tabs>

            {error && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-destructive/10 border border-destructive/20 text-destructive p-4 rounded-lg flex items-center gap-3"
              >
                <AlertTriangle className="h-5 w-5" />
                <p className="font-medium">{error}</p>
              </motion.div>
            )}

            <Card className="bg-slate-900 border-none text-white overflow-hidden relative">
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-400">
                  <Info className="h-5 w-5" />
                  Why verify?
                </CardTitle>
              </CardHeader>
              <CardContent className="text-slate-300 space-y-4">
                <p>
                  Scammers are using advanced AI to mimic voices and create convincing fake job listings. 
                  Our tool uses state-of-the-art analysis to detect patterns of deception.
                </p>
                <div className="grid grid-cols-2 gap-4 pt-2">
                  <div className="space-y-1">
                    <p className="text-white font-bold text-sm uppercase tracking-wider">Deepfake Detection</p>
                    <p className="text-xs">Analyzes audio for synthetic artifacts.</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-white font-bold text-sm uppercase tracking-wider">Intent Analysis</p>
                    <p className="text-xs">Flags high-pressure psychological tactics.</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-5 w-full">
            <div className="lg:sticky lg:top-24">
              <AnimatePresence mode="wait">
                {isAnalyzing ? (
                  <motion.div
                    key="analyzing"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-card rounded-2xl border border-border p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-6 min-h-[300px] sm:min-h-[400px] relative overflow-hidden"
                  >
                    <div className="scan-line" />
                    <div className="relative">
                      <div className="absolute inset-0 bg-blue-400 blur-2xl opacity-20 animate-pulse" />
                      <Loader2 className="h-12 w-12 sm:h-16 sm:w-16 text-blue-600 animate-spin relative z-10" />
                    </div>
                    <div className="space-y-2">
                      <h3 className="text-lg sm:text-xl font-bold text-foreground">Scanning for Deception</h3>
                      <p className="text-sm sm:text-base text-muted-foreground">Our AI is analyzing patterns, intent, and authenticity...</p>
                    </div>
                  </motion.div>
                ) : result ? (
                  <div key="result">
                    <AnalysisResultView result={result} />
                  </div>
                ) : (
                  <motion.div
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-muted/30 rounded-2xl border-2 border-dashed border-border p-8 sm:p-12 flex flex-col items-center justify-center text-center space-y-4 min-h-[300px] sm:min-h-[400px]"
                  >
                    <div className="bg-card p-3 sm:p-4 rounded-full shadow-sm">
                      <Search className="h-8 w-8 sm:h-10 sm:w-10 text-muted-foreground" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="text-base sm:text-lg font-bold text-muted-foreground uppercase tracking-widest">Ready to Scan</h3>
                      <p className="text-sm sm:text-base text-muted-foreground max-w-[200px] mx-auto">
                        Results will appear here once analysis is complete.
                      </p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </main>

      {/* Footer Info */}
      <footer className="mt-20 border-t border-border py-12 bg-card transition-colors duration-300">
        <div className="max-w-5xl mx-auto px-4 text-center space-y-4">
          <p className="text-muted-foreground text-sm font-medium uppercase tracking-widest">AI for Social Good</p>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            This prototype is designed to help individuals identify potential scams. 
            Always exercise caution and never share personal information or funds with unverified sources.
          </p>
        </div>
      </footer>
    </div>
  );
}
