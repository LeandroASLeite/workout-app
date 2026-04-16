"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useVirtualizer } from "@tanstack/react-virtual";
import { onAuthStateChanged } from "firebase/auth";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import {
  Loader2,
  Dumbbell,
  Search,
  X,
  Target,
  Zap,
  Flame,
  Plus,
  Trash2,
  Info,
  CheckCircle2,
  Calendar,
  ChevronRight,
  GripVertical,
} from "lucide-react";
import { ExerciseImage } from "@/components/exercise-image";
import ProtectedRoute from "@/components/protected-route";
import { toast } from "sonner";
import { signOut } from "firebase/auth";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";

type Exercise = {
  id: string;
  name: string;
  force: string | null;
  level: string;
  mechanic: string | null;
  equipment: string | null;
  primaryMuscles: string[];
  secondaryMuscles: string[];
  instructions: string[];
  category: string;
  images: string[];
};

type DayOfWeek =
  | "segunda"
  | "terca"
  | "quarta"
  | "quinta"
  | "sexta"
  | "sabado"
  | "domingo";

type WorkoutPlan = {
  [key in DayOfWeek]: Exercise[];
};

const daysOfWeek: { key: DayOfWeek; label: string; shortLabel: string }[] = [
  { key: "segunda", label: "Segunda-feira", shortLabel: "Seg" },
  { key: "terca", label: "Terça-feira", shortLabel: "Ter" },
  { key: "quarta", label: "Quarta-feira", shortLabel: "Qua" },
  { key: "quinta", label: "Quinta-feira", shortLabel: "Qui" },
  { key: "sexta", label: "Sexta-feira", shortLabel: "Sex" },
  { key: "sabado", label: "Sábado", shortLabel: "Sáb" },
  { key: "domingo", label: "Domingo", shortLabel: "Dom" },
];

const getLevelIcon = (level: string) => {
  switch (level) {
    case "iniciante":
      return <Zap className="w-3 h-3" />;
    case "intermediário":
      return <Target className="w-3 h-3" />;
    case "avançado":
      return <Flame className="w-3 h-3" />;
    default:
      return <Zap className="w-3 h-3" />;
  }
};

const getLevelColor = (level: string) => {
  switch (level) {
    case "iniciante":
      return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
    case "intermediário":
      return "bg-amber-500/20 text-amber-400 border-amber-500/30";
    case "avançado":
      return "bg-rose-500/20 text-rose-400 border-rose-500/30";
    default:
      return "bg-muted text-muted-foreground";
  }
};

