/**
 * AI-EDITABLE: Cow Component
 *
 * Cows that roam around the desert ranch.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';

interface CowConfig {
  position: THREE.Vector3;
  isFemale?: boolean; // Optional: specify gender, otherwise random
}

export class Cow {
  private engine: Engine;
  private mesh: THREE.Group;
  private body: THREE.Mesh;
  private head: THREE.Mesh;
  private legs: THREE.Mesh[] = [];
  private tail: THREE.Mesh;
  private udders: THREE.Mesh[] = []; // For female cows
  private horns: THREE.Mesh[] = []; // For male cows
  private isFemale: boolean;
  private position: THREE.Vector3;
  private wanderDirection: number = 0;
  private wanderTimer: number = 0;

  constructor(engine: Engine, config: CowConfig) {
    this.engine = engine;
    this.position = config.position.clone();
    this.wanderDirection = Math.random() * Math.PI * 2;
    this.isFemale = config.isFemale ?? Math.random() < 0.5; // Default to random if not specified

    // Create cow group
    this.mesh = new THREE.Group();
    this.mesh.position.set(this.position.x, 0.35, this.position.z); // Position so feet touch ground
    engine.scene.add(this.mesh);

    // Create body (larger, more rounded)
    const bodyGeometry = new THREE.SphereGeometry(0.5, 8, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff, // White cow
      roughness: 0.8,
    });
    this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    this.body.position.y = 0.7;
    this.body.scale.set(1, 1.3, 1.4);
    this.body.castShadow = true;
    this.body.receiveShadow = true;
    this.mesh.add(this.body);

    // Add black spots
    const spotGeometry = new THREE.SphereGeometry(0.15, 8, 8);
    const spotMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
      roughness: 0.8,
    });
    
    // Add a few random spots
    for (let i = 0; i < 5; i++) {
      const spot = new THREE.Mesh(spotGeometry, spotMaterial);
      spot.position.set(
        (Math.random() - 0.5) * 0.6,
        0.7 + (Math.random() - 0.5) * 0.4,
        (Math.random() - 0.5) * 0.8
      );
      spot.scale.set(1, Math.random() * 0.5 + 0.5, 1);
      this.mesh.add(spot);
    }

    // Create head
    const headGeometry = new THREE.SphereGeometry(0.3, 8, 8);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
    });
    this.head = new THREE.Mesh(headGeometry, headMaterial);
    this.head.position.set(0, 0.8, 0.6);
    this.head.scale.set(1, 1.2, 1.4);
    this.head.castShadow = true;
    this.mesh.add(this.head);

    // Create legs (4 legs)
    const legGeometry = new THREE.CylinderGeometry(0.1, 0.1, 0.7, 8);
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
    });

    const legPositions = [
      { x: -0.3, z: 0.25 },
      { x: 0.3, z: 0.25 },
      { x: -0.3, z: -0.25 },
      { x: 0.3, z: -0.25 },
    ];

    for (const pos of legPositions) {
      const leg = new THREE.Mesh(legGeometry, legMaterial);
      leg.position.set(pos.x, 0.35, pos.z);
      leg.castShadow = true;
      this.mesh.add(leg);
      this.legs.push(leg);
    }

    // Create tail
    const tailGeometry = new THREE.CylinderGeometry(0.03, 0.05, 0.5, 6);
    const tailMaterial = new THREE.MeshStandardMaterial({
      color: 0x000000,
      roughness: 0.8,
    });
    this.tail = new THREE.Mesh(tailGeometry, tailMaterial);
    this.tail.position.set(0, 0.6, -0.5);
    this.tail.rotation.x = Math.PI / 3;
    this.tail.castShadow = true;
    this.mesh.add(this.tail);

    // Add gender-specific features
    if (this.isFemale) {
      // Add udders for female cows
      const udderGeometry = new THREE.SphereGeometry(0.12, 8, 8);
      const udderMaterial = new THREE.MeshStandardMaterial({
        color: 0xffc0cb, // Pink udders
        roughness: 0.8,
      });
      
      // Create 4 udders (typical cow has 4 teats)
      const udderPositions = [
        { x: -0.15, z: -0.3 },
        { x: 0.15, z: -0.3 },
        { x: -0.15, z: -0.45 },
        { x: 0.15, z: -0.45 },
      ];
      
      for (const pos of udderPositions) {
        const udder = new THREE.Mesh(udderGeometry, udderMaterial);
        udder.position.set(pos.x, 0.2, pos.z);
        udder.scale.set(1, 0.8, 1);
        udder.castShadow = true;
        this.mesh.add(udder);
        this.udders.push(udder);
      }
    } else {
      // Add horns for male cows
      const hornGeometry = new THREE.ConeGeometry(0.08, 0.3, 8);
      const hornMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b4513, // Brown horns
        roughness: 0.8,
      });
      
      // Create 2 horns on the head
      const leftHorn = new THREE.Mesh(hornGeometry, hornMaterial);
      leftHorn.position.set(-0.2, 1.0, 0.5);
      leftHorn.rotation.z = -Math.PI / 6;
      leftHorn.castShadow = true;
      this.mesh.add(leftHorn);
      this.horns.push(leftHorn);
      
      const rightHorn = new THREE.Mesh(hornGeometry, hornMaterial);
      rightHorn.position.set(0.2, 1.0, 0.5);
      rightHorn.rotation.z = Math.PI / 6;
      rightHorn.castShadow = true;
      this.mesh.add(rightHorn);
      this.horns.push(rightHorn);
    }

    console.log(`[Cow] Created at`, config.position, `gender: ${this.isFemale ? 'female' : 'male'}`);
  }

  update(deltaTime: number): void {
    // Wander behavior (slower than horses)
    this.wanderTimer += deltaTime;
    
    if (this.wanderTimer > 4 + Math.random() * 5) {
      // Change direction randomly
      this.wanderDirection = Math.random() * Math.PI * 2;
      this.wanderTimer = 0;
    }

    // Move in wander direction (slower than horses)
    const speed = 0.02; // 2x original speed (0.01 * 2)
    this.position.x += Math.sin(this.wanderDirection) * speed;
    this.position.z += Math.cos(this.wanderDirection) * speed;

    // Keep within bounds
    const maxDistance = 80;
    const distanceFromOrigin = Math.sqrt(this.position.x ** 2 + this.position.z ** 2);
    if (distanceFromOrigin > maxDistance) {
      // Turn back towards center
      this.wanderDirection = Math.atan2(-this.position.x, -this.position.z);
    }

    // Update mesh position (keep y at 0.35 so feet touch ground)
    this.mesh.position.set(this.position.x, 0.35, this.position.z);
    this.mesh.rotation.y = this.wanderDirection;

    // Animate legs (walking, slower)
    const walkSpeed = 0.1;
    for (let i = 0; i < this.legs.length; i++) {
      const legOffset = Math.sin(Date.now() * walkSpeed + i * Math.PI / 2) * 0.15;
      this.legs[i].rotation.x = legOffset;
    }

    // Animate tail (swishing)
    this.tail.rotation.x = Math.PI / 3 + Math.sin(Date.now() * 0.003) * 0.2;
  }

  dispose(): void {
    this.engine.scene.remove(this.mesh);
    this.body.geometry.dispose();
    (this.body.material as THREE.Material).dispose();
    this.head.geometry.dispose();
    (this.head.material as THREE.Material).dispose();
    
    for (const leg of this.legs) {
      leg.geometry.dispose();
      (leg.material as THREE.Material).dispose();
    }
    
    this.tail.geometry.dispose();
    (this.tail.material as THREE.Material).dispose();
    
    // Dispose gender-specific features
    for (const udder of this.udders) {
      udder.geometry.dispose();
      (udder.material as THREE.Material).dispose();
    }
    
    for (const horn of this.horns) {
      horn.geometry.dispose();
      (horn.material as THREE.Material).dispose();
    }
    
    console.log('[Cow] Disposed');
  }
}
