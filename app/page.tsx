"use client";

import { useState, useEffect } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/use-toast";
import { useTheme } from "@/components/providers/theme-provider";
import { useLanguage } from "@/components/providers/language-provider";
import { AIProvider, Question, SearchResult } from "@/types";
import { exportQuestionsPDF, exportAnswersPDF } from "@/lib/pdf-export";
import {
  Moon,
  Sun,
  Upload,
  Sparkles,
  Download,
  Search,
  LogIn,
  LogOut,
  Languages,
  Loader2,
  CheckCircle2,
  XCircle
} from "lucide-react";

export default function Home() {
  const { data: session } = useSession();
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { toast } = useToast();

  // State
  const [text, setText] = useState("");
  const [providers, setProviders] = useState<AIProvider[]>([]);
  const [selectedProvider, setSelectedProvider] = useState("");
  const [selectedModel, setSelectedModel] = useState("");
  const [questionTypes, setQuestionTypes] = useState({
    multipleChoice: true,
    trueFalse: false,
    shortAnswer: false,
  });
  const [numQuestions, setNumQuestions] = useState(10);
  const [searchEnabled, setSearchEnabled] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [userAnswers, setUserAnswers] = useState<Record<string, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [rateLimit, setRateLimit] = useState<{ limit: number; remaining: number } | null>(null);

  // Load models on mount
  useEffect(() => {
    loadModels();
  }, []);

  const loadModels = async () => {
    try {
      const response = await fetch("/api/models");
      const data = await response.json();
      setProviders(data.providers);

      // Auto-select first available provider and model
      if (data.providers.length > 0 && data.providers[0].models.length > 0) {
        setSelectedProvider(data.providers[0].id);
        setSelectedModel(data.providers[0].models[0].id);
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("errorOccurred"),
        variant: "destructive",
      });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Upload failed");
      }

      const data = await response.json();
      setText(data.text);

      if (data.truncated) {
        toast({
          title: t("uploadPDF"),
          description: `Loaded ${data.text.length} of ${data.originalLength} characters (max 10,000)`,
        });
      }
    } catch (error) {
      toast({
        title: t("error"),
        description: t("uploadError"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (!text) return;

    try {
      setSearching(true);
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: text.substring(0, 200) }),
      });

      const data = await response.json();
      setSearchResults(data.results || []);
    } catch (error) {
      toast({
        title: t("error"),
        description: t("errorOccurred"),
        variant: "destructive",
      });
    } finally {
      setSearching(false);
    }
  };

  const addSearchResultToContext = (result: SearchResult) => {
    const addition = `\n\n--- Related Content ---\n${result.title}\n${result.snippet}\n`;
    setText((prev) => prev + addition);
    toast({
      title: t("addToContext"),
      description: result.title,
    });
  };

  const handleGenerate = async () => {
    if (!text || !selectedModel || !selectedProvider) {
      toast({
        title: t("error"),
        description: t("noText"),
        variant: "destructive",
      });
      return;
    }

    const types: string[] = [];
    if (questionTypes.multipleChoice) types.push("multiple-choice");
    if (questionTypes.trueFalse) types.push("true-false");
    if (questionTypes.shortAnswer) types.push("short-answer");

    if (types.length === 0) {
      toast({
        title: t("error"),
        description: "Please select at least one question type",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text,
          modelId: selectedModel,
          providerId: selectedProvider,
          questionTypes: types,
          numQuestions,
        }),
      });

      if (response.status === 429) {
        const data = await response.json();
        toast({
          title: t("rateLimitReached"),
          description: `${t("rateLimitRemaining")}: 0/${data.limit}`,
          variant: "destructive",
        });
        return;
      }

      if (!response.ok) {
        throw new Error("Generation failed");
      }

      const data = await response.json();
      setQuestions(data.questions);
      setRateLimit(data.rateLimit);
      setUserAnswers({});
      setQuizSubmitted(false);

      toast({
        title: t("generate"),
        description: `Generated ${data.questions.length} questions`,
      });
    } catch (error) {
      toast({
        title: t("error"),
        description: t("generationError"),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitQuiz = () => {
    setQuizSubmitted(true);
    const correct = questions.filter((q) => {
      const userAnswer = userAnswers[q.id];
      return userAnswer === q.correctAnswer;
    }).length;

    toast({
      title: t("results"),
      description: `${t("score")}: ${correct}/${questions.length}`,
    });
  };

  const selectedProviderData = providers.find((p) => p.id === selectedProvider);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header */}
      <header className="border-b bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-2xl font-bold">{t("appName")}</h1>
          </div>

          <div className="flex items-center gap-4">
            {/* Rate Limit Display */}
            {rateLimit && (
              <div className="text-sm text-muted-foreground">
                {rateLimit.remaining}/{rateLimit.limit}
              </div>
            )}

            {/* Language Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setLanguage(language === "en" ? "vi" : "en")}
            >
              <Languages className="h-5 w-5" />
            </Button>

            {/* Theme Toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "light" ? "dark" : "light")}
            >
              {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
            </Button>

            {/* Auth */}
            {session ? (
              <Button variant="outline" onClick={() => signOut()}>
                <LogOut className="h-4 w-4 mr-2" />
                {t("signOut")}
              </Button>
            ) : (
              <Button onClick={() => signIn("google")}>
                <LogIn className="h-4 w-4 mr-2" />
                {t("signIn")}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <p className="text-center text-muted-foreground mb-8">{t("tagline")}</p>

          <Tabs defaultValue="input" className="space-y-6">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="input">{t("inputTitle")}</TabsTrigger>
              <TabsTrigger value="questions" disabled={questions.length === 0}>
                {t("question")}s ({questions.length})
              </TabsTrigger>
              <TabsTrigger value="quiz" disabled={questions.length === 0}>
                {t("startQuiz")}
              </TabsTrigger>
            </TabsList>

            {/* Input Tab */}
            <TabsContent value="input" className="space-y-6">
              {/* Text Input */}
              <Card>
                <CardHeader>
                  <CardTitle>{t("inputTitle")}</CardTitle>
                  <CardDescription>
                    {text.length} / 10,000 {t("maxChars")}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    placeholder={t("inputPlaceholder")}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    className="min-h-[200px]"
                    maxLength={10000}
                  />

                  <div className="flex gap-2">
                    <Input
                      type="file"
                      accept=".pdf"
                      onChange={handleFileUpload}
                      className="hidden"
                      id="pdf-upload"
                    />
                    <Label htmlFor="pdf-upload" className="cursor-pointer">
                      <Button variant="outline" asChild>
                        <span>
                          <Upload className="h-4 w-4 mr-2" />
                          {t("uploadPDF")}
                        </span>
                      </Button>
                    </Label>
                  </div>
                </CardContent>
              </Card>

              {/* Search Enhancement */}
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle>{t("searchOnline")}</CardTitle>
                      <CardDescription>{t("searchOnlineDesc")}</CardDescription>
                    </div>
                    <Switch
                      checked={searchEnabled}
                      onCheckedChange={setSearchEnabled}
                    />
                  </div>
                </CardHeader>
                {searchEnabled && (
                  <CardContent className="space-y-4">
                    <Button onClick={handleSearch} disabled={searching || !text}>
                      <Search className="h-4 w-4 mr-2" />
                      {searching ? t("searching") : t("searchOnline")}
                    </Button>

                    {searchResults.length > 0 && (
                      <div className="space-y-2">
                        <Label>{t("searchResults")}</Label>
                        {searchResults.map((result, idx) => (
                          <Card key={idx}>
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start gap-4">
                                <div className="flex-1">
                                  <h4 className="font-medium">{result.title}</h4>
                                  <p className="text-sm text-muted-foreground line-clamp-2">
                                    {result.snippet}
                                  </p>
                                </div>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => addSearchResultToContext(result)}
                                >
                                  {t("addToContext")}
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        ))}
                      </div>
                    )}
                  </CardContent>
                )}
              </Card>

              {/* Model Selection */}
              <Card>
                <CardHeader>
                  <CardTitle>{t("selectModel")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>{t("provider")}</Label>
                      <Select value={selectedProvider} onValueChange={setSelectedProvider}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {providers.map((provider) => (
                            <SelectItem key={provider.id} value={provider.id}>
                              {provider.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>{t("model")}</Label>
                      <Select value={selectedModel} onValueChange={setSelectedModel}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {selectedProviderData?.models.map((model) => (
                            <SelectItem key={model.id} value={model.id}>
                              {model.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Question Configuration */}
              <Card>
                <CardHeader>
                  <CardTitle>{t("questionTypes")}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>{t("multipleChoice")}</Label>
                      <Switch
                        checked={questionTypes.multipleChoice}
                        onCheckedChange={(checked) =>
                          setQuestionTypes({ ...questionTypes, multipleChoice: checked })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>{t("trueFalse")}</Label>
                      <Switch
                        checked={questionTypes.trueFalse}
                        onCheckedChange={(checked) =>
                          setQuestionTypes({ ...questionTypes, trueFalse: checked })
                        }
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>{t("shortAnswer")}</Label>
                      <Switch
                        checked={questionTypes.shortAnswer}
                        onCheckedChange={(checked) =>
                          setQuestionTypes({ ...questionTypes, shortAnswer: checked })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>{t("numQuestions")}</Label>
                    <Input
                      type="number"
                      min="1"
                      max="20"
                      value={numQuestions}
                      onChange={(e) => setNumQuestions(parseInt(e.target.value) || 10)}
                    />
                  </div>

                  <Button
                    onClick={handleGenerate}
                    disabled={loading || !text || !selectedModel}
                    className="w-full"
                    size="lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        {t("generating")}
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        {t("generate")}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Questions Tab */}
            <TabsContent value="questions" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">Generated Questions</h2>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    onClick={() => exportQuestionsPDF(questions, "Quiz")}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {t("exportQuestions")}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => exportAnswersPDF(questions, "Quiz Answers")}
                  >
                    <Download className="h-4 w-4 mr-2" />
                    {t("exportAnswers")}
                  </Button>
                </div>
              </div>

              {questions.map((question, idx) => (
                <Card key={question.id}>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <h3 className="font-semibold text-lg">
                        {idx + 1}. {question.question}
                      </h3>

                      {question.type === "multiple-choice" && question.options && (
                        <div className="space-y-2 pl-4">
                          {question.options.map((option, optIdx) => (
                            <div key={optIdx} className="flex items-start gap-2">
                              <span className="font-medium">
                                {String.fromCharCode(65 + optIdx)}.
                              </span>
                              <span>{option}</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-md">
                        <p className="font-medium text-green-800 dark:text-green-300">
                          {t("correctAnswer")}: {question.correctAnswer}
                        </p>
                        {question.explanation && (
                          <p className="text-sm text-muted-foreground mt-2">
                            {t("explanation")}: {question.explanation}
                          </p>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            {/* Quiz Tab */}
            <TabsContent value="quiz" className="space-y-4">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{t("startQuiz")}</h2>
                {!quizSubmitted && (
                  <Button onClick={handleSubmitQuiz}>
                    {t("submit")}
                  </Button>
                )}
              </div>

              {questions.map((question, idx) => (
                <Card key={question.id}>
                  <CardContent className="p-6">
                    <div className="space-y-4">
                      <div className="flex items-start gap-2">
                        <h3 className="font-semibold text-lg flex-1">
                          {idx + 1}. {question.question}
                        </h3>
                        {quizSubmitted && (
                          <div>
                            {userAnswers[question.id] === question.correctAnswer ? (
                              <CheckCircle2 className="h-6 w-6 text-green-500" />
                            ) : (
                              <XCircle className="h-6 w-6 text-red-500" />
                            )}
                          </div>
                        )}
                      </div>

                      {question.type === "multiple-choice" && question.options && (
                        <div className="space-y-2 pl-4">
                          {question.options.map((option, optIdx) => (
                            <div key={optIdx} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={question.id}
                                value={option}
                                checked={userAnswers[question.id] === option}
                                onChange={(e) =>
                                  setUserAnswers({ ...userAnswers, [question.id]: e.target.value })
                                }
                                disabled={quizSubmitted}
                                className="w-4 h-4"
                              />
                              <label
                                className={
                                  quizSubmitted && option === question.correctAnswer
                                    ? "font-medium text-green-600 dark:text-green-400"
                                    : ""
                                }
                              >
                                {String.fromCharCode(65 + optIdx)}. {option}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}

                      {question.type === "true-false" && (
                        <div className="space-y-2 pl-4">
                          {["True", "False"].map((option) => (
                            <div key={option} className="flex items-center gap-2">
                              <input
                                type="radio"
                                name={question.id}
                                value={option}
                                checked={userAnswers[question.id] === option}
                                onChange={(e) =>
                                  setUserAnswers({ ...userAnswers, [question.id]: e.target.value })
                                }
                                disabled={quizSubmitted}
                                className="w-4 h-4"
                              />
                              <label
                                className={
                                  quizSubmitted && option === question.correctAnswer
                                    ? "font-medium text-green-600 dark:text-green-400"
                                    : ""
                                }
                              >
                                {option}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}

                      {question.type === "short-answer" && (
                        <Input
                          value={userAnswers[question.id] || ""}
                          onChange={(e) =>
                            setUserAnswers({ ...userAnswers, [question.id]: e.target.value })
                          }
                          disabled={quizSubmitted}
                          placeholder={t("yourAnswer")}
                        />
                      )}

                      {quizSubmitted && (
                        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-md">
                          {userAnswers[question.id] !== question.correctAnswer && (
                            <p className="font-medium text-blue-800 dark:text-blue-300">
                              {t("correctAnswer")}: {question.correctAnswer}
                            </p>
                          )}
                          {question.explanation && (
                            <p className="text-sm text-muted-foreground mt-2">
                              {t("explanation")}: {question.explanation}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm mt-16 py-6">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>AI Quiz Generator - Powered by multiple AI providers</p>
          <p className="mt-2">
            {session ? t("rateLimitAuth") : t("rateLimitAnonymous")}
          </p>
        </div>
      </footer>
    </div>
  );
}
