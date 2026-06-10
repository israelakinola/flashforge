# Example Notes — JavaScript Closures

- A closure is a function that remembers the variables from its outer scope even after the outer function has returned.
- Closures are created every time a function is created, at function creation time.
- Common use cases: data privacy, factory functions, event handlers that remember state.
- Variables in a closure are not copied — they reference the same variable in memory.
- The inner function has access to: its own scope, the outer function's scope, and the global scope.

Example:
```js
function counter() {
  let count = 0;
  return function() {
    count++;
    return count;
  };
}
const increment = counter();
increment(); // 1
increment(); // 2
```
