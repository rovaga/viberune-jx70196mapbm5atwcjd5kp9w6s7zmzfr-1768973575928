/**
 * AI-EDITABLE: Cow Stable Building
 *
 * A stable building for housing cows.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';

interface CowStableConfig {
  position: THREE.Vector3;
}

export class CowStable {
  private engine: Engine;
  private mesh: THREE.Group;
  private position: THREE.Vector3;

  constructor(engine: Engine, config: CowStableConfig) {
    this.engine = engine;
    this.position = config.position.clone();

    // Create stable group
    this.mesh = new THREE.Group();
    this.mesh.position.set(this.position.x, 0, this.position.z);
    engine.scene.add(this.mesh);

    // Create base/floor
    const floorGeometry = new THREE.BoxGeometry(8, 0.2, 6);
    const floorMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b7355, // Brown wood
      roughness: 0.8,
    });
    const floor = new THREE.Mesh(floorGeometry, floorMaterial);
    floor.position.y = 0.1;
    floor.receiveShadow = true;
    this.mesh.add(floor);

    // Create walls
    const wallMaterial = new THREE.MeshStandardMaterial({
      color: 0x654321, // Dark brown wood
      roughness: 0.8,
    });

    // Front wall
    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3, 0.2),
      wallMaterial
    );
    frontWall.position.set(0, 1.5, 3);
    frontWall.castShadow = true;
    frontWall.receiveShadow = true;
    this.mesh.add(frontWall);

    // Back wall
    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(8, 3, 0.2),
      wallMaterial
    );
    backWall.position.set(0, 1.5, -3);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    this.mesh.add(backWall);

    // Left wall
    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 3, 6),
      wallMaterial
    );
    leftWall.position.set(-4, 1.5, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    this.mesh.add(leftWall);

    // Right wall
    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.2, 3, 6),
      wallMaterial
    );
    rightWall.position.set(4, 1.5, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    this.mesh.add(rightWall);

    // Create roof
    const roofGeometry = new THREE.BoxGeometry(8.5, 0.3, 6.5);
    const roofMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b4513, // Saddle brown
      roughness: 0.7,
    });
    const roof = new THREE.Mesh(roofGeometry, roofMaterial);
    roof.position.set(0, 3.2, 0);
    roof.rotation.z = Math.PI / 20; // Slight angle
    roof.castShadow = true;
    roof.receiveShadow = true;
    this.mesh.add(roof);

    // Add entrance opening (no door, just opening)
    // Front wall has opening in center
    const openingWidth = 3;
    const openingHeight = 2.5;
    
    // Create two wall pieces for front opening
    const leftFrontPiece = new THREE.Mesh(
      new THREE.BoxGeometry((8 - openingWidth) / 2, 3, 0.2),
      wallMaterial
    );
    leftFrontPiece.position.set(-(8 + openingWidth) / 4, 1.5, 3);
    leftFrontPiece.castShadow = true;
    this.mesh.add(leftFrontPiece);

    const rightFrontPiece = new THREE.Mesh(
      new THREE.BoxGeometry((8 - openingWidth) / 2, 3, 0.2),
      wallMaterial
    );
    rightFrontPiece.position.set((8 + openingWidth) / 4, 1.5, 3);
    rightFrontPiece.castShadow = true;
    this.mesh.add(rightFrontPiece);

    // Top piece of opening
    const topFrontPiece = new THREE.Mesh(
      new THREE.BoxGeometry(openingWidth, (3 - openingHeight) / 2, 0.2),
      wallMaterial
    );
    topFrontPiece.position.set(0, (3 + openingHeight) / 2, 3);
    topFrontPiece.castShadow = true;
    this.mesh.add(topFrontPiece);

    // Add sign
    const signGeometry = new THREE.BoxGeometry(2, 0.5, 0.1);
    const signMaterial = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
    });
    const sign = new THREE.Mesh(signGeometry, signMaterial);
    sign.position.set(0, 2, 3.1);
    sign.castShadow = true;
    this.mesh.add(sign);

    console.log(`[CowStable] Created at`, config.position);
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
    
    console.log('[CowStable] Disposed');
  }
}
