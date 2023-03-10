import fetch from "node-fetch";
import util from "util";
import { config } from "dotenv";
import getRubricData from "./rubric_object_maker.js";
import temp from "./TEMP.json" assert { "type": "json" };
config();
const { BASE_URL } = process.env;
const { CANVAS_AUTH_TOKEN } = process.env;
const { GITHUB_AUTH_TOKEN } = process.env;

// Values to be inputted:
// The course id (found in the URL on Canvas)
const courseID = 23;
// The assignment ID (found in the URL on Canvas - must go to the assignment on Canvas to find it)
const associationID = 529;
// This should match the path location of the project rubric details inside this project
const projectPath = "skill-sharpening-alt";
// The name of the rubric that will appear in Canvas
const rubricTitle = "Skill Sharpening Alternate Grading Project";

// Each project will have features
const projectFeatures = await getRubricData(
  `./rubrics/projects/${projectPath}/features.yaml`
);

console.log(projectFeatures);

// make an array of objects that have the above from the files.

async function getMasteryRubrics({ additional }) {
  const additionalRubrics = [];
  let row = {};
  for (let rubric of additional) {
    const rubricData = await getRubricData(
      `./rubrics/standard/${rubric.path}.yaml`
    );
    rubricData.weight = rubric.weight;
    if (rubric.weight > 0) {
      console.log(rubric.weight);
      [row] = rowBuilder(rubricData, rubric.weight);
      additionalRubrics.push(row);
    }
  }
  return additionalRubrics;
}

// Checking for human error with weighing different components
function checkSumComponents(rubricComponents, title, correctSum = 100) {
  let rubricComponentsSections = Object.keys(projectRubricComponents);

  let sum = rubricComponentsSections.reduce((accumulator, currentKey) => {
    return rubricComponents[currentKey] + accumulator;
  }, 0);
  if (sum === correctSum) {
    return true;
  } else {
    console.log(`Sum does not add up to ${correctSum}, it adds up to ${sum}`);
    return false;
  }
}

// top level function to create Canvas Rubric Object
async function assembleRubric(title, featuresRubric) {
  // This is the correct shape that Canvas is expecting
  const rubric = {
    rubric_association: {
      // must be Assignment to be accessible on Canvas, do not edit
      association_type: "Assignment",
      // comes from entry above
      association_id: associationID,
    },
    rubric: {
      // comes from hard-coded entry above
      title: title,
      // this is the object that will be filled from the entries and YAML data
      // criteria keys are integers that start at 1
      criteria: {},
    },
  };
  // All will have features, start there
  // TODO THIS 100 needs to come from the point allocations thing
  const rows = rowBuilder(featuresRubric, featuresRubric["features-weight"]);
  // Add Mastery rows
  const moreRows = await getMasteryRubrics(featuresRubric);
  rows.push(...moreRows);
  rubric.rubric.criteria = arrayToObject(rows);
  // this will be passed to the fetch request
  console.log("***********ACTUAL**********");
  console.log(util.inspect(rubric, false, null, true /* enable colors */));
  console.log("***********ACTUAL**********");

  // wrong place put this elsewhere
  postRubricToCanvas(rubric, courseID);
  return rubric;
}

// Will be run several times, cannot be opinionated on numbered key
function rowBuilder(
  { criteria, ratings },
  totalPoints = 100,
  criterionUsageRange = false
) {
  const criterionObject = {};

  // determine criteria points
  // assume all criteria in this group are weighed equally
  let totalPointsPerCriteria = 0;
  if (!criteria.every((criterion) => !criterion.weight)) {
    console.log("the weight values are not all null");
    // check to make sure all values are numbers/not null
    if (criteria.every((criterion) => !isNaN(criterion.weight))) {
      console.log("All weights must have a numeric value");
      console.log("try again");
    }
    if (checkSumWeights(criteria)) {
      console.log("allocate points accordingly");
      // write some logic here to allocate the weights of each criteria within the set differently
    }
  } else {
    totalPointsPerCriteria = (totalPoints / criteria.length).toFixed(2);
  }
  const criteriaRowWithPointAllocations = criteria.map(
    ratingsBuilder(totalPointsPerCriteria, ratings)
  );
  return criteriaRowWithPointAllocations;
}

function ratingsBuilder(totalPointsPer, ratings) {
  return function (criterion) {
    const ratingsWithPoints = ratings.map((rating) => {
      rating.points = ((totalPointsPer * rating.weight) / 100).toFixed(2);
      return rating;
    });
    criterion.ratings = arrayToObject(ratingsWithPoints);
    return criterion;
  };
}

// Data from rowBuilder, need to convert arrays into an object with number keys
// Run once with all the rows
function arrayToObject(arrayOfRowObjects, start = 1) {
  const criteriaObj = {};
  for (let i = start; i < arrayOfRowObjects.length + start; i++) {
    criteriaObj[i] = arrayOfRowObjects[i - 1];
  }
  return criteriaObj;
}

// if (goodSum) {
const rubric = await assembleRubric(rubricTitle, projectFeatures);
//   // temp
//   // enter 100, but otherwise this value would come from the components thing
// }

const test = {
  rubric: {
    title: "RE TEST",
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
// console.log("***********EXPECTED**********");
// console.log(util.inspect(test, false, null, true /* enable colors */));
// console.log("***********EXPECTED**********");
// console.log(test);
// postRubricToCanvas(test, 23);

function postRubricToCanvas(rubric, courseID) {
  // Make new rubric on Canvas
  fetch(`${BASE_URL}/courses/${courseID}/rubrics`, {
    method: "POST",
    body: JSON.stringify(rubric),
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${CANVAS_AUTH_TOKEN}`,
    },
  })
    .then((response) => console.log(response))
    .catch((error) => console.error("ERROR!!!!", error));
}
