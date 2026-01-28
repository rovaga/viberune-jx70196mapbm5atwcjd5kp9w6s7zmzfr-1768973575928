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
  private bodyGroup: THREE.Group;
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
  private isRearing: boolean = false;
  private rearingStartTime: number = 0;
  private readonly rearingDuration: number = 0.4; // 0.4 seconds (reduced for faster fall sequence)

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

    // Create realistic horse body using multiple parts (not a circle!)
    // Main torso group
    this.bodyGroup = new THREE.Group();
    
    // Main torso (elongated, horse-like barrel shape)
    // Use a capsule-like shape: cylinder with rounded ends
    const torsoLength = 0.9;
    const torsoWidth = 0.5;
    const torsoHeight = 0.6;
    
    // Main barrel (middle section)
    const torsoGeometry = new THREE.BoxGeometry(torsoWidth, torsoHeight, torsoLength, 8, 8, 12);
    const torso = new THREE.Mesh(torsoGeometry, horseMaterial);
    torso.position.set(0, 0.65, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    this.bodyGroup.add(torso);
    
    // Chest area (wider front section)
    const chestGeometry = new THREE.BoxGeometry(torsoWidth * 1.1, torsoHeight * 0.95, torsoLength * 0.35, 8, 8, 6);
    const chest = new THREE.Mesh(chestGeometry, horseMaterial);
    chest.position.set(0, 0.63, torsoLength * 0.35);
    chest.castShadow = true;
    chest.receiveShadow = true;
    this.bodyGroup.add(chest);
    
    // Back/hips area (wider rear section)
    const hipsGeometry = new THREE.BoxGeometry(torsoWidth * 1.05, torsoHeight * 0.9, torsoLength * 0.4, 8, 8, 6);
    const hips = new THREE.Mesh(hipsGeometry, horseMaterial);
    hips.position.set(0, 0.62, -torsoLength * 0.35);
    hips.castShadow = true;
    hips.receiveShadow = true;
    this.bodyGroup.add(hips);
    
    // Shoulder area (muscular front)
    const shoulderGeometry = new THREE.BoxGeometry(torsoWidth * 1.15, torsoHeight * 0.85, torsoLength * 0.25, 6, 6, 4);
    const shoulder = new THREE.Mesh(shoulderGeometry, horseMaterial);
    shoulder.position.set(0, 0.68, torsoLength * 0.5);
    shoulder.rotation.x = -0.1;
    shoulder.castShadow = true;
    shoulder.receiveShadow = true;
    this.bodyGroup.add(shoulder);
    
    // Belly area (slightly rounded bottom)
    const bellyGeometry = new THREE.BoxGeometry(torsoWidth * 0.9, torsoHeight * 0.4, torsoLength * 0.8, 6, 4, 8);
    const belly = new THREE.Mesh(bellyGeometry, horseMaterial);
    belly.position.set(0, 0.4, 0);
    belly.castShadow = true;
    belly.receiveShadow = true;
    this.bodyGroup.add(belly);
    
    // Store the main torso mesh for reference
    this.body = torso;
    this.mesh.add(this.bodyGroup);

    // Create neck (connects body to head) - adjusted for new body shape
    const neckGeometry = new THREE.CylinderGeometry(0.18, 0.22, 0.55, 10);
    const neckMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513,
      roughness: 0.8,
    });
    this.neck = new THREE.Mesh(neckGeometry, neckMaterial);
    this.neck.position.set(0, 0.88, 0.4); // Adjusted to connect to chest area
    this.neck.rotation.z = -0.35; // Slightly more angled for realism
    this.neck.castShadow = true;
    this.mesh.add(this.neck);

    // Create head (more realistic horse head - elongated, not circular)
    // Use a box-based shape for more realistic proportions
    const headGeometry = new THREE.BoxGeometry(0.25, 0.3, 0.4, 8, 8, 10);
    const headMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Darker brown for head
      roughness: 0.8,
    });
    this.head = new THREE.Mesh(headGeometry, headMaterial);
    this.head.position.set(0, 1.08, 0.6);
    this.head.rotation.x = -0.1; // Slight downward angle
    this.head.castShadow = true;
    this.mesh.add(this.head);

    // Create muzzle (nose) - more realistic elongated shape
    const muzzleGeometry = new THREE.BoxGeometry(0.15, 0.18, 0.25, 6, 6, 8);
    const muzzleMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });
    const muzzle = new THREE.Mesh(muzzleGeometry, muzzleMaterial);
    muzzle.position.set(0, 1.0, 0.75);
    muzzle.rotation.x = -0.15; // Angled downward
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
    // Front legs slightly thicker than back legs
    const frontLegGeometry = new THREE.CylinderGeometry(0.1, 0.11, 0.65, 10);
    const backLegGeometry = new THREE.CylinderGeometry(0.09, 0.1, 0.65, 10);
    const legMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321,
      roughness: 0.8,
    });

    const legPositions = [
      { x: -0.3, z: 0.3, geometry: frontLegGeometry }, // Front left
      { x: 0.3, z: 0.3, geometry: frontLegGeometry },  // Front right
      { x: -0.28, z: -0.3, geometry: backLegGeometry }, // Back left
      { x: 0.28, z: -0.3, geometry: backLegGeometry },  // Back right
    ];

    for (const pos of legPositions) {
      const leg = new THREE.Mesh(pos.geometry, legMaterial);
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
    tailBase.position.set(0, 0.55, -0.5); // Adjusted for new body shape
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
    
    // Saddle base (seat) - adjusted for new body shape
    const saddleBaseGeometry = new THREE.BoxGeometry(0.5, 0.15, 0.5);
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
    // Handle rearing animation
    if (this.isRearing) {
      const currentTime = Date.now();
      const elapsed = (currentTime - this.rearingStartTime) / 1000; // Convert to seconds
      
      if (elapsed >= this.rearingDuration) {
        // Rearing finished
        this.isRearing = false;
        this.resetRearingPose();
      } else {
        // Animate rearing pose
        this.updateRearingPose(elapsed / this.rearingDuration);
        return; // Don't process movement while rearing
      }
    }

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

    // Update mesh position (keep y at 0.3 so feet touch ground, unless rearing)
    if (!this.isRearing) {
      this.mesh.position.set(this.position.x, 0.3, this.position.z);
    }
    this.mesh.rotation.y = this.mountedRotation;

    // Animate legs (walking) - faster when mounted and moving, but not when rearing
    if (!this.isRearing) {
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
   * Start rearing animation (encabritarse - stand on hind legs)
   */
  startRearing(): void {
    if (this.isRearing) return; // Already rearing
    
    this.isRearing = true;
    this.rearingStartTime = Date.now();
    console.log('[Horse] 🐴 ¡Encabritándose!');
    
    // Neigh when starting to rear
    this.neigh();
  }

  /**
   * Check if horse is currently rearing
   */
  getIsRearing(): boolean {
    return this.isRearing;
  }

  /**
   * Update the rearing pose animation
   */
  private updateRearingPose(progress: number): void {
    // Progress goes from 0 to 1 over 1.5 seconds
    // Ease in/out for smoother animation
    const easedProgress = progress < 0.5 
      ? 2 * progress * progress 
      : 1 - Math.pow(-2 * progress + 2, 2) / 2;
    
    // Rotate body backward (around x-axis, pivot at hind legs)
    // Maximum rotation: ~45 degrees (0.785 radians)
    const bodyRotation = easedProgress * 0.785;
    this.bodyGroup.rotation.x = -bodyRotation;
    
    // Lift front legs up
    if (this.legs.length >= 2) {
      // Front left leg (index 0)
      this.legs[0].rotation.x = -easedProgress * 1.2; // Lift up
      this.legs[0].rotation.z = easedProgress * 0.3; // Slight outward
      // Front right leg (index 1)
      this.legs[1].rotation.x = -easedProgress * 1.2; // Lift up
      this.legs[1].rotation.z = -easedProgress * 0.3; // Slight outward
    }
    
    // Lift front hooves
    if (this.hooves.length >= 2) {
      this.hooves[0].rotation.x = -easedProgress * 1.0;
      this.hooves[1].rotation.x = -easedProgress * 1.0;
    }
    
    // Raise head up
    if (this.head) {
      this.head.rotation.x = -easedProgress * 0.3;
      this.head.rotation.z = easedProgress * 0.4;
    }
    
    // Raise neck
    if (this.neck) {
      this.neck.rotation.x = -easedProgress * 0.5;
    }
    
    // Lift mesh slightly (pivot point moves up as front lifts)
    const liftHeight = easedProgress * 0.4;
    this.mesh.position.set(this.position.x, 0.3 + liftHeight, this.position.z);
  }

  /**
   * Reset rearing pose back to normal
   */
  private resetRearingPose(): void {
    this.bodyGroup.rotation.x = 0;
    
    // Reset legs
    for (let i = 0; i < this.legs.length; i++) {
      this.legs[i].rotation.x = 0;
      this.legs[i].rotation.z = 0;
    }
    
    // Reset hooves
    for (const hoof of this.hooves) {
      hoof.rotation.x = 0;
    }
    
    // Reset head
    if (this.head) {
      this.head.rotation.x = -0.1; // Original slight downward angle
      this.head.rotation.z = 0;
    }
    
    // Reset neck
    if (this.neck) {
      this.neck.rotation.x = 0;
    }
    
    // Reset mesh position
    this.mesh.position.set(this.position.x, 0.3, this.position.z);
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
    
    // Dispose body group (all body parts)
    this.bodyGroup.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.geometry.dispose();
        if (child.material instanceof THREE.Material) {
          child.material.dispose();
        }
      }
    });
    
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
