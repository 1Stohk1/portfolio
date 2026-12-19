+++
title = 'Generative Lo-Fi Station'
date = 2025-05-10T10:00:00+01:00
draft = false
featured = false
weight = 3
category = "Generative AI & Audio"
year = "2025"
impact = "Zero-server real-time synth"
description = "An endless browser-native Lo-Fi web radio synthesizing original music streams in real time with recurrent neural networks."

# Tech Stack & Links
tech_stack = ["Web Audio API", "Magenta.js", "React", "Node.js"]
# Replace with your live app and repository URLs when published:
live_url = ""
github_repo_url = ""
featured_image = ""

# S.T.A.R. Method
[star]
  situation = "Most generative music systems lack human warmth and long-range musical phrasing, drifting into either sterile repetition or chaos. The goal was a deep-work companion that stays coherent yet continuously novel."
  task = "Design a web application capable of generating endless Lo-Fi Hip Hop audio streams directly inside the browser without relying on pre-recorded MP3 loops."
  action = "Designed an architecture combining Magenta.js (TensorFlow-powered MusicRNN) trained on jazz chord progressions with a custom Web Audio API synthesizer converting generated MIDI sequences into warm analog-style textures via low-pass filtering and subtle vinyl noise injection."
  result = "Generates infinite unique compositions entirely client-side with near-zero server load, showcasing real-time neural inference paired with low-latency browser audio synthesis."
+++

## Audio Graph Architecture

Rather than streaming static audio files, the engine synthesizes every voice live inside the browser's `AudioContext`:

1. **Oscillators**: Blended sine and triangle waves shaping warm harmonic pads and Rhodes-like chords.
2. **ConvolverNode**: Real impulse-response convolution reverb for room depth and atmosphere.
3. **Dynamic GainNode**: Envelope-driven gain ducking to recreate signature Lo-Fi sidechain compression whenever the kick drum hits.
