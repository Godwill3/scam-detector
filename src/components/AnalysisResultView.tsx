import { AnalysisResult } from "@/src/services/geminiService";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, CheckCircle2, ShieldAlert, ShieldCheck, Info } from "lucide-react";
import { motion } from "motion/react";

interface AnalysisResultViewProps {
  result: AnalysisResult;
}

export function AnalysisResultView({ result }: AnalysisResultViewProps) {
  const getRiskColor = (level: string) => {
    switch (level) {
      case "Critical": return "bg-red-600 text-white";
      case "High": return "bg-orange-500 text-white";
      case "Medium": return "bg-yellow-500 text-black";
      case "Low": return "bg-green-600 text-white";
      default: return "bg-slate-500 text-white";
    }
  };

  const getRiskIcon = (level: string) => {
    if (level === "Critical" || level === "High") return <ShieldAlert className="h-5 w-5" />;
    if (level === "Low") return <ShieldCheck className="h-5 w-5" />;
    return <Info className="h-5 w-5" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-4 sm:space-y-6 mt-4 sm:mt-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Badge className={`${getRiskColor(result.riskLevel)} px-3 py-1 text-xs sm:text-sm font-bold uppercase tracking-wider`}>
            {result.riskLevel} Risk
          </Badge>
          <span className="text-xs sm:text-sm text-muted-foreground font-medium">
            Confidence: {result.confidence}%
          </span>
        </div>
        <div className={`flex items-center gap-2 font-bold text-sm sm:text-base ${result.isScam ? "text-red-600" : "text-green-600"}`}>
          {result.isScam ? <AlertCircle className="h-4 w-4 sm:h-5 sm:w-5" /> : <CheckCircle2 className="h-4 w-4 sm:h-5 sm:w-5" />}
          <span>{result.isScam ? "SCAM DETECTED" : "LIKELY SAFE"}</span>
        </div>
      </div>

      <Progress value={result.confidence} className="h-1.5 sm:h-2" />

      <Alert variant={result.isScam ? "destructive" : "default"} className={!result.isScam ? "border-green-200 bg-green-50 dark:bg-green-900/10 dark:border-green-900/30 dark:text-green-400" : ""}>
        <div className="flex items-start gap-3 sm:gap-4">
          <div className="mt-1">{getRiskIcon(result.riskLevel)}</div>
          <div>
            <AlertTitle className="font-bold text-base sm:text-lg mb-1 sm:mb-2">Analysis Summary</AlertTitle>
            <AlertDescription className="text-sm sm:text-base leading-relaxed">
              {result.explanation}
            </AlertDescription>
          </div>
        </div>
      </Alert>

      {result.flags.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-muted-foreground">Red Flags Detected</h3>
          <div className="flex flex-wrap gap-2">
            {result.flags.map((flag, i) => (
              <Badge key={i} variant="outline" className="bg-muted/50 border-border text-foreground py-1 px-3">
                {flag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-900 dark:bg-blue-950/50 text-white p-4 sm:p-6 rounded-xl space-y-3 shadow-xl border border-white/5 dark:border-blue-900/30">
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400 dark:text-blue-300/50">Recommendation</h3>
        <p className="text-base sm:text-lg font-medium leading-snug">
          {result.recommendation}
        </p>
      </div>
    </motion.div>
  );
}
