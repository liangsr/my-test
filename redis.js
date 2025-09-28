const redis = require("redis");

const client = redis.createClient({
    url: "redis://localhost:6379",
    password: "JIAbainong1."
});

client.connect();

client.on("connect", () => {
    console.log("Connected to Redis");
});

client.on("error", (err) => {
    console.log("Error " + err);
});

// client.set("hello", "world");


