---
title: A small cache that saved me
date: 2026-09-03
description: Placeholder technical post with a code block.
---
*Placeholder sample post. Replace or delete it.*

Technical posts can include code, which is highlighted when the site is built:

```js
const cache = new Map();

function memo(key, compute) {
  if (!cache.has(key)) cache.set(key, compute());
  return cache.get(key);
}
```
