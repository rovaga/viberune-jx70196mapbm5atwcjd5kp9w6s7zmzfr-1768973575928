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
  private neck: THREE.Mesh;
  private legs: THREE.Mesh[] = [];
  private hooves: THREE.Mesh[] = [];
  private tail: THREE.Group;
  private mane: THREE.Group;
  private saddle: THREE.Group;
  private reins: THREE.Group;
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

    // Horse material (brown coat)
    const horseMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513, // Brown horse
      roughness: 0.8,
    });

    // Create body (more realistic horse body shape)
    const bodyGeometry = new THREE.SphereGeometry(0.45, 12, 12);
    this.body = new THREE.Mesh(bodyGeometry, horseMaterial);
    this.body.position.y = 0.65;
    this.body.scale.set(1.1, 1.4, 1.3);
    this.body.castShadow = true;
    this.body.receiveShadow = true;
    this.mesh.add(this.body);

    // Create neck (connects body to head)
    const neckGeometry = new THREE.CylinderGeometry(0.15, 0.2, 0.5, 10);
    const neckMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513,
      roughness: 0.8,
    });
    this.neck = new THREE.Mesh(neckGeometry, neckMaterial);
    this.neck.position.set(0, 0.85, 0.25);
    this.neck.rotation.z = -0.3;
    this.neck.castShadow = true;
    this.mesh.add(this.neck);

    // Create head (more realistic horse head)
    const headGeometry = new THREE.SphereGeometry(0.22, 12, 12);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Darker brown for head
      roughness: 0.8,
    });
    this.head = new THREE.Mesh(headGeometry, headMaterial);
    this.head.position.set(0, 1.05, 0.55);
    this.head.scale.set(0.9, 1.1, 1.4);
    this.head.castShadow = true;
    this.mesh.add(this.head);

    // Create muzzle (nose)
    const muzzleGeometry = new THREE.SphereGeometry(0.12, 8, 8);
    const muzzleMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });
    const muzzle = new THREE.Mesh(muzzleGeometry, muzzleMaterial);
    muzzle.position.set(0, 0.95, 0.7);
    muzzle.scale.set(0.8, 0.9, 1.2);
    muzzle.castShadow = true;
    this.mesh.add(muzzle);

    // Create ears
    const earGeometry = new THREE.ConeGeometry(0.06, 0.15, 6);
    const earMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });
    
    const leftEar = new THREE.Mesh(earGeometry, earMaterial);
    leftEar.position.set(-0.12, 1.15, 0.5);
    leftEar.rotation.z = -0.3;
    leftEar.rotation.y = -0.2;
    leftEar.castShadow = true;
    this.mesh.add(leftEar);

    const rightEar = new THREE.Mesh(earGeometry, earMaterial);
    rightEar.position.set(0.12, 1.15, 0.5);
    rightEar.rotation.z = 0.3;
    rightEar.rotation.y = 0.2;
    rightEar.castShadow = true;
    this.mesh.add(rightEar);

    // Create legs (4 legs) with more realistic proportions
    const legGeometry = new THREE.CylinderGeometry(0.09, 0.1, 0.65, 10);
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });

    const legPositions = [
      { x: -0.28, z: 0.25 }, // Front left
      { x: 0.28, z: 0.25 },  // Front right
      { x: -0.28, z: -0.25 }, // Back left
      { x: 0.28, z: -0.25 },  // Back right
    ];

    for (const pos of legPositions) {
      const leg = new THREE.Mesh(legGeometry, legMaterial);
      leg.position.set(pos.x, 0.325, pos.z);
      leg.castShadow = true;
      this.mesh.add(leg);
      this.legs.push(leg);

      // Create hooves (pesuñas) at the bottom of each leg
      const hoofGeometry = new THREE.BoxGeometry(0.12, 0.08, 0.15);
      const hoofMaterial = new THREE.MeshStandardMaterial({
        color: 0x1a1a1a, // Black hooves
        roughness: 0.6,
        metalness: 0.3,
      });
      const hoof = new THREE.Mesh(hoofGeometry, hoofMaterial);
      hoof.position.set(pos.x, 0, pos.z);
      hoof.castShadow = true;
      this.mesh.add(hoof);
      this.hooves.push(hoof);
    }

    // Create tail (cola de caballo) - more realistic flowing tail
    this.tail = new THREE.Group();
    const tailBaseGeometry = new THREE.CylinderGeometry(0.08, 0.12, 0.3, 8);
    const tailMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });
    const tailBase = new THREE.Mesh(tailBaseGeometry, tailMaterial);
    tailBase.position.set(0, 0.55, -0.45);
    tailBase.rotation.x = Math.PI / 3;
    tailBase.castShadow = true;
    this.tail.add(tailBase);

    // Add tail hair strands for realism
    for (let i = 0; i < 8; i++) {
      const strandGeometry = new THREE.CylinderGeometry(0.02, 0.02, 0.5, 4);
      const strand = new THREE.Mesh(strandGeometry, tailMaterial);
      const angle = (i / 8) * Math.PI * 2;
      strand.position.set(
        Math.cos(angle) * 0.05,
        0.3 + i * 0.05,
        -0.5 - i * 0.08
      );
      strand.rotation.x = Math.PI / 4 + Math.random() * 0.2;
      strand.rotation.z = Math.random() * 0.3;
      strand.castShadow = true;
      this.tail.add(strand);
    }
    this.mesh.add(this.tail);

    // Create mane (melena de caballo) along the neck
    this.mane = new THREE.Group();
    const maneMaterial = new THREE.MeshStandardMaterial({
      color: 0x4a2c1a, // Darker brown for mane
      roughness: 0.9,
    });

    // Create mane strands along the neck
    for (let i = 0; i < 12; i++) {
      const maneStrandGeometry = new THREE.CylinderGeometry(0.03, 0.04, 0.15, 6);
      const maneStrand = new THREE.Mesh(maneStrandGeometry, maneMaterial);
      const t = i / 12; // 0 to 1 along the neck
      const neckY = 0.85 + t * 0.2;
      const neckZ = 0.25 + t * 0.15;
      maneStrand.position.set(
        -0.2 + Math.sin(t * Math.PI * 2) * 0.05,
        neckY,
        neckZ
      );
      maneStrand.rotation.z = -0.3 + Math.random() * 0.2;
      maneStrand.rotation.y = Math.random() * 0.3;
      maneStrand.castShadow = true;
      this.mane.add(maneStrand);
    }
    this.mesh.add(this.mane);

    // Create saddle (silla de montar)
    this.saddle = new THREE.Group();
    
    // Saddle base (seat)
    const saddleBaseGeometry = new THREE.BoxGeometry(0.5, 0.15, 0.4);
    const saddleBaseMaterial = new THREE.MeshStandardMaterial({
      color: 0x3d2817, // Dark brown leather
      roughness: 0.7,
      metalness: 0.1,
    });
    const saddleBase = new THREE.Mesh(saddleBaseGeometry, saddleBaseMaterial);
    saddleBase.position.set(0, 1.0, 0);
    saddleBase.rotation.x = -0.1;
    saddleBase.castShadow = true;
    saddleBase.receiveShadow = true;
    this.saddle.add(saddleBase);

    // Saddle pommel (front)
    const pommelGeometry = new THREE.BoxGeometry(0.15, 0.2, 0.15);
    const pommel = new THREE.Mesh(pommelGeometry, saddleBaseMaterial);
    pommel.position.set(0, 1.05, 0.15);
    pommel.castShadow = true;
    this.saddle.add(pommel);

    // Saddle cantle (back)
    const cantleGeometry = new THREE.BoxGeometry(0.15, 0.18, 0.12);
    const cantle = new THREE.Mesh(cantleGeometry, saddleBaseMaterial);
    cantle.position.set(0, 1.02, -0.15);
    cantle.castShadow = true;
    this.saddle.add(cantle);

    // Saddle straps
    const strapGeometry = new THREE.BoxGeometry(0.05, 0.3, 0.05);
    const strapMaterial = new THREE.MeshStandardMaterial({
      color: 0x2c1810, // Very dark brown for straps
      roughness: 0.8,
    });
    
    // Left strap
    const leftStrap = new THREE.Mesh(strapGeometry, strapMaterial);
    leftStrap.position.set(-0.25, 0.75, 0);
    leftStrap.castShadow = true;
    this.saddle.add(leftStrap);

    // Right strap
    const rightStrap = new THREE.Mesh(strapGeometry, strapMaterial);
    rightStrap.position.set(0.25, 0.75, 0);
    rightStrap.castShadow = true;
    this.saddle.add(rightStrap);

    this.mesh.add(this.saddle);

    // Create reins (riendas) - connecting from head to saddle
    this.reins = new THREE.Group();
    const reinMaterial = new THREE.MeshStandardMaterial({
      color: 0x2c1810, // Dark brown/black for reins
      roughness: 0.8,
    });

    // Left rein
    const leftReinGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6);
    const leftRein = new THREE.Mesh(leftReinGeometry, reinMaterial);
    leftRein.position.set(-0.1, 0.95, 0.35);
    leftRein.rotation.z = -0.4;
    leftRein.rotation.y = 0.2;
    leftRein.castShadow = true;
    this.reins.add(leftRein);

    // Right rein
    const rightReinGeometry = new THREE.CylinderGeometry(0.015, 0.015, 0.6, 6);
    const rightRein = new THREE.Mesh(rightReinGeometry, reinMaterial);
    rightRein.position.set(0.1, 0.95, 0.35);
    rightRein.rotation.z = 0.4;
    rightRein.rotation.y = -0.2;
    rightRein.castShadow = true;
    this.reins.add(rightRein);

    // Bit (bocado) in the horse's mouth
    const bitGeometry = new THREE.TorusGeometry(0.08, 0.01, 6, 16);
    const bitMaterial = new THREE.MeshStandardMaterial({
      color: 0x888888, // Metallic gray
      roughness: 0.3,
      metalness: 0.8,
    });
    const bit = new THREE.Mesh(bitGeometry, bitMaterial);
    bit.position.set(0, 0.95, 0.65);
    bit.rotation.y = Math.PI / 2;
    bit.castShadow = true;
    this.reins.add(bit);

    this.mesh.add(this.reins);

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

    // Animate tail (swaying motion)
    this.tail.rotation.x = Math.PI / 3 + Math.sin(Date.now() * 0.002) * 0.15;
    this.tail.rotation.y = Math.sin(Date.now() * 0.0015) * 0.1;

    // Animate mane (slight movement)
    this.mane.rotation.y = Math.sin(Date.now() * 0.001) * 0.05;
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
    // Position on top of the saddle
    return new THREE.Vector3(
      this.position.x,
      this.position.y + 1.15, // Height on saddle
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
    
    // Dispose body
    this.body.geometry.dispose();
    (this.body.material as THREE.Material).dispose();
    
    // Dispose head
    this.head.geometry.dispose();
    (this.head.material as THREE.Material).dispose();
    
    // Dispose neck
    this.neck.geometry.dispose();
    (this.neck.material as THREE.Material).dispose();
    
    // Dispose legs
    for (const leg of this.legs) {
      leg.geometry.dispose();
      (leg.material as THREE.Material).dispose();
    }
    
    // Dispose hooves
    for (const hoof of this.hooves) {
      hoof.geometry.dispose();
      (hoof.material as THREE.Material).dispose();
    }
    
    // Dispose tail (group with multiple meshes)
    this.tail.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) {
          child.material.dispose();
        }
      }
    });
    
    // Dispose mane (group with multiple meshes)
    this.mane.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) {
          child.material.dispose();
        }
      }
    });
    
    // Dispose saddle (group with multiple meshes)
    this.saddle.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) {
          child.material.dispose();
        }
      }
    });
    
    // Dispose reins (group with multiple meshes)
    this.reins.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) {
          child.material.dispose();
        }
      }
    });
    
    console.log('[Horse] Disposed');
  }
}
