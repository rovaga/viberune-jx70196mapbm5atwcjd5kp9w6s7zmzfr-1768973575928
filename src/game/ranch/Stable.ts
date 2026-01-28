/**
 * AI-EDITABLE: Stable Component
 *
 * A stable/barn structure for housing cows in the desert ranch.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';

interface StableConfig {
  position: THREE.Vector3;
}

export class Stable {
  private engine: Engine;
  private mesh: THREE.Group;
  private position: THREE.Vector3;

  constructor(engine: Engine, config: StableConfig) {
    this.engine = engine;
    this.position = config.position.clone();

    // Create stable group
    this.mesh = new THREE.Group();
    this.mesh.position.set(this.position.x, 0, this.position.z);
    engine.scene.add(this.mesh);

    // Create wooden material for the stable
    const woodMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513, // Brown wood color
      roughness: 0.9,
    });

    // Create roof material (red barn roof)
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b0000, // Dark red
      roughness: 0.8,
    });

    // Stable dimensions
    const width = 8;
    const depth = 6;
    const wallHeight = 3;
    const roofHeight = 2;

    // Create floor
    const floorGeometry = new THREE.PlaneGeometry(width, depth);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Darker brown for floor
      roughness: 0.9,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = 0;
    floor.receiveShadow = true;
    this.mesh.add(floor);

    // Create walls (4 walls)
    const wallThickness = 0.2;
    const wallGeometry = new THREE.BoxGeometry(width, wallHeight, wallThickness);
    
    // Front wall (with opening for door)
    const frontWallLeft = new THREE.Mesh(
      new THREE.BoxGeometry(width / 2 - 1, wallHeight, wallThickness),
      woodMaterial
    );
    frontWallLeft.position.set(-width / 4 - 0.5, wallHeight / 2, depth / 2);
    frontWallLeft.castShadow = true;
    frontWallLeft.receiveShadow = true;
    this.mesh.add(frontWallLeft);

    const frontWallRight = new THREE.Mesh(
      new THREE.BoxGeometry(width / 2 - 1, wallHeight, wallThickness),
      woodMaterial
    );
    frontWallRight.position.set(width / 4 + 0.5, wallHeight / 2, depth / 2);
    frontWallRight.castShadow = true;
    frontWallRight.receiveShadow = true;
    this.mesh.add(frontWallRight);

    // Back wall
    const backWall = new THREE.Mesh(wallGeometry, woodMaterial);
    backWall.position.set(0, wallHeight / 2, -depth / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.mesh.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, wallHeight, depth),
      woodMaterial
    );
    leftWall.position.set(-width / 2, wallHeight / 2, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.mesh.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallThickness, wallHeight, depth),
      woodMaterial
    );
    rightWall.position.set(width / 2, wallHeight / 2, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.mesh.add(rightWall);

    // Create roof (triangular/gable roof)
    const roofWidth = width + 0.5;
    const roofDepth = depth + 0.5;
    
    // Left side of roof
    const roofLeft = new THREE.Mesh(
      new THREE.BoxGeometry(roofWidth, 0.2, roofDepth),
      roofMaterial
    );
    roofLeft.position.set(0, wallHeight + roofHeight / 2, 0);
    roofLeft.rotation.z = Math.PI / 6;
    roofLeft.castShadow = true;
    roofLeft.receiveShadow = true;
    this.mesh.add(roofLeft);

    // Right side of roof
    const roofRight = new THREE.Mesh(
      new THREE.BoxGeometry(roofWidth, 0.2, roofDepth),
      roofMaterial
    );
    roofRight.position.set(0, wallHeight + roofHeight / 2, 0);
    roofRight.rotation.z = -Math.PI / 6;
    roofRight.castShadow = true;
    roofRight.receiveShadow = true;
    this.mesh.add(roofRight);

    // Add door frame
    const doorFrameMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Darker brown for door frame
      roughness: 0.9,
    });
    
    // Door frame top
    const doorFrameTop = new THREE.Mesh(
      new THREE.BoxGeometry(2, 0.2, 0.1),
      doorFrameMaterial
    );
    doorFrameTop.position.set(0, wallHeight - 0.5, depth / 2 + 0.05);
    doorFrameTop.castShadow = true;
    this.mesh.add(doorFrameTop);

    // Door frame sides
    const doorFrameSide = new THREE.Mesh(
      new THREE.BoxGeometry(0.1, wallHeight - 0.5, 0.1),
      doorFrameMaterial
    );
    
    const doorFrameLeft = doorFrameSide.clone();
    doorFrameLeft.position.set(-1, (wallHeight - 0.5) / 2, depth / 2 + 0.05);
    doorFrameLeft.castShadow = true;
    this.mesh.add(doorFrameLeft);

    const doorFrameRight = doorFrameSide.clone();
    doorFrameRight.position.set(1, (wallHeight - 0.5) / 2, depth / 2 + 0.05);
    doorFrameRight.castShadow = true;
    this.mesh.add(doorFrameRight);

    // Add a simple door (can be opened/closed)
    const doorMaterial = new THREE.MeshStandardMaterial({
      color: 0x5c4033, // Dark brown for door
      roughness: 0.9,
    });
    const door = new THREE.Mesh(
      new THREE.BoxGeometry(1.8, wallHeight - 0.7, 0.05),
      doorMaterial
    );
    door.position.set(0, (wallHeight - 0.5) / 2 + 0.1, depth / 2 + 0.1);
    door.castShadow = true;
    door.receiveShadow = true;
    this.mesh.add(door);

    // Add some decorative elements - hay bales inside
    const hayMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4a574, // Hay color
      roughness: 0.9,
    });
    
    // Add a few hay bales
    for (let i = 0; i < 3; i++) {
      const hayBale = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 0.6, 0.6),
        hayMaterial
      );
      hayBale.position.set(
        (Math.random() - 0.5) * (width - 2),
        0.3,
        (Math.random() - 0.5) * (depth - 2)
      );
      hayBale.castShadow = true;
      hayBale.receiveShadow = true;
      this.mesh.add(hayBale);
    }

    // Add a sign above the door
    const signMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff, // White sign
      roughness: 0.7,
    });
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(1.5, 0.3, 0.05),
      signMaterial
    );
    sign.position.set(0, wallHeight - 0.2, depth / 2 + 0.15);
    this.mesh.add(sign);

    console.log('[Stable] Created at', config.position);
  }

  /**
   * Get the position of the stable
   */
  getPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  /**
   * Get the mesh group
   */
  getMesh(): THREE.Group {
    return this.mesh;
  }

  /**
   * Check if a position is inside the stable
   */
  isInside(position: THREE.Vector3): boolean {
    const relativeX = position.x - this.position.x;
    const relativeZ = position.z - this.position.z;
    const width = 8;
    const depth = 6;
    
    return (
      Math.abs(relativeX) < width / 2 &&
      Math.abs(relativeZ) < depth / 2
    );
  }

  update(deltaTime: number): void {
    // Stable doesn't need updates, but method exists for consistency
  }

  dispose(): void {
    // Dispose of all geometries and materials
    this.mesh.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.geometry.dispose();
        if (Array.isArray(object.material)) {
          object.material.forEach((mat) => mat.dispose());
        } else {
          object.material.dispose();
        }
      }
    });
    
    this.engine.scene.remove(this.mesh);
    console.log('[Stable] Disposed');
  }
}
