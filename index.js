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
const projectPath = "skill-sharpening";
// The name of the rubric that will appear in Canvas
const rubricTitle = "Skill Sharpening Project";

// All the components that should go into the particular rubric
const projectRubricComponents = await getRubricData(
  `./rubrics/projects/${projectPath}/rubric-components.yaml`
);

// Each project will have features
const projectFeatures = await getRubricData(
  `./rubrics/projects/${projectPath}/features.yaml`
);
// console.log(projectFeatures);

// Each remaining project will have some combination of the following:
// // Mastery, the first - coding
// const fundamentalsOfCoding = await getRubricData(
//   `./rubrics/standard/fundamentals-of-coding.yaml`
// );

// // Mastery, the second - version control
// const versionControlHistory = await getRubricData(
//   `./rubrics/standard/version-control-history.yaml`
// );

// Checking for human error with weighing different components
function checkSumComponents(rubricComponents, correctSum = 100) {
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

function checkSumWeights(criteria, correctSum = 100) {
  const sum = criteria.reduce((accumulator, criterion) => {
    return criterion.weight + accumulator;
  }, 0);
  if (sum === correctSum) {
    return true;
  } else {
    console.log(`Sum does not add up to ${correctSum}, it adds up to ${sum}`);
    return false;
  }
}

// get a value of true/false for
const goodSum = checkSumComponents(projectRubricComponents);
// top level function to create Canvas Rubric Object
function assembleRubric(rubricName, { "rubric-components": rubricComponents }) {
  // This is the correct shape that Canvas is expecting
  const rubric = {
    rubric_association: {
      // must be course, do not edit
      association_type: "Course",
      // comes from entry above
      association_id: associationID,
    },
    rubric: {
      // comes from entry above
      title: rubricTitle,
      // this is the object that will be filled from the entries and YAML data
      // criteria keys are integers that start at 1
      criteria: {},
    },
  };

  // All will have features, start there

  // rubric = rowBuilder(rubric, features);
  // TODO THIS 100 needs to come from the point allocations thing
  const rows = rowBuilder(projectFeatures, 100);

  // keep making more rows and pushing criteria with the other features and weights

  // convert to object with number keys
  rubric.rubric.criteria = arrayToObject(rows);
  // this will be passed to the fetch request

  // postRubricToCanvas(rubric, courseID);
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

  const criteriaRowWithPointAllocations = criteria.map((criterion) => {
    criterion.points = totalPointsPerCriteria; // default, else multiply by weight
    const ratingsWithPoints = ratings.map((rating) => {
      rating.points = ((totalPointsPerCriteria * rating.weight) / 100).toFixed(
        3
      );
      return rating;
    });
    criterion.ratings = ratingsWithPoints;
    return criterion;
  });

  return criteriaRowWithPointAllocations;
}

// data from rowBuilder
// second to last step before sending post request to Canvas
function arrayToObject(arrayOfRowObjects) {
  const criteriaObj = {};
  for (let i = 1; i <= arrayOfRowObjects.length; i++) {
    criteriaObj[i] = arrayOfRowObjects[i - 1];
  }

  return criteriaObj;
  // Create a new key, starting at 1
  // puts inside description, long description, points, criterion use range, ratings
}

if (goodSum) {
  const rubric = await assembleRubric(rubricTitle, projectFeatures);
  // temp
  // enter 100, but otherwise this value would come from the components thing
}

const test = {
  rubric_association: {
    association_type: "Course",
    association_id: 529,
  },
  rubric: {
    title: "NEW TEST",
    criteria: {
      1: {
        description: "Navigation & Navigation Bar",
        long_description:
          "The Nav bar allows me to navigate to the Index and New pages.",
        points: 6.25,
        criterion_use_range: false,
        ratings: [
          {
            description: "Feature implemented",
            long_description: "The features is present and works as intended.",
            points: 6.25,
          },
          {
            description: "Feature in progress of being completed",
            long_description:
              "The feature is present, but does not work as intended. It is easy for a user to misuse the feature and possibly crash the application.",
            points: 3.25,
          },
          {
            description: "Feature Not Implemented",
            long_description: "The feature cannot be found or used.",
            points: 0.0,
          },
        ],
      },
      2: {
        description: "Index Page",
        long_description:
          "I can see a list of income and expenditures with the date, the transaction name and the amount on the Index page.",
        points: 6.25,
        criterion_use_range: false,
        ratings: [
          {
            description: "Feature implemented",
            long_description: "The features is present and works as intended.",
            points: 6.25,
          },
          {
            description: "Feature in progress of being completed",
            long_description:
              "The feature is present, but does not work as intended. It is easy for a user to misuse the feature and possibly crash the application.",
            points: 3.25,
          },
          {
            description: "Feature Not Implemented",
            long_description: "The feature cannot be found or used.",
            points: 0.0,
          },
        ],
      },
    },
  },
};

postRubricToCanvas(test, 23);

function postRubricToCanvas(rubric, courseID) {
  // Make new rubric on Canvas
  console.log(util.inspect(rubric, false, null, true /* enable colors */));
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
