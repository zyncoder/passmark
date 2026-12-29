/** Per-event plans, in rupees and excluding GST. Every plan has the same features. */
export const PLANS = [
  { name: "Starter", price: 14999, passes: 150, extra: 100, description: "For conferences and small events." },
  { name: "Growth", price: 34999, passes: 500, extra: 80, description: "For events with many vendors and restricted zones." },
  { name: "Pro", price: 74999, passes: 1500, extra: 50, description: "For festivals, expos and tournaments." },
] as const

export type Plan = (typeof PLANS)[number]

/** Above this, events are quoted from LARGE_EVENT_FROM. */
export const MAX_LISTED_PASSES = 3000
export const LARGE_EVENT_FROM = 150000

export const rupees = (n: number) => `₹${n.toLocaleString("en-IN")}`

export function planCost(plan: Plan, passes: number) {
  return plan.price + Math.max(0, passes - plan.passes) * plan.extra
}

/** The plan with the lowest total for this many passes. */
export function cheapestPlan(passes: number) {
  return PLANS.reduce((best, plan) => (planCost(plan, passes) < planCost(best, passes) ? plan : best))
}
