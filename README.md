# Embodied AI Literature Update & UniDexWeave Progress Report

**Live presentation:** <https://programme404.github.io/embodied/>

An English, four-part literature update. Each part has one core paper; Parts 3 and 4 also present UniDexWeave project work and close with embedded videos.

## Outline

### Opening
- Embodied AI Literature Update & UniDexWeave Progress Report
- Four parts, four cores

### Part 1 · S2 / S1 / S0 & Tactile Reflex — core: SuperSONIC
- SuperSONIC: from motion to intention
- SuperSONIC: scale is part of the method
- SimToolReal & Sharpa S0: goal poses, then a tactile reflex? — supporting

### Part 2 · Geometry in World Models — core: DexForesight
- DexForesight: distil foresight, keep only the policy
- Supporting geometry: query it, don't learn it — TGI / 3D TGI, Super Visual Mimic

### Part 3 · Wrench WM & Tactile CoP — core: DynaMimic
- DynaMimic: put contact physics inside the world model
- Toccata & Beyond Binary: contact is physics — supporting
- UniDexWeave: close the touch loop without an object point cloud
- UniDexWeave: five from-scratch ablations show what matters
- W35A1: selected closed-loop results — training-result video gallery

### Part 4 · 4D HOI Data & Cleaning — core: UpMimic
- UpMimic: repair noisy human references in physics
- Supporting data: capture, retarget, record — EMR, FORM-HOI, RoboWrist-1k
- DexTutor: write the test before the teacher — supporting
- UniDexWeave: clean actions, not just smooth them
- UniDexWeave: cleaner actions, better WM-BPTT
- UniDexWeave cleaning: raw vs Gen-1 — cleaning-comparison video gallery

### Closing
- Four cores, one design language
- From four interfaces to UniDexWeave

## References

### Core papers
1. NVIDIA GEAR. **SuperSONIC: Scaling and Unifying Perceptive Skills for Humanoid Loco-manipulation.** Technical report / project page, 2026. <https://nvlabs.github.io/SuperSONIC/>
2. Chen et al. **DexForesight: Grounding Dexterous Policies with Implicit Spatial Foresight.** arXiv:2611.11166v2. <https://arxiv.org/abs/2611.11166> · <https://dexforesight.github.io/>
3. Xing et al. **DynaMimic: A Physics-Informed World Model for Humanoid Motion Tracking.** arXiv:2611.32944v2. <https://arxiv.org/abs/2611.32944> · <https://xccyue.github.io/DynaMimic-site/> · <https://github.com/AgibotTech/Dynamimic>
4. Zhang et al. **UpMimic: Unified Physical Grounding of Heterogeneous Motion and Diverse Shapes in Human-Object Interaction.** arXiv:2612.17239v1. <https://arxiv.org/abs/2612.17239> · <https://yuxuan-xue.com/upmimic/>

### Supporting papers
5. Luo et al. **SONIC: Supersizing motion tracking for natural humanoid whole-body control.** *Science Robotics* 11(117), eaed4592, 2026. arXiv:2511.07820. <https://arxiv.org/abs/2511.07820>
6. Kedia, Lum, Bohg & Liu. **SimToolReal: An Object-Centric Policy for Zero-Shot Dexterous Tool Manipulation.** RSS 2026. arXiv:2602.16863v3. <https://arxiv.org/abs/2602.16863>
7. Heyrman & Hutter. **Terrain-Grounded Imagination: A Recipe for Training Perceptive Legged Locomotion through a World Model.** arXiv:2611.41771. <https://arxiv.org/abs/2611.41771>
8. Liu et al. **Super Visual Mimic: Learning Perceptive Humanoid Control in Hours.** arXiv:2612.23596v1. <https://arxiv.org/abs/2612.23596>
9. Zang et al. **Toccata: Scaling Dexterous Hand–Object Tracking with Physics Simulation Gradients.** arXiv:2612.06199v1. <https://arxiv.org/abs/2612.06199>
10. Pan, Coros, Malik & Lin. **Beyond Binary: Sim-to-Real Dexterous Manipulation with Physics-Grounded Contact Representation.** arXiv:2605.28812. <https://arxiv.org/abs/2605.28812>
11. Lu et al. **EMR: Efficient and High-Fidelity Motion Retargeting for Humanoids and Dexterous Hands.** arXiv:2612.03948. <https://arxiv.org/abs/2612.03948>
12. Zou et al. **FORM-HOI: A Large-Scale 4D Dataset and Markerless Pipeline for Human-Object Interactions.** arXiv:2612.15683v2. <https://arxiv.org/abs/2612.15683>
13. GroundedSI / BitRobot. **RoboWrist-1k: A Metrically Accurate Egocentric Dataset for Robot Learning with Wrist Cameras.** Dataset card, 2026. <https://huggingface.co/datasets/groundedsi/RoboWrist-1k>
14. Cao, Li, Choi et al. **DexTutor: Coding Agents Are Scalable Teachers for Dexterous Visuomotor Policies.** Project report, 19 Dec 2026. <https://dextutor.github.io/>
15. Sharpa Robotics. **CraftNet: a hierarchical VTLA model for fine manipulation.** <https://www.sharpa.com/pages/craftnet>

### Project notes and demo sources
- **UniDexWeave project reports** (unpublished, 22 Dec 2026): *Tactile mechanism and experimental validation*; *Action-sequence cleaning and BPTT adaptation*; *Cleaning pipeline verification*.
- **W35A1 training-result demo release:** <https://github.com/WU-CVGL/Unidexweave/releases/tag/v2026.12.22-w35a1-50-videos>
- **Cleaning comparison videos:** UniDexWeave demonstration set, 22 Dec 2026.

Figures and project-page media come from the paper / project pages linked above; the videos and their poster frames come from the UniDexWeave demonstration set.
