import { Dumbbell } from "lucide-react";
import { useEffect, useState } from "react";

export function ExerciseImage({ images, alt }: { images?: string[]; alt: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!images || images.length <= 1) return;

    const interval = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 1500); // tempo do loop

    return () => clearInterval(interval);
  }, [images]);

  if (!images || images.length === 0) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <Dumbbell className="w-10 h-10 text-muted-foreground/40" />
      </div>
    );
  }

  return (
    <img
      src={images[index]}
      alt={alt}
      className="w-full h-full object-cover transition-all duration-300"
    />
  );
}