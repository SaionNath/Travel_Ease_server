const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
const app = express();
const port = process.env.PORT || 3000;

//middleware
app.use(cors());
app.use(express.json());

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.ulrflcx.mongodb.net/?appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();
    console.log("Database connected successfully");

    const db = client.db("Travel_Ease");
    const vehiclesCollection = db.collection("vehicles");
    const userCollection = db.collection("user");
    const bookingCollection = db.collection("bookings");

    app.get("/", (req, res) => {
      res.send("Hello World!");
    });

    app.post("/user", async (req, res) => {
      const newUser = req.body;
      const email = req.body.email;
      const query = { email: email };
      const existinguser = await userCollection.findOne(query);
      if (existinguser) {
        res.send({ message: "user already exist" });
      } else {
        const result = await userCollection.insertOne(newUser);
        res.send(result);
      }
    });

    app.post("/vehicles", async (req, res) => {
      try {
        const newVehicle = req.body;
        newVehicle.createdAt = new Date();

        const result = await vehiclesCollection.insertOne(newVehicle);

        res.send({
          success: true,
          message: "Vehicle added successfully",
          result,
        });
      } catch (error) {
        console.error("Error adding vehicle:", error);
        res
          .status(500)
          .send({ success: false, message: "Failed to add vehicle" });
      }
    });

    app.get("/vehicles", async (req, res) => {
      const result = await vehiclesCollection.find().toArray();
      res.send(result);
    });

    app.get("/latest_vehicles", async (req, res) => {
      const cursor = vehiclesCollection.find().sort({ createdAt: -1 }).limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/vehicles/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await vehiclesCollection.findOne(query);
      res.send(result);
    });

    // booking
    app.post("/bookings", async (req, res) => {
      try {
        const booking = req.body;
        booking.createdAt = new Date();
        const result = await bookingCollection.insertOne(booking);
        res.send({ success: true, result });
      } catch (error) {
        console.error("Error adding booking:", error);
        res
          .status(500)
          .send({ success: false, message: "Failed to add booking" });
      }
    });

    app.get("/bookings", async (req, res) => {
      const email = req.query.email;
      let query = {};
      if (email) query = { userEmail: email };
      const result = await bookingCollection.find(query).toArray();
      res.send(result);
    });

    // my_vehicle
    app.get("/my_vehicles", async (req, res) => {
      const email = req.query.email;
      if (!email)
        return res
          .status(400)
          .send({ success: false, message: "Email is required" });

      const query = { userEmail: email };
      const result = await vehiclesCollection.find(query).toArray();
      res.send(result);
    });

    app.delete("/vehicles/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const query = { _id: new ObjectId(id) };
        const result = await vehiclesCollection.deleteOne(query);

        if (result.deletedCount > 0) {
          res.send({ success: true, message: "Vehicle deleted successfully" });
        } else {
          res
            .status(404)
            .send({ success: false, message: "Vehicle not found" });
        }
      } catch (error) {
        console.error("Error deleting vehicle:", error);
        res
          .status(500)
          .send({ success: false, message: "Failed to delete vehicle" });
      }
    });

    app.put("/vehicles/:id", async (req, res) => {
      try {
        const id = req.params.id;
        const updatedData = req.body;
        const query = { _id: new ObjectId(id) };
        const updateDoc = { $set: updatedData };

        const result = await vehiclesCollection.updateOne(query, updateDoc);

        if (result.modifiedCount > 0) {
          res.send({ success: true, message: "Vehicle updated successfully" });
        } else {
          res
            .status(404)
            .send({
              success: false,
              message: "Vehicle not found or no changes made",
            });
        }
      } catch (error) {
        console.error("Error updating vehicle:", error);
        res
          .status(500)
          .send({ success: false, message: "Failed to update vehicle" });
      }
    });
  } finally {
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`Example app listening on port ${port}`);
});
