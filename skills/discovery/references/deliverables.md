# Commercial model and documents

## Commercial model

Use the client's numbers. Label every input confirmed, estimate, benchmark or unknown. A benchmark needs a source link and date, and must be described as somebody else's result. If an essential input is unknown, show the formula and what to find out. Do not produce a figure.

Interview answers often arrive as bands. Treat them as estimates and show the band beside the figure used. Use the middle of each band for the main calculation. For break-even, also show a range. The cautious result uses the lowest income and highest cost, and the favourable one the reverse. Ask for a rough number instead of guessing a limit for "over" or "under". Budget is a ceiling, so describe a build cost taken from it as "if you spend the full budget" until there is a quote.

Conversion rate is visits that become enquiries or orders **on the site**. For a new site it is unknown unless the client accepts a sourced benchmark.

**Break-even** needs the fewest assumptions, so calculate it first.

```text
profit per sale             = average sale × gross margin
yearly profit per customer  = profit per sale × purchases per year
first-year cost             = build cost + (monthly running cost × 12)
break-even sales            = first-year cost ÷ profit per sale
break-even customers        = first-year cost ÷ yearly profit per customer
break-even enquiries        = break-even customers ÷ close rate
break-even visits per month = break-even enquiries ÷ conversion rate ÷ 12
```

Break-even customers assumes each one stays for a full year. Say so, because customers won late in the year contribute less.

**Scenarios** need visits, conversion rate and close rate as well. Leave them out when any of these is unknown, and list what to find out.

```text
enquiries per month     = visits × conversion rate
new customers per month = enquiries × close rate
```

If customers buy once, payback is simple.

```text
net gain per month = new customers × profit per sale − monthly running cost
payback in months  = build cost ÷ net gain per month
```

If customers come back, profit arrives over time. Work month by month from a balance of minus the build cost. Payback is the first month the balance reaches zero.

```text
active customers in month n = new customers per month × n
gain in month n             = active customers × purchases per year ÷ 12 × profit per sale − monthly running cost
```

- Running cost includes hosting, licences, maintenance, content and marketing.
- For a replacement site count only the improvement over today, never existing sales.
- For direct sales online use a close rate of 100%. Count first-time buyers as customers, or count all orders and set purchases to 1. Never do both.
- Cap sales at what the client can deliver. A full diary cannot earn more. If capacity is unknown, say so beside the result.
- Reduce active customers when the client knows some leave.
- Round break-even targets up. Keep decimals in scenarios until the final display.
- If profit per sale is zero or below, no volume breaks even. If the monthly gain never turns positive, it never pays back. Say so plainly.
- New sites rarely reach steady traffic at once. State the assumed ramp-up and how it delays payback.
- Vary only the least certain input across low, expected and high, and hold the others steady. Name the one that changes the answer most.
- Include taxes, financing and the client's own time only when they supply them, and say when they are excluded.

Worked examples with invented figures. Never reuse them as benchmarks.

```json
{
  "buys_once": {
    "average_sale": 1200, "gross_margin": 0.5, "purchases_per_year": 1,
    "build_cost": 12000, "running_cost_per_month": 300,
    "conversion_rate": 0.02, "close_rate": 0.25, "visits_per_month": 800,
    "break_even": { "sales": 26, "customers": 26, "enquiries": 104, "visits_per_month": 434 },
    "new_customers_per_month": 4, "payback_months": 5.7
  },
  "comes_back": {
    "average_sale": 50, "gross_margin": 0.6, "purchases_per_year": 8,
    "build_cost": 3000, "running_cost_per_month": 100,
    "conversion_rate": 0.05, "close_rate": 0.5, "visits_per_month": 200,
    "break_even": { "sales": 140, "customers": 18, "enquiries": 36, "visits_per_month": 60 },
    "new_customers_per_month": 5, "payback_months": 9
  }
}
```

Then ask the plain question. For the first example, "You would need 26 extra customers in the first year to cover the cost. Does that feel realistic?"

## Documents

Save five files in `docs/discovery/`. Write for a business owner who missed the conversation. Lead with the answer, keep sentences short and omit empty sections. Name people by role unless the client agrees to use their names. Mark uncertain statements inline, for example "(estimate)".

### brief.md

One or two pages that a designer, developer or investor could act on.

1. Status (draft or agreed), date, and the next question if paused
2. Recommendation and why, in three sentences
3. The business, the problem and why now
4. Primary goal with baseline, target, date and owner
5. Target customer, their situation, their objections and who the site is not for
6. Positioning and the proof available
7. First version. A table of page or feature, customer need, business goal and evidence
8. Later, and not now
9. Look, tone and brand rules, with what to avoid and a link to `competitors.md`
10. Constraints, budget, timeline, decision maker and content owner

### commercial-case.md

Inputs with labels and sources, break-even, scenarios with working or the inputs still needed, what is excluded, the most sensitive input and the alternatives considered.

### research.md

The market beyond competitor websites. Cover what else customers do instead, visible price ranges, how they search for and describe the problem, and what could not be verified. Give source URLs and dates checked. Keep observation separate from interpretation, and link to `competitors.md` instead of repeating it.

### competitors.md

The design and feature reference. Follow the outline in [the competitor guide](competitors.md). It must make sense to a designer who has read nothing else.

### roadmap.md

1. Assumptions ranked by risk, each with the cheapest test, owner and result that would change the plan
2. Phases, covering validation, first version and growth. Launch is not the last phase
3. Backlog. Each item has a stable ID such as D-01, a title, the customer outcome, acceptance criteria, priority, dependencies and any related F or P IDs from `competitors.md`
4. Open questions with owners
5. Tracker links, if created

Aim for 8 to 15 backlog items. Include content, analytics and consent, search basics, accessibility, launch checks and marketing alongside design and build. Do not estimate effort unless someone who will do the work supplies it.
