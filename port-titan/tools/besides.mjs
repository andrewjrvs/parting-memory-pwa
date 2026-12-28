// For far.mjs and simplify.mjs: what meshoptimizer looks at besides the place of each point. Five numbers a point, its normal (N) and its place in the picture (U).
export function besides(N, U) {
  const n = N.length / 3, A = new Float32Array(n * 5);
  for (let i = 0; i < n; i++) { A.set(N.subarray(i * 3, i * 3 + 3), i * 5); A.set(U.subarray(i * 2, i * 2 + 2), i * 5 + 3); }
  return A;
}
