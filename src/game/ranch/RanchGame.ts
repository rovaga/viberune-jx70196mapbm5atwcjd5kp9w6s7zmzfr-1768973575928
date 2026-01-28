/**
 * AI-EDITABLE: Desert Ranch Game Implementation
 *
 * This file contains the main desert ranch game logic.
 */

import * as THREE from 'three';
import type { Engine } from '../../engine/Engine';
import type { Game } from '../../engine/Types';
import { CowboyPlayer } from './CowboyPlayer';
import { Choya } from './Choya';
import { BarrelCactus } from './BarrelCactus';
import { Horse } from './Horse';
import { Cow } from './Cow';
import { Chicken } from './Chicken';
import { CowStable } from './CowStable';
import { HorseStable } from './HorseStable';
import { ChickenCoop } from './ChickenCoop';

interface SpineData {
  mesh: THREE.Mesh;
  startTime: number;
  fadeDuration: number;
}

export class RanchGame implements Game {
  private engine: Engine;
  private player: CowboyPlayer;
  private choyas: Choya[] = [];
  private barrelCacti: BarrelCactus[] = [];
  private horses: Horse[] = [];
  private cows: Cow[] = [];
  private chickens: Chicken[] = [];
  private cowStable: CowStable | null = null;
  private horseStable: HorseStable | null = null;
  private chickenCoop: ChickenCoop | null = null;
  private livesUI: HTMLElement | null = null;
  private activeSpines: SpineData[] = [];
  private mountPromptUI: HTMLElement | null = null;
  private lastMountKeyState: boolean = false;
  private lastMobileJumpState: boolean = false;

  constructor(engine: Engine) {
    this.engine = engine;

    // Setup desert lighting (bright, warm sun)
    this.setupDesertLighting();

    // Create desert ground
    this.createDesertGround();

    // Position camera initially
    this.engine.camera.position.set(0, 5, 10);
    this.engine.camera.lookAt(0, 0, 0);

    // Create player (cowboy)
    this.player = new CowboyPlayer(engine);

    // Create choyas (dangerous cacti) - batched to prevent freezing
    this.createChoyasBatched();

    // Create barrel cacti (smaller cacti) - batched to prevent freezing
    this.createBarrelCactiBatched();

    // Create animals
    this.createAnimals();

    // Create buildings
    this.createBuildings();

    // Setup UI for lives
    this.setupLivesUI();

    // Setup mount prompt UI
    this.setupMountPromptUI();

    console.log('[RanchGame] Initialized');
  }

  private setupDesertLighting(): void {
    // Warm desert ambient light
    const ambient = new THREE.AmbientLight(0xfff5e1, 0.7);
    this.engine.scene.add(ambient);

    // Bright desert sun
    const directional = new THREE.DirectionalLight(0xfff5e1, 1.2);
    directional.position.set(15, 25, 10);
    directional.castShadow = true;
    directional.shadow.camera.left = -60;
    directional.shadow.camera.right = 60;
    directional.shadow.camera.top = 60;
    directional.shadow.camera.bottom = -60;
    directional.shadow.mapSize.width = 2048;
    directional.shadow.mapSize.height = 2048;
    this.engine.scene.add(directional);

    // Desert sky color
    this.engine.scene.background = new THREE.Color(0xe0f2ff);
    this.engine.scene.fog = new THREE.Fog(0xe0f2ff, 30, 100);
  }

