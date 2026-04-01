"use client";
import { useEffect, useState } from "react";
import { ExerciseCard, ExerciseDetailsCard } from "@/components/my-card";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Exercise } from "../types";

const PAGE_SIZE = 20;

export default function Home() {
  const [exercises, setExercises] = useState<Exercise[]>([]);
  const [visible, setVisible] = useState(PAGE_SIZE);
  const [selected, setSelected] = useState<Exercise | null>(null);
  const [muscles, setMuscles] = useState<string[]>([]);

  useEffect(() => {
    fetch("/exercises.json")
      .then((res) => res.json())
      .then((data: { exercises: Exercise[] }) => {
        setExercises(data.exercises);

        const allMuscles = data.exercises.flatMap(
          (ex) => ex.primaryMuscles || [],
        );

        const uniqueMuscles = [...new Set(allMuscles)];
        setMuscles(uniqueMuscles);
      });
  }, []);

  return (
    <div className="space-y-6 relative">
      {/* Lista */}
      <div className="mb-4 h-12 w-1/4">
        <Combobox items={muscles}>
          <ComboboxInput placeholder="Selecione um músculo" />
          <ComboboxContent>
            <ComboboxEmpty>No items found.</ComboboxEmpty>
            <ComboboxList>
              {(item) => (
                <ComboboxItem key={item} value={item}>
                  {item}
                </ComboboxItem>
              )}
            </ComboboxList>
          </ComboboxContent>
        </Combobox>
      </div>
      <div className="grid grid-cols-2 gap-16">
        {exercises.slice(0, visible).map((ex, index) => (
          <ExerciseCard
            key={`${ex.name}-${index}`}
            exercise={ex}
            onSelect={setSelected}
          />
        ))}
      </div>

      {visible < exercises.length && (
        <div className="flex justify-center">
          <Button onClick={() => setVisible((v) => v + PAGE_SIZE)}>
            Carregar mais
          </Button>
        </div>
      )}

      {/* Modal */}
      {selected && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          {/* Fundo escuro + blur */}
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />

          {/* Conteúdo */}
          <div className="relative z-10 max-w-2xl w-full">
            <div className="mt-4 flex justify-end">
              <Button onClick={() => setSelected(null)}>Fechar</Button>
            </div>
            <ExerciseDetailsCard exercise={selected} />
          </div>
        </div>
      )}
    </div>
  );
}
