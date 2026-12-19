+++
title = 'Quantum Optimization: QAOA vs Classical Annealing'
date = 2025-08-20T10:00:00+01:00
draft = false
featured = true
weight = 2
category = "Quantum Computing"
year = "2025"
impact = "QAOA p=3 · IBM Osaka"
description = "Comparative benchmark and simulation of quantum variational circuits against classical Simulated Annealing on combinatorial Max-Cut problems."

# Tech Stack & Links
tech_stack = ["Qiskit", "Python", "NumPy", "LaTeX"]
# Replace with your paper/demo and repository URLs when published:
live_url = ""
github_repo_url = ""
featured_image = ""

# S.T.A.R. Method
[star]
  situation = "Combinatorial optimization problems such as Max-Cut scale exponentially and quickly become intractable for classical hardware, where heuristic solvers often get trapped in suboptimal local minima."
  task = "Evaluate whether the Quantum Approximate Optimization Algorithm (QAOA) provides a measurable advantage over classical Simulated Annealing on current NISQ (Noisy Intermediate-Scale Quantum) devices."
  action = "Implemented parameterized quantum circuits using IBM Qiskit, modeling Max-Cut instances across randomized graph topologies. Benchmarked convergence rates across both ideal QASM simulators and real superconducting quantum hardware (IBM Osaka)."
  result = "Produced a research analysis showing that while hardware noise constrains today's NISQ processors, QAOA achieves favorable circuit-depth scaling properties on specific structured graph families."
+++

## Research Details

### Qiskit Variational Implementation
The variational ansatz was constructed at circuit depth `p = 3`. Classical parameter optimization over angles `gamma` and `beta` was driven via the derivative-free **COBYLA** optimizer.

```python
# Mixer Hamiltonian circuit construction
beta = Parameter('beta')
ws_mixer = QuantumCircuit(n_qubits)
for i in range(n_qubits):
    ws_mixer.rx(2 * beta, i)
```

### Benchmark Takeaways
- **Ideal Simulation**: Smooth approximation-ratio improvements as `p` increased from `1` to `3`.
- **NISQ Hardware (IBM Osaka)**: Two-qubit gate fidelity and decoherence dominate error budgets on dense graphs, highlighting the importance of hardware-aware transpilation and error mitigation.
