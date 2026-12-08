---
title: "Autonomous Systems: hunter–evader co-evolution with reinforcement learning"
short_title: Hunter–evader co-evolution (RL)
summary: Reinforcement-learning agents that learn to hunt and to evade by training against each other in alternating rounds, a step toward letting evolution, not hand-tuning, decide which behaviours survive.
kind: personal
order: 100
context: Personal experiment
period: "2026"
role: Designer & developer
status: In development
topics: [ai, simulation]
stack: [Python, PyTorch (CUDA), Stable-Baselines3, PPO / SAC, TensorBoard]
outcomes:
  - "Full co-evolution training loop"
  - "Parallel environments, checkpoints and evaluation tooling"
related: [ideas/sim-to-real-validation, ideas/cognitive-systems]
links:
  - label: Source on GitHub
    url: https://github.com/SNik2013/AutonomousSystems
  - label: Video — training run 1
    url: https://www.youtube.com/watch?v=-JCu9PK-SBI
  - label: Video — training run 2
    url: https://www.youtube.com/watch?v=I4nUdZBbhiw
  - label: Video — training run 3
    url: https://www.youtube.com/watch?v=zf34gCyFUiU
---

## Idea

Hand-designing pursuit and evasion behaviour does not scale. Here both sides learn. Reinforcement learning finds out who can survive long enough, and the planned next step adds a genetic definition of hunters and evaders and lets selection sort it out.

## Co-evolution loop

1. Train **Evader v1** against scripted bot hunters.
2. Train **Hunter v1** against Evader v1.
3. Train **Evader v2** against Hunter v1 (next enhancement).
4. Repeat, so each side keeps facing a stronger opponent.

## Tooling

- `train.py` covers training and evaluation for both roles, with PPO by default and SAC as an option, configurable timesteps (1 million by default) and parallel environments.
- `play.py` lets you watch the best model; models are checkpointed and the best one is kept automatically.
- TensorBoard for monitoring, with GPU training on CUDA or a CPU fallback.

Videos of training runs are linked in the sidebar (they open on YouTube).

## Why it matters to me

This is the autonomy side of my interest in [simulation as a validation instrument](/ideas/sim-to-real-validation/): agents whose behaviour comes from training in simulation, and whose competence has to be measured before anyone trusts them.
