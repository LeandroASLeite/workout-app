"use client";

import React, { useEffect, useState } from "react";

import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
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
  Loader2,
  Dumbbell,
  Search,
  ChevronLeft,
  ChevronRight,
  X,
  Target,
  Zap,
  Flame,
  ArrowRight,
  SlidersHorizontal,
  Play,
  Info,
  CheckCircle2,
} from "lucide-react";
import { ExerciseImage } from "@/components/exercise-image";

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

type Category = "muscle" | "equipment";

const musclesData = [
  "abdominais",
  "abdutores",
  "adutores",
  "bíceps",
  "panturrilhas",
  "peitoral",
  "antebraços",
  "glúteos",
  "posteriores de coxa",
  "dorsais",
  "lombar",
  "meio das costas",
  "pescoço",
  "quadríceps",
  "ombros",
  "trapézio",
  "tríceps",
];

const equipmentsData = [
  "barra",
  "barra W",
  "cabo",
  "corpo apenas",
  "elástico",
  "bola de exercício",
  "rolo de espuma",
  "haltere",
  "kettlebells",
  "bola medicinal",
  "máquina",
  "outro",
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

export default function ExercisesPage() {
  const [allExercises, setAllExercises] = useState<Exercise[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<Category>("muscle");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(9);
  const [initialLoading, setInitialLoading] = useState(true);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(
    null,
  );
  const [isModalOpen, setIsModalOpen] = useState(false);
  const totalPages = Math.ceil(total / pageSize);
  const openExerciseModal = (exercise: Exercise) => {
    setSelectedExercise(exercise);
    setIsModalOpen(true);
  };
  const loadExercises = async () => {
    setLoading(true);

    const params = new URLSearchParams({
      page: currentPage.toString(),
      limit: pageSize.toString(),
      search: searchQuery,
    });

    if (selectedFilters.length) {
      if (activeTab === "muscle") {
        params.append("muscles", selectedFilters.join(","));
      } else {
        params.append("equipment", selectedFilters.join(","));
      }
    }

    const res = await fetch(`/api/exercises?${params.toString()}`);
    const data = await res.json();

    setAllExercises(data.exercises);
    setTotal(data.total);

    setLoading(false);
    setInitialLoading(false);
  };
  useEffect(() => {
    loadExercises();
  }, [currentPage, searchQuery, selectedFilters, activeTab]);

  const toggleFilter = (name: string) => {
    setSelectedFilters((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name],
    );
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setSelectedFilters([]);
    setSearchQuery("");
    setCurrentPage(1);
  };

  const filterOptions = activeTab === "muscle" ? musclesData : equipmentsData;

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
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
                    <span className="capitalize">{selectedExercise.level}</span>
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
                      {selectedExercise.force === "push" ? "Empurrar" : "Puxar"}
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
                        {selectedExercise.mechanic === "compound"
                          ? "Composto"
                          : "Isolado"}
                      </p>
                    </div>
                  </div>

                  <div className="mb-6">
                    <h4 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Músculos Trabalhados
                    </h4>
                    <div className="space-y-3">
                      <div>
                        <span className="text-xs text-muted-foreground block mb-1.5">
                          Primários
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {selectedExercise.primaryMuscles.map((m) => (
                            <Badge
                              key={m}
                              className="capitalize bg-primary/20 text-primary border-primary/30 hover:bg-primary/30"
                            >
                              {m}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      {selectedExercise.secondaryMuscles.length > 0 && (
                        <div>
                          <span className="text-xs text-muted-foreground block mb-1.5">
                            Secundários
                          </span>
                          <div className="flex flex-wrap gap-2">
                            {selectedExercise.secondaryMuscles.map((m) => (
                              <Badge
                                key={m}
                                variant="outline"
                                className="capitalize text-muted-foreground"
                              >
                                {m}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs uppercase font-semibold text-muted-foreground tracking-wider mb-3 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" />
                      Instruções de Execução
                    </h4>
                    <ol className="space-y-3">
                      {selectedExercise.instructions.map(
                        (instruction, index) => (
                          <li key={index} className="flex gap-3">
                            <span className="shrink-0 w-6 h-6 rounded-full bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center">
                              {index + 1}
                            </span>
                            <span className="text-muted-foreground leading-relaxed pt-0.5">
                              {instruction}
                            </span>
                          </li>
                        ),
                      )}
                    </ol>
                  </div>
                </div>

                <div className="p-4 border-t border-border/50 bg-secondary/30">
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1 rounded-lg"
                      onClick={() => setIsModalOpen(false)}
                    >
                      Fechar
                    </Button>
                    {/* <Button className="flex-1 rounded-lg bg-primary text-primary-foreground hover:bg-primary/90">
                      <span>Adicionar ao Treino</span>
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button> */}
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
        {initialLoading ? (
          <div className="flex flex-col items-center justify-center min-h-screen gap-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
              <Dumbbell className="w-6 h-6 text-primary absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
            </div>
            <p className="text-muted-foreground animate-pulse font-medium tracking-wide">
              Carregando exercícios...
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
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm font-medium">
                      <Dumbbell className="w-4 h-4" />
                      <span>Biblioteca de Exercícios</span>
                    </div>
                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-balance">
                      Encontre seu{" "}
                      <span className="text-primary">próximo treino</span>
                    </h1>
                    <p className="text-lg text-muted-foreground max-w-xl">
                      Explore nossa coleção completa de exercícios e encontre o
                      movimento perfeito para sua rotina.
                    </p>
                  </div>

                  {/* Search */}
                  <div className="w-full lg:w-96">
                    <div className="relative group">
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground transition-colors group-focus-within:text-primary" />
                      <Input
                        placeholder="Buscar exercício, músculo ou equipamento..."
                        className="pl-12 h-14 text-base bg-secondary/50 border-border/50 focus:border-primary/50 focus:bg-secondary rounded-xl transition-all"
                        value={searchQuery}
                        onChange={(e) => {
                          setSearchQuery(e.target.value);
                          setCurrentPage(1);
                        }}
                      />
                      {searchQuery && (
                        <button
                          onClick={() => setSearchQuery("")}
                          className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </header>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <div className="space-y-6 mb-10">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <SlidersHorizontal className="w-5 h-5 text-muted-foreground" />
                    <div className="flex bg-secondary/50 p-1 rounded-lg border border-border/50">
                      <button
                        onClick={() => {
                          setActiveTab("muscle");
                          setSelectedFilters([]);
                          setCurrentPage(1);
                        }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                          activeTab === "muscle"
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Por Músculo
                      </button>
                      <button
                        onClick={() => {
                          setActiveTab("equipment");
                          setSelectedFilters([]);
                          setCurrentPage(1);
                        }}
                        className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                          activeTab === "equipment"
                            ? "bg-primary text-primary-foreground shadow-sm"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        Por Equipamento
                      </button>
                    </div>
                  </div>

                  {selectedFilters.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={clearFilters}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <X className="w-4 h-4 mr-2" />
                      Limpar ({selectedFilters.length})
                    </Button>
                  )}
                </div>

                <ScrollArea className="w-full">
                  <div className="flex gap-2 pb-2">
                    {filterOptions.map((item) => {
                      const isSelected = selectedFilters.includes(item);
                      return (
                        <button
                          key={item}
                          onClick={() => toggleFilter(item)}
                          className={`shrink-0 px-4 py-2 text-sm font-medium rounded-full border transition-all ${
                            isSelected
                              ? "bg-primary text-primary-foreground border-primary"
                              : "bg-secondary/50 text-muted-foreground border-border/50 hover:border-primary/50 hover:text-foreground"
                          }`}
                        >
                          {item}
                        </button>
                      );
                    })}
                  </div>
                  <ScrollBar orientation="horizontal" />
                </ScrollArea>

                {selectedFilters.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {selectedFilters.map((filter) => (
                      <Badge
                        key={filter}
                        variant="secondary"
                        className="bg-primary/10 text-primary border-primary/20 hover:bg-primary/20 cursor-pointer pr-1.5"
                        onClick={() => toggleFilter(filter)}
                      >
                        {filter}
                        <X className="w-3 h-3 ml-1.5" />
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <Separator className="mb-10" />

              <div className="flex items-center justify-between mb-6">
                <p className="text-muted-foreground">
                  <span className="text-foreground font-semibold">{total}</span>{" "}
                  {total === 1
                    ? "exercício encontrado"
                    : "exercícios encontrados"}
                </p>
              </div>

              <main>
                {allExercises.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 border border-dashed border-border/50 rounded-2xl bg-secondary/20">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                      <Search className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">
                      Nenhum resultado
                    </h3>
                    <p className="text-muted-foreground mb-6 text-center max-w-sm">
                      Não encontramos exercícios com os filtros selecionados.
                      Tente ajustar sua busca.
                    </p>
                    <Button onClick={clearFilters} className="rounded-full">
                      Ver todos os exercícios
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
                      {allExercises.map((ex) => (
                        <Card
                          key={ex.id}
                          className="group relative overflow-hidden bg-card/50 border-border/50 hover:border-primary/30 hover:bg-card transition-all duration-300"
                        >
                          <div className="relative aspect-[16/9] bg-secondary/50 overflow-hidden">
                            {ex.images?.length > 0 ? (
                              <ExerciseImage images={ex.images} alt={ex.name} />
                            ) : (
                              <div className="absolute inset-0 flex items-center justify-center">
                                <Dumbbell className="w-10 h-10 text-muted-foreground/40" />
                              </div>
                            )}

                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div
                                  className={`absolute top-3 right-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border backdrop-blur-sm ${getLevelColor(ex.level)}`}
                                >
                                  {getLevelIcon(ex.level)}
                                  <span className="capitalize">{ex.level}</span>
                                </div>
                              </TooltipTrigger>
                              <TooltipContent>
                                <p>Nível: {ex.level}</p>
                              </TooltipContent>
                            </Tooltip>

                            <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent opacity-60" />
                          </div>

                          <CardContent className="p-5 space-y-4">
                            <div>
                              <h3 className="font-bold text-lg leading-tight mb-2 group-hover:text-primary transition-colors line-clamp-1">
                                {ex.name}
                              </h3>
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <span className="capitalize">
                                  {ex.equipment || "Peso Corporal"}
                                </span>
                              </div>
                            </div>

                            <div className="space-y-2">
                              <span className="text-xs uppercase font-semibold text-muted-foreground tracking-wider">
                                Músculos
                              </span>
                              <div className="flex flex-wrap gap-1.5">
                                {ex.primaryMuscles.slice(0, 3).map((m) => (
                                  <Badge
                                    key={m}
                                    variant="secondary"
                                    className="text-xs capitalize bg-secondary/80 hover:bg-secondary"
                                  >
                                    {m}
                                  </Badge>
                                ))}
                                {ex.secondaryMuscles.length > 0 &&
                                  ex.primaryMuscles.length < 3 && (
                                    <Badge
                                      variant="outline"
                                      className="text-xs capitalize text-muted-foreground"
                                    >
                                      +{ex.secondaryMuscles.length}
                                    </Badge>
                                  )}
                              </div>
                            </div>
                          </CardContent>

                          <CardFooter className="px-5 pb-5 pt-0">
                            <Button
                              className="w-full group/btn rounded-lg bg-secondary hover:bg-primary hover:text-primary-foreground transition-all"
                              variant="secondary"
                              onClick={() => openExerciseModal(ex)}
                            >
                              <span>Ver Detalhes</span>
                              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                            </Button>
                          </CardFooter>
                        </Card>
                      ))}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-center gap-4 mt-12 pt-8 border-t border-border/50">
                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            setCurrentPage((p) => Math.max(p - 1, 1))
                          }
                          disabled={currentPage === 1}
                          className="rounded-full w-10 h-10"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </Button>

                        <div className="flex items-center gap-2">
                          {(() => {
                            const pages = [];
                            const gap = 1;

                            for (let i = 1; i <= totalPages; i++) {
                              if (
                                i === 1 ||
                                i === totalPages ||
                                (i >= currentPage - gap &&
                                  i <= currentPage + gap)
                              ) {
                                pages.push(
                                  <button
                                    key={i}
                                    onClick={() => setCurrentPage(i)}
                                    className={`w-10 h-10 rounded-full text-sm font-medium transition-all ${
                                      currentPage === i
                                        ? "bg-primary text-primary-foreground"
                                        : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                                    }`}
                                  >
                                    {i}
                                  </button>,
                                );
                              } else if (
                                i === currentPage - gap - 1 ||
                                i === currentPage + gap + 1
                              ) {
                                pages.push(
                                  <span
                                    key={`gap-${i}`}
                                    className="px-2 text-muted-foreground"
                                  >
                                    ...
                                  </span>,
                                );
                              }
                            }
                            return pages;
                          })()}
                        </div>

                        <Button
                          variant="outline"
                          size="icon"
                          onClick={() =>
                            setCurrentPage((p) => Math.min(p + 1, totalPages))
                          }
                          disabled={currentPage === totalPages}
                          className="rounded-full w-10 h-10"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </Button>
                      </div>
                    )}
                  </>
                )}
              </main>
            </div>
          </div>
        )}
      </div>
    </TooltipProvider>
  );
}
