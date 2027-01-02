# Korimsoft's TyFun Library

A small TypeScript utility library containing reusable functions, types, predicates, mappers, builders, and value-check helpers.

TyFun is intended to make common TypeScript development tasks a little easier by providing simple, typed helpers for object building, filtering, mapping, predicate composition, and null/undefined checks.

---

**_WARNING_**

This is a library undergoing active development.
Use with care, as there may be incompatible changes between versions.

---

## Installation

```bash
pnpm add korimsoft-tyfun@latest
```

## Usage

Import utilities directly from the package root:

```typescript
import { aBuilder, byId, notNil, extractId, isNil } from 'korimsoft-tyfun';
```

### In Node and in the browser

The package is plain ES modules (one `.js` file per source file, with type declarations), so it works without a build step of its own:

- **Node**: `import { byId } from 'korimsoft-tyfun'`, or `const { byId } = require('korimsoft-tyfun')` (Node 22 or newer can `require()` ES modules).
- **Bundlers** (Vite, webpack, esbuild, Metro): import it as above. Unused functions are left out of the app's bundle.
- **Browser without a bundler**: serve the folder `node_modules/korimsoft-tyfun/dist/` (here as `tyfun/`) and load it as a module:

```html
<script type="module">
  import { byId } from './tyfun/index.js';
  console.log([{ id: 1 }, { id: 2 }].filter(byId(2))); // [{ id: 2 }]
</script>
```

- **Jest in your project**: Jest runs CommonJS and doesn't compile `node_modules` by default, so it can't load ES modules from there. Let your Jest transform compile tyfun too, for example with `@swc/jest`:

```js
transform: { '^.+\\.js$': ['@swc/jest', { module: { type: 'commonjs' } }] },
transformIgnorePatterns: ['/node_modules/(?!(\\.pnpm/)?korimsoft-tyfun)'],
```

## Feature Overview

- **Builders** - fluent builders for plain TypeScript objects
- **Filters / Predicates** - reusable predicate functions for `filter`, `find`, and similar operations
- **Comparers** - compare functions for `sort`
- **Mappers** - helpers for extracting and transforming values
- **Operators** - predicate combinators such as `not` and `and`
- **Value Checks** - utilities for null and undefined checks
- **Custom Types** - reusable generic TypeScript types

## Builders

The builders are intended for data objects: plain objects that only hold values. Don't use them to build class instances. `aShallowBuilder`, for example, always returns a plain object, without the class and methods of its template.

### `aBuilder<T>()`

Creates a fluent builder for plain TypeScript objects.

```typescript
import { aBuilder } from 'korimsoft-tyfun';

type User = {
  id: string;
  name: string;
  age: number;
};

const user = aBuilder<User>()
  .withId('user-1')
  .withName('Alice')
  .withAge(30)
  .build();
```

You can also provide a partial template:

```typescript
import { aBuilder } from 'korimsoft-tyfun';

type User = {
  id: string;
  name: string;
  active: boolean;
};

const activeUserBuilder = aBuilder<User>({
  active: true
});

const user = activeUserBuilder
  .withId('user-1')
  .withName('Alice')
  .build();
```

For properties that start with an uppercase letter, the generated builder method uses `with_`:

```typescript
import { aBuilder } from 'korimsoft-tyfun';

type Config = {
  URL: string;
};

const config = aBuilder<Config>()
  .with_URL('https://example.com')
  .build();
```

The builder works on deep copies: changing the template after creating the builder, or changing a built object, changes neither later builds nor the template.
Functions in the template are not copied, so a built object holds the same function.

### `aShallowBuilder<T>()`

Works like `aBuilder<T>()`, but copies only the object itself, not the values inside it. Use it when the object holds large arrays or deeply nested data and the deep copies of `aBuilder` are too slow.

