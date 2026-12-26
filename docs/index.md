---
title: AI Playbook
hide:
  - navigation
  - toc
---

<div class="home" markdown="0">
<div>
<h1>Build AI that survives production</h1>
<p>Twenty-two chapters take you from the first idea to a system your company can run, explain and switch off. Each one starts with something going wrong, shows the design that fixes it, and ends with questions and answers.</p>
<a class="md-button md-button--primary" href="chapters/01-what-is-ai/">Start with chapter 1</a>
<a class="md-button" href="enterprise/architecture/">See the architecture</a>
</div>
<div><div class="stage" data-scene="stack"></div></div>
</div>

## Foundations

<div class="tiles" markdown="0">
<a class="tile" href="chapters/01-what-is-ai/"><b>1</b><strong>What AI is</strong><span>Pick rules, machine learning or generative AI for the right reason.</span></a>
<a class="tile" href="chapters/02-maths/"><b>2</b><strong>The maths</strong><span>Roll down a valley and break it with one bad setting.</span></a>
<a class="tile" href="chapters/03-python-tools/"><b>3</b><strong>Python and data tools</strong><span>Find the second price hiding behind an average.</span></a>
<a class="tile" href="chapters/04-data/"><b>4</b><strong>Data and features</strong><span>Stop a 300-year-old customer reaching your model.</span></a>
</div>

## Machine learning

<div class="tiles" markdown="0">
<a class="tile" href="chapters/05-supervised/"><b>5</b><strong>Supervised learning</strong><span>Learn why one model calls an apple an orange.</span></a>
<a class="tile" href="chapters/06-unsupervised/"><b>6</b><strong>Unsupervised learning</strong><span>Watch groups appear without a single label.</span></a>
<a class="tile" href="chapters/07-evaluation/"><b>7</b><strong>Evaluation</strong><span>Move the alarm threshold and see who pays.</span></a>
<a class="tile" href="chapters/08-neural-networks/"><b>8</b><strong>Neural networks</strong><span>Follow an error backward through the layers.</span></a>
<a class="tile" href="chapters/09-vision/"><b>9</b><strong>Computer vision</strong><span>Lose half your accuracy by moving one pixel.</span></a>
</div>

## Generative AI

<div class="tiles" markdown="0">
<a class="tile" href="chapters/10-transformers/"><b>10</b><strong>Transformers</strong><span>See attention decide which bank you mean.</span></a>
<a class="tile" href="chapters/11-llms/"><b>11</b><strong>LLMs and prompting</strong><span>Turn the temperature up until the cat sits on the moon.</span></a>
<a class="tile" href="chapters/12-rag/"><b>12</b><strong>RAG and fine-tuning</strong><span>Give the model your documents, with permissions intact.</span></a>
<a class="tile" href="chapters/13-agents/"><b>13</b><strong>Agents</strong><span>Let a model act, with a gate it cannot skip.</span></a>
<a class="tile" href="chapters/14-generative-media/"><b>14</b><strong>Generative media</strong><span>Pull a shape out of pure noise.</span></a>
</div>

## Decisions and operations

<div class="tiles" markdown="0">
<a class="tile" href="chapters/15-reinforcement/"><b>15</b><strong>Reinforcement learning</strong><span>Watch good news travel backward from the goal.</span></a>
<a class="tile" href="chapters/16-mlops/"><b>16</b><strong>MLOps and safety</strong><span>Notice the drift before your customers do.</span></a>
</div>

## Going further

<div class="tiles" markdown="0">
<a class="tile" href="chapters/17-context-engineering/"><b>17</b><strong>Context engineering</strong><span>See a nut allergy fall out of the window, then save it.</span></a>
<a class="tile" href="chapters/18-advanced-rag/"><b>18</b><strong>Advanced RAG</strong><span>Follow the links that a single search cannot see.</span></a>
<a class="tile" href="chapters/19-customising-models/"><b>19</b><strong>Customising models</strong><span>Teach a new skill by training under 1% of a layer.</span></a>
<a class="tile" href="chapters/20-advanced-agents/"><b>20</b><strong>Advanced agents</strong><span>Run a team that cannot pay the same bill twice.</span></a>
<a class="tile" href="chapters/21-recommendations-forecasting/"><b>21</b><strong>Recommendations and forecasting</strong><span>Beat "the same as last week", or use it.</span></a>
<a class="tile" href="chapters/22-responsible-ai/"><b>22</b><strong>Responsible AI</strong><span>Give Sam a real reason, and a way to appeal.</span></a>
</div>

## Enterprise kit

<div class="tiles" markdown="0">
<a class="tile" href="enterprise/architecture/"><b>A</b><strong>Reference architecture</strong><span>The whole platform, and the path of one request.</span></a>
<a class="tile" href="enterprise/security/"><b>S</b><strong>Security and threats</strong><span>Trust boundaries, attacks and the control for each.</span></a>
<a class="tile" href="enterprise/runbook/"><b>R</b><strong>Incident runbook</strong><span>What to do in the first fifteen minutes.</span></a>
<a class="tile" href="enterprise/templates/"><b>G</b><strong>Governance templates</strong><span>Model card, risk tiers and release gate to copy.</span></a>
<a class="tile" href="enterprise/cost/"><b>C</b><strong>Cost and capacity</strong><span>Estimate the bill before finance asks.</span></a>
</div>

## Where each chapter fits

```mermaid
flowchart LR
  P["A business problem"] --> C1{"Would a simple rule solve it?"}
  C1 -- Yes --> R["Write the rule<br/>Chapter 1"]
  C1 -- No --> C2{"What is the answer?"}
  C2 -- "A number or category" --> ML["Supervised learning<br/>Chapters 4, 5, 7, 21"]
  C2 -- "Unknown groups" --> CL["Clustering<br/>Chapter 6"]
  C2 -- "Text or media" --> G["Generative AI<br/>Chapters 10 to 14,<br/>17 to 19"]
  C2 -- "A series of actions" --> RL["Agents or RL<br/>Chapters 13, 15, 20"]
  ML --> OPS["Release, watch, improve<br/>Chapters 16, 22"]
  CL --> OPS
  G --> OPS
  RL --> OPS
```

The examples follow **Meridian**, a fictional retailer with shops, a website and a delivery fleet. Its problems are invented, and the patterns behind them are common.
