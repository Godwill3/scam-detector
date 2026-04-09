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
      className="space-y-6 mt-8"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Badge className={`${getRiskColor(result.riskLevel)} px-3 py-1 text-sm font-bold uppercase tracking-wider`}>
            {result.riskLevel} Risk
          </Badge>
          <span className="text-sm text-slate-500 font-medium">
            Confidence: {result.confidence}%
          </span>
        </div>
        {result.isScam ? (
          <div className="flex items-center gap-2 text-red-600 font-bold">
            <AlertCircle className="h-5 w-5" />
            <span>SCAM DETECTED</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-green-600 font-bold">
            <CheckCircle2 className="h-5 w-5" />
            <span>LIKELY SAFE</span>
          </div>
        )}
      </div>

      <Progress value={result.confidence} className="h-2" />

      <Alert variant={result.isScam ? "destructive" : "default"} className={!result.isScam ? "border-green-200 bg-green-50" : ""}>
        <div className="flex items-start gap-4">
          <div className="mt-1">{getRiskIcon(result.riskLevel)}</div>
          <div>
            <AlertTitle className="font-bold text-lg mb-2">Analysis Summary</AlertTitle>
            <AlertDescription className="text-base leading-relaxed">
              {result.explanation}
            </AlertDescription>
          </div>
        </div>
      </Alert>

      {result.flags.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-500">Red Flags Detected</h3>
          <div className="flex flex-wrap gap-2">
            {result.flags.map((flag, i) => (
              <Badge key={i} variant="outline" className="bg-slate-50 border-slate-200 text-slate-700 py-1 px-3">
                {flag}
              </Badge>
            ))}
          </div>
        </div>
      )}

      <div className="bg-slate-900 text-white p-6 rounded-xl space-y-3 shadow-xl">
        <h3 className="text-sm font-bold uppercase tracking-widest text-slate-400">Recommendation</h3>
        <p className="text-lg font-medium leading-snug">
          {result.recommendation}
        </p>
      </div>
    </motion.div>
  );
}
