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
      - S-0021 2026-12-15
    confirmed: 2
  - name: dependencies-not-installed
    kind: environment
    symptom: node_modules/.bin/jest lib/cli.help.test.js lib/manifest/index.test.js exited with code 127
    tests:
      - lib/cli.help.test.js
      - lib/manifest/index.test.js
    files:
      - package.json
    cause: node_modules was absent in the execution environment, so node_modules/.bin/jest did not exist and the shell returned exit 127. Installing the pinned yarn 1 and running yarn install --frozen-lockfile produced the modules, after which the jest run passed 7 of 7.
    how_to_run: Run sh -c 'npm install --prefix "$HOME/.yarn-tool" yarn@1 --no-audit --no-fund && "$HOME/.yarn-tool/node_modules/.bin/yarn" install --frozen-lockfile' first, then node_modules/.bin/jest lib/cli.help.test.js lib/manifest/index.test.js. If node_modules already exists, this step is not needed.
    fix: Installed yarn 1 under $HOME/.yarn-tool and ran yarn install --frozen-lockfile. Nothing in the repository was changed to do this.
    machine: the built-in workers on docker-desktop
    conditions: A fresh execution environment without node_modules. Seen with 16 CPUs and load 2.7; the container may have 2 CPUs and 4096 MB (CODORYX_CPUS=2, CODORYX_MEMORY_MB=4096). The failure does not depend on load or CPU count.
    seen:
      - S-0013 2026-12-15
      - S-0021 2026-12-15
    confirmed: 2
---

# Troubleshooting notes

What codoryx's sessions learned about failures in this repository that were not
their own change's fault, and how to run the tests. codoryx's next sessions read the
front matter as hints to check (not verdicts) before they write code, review it or
run the tests; a person may correct or delete a note here.
