import test from "node:test";
import assert from "node:assert/strict";
import { simulate } from "../../src/pack/onlineStore.js";

const base = {product:0, detailed:false, tier:1, ads:50, stock:16};

test("unsold stock ties up cash but is not a sale expense", () => {
  const r = simulate(base);
  assert.equal(r.tied,10);
  assert.equal(r.contribution,70);
  assert.equal(simulate({...base,stock:32}).contribution,70);
});

test("stock caps sales even when ads drive more traffic", () => {
  const r = simulate({...base,stock:8,ads:100,tier:0});
  assert.equal(r.missed,24);
  assert.equal(r.contribution,-84);
});

test("a size guide adds one point of intent", () => {
  const r = simulate({...base,product:1,detailed:true});
  assert.equal(r.sold,15);
  assert.equal(r.contribution,205);
  assert.equal(r.missed,0);
});
