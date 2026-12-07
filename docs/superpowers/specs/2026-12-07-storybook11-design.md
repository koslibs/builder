# Storybook 11 migration

## Approved scope

The user selected migration to the latest stable Storybook instead of consumer-level npm overrides. Upgrade the shared builder from Storybook 10.6.3 to 11.0.3 and use its default server-side React docgen. Keep TypeScript 6.0.3, the Vite customization API, custom Docs blocks, CSF 3 stories, and existing build/test commands working. Update @koslibs/configs to 3.1.0 and resolve the remaining audited transitive dependencies.

## Approaches

- Storybook 10 with a glob override is smaller, but requires every consumer to repeat the override.
- Storybook 11 with its built-in TypeScript docgen removes the legacy Vite plugin. This is the selected approach and requires a major builder Changeset.

## Implementation and verification

Remove the explicit legacy reactDocgen setting, update aligned Storybook packages, and adapt only APIs actually removed by Storybook 11. Verify imported props and JSDoc in Docs/Controls, static builds, dev-server recovery, public type exports, and a fresh packed consumer without overrides. Root and consumer audits must report zero vulnerabilities. Publish the changes as a PR; package publication and merging are outside this request.
