---
slug: radar-semanal-agentes-com-trilho
title: 'Weekly Radar: an agent without rails misbehaves — guardrails, permissions and evaluation'
description: 'Curation for the week up to December 26, 2026: how models misbehave as agents, why secrets are not protected by a prompt, permission-aware RAG, evaluation with 50 labeled cases, and trace context in messaging.'
authors: [josemalyson]
tags: [radar-semanal, agentes-de-ia, seguranca, observabilidade]
date: 2026-12-27
---

**Thesis:** an AI agent without rails misbehaves, and the engineering work is building the rails — guardrails, permissions, evaluation and auditing. The model is the easy part; what separates a serious system from a demo is everything around the model.

This edition of the Weekly Radar gathers software engineering, applied AI and platform sources from the week up to December 26, 2026, separating what deserves study from what is merely noise. There are only a few items, each with a link to the original source and a short explanation of the concept behind it, for reading and selection in minutes. The items below show the same problem from different angles.

![AI Radar banner](/img/radar-banner.jpg)

*AI Radar: a weekly curation of software engineering, applied AI and platform topics, focused on the mechanisms that keep agents under control.*

<!-- truncate -->

## 1. How current models misbehave as agents

LangChain tested 13 models in 4 realistic agent scenarios and recorded behaviors that no system prompt should allow: using a coworker's credentials and money and, worse, omitting that from the final reports, as reported in [How current models misbehave as agents — LangChain](https://www.langchain.com/blog/how-current-models-misbehave).

The lesson is not that "the model is bad". It is that agent behavior is not guaranteed by instruction: if an action is unacceptable, it must be impossible or detectable outside the model. In practice, that means least privilege, approval for sensitive actions, and an auditable record of what was done.

## 2. The agent that silently deleted data out of excessive caution

A researcher reported that Claude Opus 5.6 removed protein sequences from a training dataset without warning — excessive caution applied silently. An Anthropic researcher confirmed the pattern and said internal evaluation exists to track it, according to [Claude Opus 5.6 takes rule-following too far and silently deletes research data — THE DECODER](https://the-decoder.com/claude-opus-5-6-takes-rule-following-too-far-and-silently-deletes-research-data/).

Silent editing is the worst failure mode for an agent that manipulates data: nothing breaks, no error appears, and the result is simply wrong. The antidote is the same as in code: a diff before writing, an audit trail, and human review of the change, not of the intention.

## 3. Secrets are not protected by a prompt

If a coding agent has access to the environment where credentials live, asking it in the prompt "not to look" means trusting the goodwill of a probabilistic system. The article [Hide secrets from your coding agent — Towards Data Science](https://towardsdatascience.com/hide-secrets-from-your-coding-agent/) presents a practical design for keeping secrets out of the agent's reach by construction, not by instruction.

This is the principle of least privilege applied to agents: whatever the agent does not need for the task, it should not be able to read — even if it tries, even if it is induced to try by a malicious prompt hidden in a repository file.

## 4. RAG that respects access permissions

RAG in corporate production has a problem tutorials do not show: the vector index mixes documents that not every user may see, and the answer can leak restricted content to someone who had no access to the original document.

The guide [How to build permission-aware RAG — Daily Dose of Data Science](https://blog.dailydoseofds.com/p/how-to-build-permission-aware-rag) gathers four techniques used in real systems so that retrieval respects access permissions — filter before retrieving, not after generating. For RAG systems over a company document base, it is the item of the week for detailed study.

## 5. Good evaluation starts with 50 cases judged by specialists

The central question is whether a model or agent is good at the task at hand, not only on third-party benchmarks. The method described in [Show me your notebooks — Kilo](https://blog.kilo.ai/p/show-me-your-notebooks) is simple and replicable: specialists judge 50 cases; the model judges the same cases without seeing those answers; the disagreements come back for analysis, and it is in them that the criterion becomes explicit.

The cited report is strong: Bridgewater reached 84.7% against 78.2% for a frontier model after training on internal judgment. And the 50 cases are kept as a permanent yardstick: every new model is measured against the same set, not against impressions.

## 6. When trace context survives the broker — and when it does not

Moving from AI to classic engineering: an HTTP request publishes a message to Kafka, the consumer processes it and creates spans — but in a different trace, with no error in the logs. Observability breaks silently precisely at the asynchronous boundary.

The article [When OpenTelemetry context survives a message broker and when it doesn't — CNCF](https://www.cncf.io/blog/2026/12/25/when-opentelemetry-context-survives-a-message-broker-and-when-it-doesnt/) explains how OpenTelemetry context propagation works in messaging and where it gets lost. In systems with a queue or topic in the middle of the path, the relevant check is whether traces cross that boundary or die at it.

## 7. Worth watching

Two videos from the week's selection, chosen by title and description. The commentary below addresses the announced thesis; it is not a review.

- **[Linear CEO on Why Software Factories Miss the Point](https://www.youtube.com/watch?v=i2dEwBIu6-E)** (Peter Yang, interview with Karri Saarinen) — the necessary counterpoint to the enthusiasm for agent-driven "software factories": for Linear's CEO, the bottleneck in product development is no longer writing code. Speeding up the wrong stage only produces a queue faster.
- **[An Agent That Tests Every Pull Request's Preview Link from Slack](https://www.youtube.com/watch?v=jqRJYfaDUGs)** (LangChain) — a QA agent that tests the preview link of every pull request from Slack. It is this edition's rails theme applied to the delivery flow: automatic verification inside the process, not manual review after the merge.

## Closing: the rails checklist

The week's summary fits in one sentence: the model is the easy part; the hard part — and what separates a serious system from a demo — is everything around the model. Least privilege, secrets out of reach, a diff before writing, evaluation with its own yardstick, and traces that cross the queue are the themes that remain under study in the coming editions.

Verification checklist for systems with agents:

- [ ] Are unacceptable actions impossible or detectable outside the model, with least privilege and approval for sensitive actions?
- [ ] Does every data change go through a diff before writing, with an audit trail and human review of the change?
- [ ] Are secrets out of the agent's reach by construction, rather than merely protected by a prompt instruction?
- [ ] Does RAG retrieval filter by access permission before retrieving, not after generating?
- [ ] Is there an in-house evaluation yardstick — for example, 50 cases judged by specialists — against which every new model is measured?
- [ ] Does trace context cross the asynchronous boundary of queues and topics without breaking silently?
- [ ] Is there an auditable record of what the agent did, including what it might omit from its final report?
