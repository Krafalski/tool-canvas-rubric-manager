/////////////////////////////////////////////////
//    Dependencies & Application Configurations
/////////////////////////////////////////////////
import fetch from "node-fetch";
import { config } from "dotenv";
config();
const { BASE_URL } = process.env;
const { CANVAS_AUTH_TOKEN } = process.env;
const { GITHUB_AUTH_TOKEN } = process.env;
const courseID = 23;
const associationID = 838;

/////////////////////////////////////////////////
//    Working API Request
/////////////////////////////////////////////////

// Thank you to the hero who published this https://community.canvaslms.com/t5/Canvas-Question-Forum/Creating-a-rubric-using-REST-API/td-p/478191
// Canvas will only respond with a status of 500 and not elaborate on further errors
// Typically, it is because his object shape is off in some way
// Extra fields are ok though
// Carefully review this test case against the generated object to find where the mismatch is
const test = {
  rubric: {
    title: "EXTRA FIELDS TEST",
    criteria: {
      1: {
        description: "Criterion 1",
        weight: null,
        ratings: {
          1: {
            description: "Full credit",
            points: 1.0,
          },
          2: {
            description: "No credit",
            points: 0.0,
            weight: null,
          },
        },
      },
      2: {
        description: "Full credit",
        points: 1.0,
        long_description:
          "lots of words and words and words and words and works",
        ratings: {
          1: {
            description: "Feature implemented",
            long_description: "The features is present and works as intended.",
            points: 6.25,
          },
          2: {
            description: "Feature in progress of being completed",
            long_description:
              "The feature is present, but does not work as intended. It is easy for a user to misuse the feature and possibly crash the application.",
            points: 3.25,
          },
          3: {
            description: "Feature Not Implemented",
            long_description: "The feature cannot be found or used.",
            points: 0.0,
          },
        },
      },
    },
  },
  rubric_association: {
    association_type: "Assignment",
    association_id: 529,
  },
};

fetch(`${BASE_URL}/courses/${courseID}/rubrics`, {
  method: "POST",
  body: JSON.stringify(test),
  headers: {
    "Content-Type": "application/json",
    Authorization: `Bearer ${CANVAS_AUTH_TOKEN}`,
  },
})
  .then((response) => console.log(response, response.body))
  .catch((error) => console.error("ERROR!!!!", error));
