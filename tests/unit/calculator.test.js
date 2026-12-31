import test from "node:test";
import assert from "node:assert/strict";
import { metrics, calculate } from "../../src/ui/calculator.js";

test("calculator examples and missing or zero denominators", () => {
  assert.deepEqual(metrics.map(m => calculate(m, m[3].map(String)).result),
    ["84%", "25%", "60", "1.6", "40%", "25%", "4×", "65%"]);
  for (const m of metrics) {
    for (const input of [["","1"],["1","0"],["-1","1"],["1e5","2"]])
      assert.ok(calculate(m,input).error);
  }
});
test("retail constraints and exceptional results", () => {
  for (const i of [1,5,7]) assert.ok(calculate(metrics[i],["11","10"]).error);
  for (const i of [1,2,3,7]) assert.ok(calculate(metrics[i],["2","1.5"]).error);
  assert.ok(calculate(metrics[3],["1","2"]).error);
  assert.equal(calculate(metrics[4],["120","100"]).result,"-20%");
  assert.equal(calculate(metrics[0],["120,5","100"]).result,"120.5%");
});

test("exact half-cent and percentage rounding in both directions", () => {
  assert.equal(calculate(metrics[4], ["2.47","8"]).result, "69.13%");
  assert.equal(calculate(metrics[4], ["13.53","8"]).result, "-69.13%");
  assert.equal(calculate(metrics[5], ["2,47","8"]).result, "69.13%");
  assert.equal(calculate(metrics[2], ["2.01","2"]).result, "1.01");
});
