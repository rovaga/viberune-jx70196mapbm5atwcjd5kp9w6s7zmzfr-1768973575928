/**
 * AI-EDITABLE: Horse Component
 *
 * Horses that roam around the desert ranch.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';

interface HorseConfig {
  position: THREE.Vector3;
}

export class Horse {
  private engine: Engine;
  private mesh: THREE.Group;
  private body: THREE.Mesh;
  private head: THREE.Mesh;
  private legs: THREE.Mesh[] = [];
  private tail: THREE.Mesh;
  private position: THREE.Vector3;
  private velocity: THREE.Vector3;
  private wanderDirection: number = 0;
  private wanderTimer: number = 0;
  private isMounted: boolean = false;
  private mountedRotation: number = 0;

  constructor(engine: Engine, config: HorseConfig) {
    this.engine = engine;
    this.position = config.position.clone();
    this.velocity = new THREE.Vector3(0, 0, 0);
    this.wanderDirection = Math.random() * Math.PI * 2;

    // Create horse group
    this.mesh = new THREE.Group();
    this.mesh.position.set(this.position.x, 0.3, this.position.z); // Position so feet touch ground
    engine.scene.add(this.mesh);

    // Create body (using ellipsoid made from sphere)
    const bodyGeometry = new THREE.SphereGeometry(0.4, 8, 8);
    const bodyMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513, // Brown horse
      roughness: 0.8,
    });
    this.body = new THREE.Mesh(bodyGeometry, bodyMaterial);
    this.body.position.y = 0.6;
    this.body.scale.set(1, 1.5, 1.2);
    this.body.castShadow = true;
    this.body.receiveShadow = true;
    this.mesh.add(this.body);

    // Create head
    const headGeometry = new THREE.SphereGeometry(0.25, 8, 8);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Darker brown
      roughness: 0.8,
    });
    this.head = new THREE.Mesh(headGeometry, headMaterial);
    this.head.position.set(0, 0.7, 0.5);
    this.head.scale.set(1, 1.2, 1.3);
    this.head.castShadow = true;
    this.mesh.add(this.head);

    // Create legs (4 legs)
    const legGeometry = new THREE.CylinderGeometry(0.08, 0.08, 0.6, 8);
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });

    const legPositions = [
      { x: -0.25, z: 0.2 },
      { x: 0.25, z: 0.2 },
      { x: -0.25, z: -0.2 },
      { x: 0.25, z: -0.2 },
    ];

    for (const pos of legPositions) {
      const leg = new THREE.Mesh(legGeometry, legMaterial);
      leg.position.set(pos.x, 0.3, pos.z);
      leg.castShadow = true;
      this.mesh.add(leg);
      this.legs.push(leg);
    }

    // Create tail
    const tailGeometry = new THREE.CylinderGeometry(0.05, 0.08, 0.4, 6);
    const tailMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });
    this.tail = new THREE.Mesh(tailGeometry, tailMaterial);
    this.tail.position.set(0, 0.5, -0.4);
    this.tail.rotation.x = Math.PI / 4;
    this.tail.castShadow = true;
    this.mesh.add(this.tail);

    console.log(`[Horse] Created at`, config.position);
  }

  update(deltaTime: number, moveDirection?: THREE.Vector3, cameraRotationY?: number): void {
    if (this.isMounted && moveDirection) {
      // Controlled movement when mounted
      const speed = 0.75; // 5x faster when mounted (0.15 * 5)
      const moveSpeed = moveDirection.length() > 0 ? speed : 0;
      
      if (moveSpeed > 0) {
        // Calculate movement relative to camera direction
        const angle = cameraRotationY || 0;
        const forward = new THREE.Vector3(-Math.sin(angle), 0, -Math.cos(angle));
        const right = new THREE.Vector3(Math.cos(angle), 0, -Math.sin(angle));

        const worldMoveDirection = new THREE.Vector3();
        worldMoveDirection.addScaledVector(forward, moveDirection.z);
        worldMoveDirection.addScaledVector(right, moveDirection.x);
        worldMoveDirection.normalize();

        this.position.x += worldMoveDirection.x * moveSpeed;
        this.position.z += worldMoveDirection.z * moveSpeed;
        this.mountedRotation = Math.atan2(worldMoveDirection.x, worldMoveDirection.z);
      }
    } else {
      // Wander behavior when not mounted
      this.wanderTimer += deltaTime;
      
      if (this.wanderTimer > 3 + Math.random() * 4) {
        // Change direction randomly
        this.wanderDirection = Math.random() * Math.PI * 2;
        this.wanderTimer = 0;
      }

      // Move in wander direction
      const speed = 0.02;
      this.position.x += Math.sin(this.wanderDirection) * speed;
      this.position.z += Math.cos(this.wanderDirection) * speed;

      // Keep within bounds
      const maxDistance = 80;
      const distanceFromOrigin = Math.sqrt(this.position.x ** 2 + this.position.z ** 2);
      if (distanceFromOrigin > maxDistance) {
        // Turn back towards center
        this.wanderDirection = Math.atan2(-this.position.x, -this.position.z);
      }
      
      this.mountedRotation = this.wanderDirection;
    }

    // Update mesh position (keep y at 0.3 so feet touch ground)
    this.mesh.position.set(this.position.x, 0.3, this.position.z);
    this.mesh.rotation.y = this.mountedRotation;

    // Animate legs (walking) - faster when mounted and moving
    const isMoving = this.isMounted ? (moveDirection && moveDirection.length() > 0) : true;
    if (isMoving) {
      const walkSpeed = this.isMounted ? 0.25 : 0.15;
      for (let i = 0; i < this.legs.length; i++) {
        const legOffset = Math.sin(Date.now() * walkSpeed + i * Math.PI / 2) * 0.2;
        this.legs[i].rotation.x = legOffset;
      }
    } else {
      // Reset legs when not moving
      for (const leg of this.legs) {
        leg.rotation.x = 0;
      }
    }

    // Animate tail
    this.tail.rotation.x = Math.PI / 4 + Math.sin(Date.now() * 0.002) * 0.1;
  }

  /**
   * Check if a position is near enough to mount the horse
   */
  canMount(playerPosition: THREE.Vector3, playerRadius: number): boolean {
    const distance = this.position.distanceTo(playerPosition);
    const mountDistance = 1.5; // Distance needed to mount
    return distance < mountDistance + playerRadius && !this.isMounted;
  }

  /**
   * Mount the horse
   */
  mount(): void {
    this.isMounted = true;
    console.log('[Horse] Mounted');
  }

  /**
   * Dismount the horse
   */
  dismount(): void {
    this.isMounted = false;
    console.log('[Horse] Dismounted');
  }

  /**
   * Make the horse neigh (relinchar)
   */
  neigh(): void {
    console.log('[Horse] 🐴 ¡Relincho!');
    // Visual feedback: slight head movement
    if (this.head) {
      const originalRotation = this.head.rotation.z;
      this.head.rotation.z = Math.PI / 6;
      setTimeout(() => {
        this.head.rotation.z = originalRotation;
      }, 200);
    }
  }

  /**
   * Get the horse's position
   */
  getPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  /**
   * Get the horse's radius for collision detection
   */
  getRadius(): number {
    return 0.6;
  }

  /**
   * Get the position where the player should sit when mounted
   */
  getMountPosition(): THREE.Vector3 {
    // Position on top of the horse's back
    return new THREE.Vector3(
      this.position.x,
      this.position.y + 1.2, // Height on horse's back
      this.position.z
    );
  }

  /**
   * Check if the horse is currently mounted
   */
  getIsMounted(): boolean {
    return this.isMounted;
  }

  /**
   * Get the horse's mesh group
   */
  getMesh(): THREE.Group {
    return this.mesh;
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
    
    console.log('[Horse] Disposed');
  }
}
