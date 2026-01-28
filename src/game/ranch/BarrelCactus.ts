/**
 * AI-EDITABLE: Barrel Cactus Component
 *
 * Barrel cacti are smaller, round cacti that are less dangerous than choyas.
 * Maximum height is 1/2 cowboy.
 */

import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { Engine } from '../../engine/Engine';

interface BarrelCactusConfig {
  position: THREE.Vector3;
  size?: number; // Size multiplier (max 0.5 cowboys tall)
}

// Shared loader instance to reuse GLB cache
let sharedLoader: GLTFLoader | null = null;
let modelCache: THREE.Group | null = null;
let loadingPromise: Promise<THREE.Group> | null = null;

export class BarrelCactus {
  private engine: Engine;
  private mesh: THREE.Group | null = null;
  private position: THREE.Vector3;
  private size: number;
  private collisionRadius: number = 0.6;
  private modelLoaded: boolean = false;
  private shootTimer: number = 0;
  private readonly shootInterval: number = 2.0; // Shoot every 2 seconds
  private activeSpines: THREE.Mesh[] = [];

  constructor(engine: Engine, config: BarrelCactusConfig) {
    this.engine = engine;
    this.position = config.position.clone();
    // Random size up to 0.5 cowboys tall (cowboy is ~1.0 units tall)
    // Minimum 0.2 to ensure visibility, maximum 0.5 as specified
    // Make 5x larger than before: multiply by 5
    const baseSize = (0.2 + Math.random() * 0.3) / 9; // Original size
    this.size = config.size ?? (baseSize * 5); // 5x larger: 0.11 to 0.28

    // Load the barrel cactus GLB model (async, non-blocking)
    this.loadModel();
  }

  private async loadModel(): Promise<void> {
    try {
      const cactusUrl = this.engine.assetLoader.getUrl('models/Barrel_cactus-1765500635663.glb');
      if (!cactusUrl) {
        console.error('[BarrelCactus] Barrel cactus model not found');
        return;
      }

      // Initialize shared loader if needed
      if (!sharedLoader) {
        sharedLoader = new GLTFLoader();
      }

      // Use cached model if available, otherwise load it
      let gltf: { scene: THREE.Group };
      if (modelCache) {
        // Use cached model
        gltf = { scene: modelCache };
      } else if (loadingPromise) {
        // Wait for ongoing load
        const cachedScene = await loadingPromise;
        gltf = { scene: cachedScene };
      } else {
        // Start new load and cache it
        loadingPromise = sharedLoader.loadAsync(cactusUrl).then((loaded) => {
          modelCache = loaded.scene;
          loadingPromise = null;
          return loaded.scene;
        });
        const cachedScene = await loadingPromise;
        gltf = { scene: cachedScene };
      }

      // Clone the model for this instance
      this.mesh = gltf.scene.clone();
      this.mesh.position.set(this.position.x, 0, this.position.z);
      
      // Scale the cactus based on size (max 0.5 cowboys tall)
      this.mesh.scale.set(this.size, this.size, this.size);
      
      // Adjust collision radius based on size
      this.collisionRadius = 0.6 * this.size;

      // Enable shadows on all meshes in the model
      this.mesh.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      this.engine.scene.add(this.mesh);
      this.modelLoaded = true;

      console.log(`[BarrelCactus] Created at`, this.position, `size: ${this.size.toFixed(2)}`);
    } catch (error) {
      console.error('[BarrelCactus] Failed to load barrel cactus model:', error);
    }
  }

  update(deltaTime: number, playerPosition?: THREE.Vector3): void {
    if (!this.mesh || !this.modelLoaded) {
      return;
    }

    // Slight swaying animation in desert wind (less than choyas)
    const windOffset = Math.sin(Date.now() * 0.001) * 0.01;
    this.mesh.rotation.z = windOffset;

    // Shoot spines at player if player is nearby
    if (playerPosition) {
      const distanceToPlayer = this.position.distanceTo(playerPosition);
      const shootRange = 15; // Shoot if player is within 15 units

      if (distanceToPlayer < shootRange) {
        this.shootTimer += deltaTime;
        if (this.shootTimer >= this.shootInterval) {
          this.shootSpine(playerPosition);
          this.shootTimer = 0;
        }
      }
    }

    // Update active spines (move them toward their target)
    for (let i = this.activeSpines.length - 1; i >= 0; i--) {
      const spine = this.activeSpines[i];
      const spineData = (spine.userData as any);
      
      if (spineData && playerPosition) {
        // Update target to current player position (spines track player)
        const direction = new THREE.Vector3()
          .subVectors(playerPosition, spine.position)
          .normalize();
        const speed = 0.3;
        spine.position.add(direction.multiplyScalar(speed * deltaTime));

        // Rotate spine to face movement direction
        if (direction.length() > 0) {
          spine.lookAt(spine.position.clone().add(direction));
          spine.rotateX(Math.PI / 2);
        }

        // Check if spine reached player or went too far
        const distanceToPlayer = spine.position.distanceTo(playerPosition);
        if (distanceToPlayer < 0.5 || spine.position.distanceTo(this.position) > shootRange * 2) {
          // Remove spine
          this.engine.scene.remove(spine);
          spine.geometry.dispose();
          (spine.material as THREE.Material).dispose();
          this.activeSpines.splice(i, 1);
        }
      }
    }
  }

