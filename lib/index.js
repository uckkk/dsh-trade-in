import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "换房置换";
const inject = ["tools"];

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "trade_in",
    description: "换房置换：按参数精确计算，返回详细结果。",
    parameters: {"old_price":{"type":"number","required":true,"description":"旧房售价（元）"},"new_price":{"type":"number","required":true,"description":"新房总价（元）"},"old_loan_remain":{"type":"number","description":"旧房剩余贷款（元）"},"savings":{"type":"number","description":"自有资金（元），可选"}},
    output: { schema: { type: "object", additionalProperties: false, properties: { output: { type: "json" } } }, render: (_a, v) => [{ type: "text", text: typeof v.output === "string" ? v.output : JSON.stringify(v.output, null, 2) }] },
    execute: async (args) => ((a) => {
  const r2 = (x) => Math.round(x * 100) / 100;
  const oldPrice = Number(a.old_price), newPrice = Number(a.new_price), oldLoan = Number(a.old_loan_remain || 0);
  const equity = oldPrice - oldLoan;
  const gap = newPrice - equity;
  const extra = Number(a.savings || 0);
  const stillNeed = gap - extra;
  return { output: { old_equity: r2(equity), new_price: newPrice, gap: r2(gap), savings: extra, still_need_loan: r2(Math.max(0, stillNeed)), note: "置换：旧房净值=售价-剩余贷款；新房缺口=新房总价-旧房净值-自有资金。" } };
})(args),
  }));
}

export { apply, inject, name };