```typescript
import { aShallowBuilder } from 'korimsoft-tyfun';

type Dataset = {
  name: string;
  samples: number[];
};

const samples: number[] = new Array(1_000_000).fill(0);

const dataset = aShallowBuilder<Dataset>({ samples })
  .withName('silence')
  .build();

dataset.samples === samples; // true, the array is shared
```

Nested objects and arrays are shared between the template, the builder and every built object: `dataset.samples.push(1)` changes all of them. Replacing a whole property, such as `dataset.name = 'noise'`, changes only that one object.

## Filters and Predicates

TyFun provides predicate helpers that can be used with array methods such as `filter`, `find`, and `some`.

### `byId(id)`

Creates a predicate that matches objects with a specific `id`.

```typescript
import { byId } from 'korimsoft-tyfun';

const users = [
  { id: 'user-1', name: 'Alice' },
  { id: 'user-2', name: 'Bob' }
];

const user = users.find(byId('user-1'));
```

### `byProperty(propertyName, propertyValue)`

Creates a predicate that matches objects by a property value.

```typescript
import { byProperty } from 'korimsoft-tyfun';

const users = [
  { id: 'user-1', role: 'admin' },
  { id: 'user-2', role: 'user' }
];

const admins = users.filter(byProperty('role', 'admin'));
```

### `byValue(pattern)`

Creates a predicate that matches values using deep equality.
Arrays, plain objects, class instances, `Map`, `Set` and `Date` are compared by content, and `Map` entries and `Set` members in any order.
An object matches only an object of the same class, and a function matches only the same function.

```typescript
import { byValue } from 'korimsoft-tyfun';

const values = [
  { enabled: true },
  { enabled: false },
  { enabled: true }
];

const enabledValues = values.filter(byValue({ enabled: true }));
```

### `notNil()`

Creates a predicate that excludes `null` and `undefined`, also from the type of the filtered array.

```typescript
import { notNil } from 'korimsoft-tyfun';

const values = ['hello', null, 'world', undefined];

const definedValues: string[] = values.filter(notNil());
```

### `itemIsNil()`

Creates a predicate that matches `null` or `undefined`.

```typescript
import { itemIsNil } from 'korimsoft-tyfun';

const values = ['hello', null, 'world', undefined];

const emptyValues = values.filter(itemIsNil());
```

## Comparers

### `compareProperty(propertyName)`

Creates a compare function that sorts objects by a property, from low to high.

```typescript
import { compareProperty } from 'korimsoft-tyfun';

const hits = [
  { drum: 'snare', time: 1.5 },
  { drum: 'kick', time: 0 }
];

hits.sort(compareProperty('time')); // kick, snare
```

The property has to be a number, a bigint, a string or a `Date`, and must not be optional. Strings are compared by their character codes, as `<` does: `'Zoe'` comes before `'alice'`. As with any compare function, `sort` changes the array itself, and items with equal values keep their order.

## Mappers

### `identity<T>()`

Returns a mapper that returns the input value unchanged.

```typescript
import { identity } from 'korimsoft-tyfun';

const values = [1, 2, 3];

const sameValues = values.map(identity<number>());
```

### `extractAProperty(propertyName)`

Creates a mapper that extracts a property from an object.

```typescript
import { extractAProperty } from 'korimsoft-tyfun';

const users = [
  { id: 'user-1', name: 'Alice' },
  { id: 'user-2', name: 'Bob' }
];

const names = users.map(extractAProperty('name'));
```

### `extractId(item)`

Extracts the `id` property from an object.

```typescript
import { extractId } from 'korimsoft-tyfun';

const users = [
  { id: 'user-1', name: 'Alice' },
  { id: 'user-2', name: 'Bob' }
];

const ids = users.map(extractId);
```

## Operators

### `not(predicate)`

Creates a predicate that negates another predicate.

```typescript
import { not, byProperty } from 'korimsoft-tyfun';

const users = [
  { id: 'user-1', active: true },
  { id: 'user-2', active: false }
];

const inactiveUsers = users.filter(not(byProperty('active', true)));
```

### `and(...predicates)`

