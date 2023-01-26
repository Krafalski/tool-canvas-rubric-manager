import * as fs from "fs";
import * as converter from "js-yaml";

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

export default getRubricData;
