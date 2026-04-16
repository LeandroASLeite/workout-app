const admin = require("firebase-admin");

const serviceAccount = require("./serviceAccountKey.json");

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount),
});

const db = admin.firestore();

async function seed() {
  const userId = "TEST_USER_ID";

  await db
    .collection("users")
    .doc(userId)
    .set({
      workoutPlan: {
        segunda: [],
        terca: [],
        quarta: [],
        quinta: [],
        sexta: [],
        sabado: [],
        domingo: [],
      },
    });

  console.log("Criado com sucesso");
}

seed();
