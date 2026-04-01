import exercisesData from "../public/exercises.json";

export type ExerciseJSON = {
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

export const allExercises: ExerciseJSON[] = exercisesData.exercises;

// Para popular os filtros
export function getMuscles() {
  const musclesSet = new Set<string>();
  allExercises.forEach((ex) => {
    ex.primaryMuscles.forEach((m) => musclesSet.add(m));
    ex.secondaryMuscles.forEach((m) => musclesSet.add(m));
  });
  return Array.from(musclesSet)
    .sort()
    .map((name) => ({ name }));
}

export function getEquipments() {
  const equipmentSet = new Set<string>();

  allExercises.forEach((ex) => {
    if (ex.equipment) {
      equipmentSet.add(ex.equipment);
    }
  });

  return Array.from(equipmentSet)
    .sort()
    .map((name) => ({ name }));
}
export function getExerciseByMuscle(muscleName: string) {
  return allExercises.filter(
    (ex) =>
      ex.primaryMuscles.includes(muscleName) ||
      ex.secondaryMuscles.includes(muscleName),
  );
}

export function getExerciseByEquipment(equipmentName: string) {
  return allExercises.filter((ex) => ex.equipment === equipmentName);
}