export default function DashboardPage() {
  const [workoutPlan, setWorkoutPlan] = useState<WorkoutPlan>({
    segunda: [],
    terca: [],
    quarta: [],
    quinta: [],
    sexta: [],
    sabado: [],
    domingo: [],
  });

  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAddSheetOpen, setIsAddSheetOpen] = useState(false);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasLoaded, setHasLoaded] = useState(false);

  // --- Estados da Lógica (API + Virtualização) ---
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const parentRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success("Deslogado com sucesso");
      router.push("/login");
    } catch (error: any) {
      toast.error("Erro ao sair");
    }
  };
  const saveWorkoutPlan = async (plan: WorkoutPlan) => {
    const user = auth.currentUser;

    if (!user) return;

    try {
      await updateDoc(doc(db, "users", user.uid), {
        workoutPlan: plan,
      });

      toast.success("Treino salvo!");
    } catch (err) {
      toast.error("Erro ao salvar treino");
    }
  };
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const loadExercises = async (pageToLoad: number, reset = false) => {
    if (loadingMore) return;
    setLoadingMore(true);

    try {
      const res = await fetch(
        `/api/exercises?page=${pageToLoad}&limit=10&search=${debouncedSearch}`,
      );
      const data = await res.json();

      setAllExercises((prev) =>
        reset ? data.exercises : [...prev, ...data.exercises],
      );

      setHasMore(data.hasMore);
      setPage(pageToLoad);
    } catch (err) {
      toast.error("Ocorreu um erro ao carregar os exercícios.");
    } finally {
      setLoadingMore(false);
      setInitialLoading(false);
    }
  };
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) return;

      try {
        const docRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(docRef);

        if (snapshot.exists()) {
          const data = snapshot.data();

          if (data.workoutPlan) {
            setWorkoutPlan({
              segunda: [],
              terca: [],
              quarta: [],
              quinta: [],
              sexta: [],
              sabado: [],
              domingo: [],
              ...data.workoutPlan,
            });
          }
        }
      } catch {
        toast.error("Erro ao carregar treino");
      } finally {
        setHasLoaded(true);
        setInitialLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);
  useEffect(() => {
    const loadUserData = async () => {
      const user = auth.currentUser;
      if (!user) return;

      try {
        const docRef = doc(db, "users", user.uid);
        const snapshot = await getDoc(docRef);

        if (snapshot.exists()) {
          const data = snapshot.data();

          if (data.workoutPlan) {
            setWorkoutPlan({
              segunda: [],
              terca: [],
              quarta: [],
              quinta: [],
              sexta: [],
              sabado: [],
              domingo: [],
              ...data.workoutPlan,
            });
          }
        }
      } catch {
        toast.error("Erro ao carregar treino");
      } finally {
        setHasLoaded(true);
        setInitialLoading(false);
      }
    };

    loadUserData();
  }, []);
  useEffect(() => {
    if (!hasLoaded) return;

    saveWorkoutPlan(workoutPlan);
  }, [workoutPlan]);
  // Reset ao pesquisar
  useEffect(() => {
    loadExercises(1, true);
  }, [debouncedSearch]);

  useEffect(() => {
    if (isAddSheetOpen) {
      loadExercises(1, true);
    }
  }, [isAddSheetOpen]);

  // Virtualizador
  const rowVirtualizer = useVirtualizer({
    count: allExercises.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 90,
    overscan: 5,
  });

  // Infinite scroll
  useEffect(() => {
    const items = rowVirtualizer.getVirtualItems();
    const lastItem = items[items.length - 1];

    if (!lastItem) return;

    if (lastItem.index >= allExercises.length - 1 && hasMore && !loadingMore) {
      loadExercises(page + 1);
    }
  }, [
    rowVirtualizer.getVirtualItems().length,
    allExercises.length,
    hasMore,
    loadingMore,
  ]);

  // --- Funções de Ação ---
  const openExerciseModal = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setIsModalOpen(true);
  };

  const openAddSheet = (day: DayOfWeek) => {
    setSelectedDay(day);
    setSearchQuery("");
    setIsAddSheetOpen(true);
  };

  const addExerciseToDay = (exercise: Exercise) => {
    if (!selectedDay) return;
    if (workoutPlan[selectedDay].some((ex) => ex.id === exercise.id)) return;

    setWorkoutPlan((prev) => ({
      ...prev,
      [selectedDay]: [...prev[selectedDay], exercise],
    }));
  };

  const removeExerciseFromDay = (day: DayOfWeek, exerciseId: string) => {
    setWorkoutPlan((prev) => ({
      ...prev,
      [day]: prev[day].filter((ex) => ex.id !== exerciseId),
    }));
  };

  const isExerciseInDay = (exerciseId: string) => {
    if (!selectedDay) return false;
    return workoutPlan[selectedDay].some((ex) => ex.id === exerciseId);
  };

  const totalExercises = Object.values(workoutPlan).reduce(
    (acc, exercises) => acc + exercises.length,
    0,
  );

  const activeDays = Object.values(workoutPlan).filter(
    (exercises) => exercises.length > 0,
  ).length;
  console.log("workoutPlan:", workoutPlan);
  return (
    <ProtectedRoute>
      <TooltipProvider>
        <div className="min-h-screen bg-background">
          {/* Exercise Details Modal */}
          <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
            <DialogContent className="sm:max-w-2xl p-0 overflow-hidden">
              {selectedExercise && (
                <>
                  <div className="relative w-full h-64 bg-secondary shrink-0">
                    <ExerciseImage
                      images={selectedExercise.images}
                      alt={selectedExercise.name}
                    />
                    <div
                      className={`absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold border backdrop-blur-sm ${getLevelColor(selectedExercise.level)}`}
                    >
                      {getLevelIcon(selectedExercise.level)}
                      <span className="capitalize">
                        {selectedExercise.level}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 overflow-y-auto max-h-[50vh]">
                    <DialogHeader className="mb-6">
                      <DialogTitle className="text-2xl font-bold">
                        {selectedExercise.name}
                      </DialogTitle>
                      <DialogDescription className="text-muted-foreground">
                        {selectedExercise.category} •{" "}
                        {selectedExercise.mechanic === "compound"
                          ? "Composto"
                          : "Isolado"}{" "}
                        •{" "}
                        {selectedExercise.force === "push"
                          ? "Empurrar"
                          : selectedExercise.force === "pull"
                            ? "Puxar"
                            : "Estático"}
                      </DialogDescription>
                    </DialogHeader>

                    <div className="grid grid-cols-2 gap-4 mb-6">
                      <div className="p-4 rounded-xl bg-secondary/50 border border-border/50">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <Dumbbell className="w-4 h-4" />
                          <span className="text-xs uppercase font-semibold tracking-wider">
                            Equipamento
                          </span>
                        </div>
                        <p className="font-medium capitalize">
                          {selectedExercise.equipment || "Peso Corporal"}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-secondary/50 border border-border/50">
                        <div className="flex items-center gap-2 text-muted-foreground mb-1">
                          <Info className="w-4 h-4" />
                          <span className="text-xs uppercase font-semibold tracking-wider">
                            Mecânica
                          </span>
                        </div>
                        <p className="font-medium capitalize">
                          {selectedExercise.mechanic || "N/A"}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-6">
                      <div>
                        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                          <Target className="w-4 h-4" />
                          Músculos Alvo
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {selectedExercise.primaryMuscles.map((muscle) => (
                            <Badge
                              key={muscle}
                              variant="secondary"
                              className="bg-primary/10 text-primary border-primary/20 capitalize"
                            >
                              {muscle}
                            </Badge>
                          ))}
                          {selectedExercise.secondaryMuscles.map((muscle) => (
                            <Badge
                              key={muscle}
                              variant="outline"
                              className="capitalize"
                            >
                              {muscle}
                            </Badge>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-3 flex items-center gap-2">
                          <ChevronRight className="w-4 h-4" />
                          Instruções
                        </h4>
                        <div className="space-y-3">
                          {selectedExercise.instructions.map((step, index) => (
                            <div key={index} className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-bold flex items-center justify-center">
                                {index + 1}
                              </span>
                              <p className="text-sm text-muted-foreground leading-relaxed">
                                {step}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </DialogContent>
          </Dialog>

          {/* Add Exercise Sheet */}
          <Sheet open={isAddSheetOpen} onOpenChange={setIsAddSheetOpen}>
            <SheetContent
              side="right"
              className="w-full sm:max-w-md p-0 flex flex-col"
            >
              <SheetHeader className="p-6 border-b border-border/50">
                <SheetTitle className="text-xl font-bold flex items-center gap-2">
                  <Plus className="w-5 h-5 text-primary" />
                  Adicionar ao{" "}
                  {selectedDay &&
                    daysOfWeek.find((d) => d.key === selectedDay)?.label}
                </SheetTitle>
                <SheetDescription>
                  Busque e selecione exercícios para sua rotina.
                </SheetDescription>
                <div className="relative mt-4">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar por nome, músculo ou equipamento..."
                    className="pl-10 bg-secondary/50 border-none focus-visible:ring-primary"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
              </SheetHeader>

              <div ref={parentRef} className="flex-1 overflow-y-auto p-4">
                <div
                  style={{
                    height: `${rowVirtualizer.getTotalSize()}px`,
                    position: "relative",
                  }}
                >
                  {rowVirtualizer.getVirtualItems().map((virtualRow) => {
                    const exercise = allExercises[virtualRow.index];
                    if (!exercise) return null;
                    const isAdded = isExerciseInDay(exercise.id);

                    return (
                      <div
                        key={exercise.id}
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          transform: `translateY(${virtualRow.start}px)`,
                        }}
                        className="pb-3"
                      >
                        <div className="group flex items-center gap-4 p-3 rounded-xl bg-card border border-border/50 hover:border-primary/30 hover:shadow-md transition-all">
                          <div className="w-16 h-16 rounded-lg bg-secondary overflow-hidden shrink-0">
                            <ExerciseImage
                              images={exercise.images}
                              alt={exercise.name}
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold text-sm truncate group-hover:text-primary transition-colors">
                              {exercise.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge
                                variant="outline"
                                className="text-[10px] px-1.5 py-0 capitalize"
                              >
                                {exercise.primaryMuscles[0]}
                              </Badge>
                              <span className="text-[10px] text-muted-foreground capitalize">
                                {exercise.equipment || "Peso Corporal"}
                              </span>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 rounded-full"
                              onClick={() => openExerciseModal(exercise)}
                            >
                              <Info className="w-4 h-4" />
                            </Button>
                            <Button
                              variant={isAdded ? "secondary" : "default"}
                              size="sm"
                              className={`h-8 px-3 rounded-full text-xs font-medium transition-all ${
                                isAdded
                                  ? "bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20"
                                  : ""
                              }`}
                              onClick={() => addExerciseToDay(exercise)}
                              disabled={isAdded}
                            >
                              {isAdded ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                                  Adicionado
                                </>
                              ) : (
                                <>
                                  <Plus className="w-3.5 h-3.5 mr-1" />
                                  Adicionar
                                </>
                              )}
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                  {loadingMore && (
                    <div className="flex justify-center py-4">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  )}
                </div>
              </div>
            </SheetContent>
          </Sheet>

          {initialLoading ? (
            <div className="flex flex-col items-center justify-center min-h-screen gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                <Dumbbell className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-muted-foreground animate-pulse font-medium tracking-wide">
                Carregando seu treino...
              </p>
            </div>
          ) : (
            <div className="animate-in fade-in duration-500">
              {/* Hero Header */}
              <header className="relative overflow-hidden border-b border-border/50">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/10 via-background to-background" />
                <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
                  <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-4">
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                          <Calendar className="w-4 h-4" />
                          <span>Plano de Treino</span>
                        </div>
                        <div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="inline-flex items-center bg-tertiary/10 border border-tertiary/20 text-tertiary text-sm font-medium"
                            onClick={handleLogout}
                          >
                            {" "}
                            Sair
                          </Button>
                        </div>
                      </div>
                      <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
                        Monte seu{" "}
                        <span className="text-primary">treino semanal</span>
                      </h1>
                      <p className="text-lg text-muted-foreground max-w-xl">
                        Organize seus exercícios por dia da semana e acompanhe
                        sua evolução.
                      </p>
                    </div>

                    {/* Stats */}
                    <div className="flex gap-4">
                      <div className="px-6 py-4 rounded-2xl bg-secondary/50 border border-border/50">
                        <p className="text-3xl font-bold text-primary">
                          {totalExercises}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          exercícios
                        </p>
                      </div>
                      <div className="px-6 py-4 rounded-2xl bg-secondary/50 border border-border/50">
                        <p className="text-3xl font-bold text-primary">
                          {activeDays}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          dias ativos
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </header>

              {/* Days Grid */}
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {daysOfWeek.map((day) => (
                    <Card
                      key={day.key}
                      className="border-border/50 bg-card/50 backdrop-blur-sm overflow-hidden"
                    >
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="text-lg font-semibold">
                            {day.label}
                          </CardTitle>
                          <Badge variant="secondary" className="text-xs">
                            {workoutPlan[day.key].length} ex.
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        {workoutPlan[day.key].length === 0 ? (
                          <div className="py-8 text-center">
                            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-secondary/50 flex items-center justify-center">
                              <Dumbbell className="w-5 h-5 text-muted-foreground" />
                            </div>
                            <p className="text-sm text-muted-foreground mb-4">
                              Nenhum exercício adicionado
                            </p>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => openAddSheet(day.key)}
                              className="gap-2"
                            >
                              <Plus className="w-4 h-4" />
                              Adicionar
                            </Button>
                          </div>
                        ) : (
                          <>
                            <div className="space-y-2">
                              {workoutPlan[day.key].map((exercise) => (
                                <div
                                  key={exercise.id}
                                  className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/30 active:border-primary/30 transition-all"
                                >
                                  <div className="w-10 h-10 rounded-lg bg-secondary overflow-hidden shrink-0">
                                    <ExerciseImage
                                      images={exercise.images}
                                      alt={exercise.name}
                                    />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium truncate">
                                      {exercise.name}
                                    </p>
                                    <p className="text-xs text-muted-foreground capitalize">
                                      {exercise.primaryMuscles[0]}
                                    </p>
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 opacity-100"
                                          onClick={() =>
                                            openExerciseModal(exercise)
                                          }
                                        >
                                          <Info className="w-4 h-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>
                                        Ver detalhes
                                      </TooltipContent>
                                    </Tooltip>
                                    <Tooltip>
                                      <TooltipTrigger asChild>
                                        <Button
                                          variant="ghost"
                                          size="icon"
                                          className="h-8 w-8 text-destructive hover:text-destructive opacity-100"
                                          onClick={() =>
                                            removeExerciseFromDay(
                                              day.key,
                                              exercise.id,
                                            )
                                          }
                                        >
                                          <Trash2 className="w-4 h-4" />
                                        </Button>
                                      </TooltipTrigger>
                                      <TooltipContent>Remover</TooltipContent>
                                    </Tooltip>
                                  </div>
                                </div>
                              ))}
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="w-full gap-2 text-muted-foreground hover:text-foreground"
                              onClick={() => openAddSheet(day.key)}
                            >
                              <Plus className="w-4 h-4" />
                              Adicionar exercício
                            </Button>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </TooltipProvider>
    </ProtectedRoute>
  );
}
