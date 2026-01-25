const express = require("express");
const jwt = require("jsonwebtoken");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const ACCESS_SECRET = "ACCESS_SECRET_KEY";
const REFRESH_SECRET = "REFRESH_SECRET_KEY";

let refreshTokens = []; // giả DB

app.post("/login", (req, res) => {
  const { username } = req.body;

  // giả lập user
  const user = {
    username,
    role: username === "admin" ? "admin" : "guest"
  };

  const accessToken = jwt.sign(
    user,
    ACCESS_SECRET,
    { expiresIn: "30s" }
  );

  const refreshToken = jwt.sign(user, REFRESH_SECRET);

  refreshTokens.push(refreshToken);

  res.json({ accessToken, refreshToken });
});

app.post("/refresh", (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken || !refreshTokens.includes(refreshToken)) {
    return res.sendStatus(403);
  }

  jwt.verify(refreshToken, REFRESH_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);

    const newAccessToken = jwt.sign(
      { username: user.username, role: user.role },
      ACCESS_SECRET,
      { expiresIn: "30s" }
    );

    res.json({ accessToken: newAccessToken });
  });
});

function authenticate(req, res, next) {
  const token = req.headers["authorization"];
  if (!token) return res.sendStatus(401);

  jwt.verify(token, ACCESS_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

function authorize(role) {
  return (req, res, next) => {
    if (req.user.role !== role) {
      return res.sendStatus(403);
    }
    next();
  };
}

app.get(
  "/admin",
  authenticate,
  authorize("admin"),
  (req, res) => {
    res.send("ADMIN ACCESS SUCCESS");
  }
);

app.get(
  "/guest",
  authenticate,
  (req, res) => {
    res.send("GUEST ACCESS SUCCESS");
  }
);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});
