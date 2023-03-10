# tool-canvas-rubric-manager

This app will take the data from the yaml files, convert it to JSON, update the values for all the points and send a POST request to Canvas to create a new rubric.

This should make creating and updating similar rubrics across assignments faster and simpler than through Canvas GUI.

## Getting started

- Add environmental variables to `.env` based on the values given in the `.env_template`
- `npm i`
- Open `index.js` and edit the `Details Specific to the current Post to Canvas` section to align with your course.
  - The assignment number does not matter, it just needs to be any valid assignment number. It is mandatory.
  - Right now, to attach a rubric to an assignment, it must be done manually through Canvas.
  - Even with an assignment number, the rubric gets placed in `/rubrics` on Canvas.
  - The rubric settings are set to be reusable for multiple assignments/classes.

🚨**Danger**🚨

`node index.js` will immediately make a POST request. There are no prompts or checks.

Be sure to update all the data and details before running. Though, deleting rubrics on Canvas is easy enough.

## Models

Each project will have two main data sources

- Project[name] - features
- Standard - mastery

### Features

Each project will have features that will need to be implemented. Instructors will check if the feature is fully implemented, partially implemented or not implemented.

Determining which additional rubrics would be used will be listed under `additional`, since these rubrics are decided on a per project basis.

Project Features:

- A name for the project that will be shown on canvas (string)
- The weight of the features in regards to all the considerations for the grade (should total 100) (number)
- Criteria (array of objects)
  - description (mandatory)
  - long_description (optional)
  - weight - all null or all weights must be distributed to add up to 100
    - functionality for differently weight criteria within a group is not yet done
- Ratings (array of objects)
  - description (string) (mandatory)
  - long_description (string) (optional)
  - weight(number out of 100)- (mandatory)
- Additional (array of objects)
  - name (string)
  - path (string) mandatory - the path within this project to access the file
  - weight (number) mandatory - how much each section is worth. All sections must add up to 100 (including features)
    - Additional with a weight of 0 will not be included
    - Alternatively, these objects can be omitted

```yaml
name: Skill Sharpening Project
features-weight: 50
criteria:
  - description: "Functions"
    long_description: "Always True"
    weight: null
ratings:
  - description: "Function implemented"
    long_description: "The function passes all the tests."
    weight: 100
  - description: "Function in progress of being completed."
    long_description: "The function passes some of the tests."
    weight: 50
  - description: "Function not implemented"
    long_description: "The function passes none of the tests"
    # must be decimal or else it will be null
    weight: 0.0
additional:
  - name: Fundamentals of Coding
    path: fundamentals-of-coding
    weight: 30
```

### Mastery

Each project will have a variable amount of mastery sections, depending on the type of project and the progression of student ability.

Any mastery:

- Criteria (array of objects)
  - description: "Functions"
  - long_description: "Always True"
  - weight: null
- Ratings (array of objects)
  - description (string) (mandatory)
  - long_description (string) (optional)
  - weight(number out of 100)- (mandatory)

```yaml
criteria:
  - description: "Fundamentals of Coding"
  # long_description: "Best practices"
  # weight: 100
ratings:
  - description: "Exemplary"
    long_description: "Best practices"
    weight: 100
  - description: "Proficient"
    long_description: "A mix of best practices and mostly good stuff."
    weight: 75
  - description: "Developing"
    long_description: "Limited best practices, with some poor practices."
    weight: 50
  - description: "Novice"
    long_description: "Inconsistent quality that is hard to understand."
    weight: 25
  - description: "Missing"
    long_description: null
    weight: 0
```
