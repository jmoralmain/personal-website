import * as THREE from 'three';
import { THEME } from './theme.js';

export const SPHERE_R = 2;

export function buildSphere() {
  const sphereGroup = new THREE.Group();

  // Solid body — smooth dark moss: matte, flat-toned earth. No grain map —
  // the procedural speckle read as noise, not texture, and muddied the
  // region tint above it.
  const geoSolid = new THREE.SphereGeometry(SPHERE_R * 0.97, 64, 64);
  const matSolid = new THREE.MeshStandardMaterial({
    color:           THEME.terrain.base,
    roughness:       0.95,   // matte earth — not a balloon
    metalness:       0.0,
    envMapIntensity: 0.5,    // IBL room-bounce from the studio env map — lifts the dark terrain
  });
  sphereGroup.add(new THREE.Mesh(geoSolid, matSolid));

  return { sphereGroup };
}