  private createDesertGround(): void {
    // Large desert ground
    const groundGeometry = new THREE.PlaneGeometry(200, 200);
    const groundMaterial = new THREE.MeshStandardMaterial({
      color: 0xd2b48c, // Tan desert color
      roughness: 0.9,
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    this.engine.scene.add(ground);

    // Add some desert rocks/debris for atmosphere
    for (let i = 0; i < 30; i++) {
      const rockSize = Math.random() * 0.5 + 0.2;
      const rockGeometry = new THREE.DodecahedronGeometry(rockSize, 0);
      const rockMaterial = new THREE.MeshStandardMaterial({
        color: 0x8b7355,
        roughness: 0.9,
      });
      const rock = new THREE.Mesh(rockGeometry, rockMaterial);
      rock.position.set(
        (Math.random() - 0.5) * 180,
        rockSize,
        (Math.random() - 0.5) * 180
      );
      rock.rotation.set(
        Math.random() * Math.PI,
        Math.random() * Math.PI,
        Math.random() * Math.PI
      );
      rock.castShadow = true;
      rock.receiveShadow = true;
      this.engine.scene.add(rock);
    }
  }

  private createChoyas(): void {
    // Create choyas scattered around the desert
    const choyaPositions = [
      { x: 10, z: 5 },
      { x: -8, z: 12 },
      { x: 15, z: -10 },
      { x: -12, z: -8 },
      { x: 20, z: 15 },
      { x: -15, z: 20 },
      { x: 8, z: -15 },
      { x: -20, z: -12 },
      { x: 25, z: 8 },
      { x: -25, z: 5 },
      { x: 12, z: 25 },
      { x: -8, z: -25 },
      { x: 18, z: -20 },
      { x: -18, z: 18 },
      { x: 30, z: -15 },
    ];

    for (const pos of choyaPositions) {
      const choya = new Choya(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.choyas.push(choya);
    }
  }

  private createChoyasBatched(): void {
    // Create choyas in batches to prevent freezing
    const choyaPositions = [
      { x: 10, z: 5 },
      { x: -8, z: 12 },
      { x: 15, z: -10 },
      { x: -12, z: -8 },
      { x: 20, z: 15 },
      { x: -15, z: 20 },
      { x: 8, z: -15 },
      { x: -20, z: -12 },
      { x: 25, z: 8 },
      { x: -25, z: 5 },
      { x: 12, z: 25 },
      { x: -8, z: -25 },
      { x: 18, z: -20 },
      { x: -18, z: 18 },
      { x: 30, z: -15 },
    ];

    const batchSize = 5;
    let index = 0;

    const createBatch = () => {
      const endIndex = Math.min(index + batchSize, choyaPositions.length);
      for (let i = index; i < endIndex; i++) {
        const pos = choyaPositions[i];
        const choya = new Choya(this.engine, {
          position: new THREE.Vector3(pos.x, 0, pos.z),
        });
        this.choyas.push(choya);
      }
      index = endIndex;

      if (index < choyaPositions.length) {
        // Schedule next batch with a small delay to prevent blocking
        setTimeout(createBatch, 10);
      }
    };

    // Start first batch
    createBatch();
  }

  private createBarrelCacti(): void {
    // Create barrel cacti scattered around the desert (more numerous, smaller)
    const barrelCactusPositions = [
      { x: 5, z: 3 },
      { x: -5, z: 7 },
      { x: 7, z: -5 },
      { x: -7, z: -6 },
      { x: 12, z: 8 },
      { x: -12, z: 10 },
      { x: 9, z: -12 },
      { x: -9, z: -14 },
      { x: 16, z: 4 },
      { x: -16, z: 6 },
      { x: 11, z: 18 },
      { x: -11, z: -18 },
      { x: 22, z: -8 },
      { x: -22, z: 12 },
      { x: 14, z: 22 },
      { x: -14, z: -22 },
      { x: 28, z: 10 },
      { x: -28, z: -10 },
      { x: 6, z: 14 },
      { x: -6, z: -16 },
    ];

    for (const pos of barrelCactusPositions) {
      const barrelCactus = new BarrelCactus(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.barrelCacti.push(barrelCactus);
    }
  }

  private createBarrelCactiBatched(): void {
    // Create barrel cacti in batches to prevent freezing
    const barrelCactusPositions = [
      { x: 5, z: 3 },
      { x: -5, z: 7 },
      { x: 7, z: -5 },
      { x: -7, z: -6 },
      { x: 12, z: 8 },
      { x: -12, z: 10 },
      { x: 9, z: -12 },
      { x: -9, z: -14 },
      { x: 16, z: 4 },
      { x: -16, z: 6 },
      { x: 11, z: 18 },
      { x: -11, z: -18 },
      { x: 22, z: -8 },
      { x: -22, z: 12 },
      { x: 14, z: 22 },
      { x: -14, z: -22 },
      { x: 28, z: 10 },
      { x: -28, z: -10 },
      { x: 6, z: 14 },
      { x: -6, z: -16 },
    ];

    const batchSize = 5;
    let index = 0;

    const createBatch = () => {
      const endIndex = Math.min(index + batchSize, barrelCactusPositions.length);
      for (let i = index; i < endIndex; i++) {
        const pos = barrelCactusPositions[i];
        const barrelCactus = new BarrelCactus(this.engine, {
          position: new THREE.Vector3(pos.x, 0, pos.z),
        });
        this.barrelCacti.push(barrelCactus);
      }
      index = endIndex;

      if (index < barrelCactusPositions.length) {
        // Schedule next batch with a small delay to prevent blocking
        setTimeout(createBatch, 10);
      }
    };

    // Start first batch
    createBatch();
  }

  private createAnimals(): void {
    // Create horses
    const horsePositions = [
      { x: 5, z: 8 },
      { x: -5, z: 10 },
      { x: 12, z: -5 },
    ];

    for (const pos of horsePositions) {
      const horse = new Horse(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.horses.push(horse);
    }

    // Create cows (half female, half male)
    const cowPositions = [
      { x: -10, z: 5 },
      { x: 8, z: -8 },
      { x: -15, z: -10 },
      { x: 15, z: 12 },
    ];

    // Ensure half are female and half are male
    const isFemaleArray = [true, true, false, false]; // First half female, second half male
    
    for (let i = 0; i < cowPositions.length; i++) {
      const pos = cowPositions[i];
      const cow = new Cow(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
        isFemale: isFemaleArray[i],
      });
      this.cows.push(cow);
    }

    // Create chickens
    const chickenPositions = [
      { x: 3, z: 3 },
      { x: -3, z: 4 },
      { x: 6, z: -3 },
      { x: -6, z: -4 },
      { x: 10, z: 2 },
      { x: -10, z: -2 },
    ];

    for (const pos of chickenPositions) {
      const chicken = new Chicken(this.engine, {
        position: new THREE.Vector3(pos.x, 0, pos.z),
      });
      this.chickens.push(chicken);
    }
  }

  private createBuildings(): void {
    // Create cow stable
    this.cowStable = new CowStable(this.engine, {
      position: new THREE.Vector3(-20, 0, 15),
    });

    // Create horse stable
    this.horseStable = new HorseStable(this.engine, {
      position: new THREE.Vector3(20, 0, 15),
    });

    // Create chicken coop
    this.chickenCoop = new ChickenCoop(this.engine, {
      position: new THREE.Vector3(0, 0, -20),
    });
  }

  private setupLivesUI(): void {
    // Create lives display
    this.livesUI = document.createElement('div');
    this.livesUI.id = 'lives-ui';
    this.livesUI.style.position = 'fixed';
    this.livesUI.style.top = '20px';
    this.livesUI.style.left = '20px';
    this.livesUI.style.color = '#fff';
    this.livesUI.style.fontSize = '24px';
    this.livesUI.style.fontWeight = 'bold';
    this.livesUI.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    this.livesUI.style.zIndex = '1000';
    document.body.appendChild(this.livesUI);
    this.updateLivesUI();
  }

  private updateLivesUI(): void {
    if (this.livesUI) {
      const lives = this.player.getLives();
      // Show health bar with hearts
      const hearts = '❤️'.repeat(Math.max(0, lives));
      const emptyHearts = '🤍'.repeat(Math.max(0, 5 - lives));
      this.livesUI.textContent = `Vidas: ${hearts}${emptyHearts} (${lives}/5)`;
      
      if (lives <= 0) {
        this.livesUI.textContent = '💀 ¡Game Over!';
        this.livesUI.style.color = '#ff0000';
      } else {
        this.livesUI.style.color = '#fff';
      }
    }
  }

  private setupMountPromptUI(): void {
    // Create mount prompt display
    this.mountPromptUI = document.createElement('div');
    this.mountPromptUI.id = 'mount-prompt-ui';
    this.mountPromptUI.style.position = 'fixed';
    this.mountPromptUI.style.bottom = '30px';
    this.mountPromptUI.style.left = '50%';
    this.mountPromptUI.style.transform = 'translateX(-50%)';
    this.mountPromptUI.style.color = '#fff';
    this.mountPromptUI.style.fontSize = '18px';
    this.mountPromptUI.style.fontWeight = 'bold';
    this.mountPromptUI.style.textShadow = '2px 2px 4px rgba(0,0,0,0.8)';
    this.mountPromptUI.style.zIndex = '1000';
    this.mountPromptUI.style.display = 'none';
    this.mountPromptUI.style.backgroundColor = 'rgba(0, 0, 0, 0.6)';
    this.mountPromptUI.style.padding = '8px 16px';
    this.mountPromptUI.style.borderRadius = '8px';
    document.body.appendChild(this.mountPromptUI);
  }

  private updateMountPromptUI(nearHorse: boolean, isMounted: boolean): void {
    if (!this.mountPromptUI) return;

    if (isMounted) {
      this.mountPromptUI.textContent = 'Presiona E para desmontar';
      this.mountPromptUI.style.display = 'block';
    } else if (nearHorse) {
      this.mountPromptUI.textContent = 'Presiona E para montar el caballo';
      this.mountPromptUI.style.display = 'block';
    } else {
      this.mountPromptUI.style.display = 'none';
    }
  }

  update(deltaTime: number): void {
    // Handle mounting/dismounting
    this.handleMounting();

    // Update player
    this.player.update(deltaTime);

    // Update choyas
    for (const choya of this.choyas) {
      choya.update(deltaTime);

      // Check collision with player
      const playerPos = this.player.getPosition();
      const playerRadius = this.player.getRadius();
      if (choya.checkCollision(playerPos, playerRadius)) {
        // Player takes damage
        this.player.takeDamage();
        this.updateLivesUI();
        
        // Create visual effect (spines sticking to player)
        const playerMesh = this.player.getMesh();
        const spines = choya.createSpineEffect(playerPos, playerMesh);
        const now = Date.now();
        for (const spine of spines) {
          this.activeSpines.push({
            mesh: spine,
            startTime: now,
            fadeDuration: 3000, // 3 seconds
          });
        }
      }
    }

    // Update barrel cacti
    const playerPos = this.player.getPosition();
    for (const barrelCactus of this.barrelCacti) {
      barrelCactus.update(deltaTime, playerPos);

      // Check collision with player
      const playerRadius = this.player.getRadius();
      if (barrelCactus.checkCollision(playerPos, playerRadius)) {
        // Player takes damage
        this.player.takeDamage();
        this.updateLivesUI();
        
        // Create visual effect (spines sticking to player)
        const playerMesh = this.player.getMesh();
        const spines = barrelCactus.createSpineEffect(playerPos, playerMesh);
        const now = Date.now();
        for (const spine of spines) {
          this.activeSpines.push({
            mesh: spine,
            startTime: now,
            fadeDuration: 3000, // 3 seconds
          });
        }
      }

      // Check for spine projectile collisions
      if (barrelCactus.checkSpineCollisions(playerPos, playerRadius)) {
        // Player takes damage from flying spine
        this.player.takeDamage();
        this.updateLivesUI();
      }
    }

    // Update active spines (fade out over time)
    const now = Date.now();
    const playerMesh = this.player.getMesh();
    for (let i = this.activeSpines.length - 1; i >= 0; i--) {
      const spineData = this.activeSpines[i];
      const elapsed = now - spineData.startTime;
      
      if (elapsed >= spineData.fadeDuration) {
        // Remove spine
        playerMesh.remove(spineData.mesh);
        spineData.mesh.geometry.dispose();
        (spineData.mesh.material as THREE.Material).dispose();
        this.activeSpines.splice(i, 1);
      } else {
        // Fade out opacity
        const opacity = 1.0 - (elapsed / spineData.fadeDuration);
        (spineData.mesh.material as THREE.MeshStandardMaterial).opacity = opacity;
      }
    }

    // Update animals
    const mountedHorse = this.player.getMountedHorse();
    for (const horse of this.horses) {
      if (horse === mountedHorse) {
        // Horse is controlled by player, update is handled in player
        continue;
      }
      horse.update(deltaTime);
    }

    for (const cow of this.cows) {
      cow.update(deltaTime);
    }

    for (const chicken of this.chickens) {
      chicken.update(deltaTime);
    }
  }

  onResize(width: number, height: number): void {
    // Handle resize if needed
  }

  dispose(): void {
    // Clean up active spines
    const playerMesh = this.player.getMesh();
    for (const spineData of this.activeSpines) {
      playerMesh.remove(spineData.mesh);
      spineData.mesh.geometry.dispose();
      (spineData.mesh.material as THREE.Material).dispose();
    }
    this.activeSpines = [];
    
    this.player.dispose();
    
    for (const choya of this.choyas) {
      choya.dispose();
    }
    
    for (const barrelCactus of this.barrelCacti) {
      barrelCactus.dispose();
    }
    
    for (const horse of this.horses) {
      horse.dispose();
    }
    
    for (const cow of this.cows) {
      cow.dispose();
    }
    
    for (const chicken of this.chickens) {
      chicken.dispose();
    }

    if (this.cowStable) {
      this.cowStable.dispose();
    }

    if (this.horseStable) {
      this.horseStable.dispose();
    }

    if (this.chickenCoop) {
      this.chickenCoop.dispose();
    }

    if (this.livesUI) {
      document.body.removeChild(this.livesUI);
    }

    if (this.mountPromptUI) {
      document.body.removeChild(this.mountPromptUI);
    }

    console.log('[RanchGame] Disposed');
  }

  private handleMounting(): void {
    const input = this.engine.input;
    const mobileInput = this.engine.mobileInput;
    const isMobile = mobileInput.isMobileControlsActive();
    
    // Check for mount/dismount input (E key or mobile jump button)
    let mountKeyPressed: boolean;
    let mountKeyJustPressed: boolean;
    
    if (isMobile) {
      // On mobile, use jump button for mounting
      const currentJumpState = mobileInput.isJumpPressed();
      mountKeyJustPressed = currentJumpState && !this.lastMobileJumpState;
      this.lastMobileJumpState = currentJumpState;
      mountKeyPressed = currentJumpState;
    } else {
      // On desktop, use E key
      mountKeyPressed = input.isKeyPressed('KeyE');
      mountKeyJustPressed = mountKeyPressed && !this.lastMountKeyState;
      this.lastMountKeyState = mountKeyPressed;
    }

    const playerPos = this.player.getPosition();
    const playerRadius = this.player.getRadius();
    const isMounted = this.player.isMounted();

    if (isMounted) {
      // Check for dismount
      if (mountKeyJustPressed) {
        this.player.dismountHorse();
        this.updateMountPromptUI(false, false);
      } else {
        this.updateMountPromptUI(false, true);
      }
    } else {
      // Check if player is near any horse
      let nearHorse: Horse | null = null;
      for (const horse of this.horses) {
        if (horse.canMount(playerPos, playerRadius)) {
          nearHorse = horse;
          break;
        }
      }

      if (nearHorse) {
        this.updateMountPromptUI(true, false);
        // Mount the horse when E is pressed
        if (mountKeyJustPressed) {
          this.player.mountHorse(nearHorse);
          this.updateMountPromptUI(false, true);
        }
      } else {
        this.updateMountPromptUI(false, false);
      }
    }
  }
}