  private shootSpine(targetPosition: THREE.Vector3): void {
    if (!this.mesh) return;

    // Create a yellow spine projectile
    const spineGeometry = new THREE.CylinderGeometry(0.05, 0.05, 0.3, 6);
    const spineMaterial = new THREE.MeshStandardMaterial({
      color: 0xffff00, // Yellow
      roughness: 0.8,
      emissive: 0xffff00,
      emissiveIntensity: 0.5,
    });
    const spine = new THREE.Mesh(spineGeometry, spineMaterial);
    
    // Position spine at cactus position
    const cactusWorldPos = new THREE.Vector3(
      this.mesh.position.x,
      this.mesh.position.y + 0.3 * this.size,
      this.mesh.position.z
    );
    spine.position.copy(cactusWorldPos);
    
    // Rotate spine to face target
    const direction = new THREE.Vector3()
      .subVectors(targetPosition, spine.position)
      .normalize();
    spine.lookAt(spine.position.clone().add(direction));
    spine.rotateX(Math.PI / 2); // Rotate to align with direction
    
    // Store initial target in userData (will be updated dynamically)
    spine.userData = { target: targetPosition.clone() };
    
    this.engine.scene.add(spine);
    this.activeSpines.push(spine);
  }

  checkCollision(playerPosition: THREE.Vector3, playerRadius: number): boolean {
    if (!this.mesh || !this.modelLoaded) {
      return false;
    }

    const cactusWorldPos = new THREE.Vector3(
      this.mesh.position.x,
      this.mesh.position.y + 0.3 * this.size, // Center of barrel cactus body
      this.mesh.position.z
    );
    const distance = cactusWorldPos.distanceTo(playerPosition);
    const collisionDistance = this.collisionRadius + playerRadius;
    
    return distance < collisionDistance;
  }

  createSpineEffect(playerPosition: THREE.Vector3, playerMesh: THREE.Group): THREE.Mesh[] {
    // Create visual effect of spines sticking to player
    // Spawn fewer spines than choyas (barrel cacti are less dangerous)
    const spineCount = 1 + Math.floor(Math.random() * 2);
    const spines: THREE.Mesh[] = [];
    
    for (let i = 0; i < spineCount; i++) {
      const spineGeometry = new THREE.CylinderGeometry(0.03, 0.03, 0.16, 4); // Double size
      const spineMaterial = new THREE.MeshStandardMaterial({
        color: 0xffff00, // Yellow spines
        roughness: 0.8,
        transparent: true,
        opacity: 1.0,
      });
      const spine = new THREE.Mesh(spineGeometry, spineMaterial);
      
      // Position relative to player with random offset (in local space)
      spine.position.set(
        (Math.random() - 0.5) * 0.4,
        Math.random() * 0.4,
        (Math.random() - 0.5) * 0.4
      );
      spine.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      
      // Add spine as child of player mesh so it follows the player
      playerMesh.add(spine);
      spines.push(spine);
    }
    
    return spines;
  }

  /**
   * Check if any active spine collides with player
   */
  checkSpineCollisions(playerPosition: THREE.Vector3, playerRadius: number): boolean {
    for (const spine of this.activeSpines) {
      const distance = spine.position.distanceTo(playerPosition);
      if (distance < playerRadius + 0.2) {
        // Remove spine on collision
        this.engine.scene.remove(spine);
        spine.geometry.dispose();
        (spine.material as THREE.Material).dispose();
        const index = this.activeSpines.indexOf(spine);
        if (index > -1) {
          this.activeSpines.splice(index, 1);
        }
        return true;
      }
    }
    return false;
  }

  dispose(): void {
    // Dispose active spines
    for (const spine of this.activeSpines) {
      this.engine.scene.remove(spine);
      spine.geometry.dispose();
      (spine.material as THREE.Material).dispose();
    }
    this.activeSpines = [];

    if (this.mesh) {
      this.engine.scene.remove(this.mesh);
      
      // Dispose of all geometries and materials in the model
      this.mesh.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.geometry.dispose();
          if (Array.isArray(child.material)) {
            child.material.forEach((material) => material.dispose());
          } else {
            child.material.dispose();
          }
        }
      });
    }
    
    console.log('[BarrelCactus] Disposed');
  }
}
