# Product Brief

## Thesis

Customer-facing AI work often fails between the call and the next action.

The transcript has the raw signal, but the useful operating packet is scattered across memory, CRM notes, Slack, email drafts, and someone's private judgment. This project turns a sales, client, or discovery call into the artifacts a Forward Deployed Engineer, Applied AI Engineer, Solutions Engineer, or AI Product Engineer needs to move work forward.

## User

Primary user:

```text
A customer-facing AI builder who needs to turn ambiguous calls into clear implementation motion.
```

Secondary users:

- solutions engineers writing post-call recaps
- founders running discovery calls
- applied AI consultants scoping pilots
- account teams coordinating technical next steps
- product engineers turning customer calls into workflow requirements

## Workflow

```text
transcript -> decisions -> risks -> owner routing -> next steps -> CRM notes -> email drafts
```

## Current Implementation

The app uses deterministic parsing rules instead of paid model APIs.

That is intentional for V0:

- works offline
- has zero runtime dependencies
- keeps the extraction logic inspectable
- produces repeatable output for demos
- makes the product shape clear before adding an LLM layer

## What The Parser Extracts

- explicit decisions
- risks and likely risk owners
- action items
- owner and lane routing
- due-date cues
- call stakeholders
- CRM-ready notes
- client follow-up email
- internal recap email
- JSON, CSV, and markdown exports

## Why This Is FDE-Shaped

Forward deployed work starts with ambiguous customer language and ends with working systems.

This proof shows the middle motion:

- listen to the real workflow
- identify the business outcome
- isolate the first useful proof
- route work across customer, technical, account, and builder owners
- make the next action obvious
- leave a usable artifact behind

## Model Upgrade Path

An LLM layer could later improve:

- entity extraction
- speaker role normalization
- decision confidence
- risk severity
- CRM field mapping
- account-specific email tone
- integration with Salesforce, HubSpot, Notion, or Linear

The deterministic parser can stay as the fallback, test oracle, and explainability layer.

## Success Criteria

The product is working if a user can paste a transcript and leave with:

- the decision that matters
- the risk that could block the deal or pilot
- the next owner/action map
- a clean CRM note
- a follow-up email that does not require starting from scratch

## Portfolio Read

This repo should tell a hiring manager:

```text
Riley can turn messy customer context into a clear product surface, build the workflow end to end, and explain how it becomes a production system.
```
