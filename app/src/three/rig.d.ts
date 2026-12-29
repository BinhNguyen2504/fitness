import type { SkinnedMesh, Vector3 } from 'three';
import type { Pose } from './moves.js';
export interface Rig { apply(p: Pose): Record<'L' | 'R', { elbow: number; miss: number }>; pos(bone: string): Vector3 }
export function createRig(skinned: SkinnedMesh): Rig;
/** Trộn hai tư thế, số với số. */
export function mix(a: Pose, b: Pose, t: number): Pose;
