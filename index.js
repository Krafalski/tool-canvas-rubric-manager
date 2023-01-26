import fetch from "node-fetch";
import { config } from "dotenv";
import getRubricData from "./rubric_object_maker.js";
import temp from "./TEMP.json" assert { "type": "json" };
config();
const { BASE_URL } = process.env;
const { CANVAS_AUTH_TOKEN } = process.env;
const { GITHUB_AUTH_TOKEN } = process.env;
const courseID = 23;
const associationID = 529;

const test = await getRubricData("./rubrics/features/budget-app/features.yaml");

fetch(`${BASE_URL}/courses/${courseID}/rubrics`, {
  method: "POST",
  body: JSON.stringify(test),
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${CANVAS_AUTH_TOKEN}`,
  },
})
  .then((response) => console.log(response[1].status))
  .catch((error) => console.error("ERROR!!!!", error));
