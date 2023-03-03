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
// This should come from an array that is somewhere in this project
const projectPath = "skill-sharpening";
// The name of the rubric that will appear in Canvas
const rubricTitle = "Skill Sharpening Project";

// Put this data into `rubric components per project`
// const pointAllocations = {
//   features: 50,
//   mastery: 50,
//   versionControl: 0,
//   oneOnOne: 0,
//   groupPresentation: 0,
//   interfaceDesign: 0,
//   interfaceFunctionality: 0,
//   presentation: 0,
//   stretchGoals: 0,
//   codeTalk: 0,
// };

// All the components that should go into the particular rubric
const projectRubricComponents = await getRubricData(
  `./rubrics/projects/${projectPath}/rubric-components.yaml`
);

// This is the features section
const featuresDetails = await getRubricData(
  `./rubrics/projects/${projectPath}/features.yaml`
);

const featuresRatingsDescriptions = await getRubricData(
  `./rubrics/projects/${projectPath}/features-criteria.yaml`
);

// This is the details and points breakdown for the features
const featureCriteria = await getRubricData(
  `./rubrics/projects/${projectPath}/features-criteria.yaml`
);

// Mastery, the first - coding
const fundamentalsOfCoding = await getRubricData(
  `./rubrics/standard/fundamentals-of-coding.yaml`
);

// Mastery, the second - version control
const versionControlHistory = await getRubricData(
  `./rubrics/standard/version-control-history.yaml`
);

// console.log(projectRubricComponents);

function checkSum({ "rubric-components": rubricComponents, correctSum = 100 }) {
  let rubricComponentsSections = Object.keys(
    rubricComponents["point-allocations"]
  );
  let sum = rubricComponentsSections.reduce((accumulator, currentValue) => {
    return rubricComponents["point-allocations"][currentValue] + accumulator;
  }, 0);
  if (sum === correctSum) {
    return true;
  } else {
    console.log(`Sum does not add up to ${correctSum}, it adds up to ${sum}`);
  }
}

const goodSum = checkSum(projectRubricComponents);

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
  let rubricComponentsSections = Object.keys(
    rubricComponents["point-allocations"]
  );
  rubricComponentsSections = rubricComponentsSections.filter((component) => {
    return rubricComponents["point-allocations"][component] > 0;
  });

  // All will have features, start there
  const { features } = featuresDetails;
  const perFeaturePoints = (
    rubricComponents["point-allocations"]["features"] / features.length
  ).toFixed(2);

  for (let i = 0; i < features.length; i++) {
    rubric.rubric.criteria[features[i].featureNumber] = {};
    const row = rubric.rubric.criteria[features[i].featureNumber];

    row.points = perFeaturePoints;
    row.description = features[i].description;
    row.long_description = features[i].long_description;
    row.criterion_use_range = false;
    row.ratings = [];
    for (let j = 0; j < featuresRatingsDescriptions.ratings.length; j++) {
      row.ratings.push(featuresRatingsDescriptions.ratings[j]);
      featuresRatingsDescriptions.ratings[j].points = (
        (perFeaturePoints * featuresRatingsDescriptions.ratings[j].weight) /
        100
      ).toFixed(3);
    }
  }

  function rowBuilder() {
    // split above functionality and put it in here
  }

  console.log(
    util.inspect(rubric.rubric, false, null, true /* enable colors */)
  );
}

if (goodSum) {
  const rubric = await assembleRubric(rubricTitle, projectRubricComponents);
}

// Make new rubric on Canvas
// fetch(`${BASE_URL}/courses/${courseID}/rubrics`, {
//   method: "POST",
//   body: JSON.stringify(groupWPresentation),
//   headers: {
//     "Content-Type": "application/json",
//     Authorization: `Bearer ${CANVAS_AUTH_TOKEN}`,
//   },
// })
//   .then((response) => console.log(response))
//   .catch((error) => console.error("ERROR!!!!", error));
