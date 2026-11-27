import express from "express";
import { MongoClient, ObjectId } from "mongodb";
import "dotenv/config";
import cors from "cors";
import { createRemoteJWKSet, jwtVerify } from "jose";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const client = new MongoClient(process.env.MONGODB_URI);

export async function connectToMongoDB() {
  try {
    await client.connect();
    console.log("You successfully connected to MongoDB!");
    return client;
  } catch (err) {
    console.dir(err);
  }
}

const mongoClient = await connectToMongoDB();
const db = mongoClient.db("togetherly");
const eventCollection = db.collection("event");
const joinedEventCollection = db.collection("joined-user");

const JWKS = createRemoteJWKSet(
  new URL(`${process.env.CLIENT_URL}/api/auth/jwks`),
);

// Middleware
const verifyToken = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).send({ msg: "Unauthorized" });
  }

  const token = authHeader.split(" ")[1];
  if (!token) {
    return res.status(401).send({ msg: "Unauthorized" });
  }

  try {
    const { payload } = await jwtVerify(token, JWKS);
    next();
  } catch (error) {
    return res.status(401).send({ msg: "Server Error!" });
  }
};

// form data to db
app.post("/create", verifyToken, async (req, res) => {
  const data = req.body;
  const result = await eventCollection.insertOne(data);
  res.send(result);
});

// db to frontend
app.get("/events", async (req, res) => {
  const result = await eventCollection.find().toArray();
  res.send(result);
});

// // db to featured section using limit operator of mongodb (short mathod)
// app.get("/upcoming", async (req, res) => {
//   const result = await eventCollection.find().limit(5).toArray();
//   res.send(result);
// });

// for featured events section of homepage using .limit() operator of mongodb based on date
app.get("/events/upcoming", async (req, res) => {
  try {
    // Today's date in YYYY-MM-DD format (to match the date input of the Create Event Page)
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    const todayStr = `${year}-${month}-${day}`;

    const upcomingEvents = await eventCollection
      .find({ date: { $gte: todayStr } }) // Today or future event
      .sort({ date: 1 }) // Closest upcoming events first, sorted by date.
      .limit(6) // MongoDB .limit(6) operator
      .toArray();

    res.send(upcomingEvents);
  } catch (error) {
    console.error("Error fetching upcoming events:", error);
    res.status(500).send({ message: "Failed to fetch upcoming events" });
  }
});

// Showing in event details page
app.get("/event/:id", async (req, res) => {
  const { id } = req.params;
  const result = await eventCollection.findOne({ _id: new ObjectId(id) });
  res.send(result);
});

// Edit event in manage section
app.patch("/event/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const updatedData = req.body;
  const result = await eventCollection.updateOne(
    { _id: new ObjectId(id) },
    { $set: updatedData },
  );
  res.json(result);
});

app.delete("/event/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const result = await eventCollection.deleteOne({ _id: new ObjectId(id) });
  res.json(result);
});

app.post("/joined", verifyToken, async (req, res) => {
  const joinedData = req.body;
  const result = await joinedEventCollection.insertOne(joinedData);
  res.send(result);
});

// Check if a specific user has joined a specific event.
app.get("/joined/check", verifyToken, async (req, res) => {
  const { eventId, email } = req.query;

  if (!eventId || !email) {
    return res.status(400).send({ message: "eventId and email required" });
  }

  const existing = await joinedEventCollection.findOne({ eventId, email });

  res.send({ joined: !!existing });
});

app.get("/joined/:email", verifyToken, async (req, res) => {
  const { email } = req.params;
  const result = await joinedEventCollection.find({ email: email }).toArray();
  res.send(result);
});

// unjoin
app.delete("/joined/:id", verifyToken, async (req, res) => {
  const { id } = req.params;
  const result = await joinedEventCollection.deleteOne({
    _id: new ObjectId(id),
  });
  res.send(result);
});

// root route
app.get("/", (req, res) => {
  res.send({ message: "This is get api" });
});

// server listen
app.listen(PORT, () => {
  console.log(`server is running at ${PORT}`);
});

export default app