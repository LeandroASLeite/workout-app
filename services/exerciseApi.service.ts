const API_URL = "https://www.exercisedb.dev/api/v1";

export async function getMuscles() {
  return {
    data: [
      { name: "abdominais" },
      { name: "abdutores" },
      { name: "adutores" },
      { name: "bíceps" },
      { name: "panturrilhas" },
      { name: "peitoral" },
      { name: "antebraços" },
      { name: "glúteos" },
      { name: "posteriores de coxa" },
      { name: "dorsais" },
      { name: "lombar" },
      { name: "meio das costas" },
      { name: "pescoço" },
      { name: "quadríceps" },
      { name: "ombros" },
      { name: "trapézio" },
      { name: "tríceps" },
    ],
  };
}

export async function getEquipments() {
  return {
    data: [
      { name: "barra" },
      { name: "barra W" },
      { name: "cabo" },
      { name: "corpo apenas" },
      { name: "elástico" },
      { name: "bola de exercício" },
      { name: "rolo de espuma" },
      { name: "haltere" },
      { name: "kettlebells" },
      { name: "bola medicinal" },
      { name: "máquina" },
      { name: "outro" },
    ],
  };
}

export async function getExerciseByMuscle(muscleName: string) {
  const res = await fetch(`${API_URL}/muscles/${muscleName}/exercises`);
  if (!res.ok) throw new Error("Erro ao buscar exercícios.");
  return res.json();
}

export async function getExerciseByEquipment(equipmentName: string) {
  const res = await fetch(`${API_URL}/equipments/${equipmentName}/exercises`);
  if (!res.ok) throw new Error("Erro ao buscar exercícios.");
  return res.json();
}

export async function getExerciseByBodyPart(bodyPartName: string) {
  const res = await fetch(`${API_URL}/bodyparts/${bodyPartName}/exercises`);
  if (!res.ok) throw new Error("Erro ao buscar exercícios.");
  return res.json();
}

export async function getExerciseById(exerciseId: string) {
  const res = await fetch(`${API_URL}/exercises/${exerciseId}`);
  if (!res.ok) throw new Error("Erro ao buscar exercício.");
  return res.json();
}
