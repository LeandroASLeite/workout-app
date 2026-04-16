import data from "@/public/exercises.json";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);

  const page = Number(searchParams.get("page") ?? 1);
  const limit = Number(searchParams.get("limit") ?? 10);
  const search = (searchParams.get("search") ?? "").toLowerCase();

  const muscles = searchParams.get("muscles")?.split(",") ?? [];
  const equipment = searchParams.get("equipment")?.split(",") ?? [];

  let exercises = data.exercises;

  // 🔎 busca
  if (search) {
    exercises = exercises.filter(
      (ex) =>
        ex.name.toLowerCase().includes(search) ||
        ex.primaryMuscles.some((m) => m.toLowerCase().includes(search)) ||
        (ex.equipment && ex.equipment.toLowerCase().includes(search)),
    );
  }

  // 💪 filtro por músculo
  if (muscles.length) {
    exercises = exercises.filter(
      (ex) =>
        ex.primaryMuscles.some((m) => muscles.includes(m)) ||
        ex.secondaryMuscles.some((m) => muscles.includes(m)),
    );
  }

  // 🏋️ filtro por equipamento
  if (equipment.length) {
    exercises = exercises.filter((ex) =>
      equipment.includes(ex.equipment || ""),
    );
  }

  const start = (page - 1) * limit;
  const end = start + limit;

  return Response.json({
    exercises: exercises.slice(start, end),
    total: exercises.length,
    hasMore: end < exercises.length,
  });
}
