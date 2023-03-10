/////////////////////////////////////////////////
//    Dependencies & Application Configurations
/////////////////////////////////////////////////
import * as fs from "fs";
import * as converter from "js-yaml";
import util from "util";
/////////////////////////////////////////////////
//    Convert YAML files to JSON
//    This function is a placeholder in case
//    The decision to get data from a file on GitHub
//    Will be used
//    The complete one is in the tool-course-creator
/////////////////////////////////////////////////
// TO DO: Include the full functionality to get from GitHub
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

///////////////////////////////////////////////////////
//  Load the file data from this project and return it
//////////////////////////////////////////////////////

async function getRubricData(filePath) {
  try {
    const data = converter.load(fs.readFileSync(filePath, "utf8"));
    // View data as JSON
    // console.log(util.inspect([data, { depth: 5, color: true }]));
    return data;
  } catch (error) {
    console.log(error);
    return error;
  }
}

export default getRubricData;
