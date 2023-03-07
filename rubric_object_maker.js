import * as fs from "fs";
import * as converter from "js-yaml";
import { title } from "process";

// Convert YAML files to JSON
function loadYAMLasJSON(file) {
  try {
    const data = converter.load(file, "utf8");
    // View data as JSON
    // console.log(util.inspect([prompts, { depth: 5, color: true }]));
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

async function getRubricData(filePath) {
  return converter.load(fs.readFileSync(filePath, "utf8"));
}

async function compileRubricComponents() {
  // go through the rubric components and make one bit thing.
}

// Always the same
// Association type Assignment
// association id the id number of the assignment
// rubric title
////////////////////////////////////
// the things that change
// rubric.criteria
// object mastery = name mastery, ratings
// points must be divided

// object git stuff
// mastery = name, mastery ratings
// ratings will always be 100%, 75%, 50%, 0%
// points must be divided

// features
// implemented, almost implemented, not implemented
// 100%, 50%, 0%

export default getRubricData;
