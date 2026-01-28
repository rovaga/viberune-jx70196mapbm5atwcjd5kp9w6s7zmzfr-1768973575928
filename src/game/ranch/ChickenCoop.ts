/**
 * AI-EDITABLE: Chicken Coop Building
 *
 * A coop building for housing chickens.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';

interface ChickenCoopConfig {
  position: THREE.Vector3;
}

export class ChickenCoop {
  private engine: Engine;
  private mesh: THREE.Group;
  private position: THREE.Vector3;

  constructor(engine: Engine, config: ChickenCoopConfig) {
    this.engine = engine;
    this.position = config.position.clone();

    // Create coop group
    this.mesh = new THREE.Group();
    this.mesh.position.set(this.position.x, 0, this.position.z);
    engine.scene.add(this.mesh);

    // Create base/floor (smaller for chickens)
    const floorGeometry = new THREE.BoxGeometry(4, 0.2, 4);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b7355, // Brown wood
      roughness: 0.8,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = 0.1;
    floor.receiveShadow = true;
    this.mesh.add(floor);

    // Create walls (shorter for chicken coop)
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Dark brown wood
      roughness: 0.8,
    });

    // Front wall
    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(4, 2, 0.2),
      wallMaterial
    );
    frontWall.position.set(0, 1, 2);
    frontWall.castShadow = true;
    frontWall.receiveShadow = true;
    this.mesh.add(frontWall);

    // Back wall
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(4, 2, 0.2),
      wallMaterial
    );
    backWall.position.set(0, 1, -2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.mesh.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 2, 4),
      wallMaterial
    );
    leftWall.position.set(-2, 1, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.mesh.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 2, 4),
      wallMaterial
    );
    rightWall.position.set(2, 1, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.mesh.add(rightWall);

    // Create roof (triangular/pointed roof for chicken coop)
    const roofGeometry = new THREE.ConeGeometry(3, 1.5, 4);
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513, // Saddle brown
      roughness: 0.7,
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.set(0, 2.5, 0);
    roof.rotation.y = Math.PI / 4; // Rotate to align corners
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.mesh.add(roof);

    // Add entrance opening (small door for chickens)
    const openingWidth = 1.5;
    const openingHeight = 1.5;
    
    // Create two wall pieces for front opening
    const leftFrontPiece = new THREE.Mesh(
      new THREE.BoxGeometry((4 - openingWidth) / 2, 2, 0.2),
      wallMaterial
    );
    leftFrontPiece.position.set(-(4 + openingWidth) / 4, 1, 2);
    leftFrontPiece.castShadow = true;
    this.mesh.add(leftFrontPiece);

    const rightFrontPiece = new THREE.Mesh(
      new THREE.BoxGeometry((4 - openingWidth) / 2, 2, 0.2),
      wallMaterial
    );
    rightFrontPiece.position.set((4 + openingWidth) / 4, 1, 2);
    rightFrontPiece.castShadow = true;
    this.mesh.add(rightFrontPiece);

    // Top piece of opening
    const topFrontPiece = new THREE.Mesh(
      new THREE.BoxGeometry(openingWidth, (2 - openingHeight) / 2, 0.2),
      wallMaterial
    );
    topFrontPiece.position.set(0, (2 + openingHeight) / 2, 2);
    topFrontPiece.castShadow = true;
    this.mesh.add(topFrontPiece);

    // Add sign
    const signGeometry = new THREE.BoxGeometry(1.5, 0.4, 0.1);
    const signMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
    });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.set(0, 1.5, 2.1);
    sign.castShadow = true;
    this.mesh.add(sign);

    // Add nesting boxes inside (decoration)
    const nestGeometry = new THREE.BoxGeometry(0.6, 0.3, 0.6);
    const nestMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4a574, // Hay/straw color
      roughness: 0.9,
    });
    
    // Left nesting box
    const leftNest = new THREE.Mesh(nestGeometry, nestMaterial);
    leftNest.position.set(-1, 0.25, -1);
    leftNest.castShadow = true;
    this.mesh.add(leftNest);
    
    // Right nesting box
    const rightNest = new THREE.Mesh(nestGeometry, nestMaterial);
    rightNest.position.set(1, 0.25, -1);
    rightNest.castShadow = true;
    this.mesh.add(rightNest);

    console.log(`[ChickenCoop] Created at`, config.position);
  }

  getPosition(): THREE.Vector3 {
    return this.position.clone();
  }

  getMesh(): THREE.Group {
    return this.mesh;
  }

  dispose(): void {
    this.engine.scene.remove(this.mesh);
    
    // Dispose of all geometries and materials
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
    
    console.log('[ChickenCoop] Disposed');
  }
}
