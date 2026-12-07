---
'@koslibs/builder': major
---

Upgrade Storybook to 11.0.3 and use its default server-side React docgen instead of the legacy react-docgen-typescript Vite plugin. This removes the vulnerable glob/minimatch dependency chain. Storybook types and Docs blocks now follow Storybook 11; consumers should review the Storybook 11 migration guide for stories and addons that use removed APIs.

Require @koslibs/configs 3.1.0 or newer in the 3.x line and align the examples and shared release workflows with that version. Refresh the lockfile to patched cross-spawn and minimatch releases and remove obsolete vulnerable dependency paths.
