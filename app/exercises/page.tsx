"use client";

import React, { useEffect, useState, useMemo } from "react";
import exercisesData from "@/public/exercises.json";
import Image from "next/image";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Loader2, Dumbbell, Search } from "lucide-react";

// ===== Tipagem =====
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

// ===== Dados fixos =====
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

// ===== Página =====
export default function ExercisesPage() {
  const allExercises: Exercise[] = exercisesData.exercises;

  const [activeTab, setActiveTab] = useState<Category>("muscle");
  const [selectedFilters, setSelectedFilters] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(12);

  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    setInitialLoading(false);
  }, []);

  // Filtra exercícios por filtros e busca
  const filteredExercises = useMemo(() => {
    let filtered = allExercises;

    // Filtro por categoria
    if (selectedFilters.length > 0) {
      if (activeTab === "muscle") {
        filtered = filtered.filter(
          (ex) =>
            ex.primaryMuscles.some((m) => selectedFilters.includes(m)) ||
            ex.secondaryMuscles.some((m) => selectedFilters.includes(m)),
        );
      } else {
        filtered = filtered.filter((ex) =>
          selectedFilters.includes(ex.equipment || ""),
        );
      }
    }

    // Busca
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(
        (ex) =>
          ex.name.toLowerCase().includes(q) ||
          ex.primaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
          ex.secondaryMuscles.some((m) => m.toLowerCase().includes(q)) ||
          (ex.equipment && ex.equipment.toLowerCase().includes(q)),
      );
    }

    return filtered;
  }, [selectedFilters, searchQuery, activeTab, allExercises]);

  // Paginação
  const totalPages = Math.ceil(filteredExercises.length / pageSize);
  const paginatedExercises = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredExercises.slice(start, start + pageSize);
  }, [currentPage, filteredExercises, pageSize]);

  // Toggle filter
  const toggleFilter = (name: string) => {
    setSelectedFilters((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name],
    );
    setCurrentPage(1); // reset paginação
  };

  return (
    <div className="min-h-screen bg-background px-4 py-8 sm:px-6 lg:px-8">
      {initialLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-6">
            <Dumbbell className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Exercícios</h1>
          </div>

          <div className="mb-6 relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Buscar exercícios..."
              className="w-full pl-10 py-2 border rounded"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
            />
          </div>

          <Tabs
            value={activeTab}
            onValueChange={(v) => {
              setActiveTab(v as Category);
              setSelectedFilters([]);
              setCurrentPage(1);
            }}
          >
            <TabsList className="grid grid-cols-2">
              <TabsTrigger value="muscle">Músculos</TabsTrigger>
              <TabsTrigger value="equipment">Equipamentos</TabsTrigger>
            </TabsList>

            <TabsContent value="muscle" className="mt-4 flex flex-wrap gap-2">
              {musclesData.map((m) => (
                <Button
                  key={m}
                  onClick={() => toggleFilter(m)}
                  variant={selectedFilters.includes(m) ? "default" : "outline"}
                  size="sm"
                  className="capitalize"
                >
                  {m}
                </Button>
              ))}
            </TabsContent>

            <TabsContent
              value="equipment"
              className="mt-4 flex flex-wrap gap-2"
            >
              {equipmentsData.map((e) => (
                <Button
                  key={e}
                  onClick={() => toggleFilter(e)}
                  variant={selectedFilters.includes(e) ? "default" : "outline"}
                  size="sm"
                  className="capitalize"
                >
                  {e}
                </Button>
              ))}
            </TabsContent>
          </Tabs>

          {selectedFilters.length > 0 && (
            <div className="my-4 flex flex-wrap gap-2">
              {selectedFilters.map((f) => (
                <Badge
                  key={f}
                  variant="secondary"
                  className="cursor-pointer"
                  onClick={() => toggleFilter(f)}
                >
                  {f} ×
                </Badge>
              ))}
            </div>
          )}

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {paginatedExercises.length === 0 ? (
              <Card className="border-dashed col-span-full">
                <CardContent className="text-center py-12">
                  <p className="text-muted-foreground">
                    Nenhum exercício encontrado
                  </p>
                </CardContent>
              </Card>
            ) : (
              paginatedExercises.map((ex) => (
                <Card
                  key={ex.id}
                  className="overflow-hidden hover:shadow-lg transition-shadow duration-200 flex flex-col"
                >
                  {ex.images[0] && (
                    <div className="relative w-full h-48 sm:h-56 bg-muted">
                      <Image
                        src={ex.images[0]}
                        alt={ex.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  )}
                  <CardHeader className="pb-3">
                    <CardTitle className="text-lg line-clamp-2">
                      {ex.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-2">
                    <p className="text-xs text-muted-foreground">
                      Músculos: {ex.primaryMuscles.join(", ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Equipamento: {ex.equipment || "Nenhum"}
                    </p>
                  </CardContent>
                </Card>
              ))
            )}
          </div>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="flex justify-center mt-6 gap-2">
              <Button
                onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
                disabled={currentPage === 1}
              >
                Anterior
              </Button>
              <span className="px-3 py-1 text-sm">
                {currentPage} / {totalPages}
              </span>
              <Button
                onClick={() =>
                  setCurrentPage((p) => Math.min(p + 1, totalPages))
                }
                disabled={currentPage === totalPages}
              >
                Próximo
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
