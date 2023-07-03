/////////////////////////////////////////////////
//    Dependencies & Application Configurations
/////////////////////////////////////////////////
// Be able to post to Canvas
import fetch from "node-fetch";
// Be able to log deeply nested objects for debugging
import util from "util";
// Bring in config variables
import { config } from "dotenv";
// Load config variables
config();

// This converts yaml into JSON
// The data comes from the rubrics folder
import getRubricData from "./rubric_object_maker.js";
import { features } from "process";

// Where to send the post request to Canvas
const { BASE_URL } = process.env;
// Auth for Canvas
const { CANVAS_AUTH_TOKEN } = process.env;
// Auth for GitHub, for more ambitious integration... one day
const { GITHUB_AUTH_TOKEN } = process.env;

// Be able to identify console logs that are meant for user viewing
const inform = console.log;

////////////////////////////////////////////////////
//  Details Specific to the current Post to Canvas
///////////////////////////////////////////////////
// Values to be inputted:
// The course id (found in the URL on Canvas)
const courseID = 23;
// The assignment ID (found in the URL on Canvas - must go to the assignment on Canvas to find it)
const associationID = 529;
// This should match the path location of the project rubric details inside this project
const projectPath = "application-development";
// The name of the rubric that will appear in Canvas
const rubricTitle = "⚽️ Application Development Presentation";

const isPresentation = false;
const isTeamwork = false;
let file = "features";

////////////////////////////////////////////////////
//  Functionality
///////////////////////////////////////////////////

////////////////////////////////////////////////////
// Get features data
///////////////////////////////////////////////////
// Each project will have features that come from one file
if (isPresentation) {
  file = "presentation";
}

if (isTeamwork) {
  file = "teamwork";
}
const projectFeatures = await getRubricData(
  `./rubrics/projects/${projectPath}/${file}.yaml`
);

////////////////////////////////////////////////////
// Get mastery data
///////////////////////////////////////////////////
// Each features data will have a list of additional mastery
// Make an array of those mastery criteria objects
// The data for mastery is in the folder rubrics/standard
// Mastery rubrics should be the same across all assignments
async function getMasteryRubrics({ additional }) {
  const additionalRubrics = [];
  let row;
  for (let rubric of additional) {
    const rubricData = await getRubricData(
      `./rubrics/standard/${rubric.path}.yaml`
    );
    // Maintainers can either include all the mastery and set weights to 0 to un-include
    // Those mastery rubrics
    // Or the fields can be missing
    // Useful for testing different possibilities
    rubricData.weight = rubric.weight;
    if (rubric.weight > 0) {
      [row] = rowBuilder(rubricData, rubric.weight);
      additionalRubrics.push(row);
    }
  }
  // Mastery rubrics as JSON with all their data to be included
  return additionalRubrics;
}

////////////////////////////////////////////////////
//  Do some simple math checks for human error
///////////////////////////////////////////////////
// Checking for human error with weighing different components
function checkSumComponents(rubricComponents, title, correctSum = 100) {
  const rubricComponentsSections = Object.keys(rubricComponents);
  const sum = rubricComponentsSections.reduce((accumulator, currentKey) => {
    return rubricComponents[currentKey] + accumulator;
  }, 0);
  if (sum === correctSum) {
    return true;
  } else {
    inform(`Sum does not add up to ${correctSum}, it adds up to ${sum}`);
    return false;
  }
}

////////////////////////////////////////////////////
//  Make Object for Canvas
///////////////////////////////////////////////////
// Top level function to create Canvas Rubric Object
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
  // All projects will have features, start by creating the array of objects with the relevant data
  // Canvas wants an object with numbered keys instead of an array of objects, a later function will convert the rows to the shape Canvas expects
  // The order in the yaml file will be the order the rubric rows will be created
  // To create a different order, edit the yaml file
  // Features first
  const rows = rowBuilder(featuresRubric, featuresRubric["features-weight"]);
  // Add Mastery rows
  const moreRows = await getMasteryRubrics(featuresRubric);
  rows.push(...moreRows);
  // If you don't convert the arrays to an object with numbered keys
  // Canvas will respond with an uninformative 500 internal server error
  // Thank you to the hero who published this https://community.canvaslms.com/t5/Canvas-Question-Forum/Creating-a-rubric-using-REST-API/td-p/478191
  // A copy of their work is included as the `api-works.js` file
  // The way to solve the 500 error is to carefully compare and contrast their work
  // with what you have
  rubric.rubric.criteria = arrayToObject(rows);
  // This will be passed to the fetch request
  // Normally I would delete the console logs, but to log the whole object with util
  // is annoying to look up, and I find I need to log this often while working on it
  // console.log("***********ACTUAL**********");
  // console.log(util.inspect(rubric, false, null, true /* enable colors */));
  // console.log("***********ACTUAL**********");

  // LOL, such wrong place - put this elsewhere
  postRubricToCanvas(rubric, courseID);
  return rubric;
}

////////////////////////////////////////////////////
//  Make Object for Canvas
///////////////////////////////////////////////////
// Same function for features and mastery
// This function has too many things going on
// It should be a top level function that calls other functions
// That handle the various steps
function rowBuilder({ criteria, ratings }, totalPoints = 100) {
  // Determine criteria points
  // Assume all criteria in this group are weighed equally
  let totalPointsPerCriteria = 0;
  if (!criteria.every((criterion) => !criterion.weight)) {
    inform("the weight values are not all null");
    inform("try again");

    // These checks should be split out into another function
    // check to make sure all values are numbers/not null
    if (criteria.every((criterion) => !isNaN(criterion.weight))) {
      inform("All weights must have a numeric value");
      inform("try again");
    }
    if (checkSumWeights(criteria)) {
      console.log("allocate points accordingly");
      // write some logic here to allocate the weights of each criteria within the set differently
      // There is currently no project that has the need for this functionality
    }
  } else {
    // evenly allocate points per feature or per mastery
    totalPointsPerCriteria = (totalPoints / criteria.length).toFixed(2);
  }
  // Add the weighted ratings to each criteria
  // The ratings will be start as an array of objects
  // But they must be converted to an object with numbered keys
  // The map will update each criteria with ratings objects
  const criteriaRowWithPointAllocations = criteria.map(
    ratingsBuilder(totalPointsPerCriteria, ratings)
  );

  return criteriaRowWithPointAllocations;
}

// First get the right point values/weights for each rating
// Then convert the array of objects to the Object with numbered keys that Canvas expects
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
// Run once with all the rows already assembled into one array
// Otherwise some additional logic would be needed to start numbering the later rows
// With the correct start key number
function arrayToObject(arrayOfRowObjects, start = 1) {
  const criteriaObj = {};
  for (let i = start; i < arrayOfRowObjects.length + start; i++) {
    criteriaObj[i] = arrayOfRowObjects[i - 1];
  }
  return criteriaObj;
}

////////////////////////////////////////////////////
// Post request to make a new rubric on Canvas
///////////////////////////////////////////////////
// Will be visible from the Rubrics tab
// If status 200, but don't see rubric check courseID, assignmentID
// And that association is `Assignment`
// Canvas will provide no other useful feedback
// Also, even if a 404, or 500 error is thrown, it never seems to
// catch, it always sends a response ¯\_(ツ)_/¯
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

async function startApp() {
  await assembleRubric(rubricTitle, projectFeatures);
}
// Checking for human error before sending a post request is a good idea
// This code has been refactored too many times to put this back right now
// This kind of check should also be used for ratings
// If the sums fail, the object should not be posted,
// An informative message should be posted here
// if (goodSum) {
startApp();
//  default 100, but otherwise this value would come from the components thing
// }
