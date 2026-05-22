const { getAuth } = require("firebase-admin/auth");
const db = require("../config/firebaseAdmin");

const verifyUser = async (req, res, next) => {
  try {
    console.log("HEADER:", req.headers.authorization);

    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith("Bearer ")) {
      return res.status(401).send("No Token");
    }

    const idToken = authHeader.split(" ")[1];

    const decodedToken = await getAuth().verifyIdToken(idToken);

    console.log("TOKEN VERIFIED");

    const uid = decodedToken.uid;

    const userRef = db.collection("users").doc(uid);

    const user = await userRef.get();

    console.log("USER EXISTS:", user.exists);

    if (!user.exists) {
      return res.status(401).send("User Not Found");
    }

    req.user = user.data();

    next();
  } catch (error) {
    console.log("AUTH ERROR:", error);

    return res.status(401).send(error.message);
  }
};

module.exports = verifyUser;
