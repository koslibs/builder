import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export async function assertStorybookDocgen(output) {
    const snapshot = JSON.parse(
        await readFile(resolve(output, 'services/core/docgen/example-button.json'), 'utf8')
    );
    const { argTypes } = snapshot.components['example-button'];
    assert.equal(argTypes.label.type.name, 'string', 'Docs resolves an imported prop type');
    assert.equal(argTypes.label.type.required, true, 'Docs preserves required props');
    assert.equal(argTypes.label.description, 'Text displayed inside the button.');
    assert.equal(argTypes.disabled.type.name, 'boolean', 'Controls receives a boolean prop');
    assert.equal(argTypes.disabled.type.required, false, 'Docs preserves optional props');
    assert.equal(argTypes.disabled.description, 'Prevents interaction with the button.');
    assert.equal(argTypes.disabled.table.defaultValue.summary, 'false');
}
