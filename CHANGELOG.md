# @koslibs/builder

## 4.0.0

### Major Changes

- [#3](https://github.com/koslibs/builder/pull/3) [`026734a`](https://github.com/koslibs/builder/commit/026734a2ca0036c05021684549a6a9e328048933) Thanks [@holypower777](https://github.com/holypower777)! - Upgrade Storybook to 11.0.3 and use its default server-side React docgen instead of the legacy react-docgen-typescript Vite plugin. This removes the vulnerable glob/minimatch dependency chain. Storybook types and Docs blocks now follow Storybook 11; consumers should review the Storybook 11 migration guide for stories and addons that use removed APIs.

    Require @koslibs/configs 3.1.0 or newer in the 3.x line and align the examples and shared release workflows with that version. Refresh the lockfile to patched cross-spawn and minimatch releases and remove obsolete vulnerable dependency paths.

## 3.0.0

### Major Changes

- [`13f3c30`](https://github.com/koslibs/builder/commit/13f3c300d096ad44fee261ef830a339cc9e2b42b) Thanks [@holypower777](https://github.com/holypower777)! - Require @koslibs/configs 3.x and replace Happy DOM with jsdom 29.1.1 for UI unit tests to remove the vulnerable Happy DOM dependency chain. Update explicit happy-dom test environments to jsdom and adapt tests that use Happy DOM-specific APIs. Library tests continue to use Node.js.

    Refresh fast-uri to 3.1.9 in the lockfile to fix URI normalization vulnerabilities.

## 2.0.1

### Patch Changes

- [#2](https://github.com/koslibs/builder/pull/2) [`b77e72f`](https://github.com/koslibs/builder/commit/b77e72fc0fb2b4dacd726ff52c9a4b6a2443a607) Thanks [@holypower777](https://github.com/holypower777)! - Update Storybook to 10.6.3 and Vite to 8.3.5 to fix development server and preview security vulnerabilities. Refresh the transitive launch-editor dependency to 2.14.2.

## 2.0.0

### Major Changes

- [`9d77b88`](https://github.com/koslibs/builder/commit/9d77b88614c041de1176a5795cb45c1b5505bd43) Thanks [@holypower777](https://github.com/holypower777)! - Move browser testing to the independent @koslibs/playwright package. Remove the Playwright dependency, ./playwright export, createBrowserTestConfig, BrowserTestKind, and ui/lib test:e2e and test:screenshots commands. Install @koslibs/playwright directly, import its runner/configuration, and configure webServer in the consuming project. Rstest, build and Storybook commands remain supported.

    Revalidate npm registry metadata when installing the packed smoke-test consumer, so newly released dependencies are resolved even when the dedicated npm cache contains older package metadata.

## 1.0.0

### Major Changes

- [#1](https://github.com/koslibs/builder/pull/1) [`79bd508`](https://github.com/koslibs/builder/commit/79bd5081d2dd824ec80a5249de4a9181a384563b) Thanks [@holypower777](https://github.com/holypower777)! - Update the shared toolchain and require @koslibs/configs 1.x. Replace the type-check plugin with tsc and background tsc --watch, and move Storybook to Vite to remove the vulnerable braces dependency chain. Application and library builds continue to use Rspack.

    Add storybookViteConfig for Storybook-specific settings and expose Docs components and types through @koslibs/builder/storybook/blocks. Storybook customizations previously supplied through Rsbuild settings must be migrated to storybookViteConfig.

    Adopt shared Changesets release workflows, changelog generation and Git hooks from @koslibs/configs.
