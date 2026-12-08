import express from "express";
import { requestCountMiddleware } from "./metrics/requestcounter.js";
import client from "prom-client";
const app = express();
app.use(express.json());
app.use(requestCountMiddleware)

app.get("/user", async (req, res) => {
     res.set("Cache-Control", "no-store");
      //await new Promise((resolve) => setTimeout(resolve, 10000));

    res.status(200).send({
        name: "John Doe",
        age: 25,
        
    });
   
});

app.get("/metrics", async (req, res) => {
    const metrics = await client.register.metrics();
    res.set('Content-Type', client.register.contentType);
    res.end(metrics);
})

app.listen(3000);


