export const sampleTranscripts = [
  {
    id: "northstar-logistics",
    account: "Northstar Logistics",
    type: "AI workflow discovery",
    title: "Dispatch status automation pilot",
    transcript: `Account: Northstar Logistics
Call type: AI workflow discovery
Date: 2026-06-12

Riley: Thanks for making time. I heard from Maya that your dispatch team is buried in customer emails and exception updates. What is the main workflow you want to change?

Dana, VP Operations: The big issue is status visibility. We have six coordinators copying data from emails into the TMS and then manually updating customers. It is slow, and when a load is late everyone is guessing.

Owen, Director of IT: We also have a data access concern. The TMS has an API, but it is not well documented. Security will want to review anything that touches customer shipment data.

Riley: So the business outcome is fewer manual updates, faster exception handling, and a clear audit trail for customer communication. Is that right?

Dana: Yes. If we can reduce manual customer updates by 30 percent this quarter, I can justify expanding it.

Riley: Decision for today: we should start with one lane, inbound customer status requests, and prove the workflow before automating every exception type.

Owen: Agreed. Keep the first pass read-only against the TMS until security signs off.

Maya, Account Executive: I will send the security questionnaire and introduce Riley to Priya from customer support.

Riley: I will draft a one-page pilot scope by Friday with the read-only architecture, workflow map, and success metrics.

Dana: Please include the 30 percent reduction target and note that the pilot owner on our side is Priya.

Owen: Risk is the API documentation. If the TMS vendor is slow, we may need a CSV export for the first proof.

Riley: Next step: Maya sends the security questionnaire today, I send pilot scope by Friday, and Dana confirms Priya as pilot owner before our next call.`
  },
  {
    id: "apollo-health",
    account: "Apollo Health",
    type: "technical buyer call",
    title: "Revenue cycle denial triage",
    transcript: `Account: Apollo Health
Call type: technical buyer call
Date: 2026-06-10

Riley: What would make this worth piloting?

Nina, Revenue Cycle Lead: Denial triage is the pain. The team reads payer PDFs, checks policy notes, and decides whether to appeal. It takes too long.

Sam, CTO: Compliance is the main risk. We cannot send protected health information to an external model without a signed review.

Riley: We can scope the first version around de-identified examples and local policy retrieval. The system can recommend a category and draft the appeal rationale for human review.

Nina: Decision: let's test with fifty historical denials and measure time saved plus accuracy against our manual labels.

Sam: I can provide sample files next week after legal confirms the de-identification process.

Riley: I will send a pilot brief tomorrow with architecture, data assumptions, success metrics, and the security questions we need answered.

Nina: Please route the business case to me and the security appendix to Sam.

Sam: Blocker is legal approval for the samples. If that slips, we can use synthetic examples for the demo.`
  }
];
