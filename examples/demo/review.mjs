// Independent fixture-specific source assertions. No model or human judgement.
export function review(html) {
  const checks = {
    'design-review': [html.includes('class="action"') && html.includes('background:var(--pine)'), 'Reuse .action and --pine'],
    'content-review': [['Saturday at 10 am', 'Studio 4','Bring a notebook and a pencil.'].every(text=>html.includes(text)), 'Keep time, place and supplies'],
    'accessibility-review': [html.includes('for="note"') && html.includes('id="note"') && html.includes('aria-controls="details"'), 'Link the planner label and disclosure'],
    'privacy-review': [!/<form|fetch\(|localStorage|<script src=/i.test(html), 'No forms, external scripts or reminder persistence']
  }
  return Object.entries(checks).map(([id,[ok,reason]])=>({id,status:ok?'pass':'fail',reason}))
}
