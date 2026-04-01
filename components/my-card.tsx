"use client";
/* eslint-disable @next/next/no-img-element */

import { useEffect, useState } from "react";
import { Exercise } from "@/app/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";

export function ExerciseCard({
  exercise,
  onSelect,
}: {
  exercise: Exercise;
  onSelect: (ex: Exercise) => void;
}) {
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    if (!exercise.images?.length) return;

    const interval = setInterval(() => {
      setCurrentImage((prev) =>
        prev === exercise.images.length - 1 ? 0 : prev + 1,
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [exercise.images]);

  return (
    <Card className="group relative mx-auto w-full max-w-sm overflow-hidden border-0 shadow-md transition hover:shadow-xl">
      {/* imagem */}
      <div className="relative overflow-hidden">
        <img
          src={exercise.images[currentImage]}
          alt={exercise.name}
          className="h-48 w-full object-cover transition duration-500 group-hover:scale-105"
        />

        {/* overlay gradient */}
        <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />

        {/* título sobre imagem */}
        <div className="absolute bottom-2 left-3 right-3 text-white">
          <h2 className="text-lg font-semibold leading-tight">
            {exercise.name}
          </h2>
        </div>
      </div>

      <CardHeader className="space-y-3">
        {/* músculos */}
        <div className="flex flex-wrap gap-2">
          {exercise.primaryMuscles?.map((m) => (
            <Badge key={`p-${m}`} className="bg-white/90 text-black">
              {m}
            </Badge>
          ))}
          {exercise.secondaryMuscles?.map((m) => (
            <Badge key={`s-${m}`} variant="secondary">
              {m}
            </Badge>
          ))}
        </div>
      </CardHeader>

      <CardFooter>
        <Button
          className="w-full transition group-hover:scale-[1.02]"
          onClick={() => onSelect(exercise)}
        >
          Ver detalhes
        </Button>
      </CardFooter>
    </Card>
  );
}

export function ExerciseDetailsCard({ exercise }: { exercise: Exercise }) {
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    if (!exercise.images?.length) return;

    const interval = setInterval(() => {
      setCurrentImage((prev) =>
        prev === exercise.images.length - 1 ? 0 : prev + 1,
      );
    }, 1200);

    return () => clearInterval(interval);
  }, [exercise.images]);

  return (
    <Card className="mx-auto w-full max-w-3xl overflow-hidden border-0 shadow-lg">
      <div className="relative">
        <img
          src={exercise.images[currentImage]}
          alt={exercise.name}
          className="h-64 w-full object-cover"
        />

        <div className="absolute inset-0 bg-linear-to-t from-black/80 to-transparent" />

        <div className="absolute bottom-4 left-4 right-4 text-white">
          <h1 className="text-2xl font-bold">{exercise.name}</h1>
        </div>
      </div>

      <CardHeader className="space-y-4">
        {/* info geral */}
        <div className="flex flex-wrap gap-2">
          <Badge>{exercise.level}</Badge>
          <Badge variant="secondary">{exercise.category}</Badge>
          <Badge variant="outline">{exercise.mechanic}</Badge>
          <Badge variant="outline">{exercise.equipment}</Badge>
          {exercise.force && (
            <Badge variant="destructive">{exercise.force}</Badge>
          )}
        </div>

        {/* músculos */}
        <div className="space-y-2">
          <p className="text-sm font-medium text-muted-foreground">
            Músculos trabalhados
          </p>

          <div className="flex flex-wrap gap-2">
            {exercise.primaryMuscles?.map((m) => (
              <Badge key={`p-${m}`}>{m}</Badge>
            ))}
            {exercise.secondaryMuscles?.map((m) => (
              <Badge key={`s-${m}`} variant="secondary">
                {m}
              </Badge>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        <h3 className="text-lg font-semibold">Como executar</h3>

        <ul className="space-y-2 text-sm text-muted-foreground">
          {exercise.instructions?.map((step, i) => (
            <li key={i} className="flex gap-2">
              <span className="font-bold text-primary">{i + 1}.</span>
              <span>{step}</span>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
