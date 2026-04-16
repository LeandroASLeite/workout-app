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
