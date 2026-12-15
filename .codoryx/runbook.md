---
components:
  - name: library
    path: .
    toolchain: node@8
    system_packages: []
    services: []
    setup: sh -c '[ -d /toolcache/node@8/node/bin ] && export PATH="/toolcache/node@8/node/bin:$PATH"; npm install --prefix "$HOME/.yarn-tool" yarn@1 --no-audit --no-fund && "$HOME/.yarn-tool/node_modules/.bin/yarn" install --frozen-lockfile'
    build: ""
    lint: ""
    test: node_modules/.bin/jest lib/manifest/index.test.js lib/cli.help.test.js
    test_check: node_modules/.bin/jest --listTests
lockfiles:
  - path: yarn.lock
    manifest: package.json
    command: sh -c 'npm install --prefix "$HOME/.yarn-tool" yarn@1 --no-audit --no-fund && "$HOME/.yarn-tool/node_modules/.bin/yarn" install'
generated: []
programs: {}
observe: "The CLI's output is read as text on stdout and stderr (the help list, the pointer line, the config error). Nothing is seen: there is no screen."
agent_config: []
---

# react-native-asset

A CommonJS Node.js library (Node 8, see `.travis.yml`) that links and unlinks
assets in a react-native project. It has no build step.

- Dependencies: `yarn install` from `yarn.lock`. `yarn` is not in the container,
  so `setup` runs it through `npx yarn@1`.
- Tests: Jest 22 (`package.json` script `test`). The `test` command runs
  `lib/manifest/index.test.js`. The whole suite (`yarn test`) also runs the
  placeholder `lib/index.test.js`, which fails under Jest 22's default jsdom
  environment until work item #13 replaces it.
- Lint: `.travis.yml` runs `yarn run lint:error` (ESLint 4, airbnb-base). No
  runbook `lint` command is set here.