Creates a predicate that returns `true` only when all provided predicates match.

```typescript
import { and, byProperty } from 'korimsoft-tyfun';

const users = [
  { id: 'user-1', role: 'admin', active: true },
  { id: 'user-2', role: 'admin', active: false },
  { id: 'user-3', role: 'user', active: true }
];

const activeAdmins = users.filter(
  and(
    byProperty('role', 'admin'),
    byProperty('active', true)
  )
);
```

## Value Checks

### `isNil(item)`

Checks whether a value is `null` or `undefined`.

```typescript
import { isNil } from 'korimsoft-tyfun';

isNil(null); // true
isNil(undefined); // true
isNil('hello'); // false
isNil(0); // false
```

### `isJsonObject(value)`

Checks whether a value from parsed JSON is an object, and narrows its type to `JsonObject`. An array, `null` and `undefined` are not.

```typescript
import { isJsonObject } from 'korimsoft-tyfun';

isJsonObject({ a: 1 }); // true
isJsonObject([1]); // false
isJsonObject(null); // false
isJsonObject(undefined); // false
```

## Custom Types

TyFun exports several reusable TypeScript types.

### `ObjectWithId<TId>`

Represents an object with an `id` property.

```typescript
import type { ObjectWithId } from 'korimsoft-tyfun';

type User = ObjectWithId<string> & {
  name: string;
};
```

### `ObjectMap<TValue>`

Represents an object indexed by string or number keys.

```typescript
import type { ObjectMap } from 'korimsoft-tyfun';

const usersById: ObjectMap<{ name: string }> = {
  'user-1': { name: 'Alice' },
  'user-2': { name: 'Bob' }
};
```

### `JsonObject`

Represents an object from parsed JSON, whose values are not checked yet.

```typescript
import type { JsonObject } from 'korimsoft-tyfun';

const file: JsonObject = JSON.parse('{"version": 7}');
```

### `Predicate<T>`

Represents a function that receives an item and returns a boolean.

```typescript
import type { Predicate } from 'korimsoft-tyfun';

const isLongString: Predicate<string> = value => value.length > 10;
```

### `Mapper<FromType, ToType>`

Represents a function that maps one value to another.

```typescript
import type { Mapper } from 'korimsoft-tyfun';

const stringLength: Mapper<string, number> = value => value.length;
```

## Exported API

The package currently exports:

### Builders

- `aBuilder`
- `aShallowBuilder`
- `Builder`

### Filters

- `byId`
- `byProperty`
- `byValue`
- `notNil`
- `itemIsNil`

### Comparers

- `compareProperty`
- `Comparable`

### Mappers

- `identity`
- `extractAProperty`
- `extractId`
- `Mapper`

### Operators

- `not`
- `and`

### Value Checks

- `isNil`
- `isJsonObject`

### Custom Types

- `ObjectWithId`
- `ObjectMap`
- `JsonObject`
- `Predicate`

## Releasing

Every pull request merged into `main` is released to npm automatically by `.github/workflows/publish-npm.yml`. Nobody runs a release command, and direct pushes to `main` are not allowed.

The label on the merged pull request decides the new version:

| Label           | Version change | Example         |
|-----------------|----------------|-----------------|
| _none_          | patch          | 0.12.8 → 0.12.9 |
| `release:minor` | minor          | 0.12.8 → 0.13.0 |
| `release:major` | major          | 0.12.8 → 1.0.0  |

The workflow runs the build and tests, pushes the tag `vX.Y.Z` and publishes with npm provenance. If the tests fail, nothing is published.

The version in `package.json` on `main` is **not** updated: the git tags and npm show the released version. If a publish fails after the tag was pushed, rerun the workflow and it retries the same version.

### The tyfun-user skill

`skill/SKILL.md` is a skill for coding agents (Claude Code and others) that tells them how to use this library. A pull request that adds, removes or changes an export also updates this file. Korimsoft's agent tooling takes the file from each release tag, so the skill always describes the released version.

## License

MIT
