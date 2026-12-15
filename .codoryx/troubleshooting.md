---
notes:
  - name: jsdom-localstorage-opaque-origin
    kind: pre-existing bug
    symptom: ge is not available for opaque origins
    tests:
      - lib/index.test.js
    files:
      - lib/index.test.js
      - lib/manifest/index.test.js
      - package.json
    cause: Jest 22 defaults to the jsdom environment, and jsdom there throws a localStorage SecurityError for opaque origins before any test runs. The placeholder lib/index.test.js fails this way; the new lib/manifest/index.test.js passes once it sets the node environment.
    how_to_run: 'Run node_modules/.bin/jest lib/manifest/index.test.js (passes 3/3) or node_modules/.bin/jest --listTests. Running yarn test as a whole exits 1 because of lib/index.test.js until work item #13 replaces it.'
    fix: 'lib/manifest/index.test.js has a @jest-environment node docblock. lib/index.test.js was left unchanged, as it is a placeholder owned by work item #13.'
    machine: the built-in workers on docker-desktop
    conditions: Node 8, Jest 22, jsdom as the default test environment. The failure does not depend on load or CPU count.
    seen:
      - S-0002 2026-12-15
    confirmed: 0
---

# Troubleshooting notes

What codoryx's sessions learned about failures in this repository that were not
their own change's fault, and how to run the tests. codoryx's next sessions read the
front matter as hints to check (not verdicts) before they write code, review it or
run the tests; a person may correct or delete a note here.
